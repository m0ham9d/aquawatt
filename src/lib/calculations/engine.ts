import { safeFinite } from '../../utils/security';
import type {
  BomItem,
  RoiPoint,
  SafetyValidation,
  SizingInputs,
  SizingResult,
  ValidationLevel,
} from '../../types/solar';
import {
  CABLE_PRICE_PER_M_EGP,
  CABLE_SIZES_MM2,
  COMMERCIAL_PUMP_SIZES,
  COMMERCIAL_VFD_SIZES,
  DAYS_PER_YEAR,
  DIESEL_CO2_KG_PER_LITER,
  DIESEL_ESCALATION_RATE,
  DIESEL_LITERS_PER_KWH,
  HP_PER_KW,
  PANEL_SPECS,
  REGION_PRESETS,
} from './constants';
import {
  computeCellThermalDerating,
  computeCopperResistivityAtTemp,
  computeHazenWilliamsLossM,
  computePipeVelocityMs,
  formatTdhFormula,
  round2,
} from './hydraulics';

export function calculateSolarPumping(
  inputs: SizingInputs,
  bomUnitOverrides: Record<string, number> = {}
): SizingResult {
  // Defensive input clamping to physically valid ranges (no NaN, Infinity, negatives, or zero-div)
  const psh = safeFinite(inputs.psh, 6.2, 2.0, 8.5);
  const deratingFactor = safeFinite(inputs.deratingFactor, 0.82, 0.55, 0.95);
  const dailyFlowM3 = safeFinite(inputs.dailyFlowM3, 120, 1, 2000);
  const staticHeadM = safeFinite(inputs.staticHeadM, 45, 5, 400);
  const drawdownM = safeFinite(inputs.drawdownM, 8, 0, 100);
  const frictionLossPct = safeFinite(inputs.frictionLossPct, 12, 0, 45);
  const pumpEfficiencyPct = safeFinite(inputs.pumpEfficiencyPct, 65, 30, 88);
  const cableRunM = safeFinite(inputs.cableRunM, 35, 5, 300);
  const dieselPriceEgp = safeFinite(inputs.dieselPriceEgp, 15.5, 5, 60);
  const dischargeHeadM = safeFinite(inputs.dischargeHeadM ?? 0, 0, 0, 100);
  const pipeLengthM = safeFinite(inputs.pipeLengthM ?? 120, 120, 5, 2000);
  const pipeDiameterMm = safeFinite(inputs.pipeDiameterMm ?? 75, 75, 25, 315);
  const pipeCFactor = inputs.pipeMaterial === 'steel' ? 120 : 150;

  const regionPreset = REGION_PRESETS.find((r) => r.id === inputs.regionId);
  const ambientTempC = safeFinite(
    inputs.ambientTempC ?? regionPreset?.ambientTempC ?? 42,
    42,
    -10,
    60
  );
  const minMorningTempC = safeFinite(
    inputs.minMorningTempC ?? regionPreset?.minMorningTempC ?? 10,
    10,
    -20,
    35
  );

  const panelSpec = PANEL_SPECS[inputs.panelWatt] ?? PANEL_SPECS[550];
  const { cellTempC, thermalDeratingKt } = computeCellThermalDerating(
    ambientTempC,
    panelSpec.noctC,
    panelSpec.gammaPmpPerC,
    800
  );
  const copperResistivityAtTemp = computeCopperResistivityAtTemp(ambientTempC);

  // Peak pumping hours & design flow rate (needed for Hazen-Williams calculation)
  const peakPumpHours = round2(safeFinite(psh * 0.85, 5.2, 4.2, 6.0));
  const designFlowM3Hr = round2(dailyFlowM3 / Math.max(1, peakPumpHours));

  // 1. Hydraulics — Total Dynamic Head (Hazen-Williams OR percentage friction mode)
  const totalStaticM = round2(staticHeadM + drawdownM);
  const pipeVelocityMs = computePipeVelocityMs(designFlowM3Hr, pipeDiameterMm);
  const hazenWilliamsLossM = computeHazenWilliamsLossM(
    designFlowM3Hr,
    pipeLengthM,
    pipeDiameterMm,
    pipeCFactor
  );
  const frictionLossM = inputs.useHazenWilliams
    ? hazenWilliamsLossM
    : round2(totalStaticM * (frictionLossPct / 100));

  const pipeVelocityWarning = Boolean(inputs.useHazenWilliams && pipeVelocityMs > 2.0);
  const pipeInfeasible = Boolean(
    inputs.useHazenWilliams &&
      (pipeVelocityMs > 2.5 || hazenWilliamsLossM > Math.max(totalStaticM * 0.5, 40))
  );

  const tdhSubTotalM = round2(totalStaticM + frictionLossM);
  const rawTdhM = tdhSubTotalM + dischargeHeadM;
  const maxAllowedTdh = inputs.useHazenWilliams ? 10000 : 600;
  const tdhM = round2(safeFinite(rawTdhM, 60, 5, maxAllowedTdh));
  const tdhFormula = formatTdhFormula(
    {
      staticHeadM,
      drawdownM,
      frictionLossPct,
      useHazenWilliams: inputs.useHazenWilliams,
    },
    { frictionLossM, dischargeHeadM, tdhM }
  );

  // Daily Hydraulic Energy: (Q * TDH) / (367 * eff)
  const effDecimal = pumpEfficiencyPct / 100;
  const hydraulicEnergyKwh = round2((dailyFlowM3 * tdhM) / (367 * effDecimal));
  const auxEnergyKwh = inputs.includeAuxLoads
    ? round2(safeFinite(inputs.auxLoadKwh, 0, 0, 100))
    : 0;
  const totalDailyEnergyKwh = round2(hydraulicEnergyKwh + auxEnergyKwh);

  // 2. PV Array sizing & clean string pairing
  const requiredPvKw = round2(totalDailyEnergyKwh / Math.max(0.1, psh * deratingFactor));
  const rawPanelCount = Math.max(1, Math.ceil(requiredPvKw / (panelSpec.watt / 1000)));

  let stringsCount = 1;
  if (rawPanelCount > 12) {
    stringsCount = Math.max(2, Math.ceil(rawPanelCount / 16));
  }
  const panelsPerString = Math.ceil(rawPanelCount / stringsCount);
  const panelCount = panelsPerString * stringsCount;
  const arrayKw = round2((panelCount * panelSpec.watt) / 1000);
  const arrayAreaM2 = round2(panelCount * panelSpec.areaM2);

  // 3. Pump & Motor Sizing (Shaft kW & HP = P_shaft * 1.34102)
  const shaftKw = round2((designFlowM3Hr * tdhM) / (367 * effDecimal));
  const pumpHpExact = round2(shaftKw * HP_PER_KW);
  const pumpKwRaw = round2(shaftKw * 1.15);

  const pumpSize =
    COMMERCIAL_PUMP_SIZES.find((s) => s.kw >= pumpKwRaw) ??
    COMMERCIAL_PUMP_SIZES[COMMERCIAL_PUMP_SIZES.length - 1];

  // 4. VFD Solar Inverter (1.25x–1.3x pump kW safety margin for motor inrush)
  const vfdTargetKw = pumpSize.kw * 1.25;
  const vfdSpec =
    COMMERCIAL_VFD_SIZES.find((v) => v.kw >= vfdTargetKw) ??
    COMMERCIAL_VFD_SIZES[COMMERCIAL_VFD_SIZES.length - 1];
  const vfdMarginRatio = round2(vfdSpec.kw / Math.max(0.1, pumpSize.kw));

  // 5. Electrical String Architecture, Cold-Morning Voc & High-Ambient Thermal Derating
  // Voc_cold = N_s * Voc * [1 + (T_min - 25) * Beta_Voc]
  // Vmp_hot  = N_s * Vmp * [1 + (T_cell - 25) * Beta_Vmp]
  // R(T_amb) = R_20 * [1 + 0.00393 * (T_amb - 20)]
  const vocColdFactorRaw = 1 + (minMorningTempC - 25) * panelSpec.betaVocPerC;
  const vocColdFactor = round2(vocColdFactorRaw);
  const vmpHotFactorRaw = Math.max(0.65, Math.min(1.15, 1 + (cellTempC - 25) * panelSpec.betaVmpPerC));
  const vocHotFactorRaw = Math.max(0.65, Math.min(1.15, 1 + (cellTempC - 25) * panelSpec.betaVocPerC));
  const vmpHotFactor = round2(vmpHotFactorRaw);

  const stringVmp = round2(panelsPerString * panelSpec.vmp);
  const stringVmpHot = round2(stringVmp * vmpHotFactorRaw);
  const stringVoc = round2(panelsPerString * panelSpec.voc);
  const stringVocHot = round2(stringVoc * vocHotFactorRaw);
  const stringVocCold = round2(stringVoc * vocColdFactorRaw);
  const totalArrayCurrentA = round2(stringsCount * panelSpec.imp);

  let cableAreaMm2 = CABLE_SIZES_MM2[0];
  let voltageDropPct = 0;
  for (const area of CABLE_SIZES_MM2) {
    const vd =
      ((2 * cableRunM * copperResistivityAtTemp * totalArrayCurrentA) /
        (area * Math.max(1, stringVmpHot))) *
      100;
    cableAreaMm2 = area;
    voltageDropPct = round2(vd);
    if (vd <= 2.5) break;
  }
  const voltageDropWarning = voltageDropPct > 2.5;

  let mpptStatus: 'optimal' | 'low' | 'high' = 'optimal';
  if (stringVocCold > vfdSpec.maxVocV) {
    mpptStatus = 'high';
  } else if (stringVmpHot < vfdSpec.mpptMinV) {
    mpptStatus = 'low';
  }

  // 6. Safety Validation & Health Score
  const warningsEn: string[] = [];
  const warningsAr: string[] = [];
  let level: ValidationLevel = 'optimal';
  let score = 98;

  if (pipeInfeasible) {
    level = 'critical';
    score -= 24;
    warningsEn.push(
      `Undersized ${pipeDiameterMm} mm pipe: velocity ${pipeVelocityMs.toFixed(2)} m/s (> 2.5 m/s) causes ${hazenWilliamsLossM.toFixed(1)} m friction loss — upsize pipe diameter.`
    );
    warningsAr.push(
      `قطر الماسورة (${pipeDiameterMm} مم) غير كافٍ: السرعة ${pipeVelocityMs.toFixed(2)} م/ث (> 2.5 م/ث) وتسبب فقد ${hazenWilliamsLossM.toFixed(1)} م — يجب تكبير القطر.`
    );
  } else if (pipeVelocityWarning) {
    level = 'warning';
    score -= 10;
    warningsEn.push(
      `High pipe flow velocity (${pipeVelocityMs.toFixed(2)} m/s > 2.0 m/s limit) in ${pipeDiameterMm} mm pipe — consider larger pipe ID.`
    );
    warningsAr.push(
      `سرعة المياه مرتفعة (${pipeVelocityMs.toFixed(2)} م/ث > 2.0 م/ث) في ماسورة ${pipeDiameterMm} مم — يُنصح بتكبير القطر.`
    );
  }

  if (voltageDropWarning) {
    if (level !== 'critical') level = 'warning';
    score -= 12;
    warningsEn.push(
      `DC Voltage drop (${voltageDropPct}%) at ${ambientTempC}°C ambient exceeds 2.5% limit — upsize cable cross-section or shorten run.`
    );
    warningsAr.push(
      `هبوط الجهد (${voltageDropPct}%) عند حرارة ${ambientTempC}°م يتجاوز حد 2.5% — يُنصح بزيادة مقطع الكابل أو تقليل المسافة.`
    );
  } else if (voltageDropPct > 2.0) {
    score -= 3;
  }

  if (mpptStatus === 'high') {
    level = 'critical';
    score -= 22;
    warningsEn.push(`Cold-morning string Voc (${stringVocCold} V) exceeds VFD limit (${vfdSpec.maxVocV} V).`);
    warningsAr.push(`جهد الدائرة المفتوحة (${stringVocCold} فولت) يتجاوز الحد الأقصى للعاكس (${vfdSpec.maxVocV} فولت).`);
  } else if (mpptStatus === 'low') {
    if (level !== 'critical') level = 'warning';
    score -= 11;
    warningsEn.push(
      `Hot-cell string Vmp (${stringVmpHot} V at ${cellTempC}°C) drops below VFD MPPT min (${vfdSpec.mpptMinV} V).`
    );
    warningsAr.push(
      `جهد التشغيل الحراري (${stringVmpHot} فولت عند ${cellTempC}°م) أقل من حد MPPT الأدنى (${vfdSpec.mpptMinV} فولت).`
    );
  }

  if (!inputs.useHazenWilliams && frictionLossPct > 20) {
    if (level === 'optimal') level = 'warning';
    score -= 7;
    warningsEn.push('Pipe friction loss above 20%: consider larger discharge pipe diameter.');
    warningsAr.push('فقد الاحتكاك بالمواسير يتجاوز 20%: يُنصح بتكبير قطر ماسورة الطرد.');
  } else if (inputs.useHazenWilliams && !pipeInfeasible && hazenWilliamsLossM > totalStaticM * 0.25) {
    if (level === 'optimal') level = 'warning';
    score -= 7;
    warningsEn.push(`Hazen-Williams friction (${hazenWilliamsLossM} m) is high — consider larger pipe ID.`);
    warningsAr.push(`فقد احتكاك Hazen-Williams مرتفع (${hazenWilliamsLossM} م) — يُنصح بتكبير قطر الماسورة.`);
  }

  if (!pipeInfeasible && tdhM >= 130) {
    if (level === 'optimal') level = 'warning';
    score -= 10;
    warningsEn.push('High dynamic head (≥130 m): verify pump multistage curve and casing rating.');
    warningsAr.push('رفع ديناميكي مرتفع (≥130 م): تحقق من منحنى المضخة متعددة المراحل.');
  } else if (!pipeInfeasible && tdhM >= 95) {
    score -= 3;
    warningsEn.push('Elevated head: confirm borehole pipe pressure class (PN16+).');
    warningsAr.push('رفع مرتفع نسبياً: تأكد من تحمل المواسير لضغط PN16 فأعلى.');
  }

  const systemHealthScore = Math.max(40, Math.min(98, score));

  const warningTitleEn = pipeInfeasible
    ? 'Critical: Undersized Pipe (High Velocity)'
    : pipeVelocityWarning
    ? `Warning: High Pipe Velocity (${pipeVelocityMs.toFixed(2)} m/s)`
    : mpptStatus === 'low'
    ? `Warning: Low Hot-Cell MPPT Vmp (${stringVmpHot.toFixed(0)}V)`
    : voltageDropWarning
    ? `Warning: DC Voltage Drop > 2.5% (${ambientTempC}°C)`
    : tdhM >= 130
    ? 'Warning: High Dynamic Head (TDH)'
    : 'Warning: Review Pipe Friction Loss';

  const warningTitleAr = pipeInfeasible
    ? 'حرج: قطر ماسورة غير كافٍ (سرعة عالية)'
    : pipeVelocityWarning
    ? `تنبيه: سرعة مياه مرتفعة (${pipeVelocityMs.toFixed(2)} م/ث)`
    : mpptStatus === 'low'
    ? `تنبيه: جهد MPPT منخفض حرارياً (${stringVmpHot.toFixed(0)}V)`
    : voltageDropWarning
    ? `تنبيه: هبوط جهد DC أعلى من 2.5% (${ambientTempC}°م)`
    : tdhM >= 130
    ? 'تنبيه: رفع ديناميكي مرتفع (TDH)'
    : 'تنبيه: راجع فواقد احتكاك المواسير';

  const validation: SafetyValidation =
    level === 'critical'
      ? {
          level,
          titleEn: pipeInfeasible
            ? `Action Required: Undersized ${pipeDiameterMm} mm Pipe`
            : 'Action Required: Check Voltage Window',
          titleAr: pipeInfeasible
            ? `يتطلب مراجعة: قطر الماسورة ${pipeDiameterMm} مم صغير جداً`
            : 'يتطلب مراجعة: تحقق من نطاق الجهد',
          detailEn: warningsEn[0],
          detailAr: warningsAr[0],
          warningsEn,
          warningsAr,
        }
      : level === 'warning'
      ? {
          level,
          titleEn: warningTitleEn,
          titleAr: warningTitleAr,
          detailEn: warningsEn[0],
          detailAr: warningsAr[0],
          warningsEn,
          warningsAr,
        }
      : {
          level,
          titleEn: 'Optimal Design Parameters',
          titleAr: 'تصميم هندسي مثالي',
          detailEn: `MPPT window (${cellTempC}°C cell), pump margin, pipe velocity, and DC voltage drop (${ambientTempC}°C) meet IEC standards.`,
          detailAr: `نطاق MPPT (${cellTempC}°م خلية) وقدرة المضخة وسرعة المواسير وهبوط الجهد (${ambientTempC}°م) ضمن معايير IEC.`,
          warningsEn,
          warningsAr,
        };

  // 7. Bill of Materials (BOM) — 100% consistent with combiner-to-VFD homerun topology
  // Do NOT multiply main DC homerun distance by stringsCount (combiner aggregates strings into 1 +/- pair).
  const mountingUnitCost = Math.round(panelSpec.watt * 2.45);
  const combinerCost = 6500 + stringsCount * 3200;
  const dcHomerunMeters = Math.round(cableRunM * 2);
  const submersibleCableMeters = Math.round(staticHeadM + drawdownM + 5);
  const totalCableMeters = dcHomerunMeters + submersibleCableMeters;
  const cableUnitPrice = CABLE_PRICE_PER_M_EGP[cableAreaMm2] ?? 170;
  const installAndEarthingCost = Math.round(14000 + panelCount * 650 + pumpSize.kw * 1200);

  const rawBom: BomItem[] = [
    {
      id: 'pv-modules',
      category: 'pv',
      nameEn: `Mono Half-Cut Solar Modules (${panelSpec.watt}W)`,
      nameAr: `ألواح شمسية أحادية البلورة (${panelSpec.watt} واط)`,
      specEn: `${stringsCount} ${stringsCount === 1 ? 'String' : 'Strings'} × ${panelsPerString} Panels · ${arrayKw.toFixed(2)} kWp · Vmp ${panelSpec.vmp}V`,
      specAr: `${stringsCount} ${stringsCount === 1 ? 'مصفوفة' : 'مصفوفات'} × ${panelsPerString} لوح · ${arrayKw.toFixed(2)} كيلوواط · ${panelSpec.vmp} فولت`,
      qty: panelCount,
      unitEn: 'pcs',
      unitAr: 'لوح',
      unitPriceEgp: panelSpec.unitPriceEgp,
      totalPriceEgp: panelCount * panelSpec.unitPriceEgp,
    },
    {
      id: 'submersible-pump',
      category: 'pumping',
      nameEn: `Submersible Solar Pump & Motor (${pumpSize.hp} HP)`,
      nameAr: `مضخة غاطسة شمسية مع محرك (${pumpSize.hp} حصان)`,
      specEn: `${pumpSize.kw} kW · ${tdhM.toFixed(1)} m TDH · ${designFlowM3Hr.toFixed(1)} m³/h duty`,
      specAr: `${pumpSize.kw} كيلوواط · رفع ${tdhM.toFixed(1)} م · تدفق ${designFlowM3Hr.toFixed(1)} م³/س`,
      qty: 1,
      unitEn: 'set',
      unitAr: 'طقم',
      unitPriceEgp: pumpSize.priceEgp,
      totalPriceEgp: pumpSize.priceEgp,
    },
    {
      id: 'vfd-inverter',
      category: 'inverter',
      nameEn: `Solar Pumping VFD Inverter (${vfdSpec.kw} kW)`,
      nameAr: `عاكس مضخة شمسية VFD (${vfdSpec.kw} كيلوواط)`,
      specEn: `MPPT ${vfdSpec.mpptMinV}–${vfdSpec.mpptMaxV}V DC · Max Voc ${vfdSpec.maxVocV}V · ${vfdMarginRatio.toFixed(2)}× margin`,
      specAr: `MPPT ${vfdSpec.mpptMinV}–${vfdSpec.mpptMaxV} فولت · أقصى جهد ${vfdSpec.maxVocV} فولت · معامل ${vfdMarginRatio.toFixed(2)}×`,
      qty: 1,
      unitEn: 'unit',
      unitAr: 'وحدة',
      unitPriceEgp: vfdSpec.priceEgp,
      totalPriceEgp: vfdSpec.priceEgp,
    },
    {
      id: 'mounting-structure',
      category: 'structure',
      nameEn: 'Hot-Dip Galvanized Ground Structure',
      nameAr: 'هياكل تثبيت أرضية مجلفنة على الساخن',
      specEn: `Wind-rated 130 km/h · Fixed tilt for ${panelCount} modules (${arrayAreaM2} m²)`,
      specAr: `مقاوم للرياح 130 كم/س · ميل ثابت لعدد ${panelCount} لوح (${arrayAreaM2} م²)`,
      qty: panelCount,
      unitEn: 'slot',
      unitAr: 'قاعدة',
      unitPriceEgp: mountingUnitCost,
      totalPriceEgp: panelCount * mountingUnitCost,
    },
    {
      id: 'dc-combiner',
      category: 'protection',
      nameEn: `DC Combiner Box & Surge Protection (${stringsCount}-in / 1-out)`,
      nameAr: `لوحة تجميع وحماية DC (${stringsCount} مدخل / 1 مخرج)`,
      specEn:
        stringsCount > 1
          ? `1000V DC Breaker · Type II SPD · gPV Fuses (${stringsCount}× string leads incl.)`
          : `1000V DC Breaker · Type II SPD · gPV String Fuses`,
      specAr:
        stringsCount > 1
          ? `قاطع 1000 فولت DC · مانع صواعق Type II · فيوزات gPV (تشمل توصيلات ${stringsCount} سلاسل)`
          : `قاطع 1000 فولت DC · مانع صواعق Type II · فيوزات gPV`,
      qty: 1,
      unitEn: 'box',
      unitAr: 'لوحة',
      unitPriceEgp: combinerCost,
      totalPriceEgp: combinerCost,
    },
    {
      id: 'dc-submersible-cable',
      category: 'cabling',
      nameEn: `UV Solar DC & Submersible Copper Cable (${cableAreaMm2} mm²)`,
      nameAr: `كابلات نحاس شمسية DC وغاطسة (${cableAreaMm2} مم²)`,
      specEn: `${cableRunM}m × 2 homerun (${dcHomerunMeters}m) + ${submersibleCableMeters}m drop · ${voltageDropPct.toFixed(2)}% ΔV @ ${ambientTempC}°C`,
      specAr: `${cableRunM}م × 2 رئيسي (${dcHomerunMeters}م) + ${submersibleCableMeters}م بئر · هبوط ${voltageDropPct.toFixed(2)}% عند ${ambientTempC}°م`,
      qty: totalCableMeters,
      unitEn: 'm',
      unitAr: 'م',
      unitPriceEgp: cableUnitPrice,
      totalPriceEgp: totalCableMeters * cableUnitPrice,
    },
    {
      id: 'earthing-installation',
      category: 'services',
      nameEn: 'Earthing Kit, Wellhead Fittings & Commissioning',
      nameAr: 'منظومة التأريض ومستلزمات البئر والتركيب',
      specEn: 'Copper rod grid, non-return valve, dry-run float sensor & testing',
      specAr: 'أقطاب تأريض، صمام عدم رجوع، حساس جفاف وتشغيل تجريبي',
      qty: 1,
      unitEn: 'lot',
      unitAr: 'مجموعة',
      unitPriceEgp: installAndEarthingCost,
      totalPriceEgp: installAndEarthingCost,
    },
  ];

  const bom: BomItem[] = rawBom.map((item) => {
    const override = bomUnitOverrides[item.id];
    if (typeof override === 'number' && Number.isFinite(override) && override >= 0) {
      const unitPriceEgp = Math.round(safeFinite(override, item.unitPriceEgp, 0, 5_000_000));
      return {
        ...item,
        unitPriceEgp,
        totalPriceEgp: Math.round(item.qty * unitPriceEgp),
      };
    }
    return item;
  });

  const totalCostEgp = bom.reduce((sum, item) => sum + item.totalPriceEgp, 0);
  const costPerWattEgp = round2(totalCostEgp / Math.max(1, arrayKw * 1000));

  // 8. 5-Year ROI: Solar vs Diesel (0.28 L/kWh, 8%/yr maintenance & fuel escalation)
  const annualDieselLiters = Math.round(
    shaftKw * peakPumpHours * DAYS_PER_YEAR * DIESEL_LITERS_PER_KWH
  );
  const year1DieselFuelCost = annualDieselLiters * dieselPriceEgp;
  const dieselGensetCapex = Math.round(pumpSize.kw * 9000 + pumpSize.priceEgp * 0.72);
  const annualSolarMaintenance = totalCostEgp * 0.015;
  const annualDieselBaseCost = year1DieselFuelCost * 1.12; // +12% oil/filters/service baseline

  const roiSeries: RoiPoint[] = [];
  let breakEvenPoint: RoiPoint | null = null;
  let paybackMonths = 60;
  let solarCum = totalCostEgp;
  let dieselCum = dieselGensetCapex;

  roiSeries.push({
    month: 0,
    label: 'M0',
    year: 0,
    solarCumulative: Math.round(solarCum),
    dieselCumulative: Math.round(dieselCum),
    savingsCumulative: Math.round(dieselCum - solarCum),
  });

  for (let m = 1; m <= 60; m++) {
    const yearIdx = Math.floor((m - 1) / 12);
    const escalationFactor = Math.pow(1 + DIESEL_ESCALATION_RATE, yearIdx);
    const monthlySolarOpEx = annualSolarMaintenance / 12;
    const monthlyDieselOpEx = (annualDieselBaseCost * escalationFactor) / 12;

    const prevDiff = dieselCum - solarCum;
    solarCum += monthlySolarOpEx;
    dieselCum += monthlyDieselOpEx;
    const currDiff = dieselCum - solarCum;

    const point: RoiPoint = {
      month: m,
      label: `M${m}`,
      year: round2(m / 12),
      solarCumulative: Math.round(solarCum),
      dieselCumulative: Math.round(dieselCum),
      savingsCumulative: Math.round(currDiff),
    };
    roiSeries.push(point);

    if (breakEvenPoint === null && prevDiff < 0 && currDiff >= 0) {
      breakEvenPoint = point;
      paybackMonths = m;
    }
  }

  if (breakEvenPoint === null) {
    const avgAnnualNetSavings = annualDieselBaseCost - annualSolarMaintenance;
    paybackMonths =
      avgAnnualNetSavings > 0
        ? Math.min(120, Math.round(((totalCostEgp - dieselGensetCapex) / avgAnnualNetSavings) * 12))
        : 120;
  }

  const paybackYears = round2(paybackMonths / 12);
  const annualDieselCostEgp = Math.round(annualDieselBaseCost);
  const annualSolarSavingsEgp = Math.round(annualDieselBaseCost - annualSolarMaintenance);
  const fiveYearNetSavingsEgp = Math.round(dieselCum - solarCum);
  const annualCo2Kg = Math.round(annualDieselLiters * DIESEL_CO2_KG_PER_LITER);

  return {
    totalStaticM,
    frictionLossM,
    hazenWilliamsLossM,
    pipeCFactor,
    pipeDiameterMm,
    pipeVelocityMs,
    pipeVelocityWarning,
    pipeInfeasible,
    dischargeHeadM,
    tdhSubTotalM,
    tdhM,
    tdhFormula,
    peakPumpHours,
    designFlowM3Hr,
    hydraulicEnergyKwh,
    auxEnergyKwh,
    totalDailyEnergyKwh,
    ambientTempC,
    cellTempC,
    thermalDeratingKt,
    vmpHotFactor,
    vocColdFactor,
    copperResistivityAtTemp: Math.round(copperResistivityAtTemp * 100000) / 100000,
    requiredPvKw,
    rawPanelCount,
    panelCount,
    stringsCount,
    panelsPerString,
    arrayKw,
    arrayAreaM2,
    panelSpec,
    shaftKw,
    pumpKwRaw,
    pumpHpExact,
    pumpHp: pumpSize.hp,
    pumpKw: pumpSize.kw,
    vfdKw: vfdSpec.kw,
    vfdMarginRatio,
    vfdSpec,
    stringVmp,
    stringVmpHot,
    stringVoc,
    stringVocHot,
    stringVocCold,
    totalArrayCurrentA,
    cableAreaMm2,
    dcHomerunMeters,
    submersibleCableMeters,
    totalCableMeters,
    voltageDropPct,
    voltageDropWarning,
    mpptStatus,
    systemHealthScore,
    bom,
    totalCostEgp,
    costPerWattEgp,
    annualDieselLiters,
    annualDieselCostEgp,
    annualSolarSavingsEgp,
    annualCo2Kg,
    paybackMonths,
    paybackYears,
    fiveYearNetSavingsEgp,
    roiSeries,
    breakEvenPoint,
    validation,
  };
}
