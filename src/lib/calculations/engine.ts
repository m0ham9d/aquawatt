import { safeFinite } from '../../utils/security';
import type {
  BomItem,
  SafetyValidation,
  SizingInputs,
  SizingResult,
  ValidationLevel,
} from '../../types/solar';
import {
  AC_CABLE_PRICE_PER_M_EGP,
  CABLE_AMPACITY_A,
  CABLE_PRICE_PER_M_EGP,
  CABLE_SIZES_MM2,
  COMMERCIAL_PUMP_SIZES,
  COMMERCIAL_VFD_SIZES,
  DAYS_PER_YEAR,
  DIESEL_CO2_KG_PER_LITER,
  DIESEL_ESCALATION_RATE,
  DIESEL_GENSET_KW_PRICE_EGP,
  DIESEL_GENSET_PUMP_PRICE_FACTOR,
  DIESEL_LITERS_PER_KWH,
  DIESEL_MAINTENANCE_FACTOR,
  HP_PER_KW,
  MOTOR_EFF,
  PANEL_SPECS,
  PR_NON_THERMAL_FACTOR,
  REGION_PRESETS,
  SOLAR_MAINTENANCE_RATE,
  VFD_EFF,
} from './constants';
import { buildFinanceModel } from './roi';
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
  const performanceRatio = safeFinite(inputs.deratingFactor, 0.75, 0.55, 0.95);
  const dailyFlowM3 = safeFinite(inputs.dailyFlowM3, 120, 1, 2000);
  const staticHeadM = safeFinite(inputs.staticHeadM, 45, 5, 400);
  const drawdownM = safeFinite(inputs.drawdownM, 8, 0, 100);
  const frictionLossPct = safeFinite(inputs.frictionLossPct, 12, 0, 45);
  const pumpEfficiencyPct = safeFinite(inputs.pumpEfficiencyPct, 65, 30, 88);
  const cableRunM = safeFinite(inputs.cableRunM, 35, 5, 300);
  const surfaceCableRunM = safeFinite(inputs.surfaceCableRunM ?? 10, 10, 0, 500);
  const dieselPriceEgp =
    typeof inputs.dieselPriceEgp === 'number' &&
    Number.isFinite(inputs.dieselPriceEgp) &&
    inputs.dieselPriceEgp > 0
      ? Math.min(200, inputs.dieselPriceEgp)
      : 0;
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
  const recommendedPerformanceRatio = round2(
    safeFinite(thermalDeratingKt * PR_NON_THERMAL_FACTOR, 0.75, 0.55, 0.95)
  );
  const highPrNotice = performanceRatio > 0.80;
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

  const pipeVelocityWarning = pipeVelocityMs > 2.0;
  const pipeVelocityBlocker = pipeVelocityMs > 2.5;
  const hwLossInfeasible = Boolean(
    inputs.useHazenWilliams && hazenWilliamsLossM > Math.max(totalStaticM * 0.5, 40)
  );
  const pipeInfeasible = pipeVelocityBlocker || hwLossInfeasible;

  const tdhSubTotalM = round2(totalStaticM + frictionLossM);
  const rawTdhM = round2(tdhSubTotalM + dischargeHeadM);
  const tdhM = Number.isFinite(rawTdhM) ? Math.max(5, rawTdhM) : 60;
  const tdhExceedsLimit = tdhM > 600;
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

  // 2. PV Array sizing baseline:
  // PV_kW = (hydraulicEnergyKwh / (motorEff * vfdEff) + auxEnergyKwh) / (psh * performanceRatio)
  const requiredPvKw = round2(
    (hydraulicEnergyKwh / (MOTOR_EFF * VFD_EFF) + auxEnergyKwh) /
      Math.max(0.1, psh * performanceRatio)
  );
  const pvFormula = `(${hydraulicEnergyKwh.toFixed(2)} ÷ (${MOTOR_EFF.toFixed(2)} × ${VFD_EFF.toFixed(2)}) + ${auxEnergyKwh.toFixed(2)}) ÷ (${psh} × ${performanceRatio.toFixed(2)}) = ${requiredPvKw.toFixed(2)} kWp`;
  const rawPanelCount = Math.max(1, Math.ceil(requiredPvKw / (panelSpec.watt / 1000)));

  // 3. Pump & Motor Sizing (Shaft kW & HP = P_shaft * 1.34102) — never fall back silently
  const shaftKw = round2((designFlowM3Hr * tdhM) / (367 * effDecimal));
  const pumpHpExact = round2(shaftKw * HP_PER_KW);
  const pumpKwRaw = round2(shaftKw * 1.15);
  const maxCatalogPump = COMMERCIAL_PUMP_SIZES[COMMERCIAL_PUMP_SIZES.length - 1];
  const maxCatalogVfd = COMMERCIAL_VFD_SIZES[COMMERCIAL_VFD_SIZES.length - 1];

  const blockersEn: string[] = [];
  const blockersAr: string[] = [];

  if (pipeVelocityBlocker) {
    if (inputs.useHazenWilliams) {
      blockersEn.push(
        `Undersized ${pipeDiameterMm} mm pipe: velocity ${pipeVelocityMs.toFixed(2)} m/s (> 2.5 m/s) causes ${hazenWilliamsLossM.toFixed(1)} m friction loss — upsize pipe diameter.`
      );
      blockersAr.push(
        `قطر الماسورة (${pipeDiameterMm} مم) غير كافٍ: السرعة ${pipeVelocityMs.toFixed(2)} م/ث (> 2.5 م/ث) وتسبب فقد ${hazenWilliamsLossM.toFixed(1)} م — يجب تكبير القطر.`
      );
    } else {
      blockersEn.push(
        `Undersized ${pipeDiameterMm} mm pipe: flow velocity ${pipeVelocityMs.toFixed(2)} m/s exceeds 2.5 m/s limit — upsize pipe diameter.`
      );
      blockersAr.push(
        `قطر الماسورة (${pipeDiameterMm} مم) غير كافٍ: سرعة المياه ${pipeVelocityMs.toFixed(2)} م/ث تتجاوز حد 2.5 م/ث — يجب تكبير القطر.`
      );
    }
  }

  if (tdhExceedsLimit) {
    blockersEn.push(
      `Total Dynamic Head (${tdhM.toFixed(2)} m) exceeds the 600 m preliminary design limit — verify site elevations, pipe sizing, or multistage pumping stations.`
    );
    blockersAr.push(
      `الرفع الديناميكي الكلي (${tdhM.toFixed(2)} م) يتجاوز حد التصميم المبدئي (600 م) — يرجى مراجعة المناسيب وقطر المواسير أو تقسيم مراحل الضخ.`
    );
  }

  const matchedPump = COMMERCIAL_PUMP_SIZES.find((s) => s.kw >= pumpKwRaw) ?? null;
  if (!matchedPump) {
    blockersEn.push(
      `Required pump size (${pumpKwRaw.toFixed(2)} kW = 1.15 × ${shaftKw.toFixed(2)} kW shaft) is outside catalogue range (max ${maxCatalogPump.kw} kW / ${maxCatalogPump.hp} HP).`
    );
    blockersAr.push(
      `قدرة المضخة المطلوبة (${pumpKwRaw.toFixed(2)} كيلوواط = 1.15 × ${shaftKw.toFixed(2)} كيلوواط للعمود) خارج نطاق الكتالوج (الحد الأقصى ${maxCatalogPump.kw} كيلوواط / ${maxCatalogPump.hp} حصان).`
    );
  }

  // 4. VFD Solar Inverter (1.25x pump kW safety margin for motor inrush) — never fall back silently
  const vfdTargetKw = matchedPump ? matchedPump.kw * 1.25 : 0;
  const matchedVfd = matchedPump
    ? COMMERCIAL_VFD_SIZES.find((v) => v.kw >= vfdTargetKw) ?? null
    : null;
  if (matchedPump && !matchedVfd) {
    blockersEn.push(
      `Required VFD inverter size (${vfdTargetKw.toFixed(2)} kW = 1.25 × ${matchedPump.kw} kW pump) is outside catalogue range (max ${maxCatalogVfd.kw} kW).`
    );
    blockersAr.push(
      `قدرة العاكس المطلوبة (${vfdTargetKw.toFixed(2)} كيلوواط = 1.25 × ${matchedPump.kw} كيلوواط للمضخة) خارج نطاق الكتالوج (الحد الأقصى ${maxCatalogVfd.kw} كيلوواط).`
    );
  }

  const pumpSize = matchedPump ?? { hp: 0, kw: 0, priceEgp: 0 };
  const vfdSpec = matchedVfd ?? { kw: 0, priceEgp: 0, mpptMinV: 0, mpptMaxV: 0, maxVocV: 0 };
  const vfdMarginRatio =
    matchedPump && matchedVfd
      ? round2(matchedVfd.kw / Math.max(0.1, matchedPump.kw))
      : 0;

  // 5. Constraint-Based String Architecture using UNROUNDED thermal factors
  // Voc_cold = N_s * Voc * [1 + (T_min - 25) * Beta_Voc]
  // Vmp_hot  = N_s * Vmp * [1 + (T_cell - 25) * Beta_Vmp]
  // R(T_amb) = R_20 * [1 + 0.00393 * (T_amb - 20)]
  const vocColdFactorRaw = 1 + (minMorningTempC - 25) * panelSpec.betaVocPerC;
  const vocColdFactor = round2(vocColdFactorRaw);
  const vmpHotFactorRaw = Math.max(
    0.65,
    Math.min(1.15, 1 + (cellTempC - 25) * panelSpec.betaVmpPerC)
  );
  const vocHotFactorRaw = Math.max(
    0.65,
    Math.min(1.15, 1 + (cellTempC - 25) * panelSpec.betaVocPerC)
  );
  const vmpHotFactor = round2(vmpHotFactorRaw);

  const hotVmpPerModule = panelSpec.vmp * vmpHotFactorRaw;
  const coldVocPerModule = panelSpec.voc * vocColdFactorRaw;

  let stringsCount = 0;
  let panelsPerString = 0;
  let panelCount = 0;
  let stringVmp = 0;
  let stringVmpHot = 0;
  let stringVoc = 0;
  let stringVocHot = 0;
  let stringVocCold = 0;
  let totalArrayCurrentA = 0;
  let reducedMotorSpeedWarning = false;

  if (matchedPump && matchedVfd) {
    const nMin =
      hotVmpPerModule > 0 ? Math.ceil(matchedVfd.mpptMinV / hotVmpPerModule) : Number.POSITIVE_INFINITY;
    const nMaxVoc =
      coldVocPerModule > 0 ? Math.floor(matchedVfd.maxVocV / coldVocPerModule) : 0;
    const nMaxMppt =
      hotVmpPerModule > 0 ? Math.floor(matchedVfd.mpptMaxV / hotVmpPerModule) : 0;
    const nMax = Math.min(nMaxVoc, nMaxMppt);

    if (!Number.isFinite(nMin) || nMin < 1 || nMax < nMin) {
      blockersEn.push(
        `No valid series string length exists for ${panelSpec.watt}W modules (${ambientTempC}°C ambient / ${minMorningTempC}°C min) with ${matchedVfd.kw} kW VFD: required minimum ${Number.isFinite(nMin) ? nMin : '∞'} modules (MPPT min ${matchedVfd.mpptMinV} V) exceeds maximum ${nMax} modules (max Voc ${matchedVfd.maxVocV} V / MPPT max ${matchedVfd.mpptMaxV} V).`
      );
      blockersAr.push(
        `لا يوجد عدد صحيح من الألواح على التوالي يناسب ألواح ${panelSpec.watt} واط (حرارة ${ambientTempC}°م / صغرى ${minMorningTempC}°م) مع عاكس ${matchedVfd.kw} كيلوواط: الحد الأدنى ${Number.isFinite(nMin) ? nMin : '∞'} لوح يتجاوز الحد الأقصى ${nMax} لوح.`
      );
    } else {
      interface StringOption {
        n: number;
        s: number;
        total: number;
        hotVmp: number;
      }
      const options: StringOption[] = [];
      for (let n = nMin; n <= nMax; n++) {
        const s = Math.max(1, Math.ceil(rawPanelCount / n));
        options.push({ n, s, total: n * s, hotVmp: n * hotVmpPerModule });
      }
      const prefers540 = matchedVfd.mpptMaxV >= 540;
      const highSpeedOptions = prefers540 ? options.filter((o) => o.hotVmp >= 540) : options;
      const candidatePool = highSpeedOptions.length > 0 ? highSpeedOptions : options;
      candidatePool.sort((a, b) => a.total - b.total || b.hotVmp - a.hotVmp);
      const chosen = candidatePool[0];

      panelsPerString = chosen.n;
      stringsCount = chosen.s;
      panelCount = chosen.total;
      stringVmp = round2(panelsPerString * panelSpec.vmp);
      stringVmpHot = round2(stringVmp * vmpHotFactorRaw);
      stringVoc = round2(panelsPerString * panelSpec.voc);
      stringVocHot = round2(stringVoc * vocHotFactorRaw);
      stringVocCold = round2(stringVoc * vocColdFactorRaw);
      totalArrayCurrentA = round2(stringsCount * panelSpec.imp);

      if (prefers540 && highSpeedOptions.length === 0) {
        reducedMotorSpeedWarning = true;
      }
    }
  }

  const stringFeasible = blockersEn.length === 0;
  const arrayKw = round2((panelCount * panelSpec.watt) / 1000);
  const arrayAreaM2 = round2(panelCount * panelSpec.areaM2);

  // DC cable sizing: smallest size satisfying BOTH voltage drop <= 2.5% AND ampacity >= 1.25 * Isc * stringsCount
  const dcHomerunMeters = Math.round(cableRunM * 2);
  const dcCableRequiredAmpacityRaw = stringsCount > 0 ? 1.25 * panelSpec.isc * stringsCount : 0;
  const dcCableRequiredAmpacityA = round2(dcCableRequiredAmpacityRaw);
  let cableAreaMm2 = 0;
  let dcCableAmpacityA = 0;
  let voltageDropPct = 0;
  let dcCableFound = false;

  if (stringFeasible && stringsCount > 0 && stringVmpHot > 0) {
    let lastVd = 0;
    for (const area of CABLE_SIZES_MM2) {
      const ampacity = CABLE_AMPACITY_A[area] ?? 0;
      const vd =
        ((2 * cableRunM * copperResistivityAtTemp * totalArrayCurrentA) /
          (area * Math.max(1, stringVmpHot))) *
        100;
      lastVd = vd;
      if (vd <= 2.5 && ampacity >= dcCableRequiredAmpacityRaw) {
        cableAreaMm2 = area;
        dcCableAmpacityA = ampacity;
        voltageDropPct = round2(vd);
        dcCableFound = true;
        break;
      }
    }
    if (!dcCableFound) {
      const maxSize = CABLE_SIZES_MM2[CABLE_SIZES_MM2.length - 1];
      const maxAmpacity = CABLE_AMPACITY_A[maxSize] ?? 0;
      blockersEn.push(
        `No DC cable size up to ${maxSize} mm² (${maxAmpacity} A) satisfies both ampacity ≥ ${dcCableRequiredAmpacityA.toFixed(1)} A (1.25 × ${panelSpec.isc} A × ${stringsCount} strings) and ΔV ≤ 2.5% (at ${maxSize} mm²: ${lastVd.toFixed(2)}% over ${cableRunM} m run).`
      );
      blockersAr.push(
        `لا يوجد مقطع كابل DC حتى ${maxSize} مم² (${maxAmpacity} أمبير) يحقق سعة تيار ≥ ${dcCableRequiredAmpacityA.toFixed(1)} أمبير وهبوط جهد ≤ 2.5% (عند ${maxSize} مم²: ${lastVd.toFixed(2)}% لمسافة ${cableRunM} م).`
      );
    }
  }

  // Submersible 3-phase AC cable sizing (separate from DC)
  // Estimated motor current at 380 V, 3-phase, cosφ=0.85, η_motor=0.83 (estimate only — confirm with motor datasheet)
  const submersibleCableMeters = Math.round(staticHeadM + drawdownM + 5);
  const acCableMeters = Math.round(staticHeadM + drawdownM + 5 + surfaceCableRunM);
  const acMotorCurrentEstRaw =
    matchedPump ? (matchedPump.kw * 1000) / (1.732 * 380 * 0.85 * 0.83) : 0; // UNVERIFIED - confirm with datasheet
  const acMotorCurrentEstA = round2(acMotorCurrentEstRaw);
  const acCableRequiredAmpacityRaw = 1.25 * acMotorCurrentEstRaw;
  const acCableRequiredAmpacityA = round2(acCableRequiredAmpacityRaw);
  let acCableAreaMm2 = 0;
  let acCableAmpacityA = 0;
  let acVoltageDropPct = 0;
  let acCableFound = false;

  if (matchedPump && matchedVfd) {
    let lastAcVd = 0;
    for (const area of CABLE_SIZES_MM2) {
      const ampacity = CABLE_AMPACITY_A[area] ?? 0;
      const acVd =
        ((1.732 * acCableMeters * copperResistivityAtTemp * acMotorCurrentEstRaw) /
          (area * 380)) *
        100;
      lastAcVd = acVd;
      if (acVd <= 3.0 && ampacity >= acCableRequiredAmpacityRaw) {
        acCableAreaMm2 = area;
        acCableAmpacityA = ampacity;
        acVoltageDropPct = round2(acVd);
        acCableFound = true;
        break;
      }
    }
    if (!acCableFound) {
      const maxSize = CABLE_SIZES_MM2[CABLE_SIZES_MM2.length - 1];
      const maxAmpacity = CABLE_AMPACITY_A[maxSize] ?? 0;
      blockersEn.push(
        `No 3-phase AC submersible cable up to ${maxSize} mm² (${maxAmpacity} A) satisfies both ampacity ≥ ${acCableRequiredAmpacityA.toFixed(1)} A (1.25 × ${acMotorCurrentEstA.toFixed(1)} A est.) and ΔV ≤ 3.0% at 380 V (at ${maxSize} mm²: ${lastAcVd.toFixed(2)}% over ${acCableMeters} m).`
      );
      blockersAr.push(
        `لا يوجد كابل غاطس ثلاثي الطور حتى ${maxSize} مم² (${maxAmpacity} أمبير) يحقق سعة تيار ≥ ${acCableRequiredAmpacityA.toFixed(1)} أمبير وهبوط جهد ≤ 3.0% عند 380 فولت (عند ${maxSize} مم²: ${lastAcVd.toFixed(2)}% لمسافة ${acCableMeters} م).`
      );
    }
  }

  const feasible = blockersEn.length === 0;
  const voltageDropWarning = feasible && voltageDropPct > 2.5;
  const acVoltageDropWarning = feasible && acVoltageDropPct > 3.0;

  let mpptStatus: 'optimal' | 'low' | 'high' = 'optimal';
  if (!stringFeasible && matchedPump && matchedVfd) {
    mpptStatus = 'high';
  } else if (stringFeasible && matchedVfd) {
    if (stringVocCold > matchedVfd.maxVocV) {
      mpptStatus = 'high';
    } else if (stringVmpHot < matchedVfd.mpptMinV) {
      mpptStatus = 'low';
    }
  }

  // 6. Safety Validation & Health Score
  const warningsEn: string[] = [];
  const warningsAr: string[] = [];
  let level: ValidationLevel = 'optimal';
  let score = 98;

  if (hwLossInfeasible && !pipeVelocityBlocker) {
    level = 'critical';
    score -= 24;
    warningsEn.push(
      `Excessive friction loss in ${pipeDiameterMm} mm pipe: ${hazenWilliamsLossM.toFixed(1)} m (velocity ${pipeVelocityMs.toFixed(2)} m/s) — upsize pipe diameter.`
    );
    warningsAr.push(
      `فقد احتكاك مرتفع جداً في ماسورة ${pipeDiameterMm} مم: ${hazenWilliamsLossM.toFixed(1)} م (السرعة ${pipeVelocityMs.toFixed(2)} م/ث) — يجب تكبير القطر.`
    );
  } else if (pipeVelocityWarning && !pipeVelocityBlocker) {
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

  if (!feasible) {
    level = 'critical';
    score -= 40 * blockersEn.length;
    warningsEn.push(...blockersEn);
    warningsAr.push(...blockersAr);
  }

  if (reducedMotorSpeedWarning) {
    if (level === 'optimal') level = 'warning';
    score -= 8;
    warningsEn.push(
      `Hot-cell string Vmp (${stringVmpHot.toFixed(1)} V) is below 540 V target for a 380 V motor (~537 V DC nominal) — expect reduced motor speed at peak temperature.`
    );
    warningsAr.push(
      `جهد السلسلة الحراري (${stringVmpHot.toFixed(1)} فولت) أقل من 540 فولت المطلوبة لمحرك 380 فولت (~537 فولت DC) — يُتوقع انخفاض سرعة المحرك عند ذروة الحرارة.`
    );
  }

  if (feasible && mpptStatus === 'high') {
    level = 'critical';
    score -= 22;
    warningsEn.push(`Cold-morning string Voc (${stringVocCold} V) exceeds VFD limit (${vfdSpec.maxVocV} V).`);
    warningsAr.push(`جهد الدائرة المفتوحة (${stringVocCold} فولت) يتجاوز الحد الأقصى للعاكس (${vfdSpec.maxVocV} فولت).`);
  } else if (feasible && mpptStatus === 'low') {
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

  if (highPrNotice) {
    if (level === 'optimal') level = 'warning';
    score -= 4;
    warningsEn.push(
      `Array performance ratio (${performanceRatio.toFixed(2)}) is above 0.80: verify that soiling, mismatch, wiring, and temperature losses are not understated (typical default: 0.75).`
    );
    warningsAr.push(
      `نسبة أداء المصفوفة (${performanceRatio.toFixed(2)}) أعلى من 0.80: تحقق من عدم التقليل من فواقد الغبار والتطابق والكابلات والحرارة (القيمة الافتراضية الموصى بها: 0.75).`
    );
  }

  const systemHealthScore = Math.max(feasible ? 40 : 10, Math.min(98, score));

  const warningTitleEn = pipeInfeasible
    ? 'Critical: Undersized Pipe (High Velocity)'
    : pipeVelocityWarning
    ? `Warning: High Pipe Velocity (${pipeVelocityMs.toFixed(2)} m/s)`
    : reducedMotorSpeedWarning
    ? `Warning: Reduced Motor Speed (Vmp_hot ${stringVmpHot.toFixed(0)}V < 540V)`
    : mpptStatus === 'low'
    ? `Warning: Low Hot-Cell MPPT Vmp (${stringVmpHot.toFixed(0)}V)`
    : voltageDropWarning
    ? `Warning: DC Voltage Drop > 2.5% (${ambientTempC}°C)`
    : tdhM >= 130
    ? 'Warning: High Dynamic Head (TDH)'
    : highPrNotice && (inputs.useHazenWilliams || frictionLossPct <= 20)
    ? `Notice: High Array Performance Ratio (${performanceRatio.toFixed(2)} > 0.80)`
    : 'Warning: Review Pipe Friction Loss';

  const warningTitleAr = pipeInfeasible
    ? 'حرج: قطر ماسورة غير كافٍ (سرعة عالية)'
    : pipeVelocityWarning
    ? `تنبيه: سرعة مياه مرتفعة (${pipeVelocityMs.toFixed(2)} م/ث)`
    : reducedMotorSpeedWarning
    ? `تنبيه: سرعة محرك منخفضة (Vmp_hot ${stringVmpHot.toFixed(0)}V < 540V)`
    : mpptStatus === 'low'
    ? `تنبيه: جهد MPPT منخفض حرارياً (${stringVmpHot.toFixed(0)}V)`
    : voltageDropWarning
    ? `تنبيه: هبوط جهد DC أعلى من 2.5% (${ambientTempC}°م)`
    : tdhM >= 130
    ? 'تنبيه: رفع ديناميكي مرتفع (TDH)'
    : highPrNotice && (inputs.useHazenWilliams || frictionLossPct <= 20)
    ? `تنبيه: نسبة أداء مصفوفة مرتفعة (${performanceRatio.toFixed(2)} > 0.80)`
    : 'تنبيه: راجع فواقد احتكاك المواسير';

  const validation: SafetyValidation =
    level === 'critical'
      ? {
          level,
          titleEn: pipeInfeasible
            ? `Action Required: Undersized ${pipeDiameterMm} mm Pipe`
            : tdhExceedsLimit
            ? `Action Required: TDH Exceeds 600 m (${tdhM.toFixed(1)} m)`
            : !feasible
            ? 'Infeasible Design: Action Required'
            : 'Action Required: Check Voltage Window',
          titleAr: pipeInfeasible
            ? `يتطلب مراجعة: قطر الماسورة ${pipeDiameterMm} مم صغير جداً`
            : tdhExceedsLimit
            ? `يتطلب مراجعة: الرفع الكلي يتجاوز 600 م (${tdhM.toFixed(1)} م)`
            : !feasible
            ? 'تصميم غير ممكن: يتطلب تعديل'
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
          detailEn: `Preliminary design estimate: MPPT window (${cellTempC}°C cell), pump margin, pipe velocity, and DC voltage drop (${ambientTempC}°C) are within modeled bounds.`,
          detailAr: `تقدير تصميمي مبدئي: نطاق MPPT (${cellTempC}°م خلية) وقدرة المضخة وسرعة المواسير وهبوط الجهد (${ambientTempC}°م) ضمن الحدود المحسوبة.`,
          warningsEn,
          warningsAr,
        };

  // 7. Bill of Materials (BOM) — 100% consistent with combiner-to-VFD homerun topology
  // Do NOT multiply main DC homerun distance by stringsCount (combiner aggregates strings into 1 +/- pair).
  const mountingUnitCost = Math.round(panelSpec.watt * 2.45);
  const combinerCost = feasible ? 6500 + stringsCount * 3200 : 0;
  const totalCableMeters = feasible ? dcHomerunMeters + acCableMeters : 0;
  const dcCableUnitPrice = CABLE_PRICE_PER_M_EGP[cableAreaMm2] ?? 0;
  const acCableUnitPrice = AC_CABLE_PRICE_PER_M_EGP[acCableAreaMm2] ?? 0;
  const installAndEarthingCost = feasible
    ? Math.round(14000 + panelCount * 650 + pumpSize.kw * 1200)
    : 0;

  const rawBom: BomItem[] = [
    {
      id: 'pv-modules',
      category: 'pv',
      nameEn: `Mono Half-Cut Solar Modules (${panelSpec.watt}W)`,
      nameAr: `ألواح شمسية أحادية البلورة (${panelSpec.watt} واط)`,
      specEn:
        panelCount > 0
          ? `${stringsCount} ${stringsCount === 1 ? 'String' : 'Strings'} × ${panelsPerString} Panels · ${arrayKw.toFixed(2)} kWp · Vmp ${panelSpec.vmp}V`
          : 'No valid string configuration for selected module/inverter',
      specAr:
        panelCount > 0
          ? `${stringsCount} ${stringsCount === 1 ? 'مصفوفة' : 'مصفوفات'} × ${panelsPerString} لوح · ${arrayKw.toFixed(2)} كيلوواط · ${panelSpec.vmp} فولت`
          : 'لا يوجد توزيع سلاسل صالح للوح والعاكس المحددين',
      qty: panelCount,
      unitEn: 'pcs',
      unitAr: 'لوح',
      unitPriceEgp: panelCount > 0 ? panelSpec.unitPriceEgp : 0,
      totalPriceEgp: panelCount * panelSpec.unitPriceEgp,
    },
    {
      id: 'submersible-pump',
      category: 'pumping',
      nameEn: matchedPump
        ? `Submersible Solar Pump & Motor (${pumpSize.hp} HP)`
        : 'Submersible Solar Pump & Motor (Outside Catalogue Range)',
      nameAr: matchedPump
        ? `مضخة غاطسة شمسية مع محرك (${pumpSize.hp} حصان)`
        : 'مضخة غاطسة شمسية مع محرك (خارج نطاق الكتالوج)',
      specEn: matchedPump
        ? `${pumpSize.kw} kW · ${tdhM.toFixed(1)} m TDH · ${designFlowM3Hr.toFixed(1)} m³/h duty`
        : `Outside catalogue range — ${pumpKwRaw.toFixed(2)} kW required (max ${maxCatalogPump.kw} kW)`,
      specAr: matchedPump
        ? `${pumpSize.kw} كيلوواط · رفع ${tdhM.toFixed(1)} م · تدفق ${designFlowM3Hr.toFixed(1)} م³/س`
        : `خارج نطاق الكتالوج — المطلوب ${pumpKwRaw.toFixed(2)} كيلوواط (الحد الأقصى ${maxCatalogPump.kw} كيلوواط)`,
      qty: matchedPump ? 1 : 0,
      unitEn: 'set',
      unitAr: 'طقم',
      unitPriceEgp: matchedPump ? pumpSize.priceEgp : 0,
      totalPriceEgp: matchedPump ? pumpSize.priceEgp : 0,
    },
    {
      id: 'vfd-inverter',
      category: 'inverter',
      nameEn: matchedVfd
        ? `Solar Pumping VFD Inverter (${vfdSpec.kw} kW)`
        : 'Solar Pumping VFD Inverter (Outside Catalogue Range)',
      nameAr: matchedVfd
        ? `عاكس مضخة شمسية VFD (${vfdSpec.kw} كيلوواط)`
        : 'عاكس مضخة شمسية VFD (خارج نطاق الكتالوج)',
      specEn: matchedVfd
        ? `MPPT ${vfdSpec.mpptMinV}–${vfdSpec.mpptMaxV}V DC · Max Voc ${vfdSpec.maxVocV}V · ${vfdMarginRatio.toFixed(2)}× margin`
        : matchedPump
        ? `Outside catalogue range — ${vfdTargetKw.toFixed(2)} kW required (max ${maxCatalogVfd.kw} kW)`
        : 'Requires valid pump selection',
      specAr: matchedVfd
        ? `MPPT ${vfdSpec.mpptMinV}–${vfdSpec.mpptMaxV} فولت · أقصى جهد ${vfdSpec.maxVocV} فولت · معامل ${vfdMarginRatio.toFixed(2)}×`
        : matchedPump
        ? `خارج نطاق الكتالوج — المطلوب ${vfdTargetKw.toFixed(2)} كيلوواط (الحد الأقصى ${maxCatalogVfd.kw} كيلوواط)`
        : 'يتطلب اختيار مضخة صالحة أولاً',
      qty: matchedVfd ? 1 : 0,
      unitEn: 'unit',
      unitAr: 'وحدة',
      unitPriceEgp: matchedVfd ? vfdSpec.priceEgp : 0,
      totalPriceEgp: matchedVfd ? vfdSpec.priceEgp : 0,
    },
    {
      id: 'mounting-structure',
      category: 'structure',
      nameEn: 'Hot-Dip Galvanized Ground Structure',
      nameAr: 'هياكل تثبيت أرضية مجلفنة على الساخن',
      specEn:
        panelCount > 0
          ? `Wind-rated 130 km/h · Fixed tilt for ${panelCount} modules (${arrayAreaM2} m²)`
          : 'No valid string configuration',
      specAr:
        panelCount > 0
          ? `مقاوم للرياح 130 كم/س · ميل ثابت لعدد ${panelCount} لوح (${arrayAreaM2} م²)`
          : 'لا يوجد توزيع سلاسل صالح',
      qty: panelCount,
      unitEn: 'slot',
      unitAr: 'قاعدة',
      unitPriceEgp: panelCount > 0 ? mountingUnitCost : 0,
      totalPriceEgp: panelCount * mountingUnitCost,
    },
    {
      id: 'dc-combiner',
      category: 'protection',
      nameEn: `DC Combiner Box & Surge Protection (${stringsCount}-in / 1-out)`,
      nameAr: `لوحة تجميع وحماية DC (${stringsCount} مدخل / 1 مخرج)`,
      specEn: !feasible
        ? 'Pending feasible design configuration'
        : stringsCount > 1
        ? `1000V DC Breaker · Type II SPD · gPV Fuses (${stringsCount}× string leads incl.)`
        : `1000V DC Breaker · Type II SPD · gPV String Fuses`,
      specAr: !feasible
        ? 'بانتظار تصميم ممكن'
        : stringsCount > 1
        ? `قاطع 1000 فولت DC · مانع صواعق Type II · فيوزات gPV (تشمل توصيلات ${stringsCount} سلاسل)`
        : `قاطع 1000 فولت DC · مانع صواعق Type II · فيوزات gPV`,
      qty: feasible ? 1 : 0,
      unitEn: 'box',
      unitAr: 'لوحة',
      unitPriceEgp: combinerCost,
      totalPriceEgp: combinerCost,
    },
    {
      id: 'dc-cable',
      category: 'cabling',
      nameEn: dcCableFound
        ? `UV Solar DC Copper Cable (${cableAreaMm2} mm²)`
        : 'UV Solar DC Copper Cable (No Valid Size)',
      nameAr: dcCableFound
        ? `كابل طاقة شمسية DC نحاس (${cableAreaMm2} مم²)`
        : 'كابل طاقة شمسية DC نحاس (لا يوجد مقاس صالح)',
      specEn: dcCableFound
        ? `${cableRunM}m × 2 homerun (${dcHomerunMeters}m) · ${dcCableAmpacityA}A cap. ≥ ${dcCableRequiredAmpacityA.toFixed(1)}A · ${voltageDropPct.toFixed(2)}% ΔV @ ${ambientTempC}°C`
        : 'No DC cable satisfies both ampacity and ≤ 2.5% ΔV',
      specAr: dcCableFound
        ? `${cableRunM}م × 2 رئيسي (${dcHomerunMeters}م) · سعة ${dcCableAmpacityA} أمبير ≥ ${dcCableRequiredAmpacityA.toFixed(1)} أمبير · هبوط ${voltageDropPct.toFixed(2)}% عند ${ambientTempC}°م`
        : 'لا يوجد كابل DC يحقق سعة التيار وهبوط جهد ≤ 2.5%',
      qty: dcCableFound && feasible ? dcHomerunMeters : 0,
      unitEn: 'm',
      unitAr: 'م',
      unitPriceEgp: dcCableFound && feasible ? dcCableUnitPrice : 0,
      totalPriceEgp: dcCableFound && feasible ? dcHomerunMeters * dcCableUnitPrice : 0,
    },
    {
      id: 'ac-cable',
      category: 'cabling',
      nameEn: acCableFound
        ? `Submersible 3-Ph AC Cable, 3/4-core (${acCableAreaMm2} mm²)`
        : 'Submersible 3-Ph AC Cable, 3/4-core (No Valid Size)',
      nameAr: acCableFound
        ? `كابل غاطس ثلاثي الطور AC، 3/4 طرف (${acCableAreaMm2} مم²)`
        : 'كابل غاطس ثلاثي الطور AC، 3/4 طرف (لا يوجد مقاس صالح)',
      specEn: acCableFound
        ? `${submersibleCableMeters}m drop + ${Math.round(surfaceCableRunM)}m surface (${acCableMeters}m) · I≈${acMotorCurrentEstA.toFixed(1)}A est. · ${acVoltageDropPct.toFixed(2)}% ΔV @ 380V · Price UNVERIFIED`
        : 'No AC cable satisfies both ampacity and ≤ 3.0% ΔV @ 380V',
      specAr: acCableFound
        ? `${submersibleCableMeters}م بئر + ${Math.round(surfaceCableRunM)}م سطحي (${acCableMeters}م) · تيار تقديري ${acMotorCurrentEstA.toFixed(1)} أمبير · هبوط ${acVoltageDropPct.toFixed(2)}% · السعر غير مؤكد`
        : 'لا يوجد كابل AC يحقق سعة التيار وهبوط جهد ≤ 3.0%',
      qty: acCableFound && feasible ? acCableMeters : 0,
      unitEn: 'm',
      unitAr: 'م',
      unitPriceEgp: acCableFound && feasible ? acCableUnitPrice : 0,
      totalPriceEgp: acCableFound && feasible ? acCableMeters * acCableUnitPrice : 0,
    },
    {
      id: 'earthing-installation',
      category: 'services',
      nameEn: 'Earthing Kit, Wellhead Fittings & Commissioning',
      nameAr: 'منظومة التأريض ومستلزمات البئر والتركيب',
      specEn: feasible
        ? 'Copper rod grid, non-return valve, dry-run float sensor & testing'
        : 'Pending feasible design configuration',
      specAr: feasible
        ? 'أقطاب تأريض، صمام عدم رجوع، حساس جفاف وتشغيل تجريبي'
        : 'بانتظار تصميم ممكن',
      qty: feasible ? 1 : 0,
      unitEn: 'lot',
      unitAr: 'مجموعة',
      unitPriceEgp: installAndEarthingCost,
      totalPriceEgp: installAndEarthingCost,
    },
  ];

  const bom: BomItem[] = rawBom.map((item) => {
    const rawOverride = bomUnitOverrides[item.id];
    // Ignore legacy 'dc-submersible-cable' key safely so old saved overrides never crash.
    const override =
      typeof rawOverride === 'number' && Number.isFinite(rawOverride) && rawOverride >= 0
        ? rawOverride
        : undefined;
    if (override !== undefined) {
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
  const costPerWattEgp = arrayKw > 0 ? round2(totalCostEgp / (arrayKw * 1000)) : 0;

  // 8. Unified Finance Model: Solar vs New Diesel Genset (0.28 L/kWh, 8%/yr diesel escalation)
  const annualDieselLiters = Math.round(
    shaftKw * peakPumpHours * DAYS_PER_YEAR * DIESEL_LITERS_PER_KWH
  );
  const year1DieselFuelCost = annualDieselLiters * dieselPriceEgp;
  const dieselGensetCapex =
    feasible && totalCostEgp > 0
      ? Math.round(pumpSize.kw * DIESEL_GENSET_KW_PRICE_EGP + pumpSize.priceEgp * DIESEL_GENSET_PUMP_PRICE_FACTOR)
      : 0;
  const finance = buildFinanceModel({
    solarCapexEgp: totalCostEgp,
    dieselGensetCapexEgp: dieselGensetCapex,
    annualDieselFuelCostEgp: year1DieselFuelCost,
    dieselPriceEgp,
    escalationRate: DIESEL_ESCALATION_RATE,
    solarMaintenanceRate: SOLAR_MAINTENANCE_RATE,
    dieselMaintenanceFactor: DIESEL_MAINTENANCE_FACTOR,
  });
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
    tdhExceedsLimit,
    tdhFormula,
    peakPumpHours,
    designFlowM3Hr,
    hydraulicEnergyKwh,
    auxEnergyKwh,
    totalDailyEnergyKwh,
    ambientTempC,
    cellTempC,
    thermalDeratingKt,
    recommendedPerformanceRatio,
    highPrNotice,
    motorEff: MOTOR_EFF,
    vfdEff: VFD_EFF,
    vmpHotFactor,
    vocColdFactor,
    copperResistivityAtTemp: Math.round(copperResistivityAtTemp * 100000) / 100000,
    requiredPvKw,
    pvFormula,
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
    dcCableAmpacityA,
    dcCableRequiredAmpacityA,
    dcHomerunMeters,
    submersibleCableMeters,
    surfaceCableRunM,
    acMotorCurrentEstA,
    acCableRequiredAmpacityA,
    acCableAreaMm2,
    acCableAmpacityA,
    acCableMeters,
    acVoltageDropPct,
    acVoltageDropWarning,
    totalCableMeters,
    voltageDropPct,
    voltageDropWarning,
    mpptStatus,
    systemHealthScore,
    bom,
    totalCostEgp,
    costPerWattEgp,
    financeApplicable: finance.financeApplicable,
    dieselGensetCapexEgp: dieselGensetCapex,
    solarMaintenanceRate: SOLAR_MAINTENANCE_RATE,
    dieselMaintenanceFactor: DIESEL_MAINTENANCE_FACTOR,
    dieselEscalationRate: DIESEL_ESCALATION_RATE,
    annualDieselLiters,
    annualDieselCostEgp: finance.annualDieselCostEgp,
    annualSolarSavingsEgp: finance.annualSolarSavingsEgp,
    annualCo2Kg,
    paybackStatus: finance.paybackStatus,
    paybackMonths: finance.paybackMonths,
    paybackYears: finance.paybackYears,
    fiveYearNetSavingsEgp: finance.fiveYearNetSavingsEgp,
    irrPct: finance.irrPct,
    annualCashFlows10Yr: finance.annualCashFlows10Yr,
    roiSeries: finance.roiSeries,
    breakEvenPoint: finance.breakEvenPoint,
    feasible,
    blockersEn,
    blockersAr,
    validation,
  };
}
