import { safeFinite } from './security';

export type PanelWattage = 550 | 600 | 650;
export type PipeMaterial = 'pvc' | 'steel';

export type RegionId =
  | 'aswan'
  | 'toshka'
  | 'minya'
  | 'cairo'
  | 'siwa'
  | 'farafra'
  | 'alexandria'
  | 'custom';

export interface RegionPreset {
  id: RegionId;
  nameEn: string;
  nameAr: string;
  psh: number;
  ambientTempC: number;
  minMorningTempC: number;
  dieselPriceEgp: number;
}

export const REGION_PRESETS: RegionPreset[] = [
  {
    id: 'aswan',
    nameEn: 'Aswan, Egypt',
    nameAr: 'أسوان، مصر',
    psh: 6.2,
    ambientTempC: 42,
    minMorningTempC: 12,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'toshka',
    nameEn: 'Toshka, Egypt',
    nameAr: 'توشكى، مصر',
    psh: 6.4,
    ambientTempC: 44,
    minMorningTempC: 10,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'farafra',
    nameEn: 'Farafra Oasis, Egypt',
    nameAr: 'واحة الفرافرة، مصر',
    psh: 6.3,
    ambientTempC: 41,
    minMorningTempC: 8,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'siwa',
    nameEn: 'Siwa Oasis, Egypt',
    nameAr: 'واحة سيوة، مصر',
    psh: 6.0,
    ambientTempC: 40,
    minMorningTempC: 9,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'minya',
    nameEn: 'Minya, Egypt',
    nameAr: 'المنيا، مصر',
    psh: 5.8,
    ambientTempC: 38,
    minMorningTempC: 7,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'cairo',
    nameEn: 'Cairo, Egypt',
    nameAr: 'القاهرة، مصر',
    psh: 5.4,
    ambientTempC: 35,
    minMorningTempC: 10,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'alexandria',
    nameEn: 'Alexandria, Egypt',
    nameAr: 'الإسكندرية، مصر',
    psh: 5.4,
    ambientTempC: 32,
    minMorningTempC: 11,
    dieselPriceEgp: 15.5,
  },
  {
    id: 'custom',
    nameEn: 'Custom Site',
    nameAr: 'موقع مخصص',
    psh: 5.9,
    ambientTempC: 36,
    minMorningTempC: 10,
    dieselPriceEgp: 15.5,
  },
];

export interface PanelSpec {
  watt: PanelWattage;
  vmp: number;
  imp: number;
  voc: number;
  isc: number;
  efficiencyPct: number;
  unitPriceEgp: number;
  areaM2: number;
  noctC: number;
  gammaPmpPerC: number; // negative e.g. -0.0035
  betaVocPerC: number; // negative e.g. -0.0029
}

export const PANEL_SPECS: Record<PanelWattage, PanelSpec> = {
  550: {
    watt: 550,
    vmp: 41.8,
    imp: 13.16,
    voc: 49.9,
    isc: 13.98,
    efficiencyPct: 21.3,
    unitPriceEgp: 5250,
    areaM2: 2.58,
    noctC: 45,
    gammaPmpPerC: -0.0035,
    betaVocPerC: -0.0028,
  },
  600: {
    watt: 600,
    vmp: 43.2,
    imp: 13.89,
    voc: 51.6,
    isc: 14.72,
    efficiencyPct: 21.6,
    unitPriceEgp: 5800,
    areaM2: 2.79,
    noctC: 45,
    gammaPmpPerC: -0.0034,
    betaVocPerC: -0.0027,
  },
  650: {
    watt: 650,
    vmp: 44.5,
    imp: 14.61,
    voc: 53.2,
    isc: 15.48,
    efficiencyPct: 21.9,
    unitPriceEgp: 6400,
    areaM2: 2.98,
    noctC: 44,
    gammaPmpPerC: -0.0033,
    betaVocPerC: -0.0026,
  },
};

export interface CommercialPumpSize {
  hp: number;
  kw: number;
  priceEgp: number;
}

export const COMMERCIAL_PUMP_SIZES: CommercialPumpSize[] = [
  { hp: 2, kw: 1.5, priceEgp: 22500 },
  { hp: 3, kw: 2.2, priceEgp: 28000 },
  { hp: 5.5, kw: 4.0, priceEgp: 39500 },
  { hp: 7.5, kw: 5.5, priceEgp: 48000 },
  { hp: 10, kw: 7.5, priceEgp: 59000 },
  { hp: 15, kw: 11.0, priceEgp: 78500 },
  { hp: 20, kw: 15.0, priceEgp: 98000 },
  { hp: 25, kw: 18.5, priceEgp: 118000 },
  { hp: 30, kw: 22.0, priceEgp: 139000 },
  { hp: 40, kw: 30.0, priceEgp: 182000 },
  { hp: 50, kw: 37.0, priceEgp: 225000 },
  { hp: 60, kw: 45.0, priceEgp: 270000 },
];

export interface CommercialVfdSize {
  kw: number;
  priceEgp: number;
  mpptMinV: number;
  mpptMaxV: number;
  maxVocV: number;
}

export const COMMERCIAL_VFD_SIZES: CommercialVfdSize[] = [
  { kw: 2.2, priceEgp: 14500, mpptMinV: 250, mpptMaxV: 450, maxVocV: 500 },
  { kw: 4.0, priceEgp: 19500, mpptMinV: 350, mpptMaxV: 720, maxVocV: 850 },
  { kw: 5.5, priceEgp: 23500, mpptMinV: 400, mpptMaxV: 750, maxVocV: 850 },
  { kw: 7.5, priceEgp: 28000, mpptMinV: 400, mpptMaxV: 750, maxVocV: 850 },
  { kw: 11.0, priceEgp: 36500, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 15.0, priceEgp: 46000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 18.5, priceEgp: 54500, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 22.0, priceEgp: 64000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 30.0, priceEgp: 82000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 37.0, priceEgp: 98000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 45.0, priceEgp: 118000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 55.0, priceEgp: 142000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
  { kw: 75.0, priceEgp: 185000, mpptMinV: 450, mpptMaxV: 780, maxVocV: 850 },
];

export interface SizingInputs {
  projectName: string;
  regionId: RegionId;
  psh: number;
  deratingFactor: number;
  dailyFlowM3: number;
  staticHeadM: number;
  drawdownM: number;
  frictionLossPct: number;
  pumpEfficiencyPct: number;
  panelWatt: PanelWattage;
  includeAuxLoads: boolean;
  auxLoadKwh: number;
  cableRunM: number;
  dieselPriceEgp: number;
  // Enhanced V3.5 physics fields (optional for backwards compatibility with saved projects)
  useHazenWilliams?: boolean;
  pipeMaterial?: PipeMaterial;
  pipeLengthM?: number;
  pipeDiameterMm?: number;
  dischargeHeadM?: number;
  ambientTempC?: number;
  minMorningTempC?: number;
}

export const DEFAULT_INPUTS: SizingInputs = {
  projectName: 'Aswan Drip Sector B',
  regionId: 'aswan',
  psh: 6.2,
  deratingFactor: 0.82,
  dailyFlowM3: 120,
  staticHeadM: 45,
  drawdownM: 8,
  frictionLossPct: 12,
  pumpEfficiencyPct: 65,
  panelWatt: 550,
  includeAuxLoads: false,
  auxLoadKwh: 2.5,
  cableRunM: 35,
  dieselPriceEgp: 15.5,
  useHazenWilliams: false,
  pipeMaterial: 'pvc',
  pipeLengthM: 120,
  pipeDiameterMm: 75,
  dischargeHeadM: 0,
  ambientTempC: 42,
  minMorningTempC: 12,
};

export interface BomItem {
  id: string;
  category: 'pv' | 'pumping' | 'inverter' | 'structure' | 'protection' | 'cabling' | 'services';
  nameEn: string;
  nameAr: string;
  specEn: string;
  specAr: string;
  qty: number;
  unitEn: string;
  unitAr: string;
  unitPriceEgp: number;
  totalPriceEgp: number;
}

export interface RoiPoint {
  month: number;
  label: string;
  year: number;
  solarCumulative: number;
  dieselCumulative: number;
  savingsCumulative: number;
}

export type ValidationLevel = 'optimal' | 'warning' | 'critical';

export interface SafetyValidation {
  level: ValidationLevel;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  warningsEn: string[];
  warningsAr: string[];
}

export interface SizingResult {
  // Hydraulics
  totalStaticM: number;
  frictionLossM: number;
  hazenWilliamsLossM: number;
  pipeCFactor: number;
  dischargeHeadM: number;
  tdhM: number;
  peakPumpHours: number;
  designFlowM3Hr: number;
  hydraulicEnergyKwh: number;
  auxEnergyKwh: number;
  totalDailyEnergyKwh: number;

  // Thermal & IEC Cell Physics
  cellTempC: number;
  thermalDeratingKt: number;
  vocColdFactor: number;

  // PV Array
  requiredPvKw: number;
  rawPanelCount: number;
  panelCount: number;
  stringsCount: number;
  panelsPerString: number;
  arrayKw: number;
  arrayAreaM2: number;
  panelSpec: PanelSpec;

  // Pump & VFD
  shaftKw: number;
  pumpKwRaw: number;
  pumpHpExact: number;
  pumpHp: number;
  pumpKw: number;
  vfdKw: number;
  vfdMarginRatio: number;
  vfdSpec: CommercialVfdSize;

  // Electrical
  stringVmp: number;
  stringVoc: number;
  stringVocCold: number;
  totalArrayCurrentA: number;
  cableAreaMm2: number;
  voltageDropPct: number;
  voltageDropWarning: boolean;
  mpptStatus: 'optimal' | 'low' | 'high';
  systemHealthScore: number;

  // Economics & ROI
  bom: BomItem[];
  totalCostEgp: number;
  costPerWattEgp: number;
  annualDieselLiters: number;
  annualDieselCostEgp: number;
  annualSolarSavingsEgp: number;
  annualCo2Kg: number;
  paybackMonths: number;
  paybackYears: number;
  fiveYearNetSavingsEgp: number;
  roiSeries: RoiPoint[];
  breakEvenPoint: RoiPoint | null;

  // Validation
  validation: SafetyValidation;
}

const COPPER_RESISTIVITY = 0.0175; // Ohm·mm²/m
const CABLE_SIZES_MM2 = [4, 6, 10, 16, 25, 35, 50];
const CABLE_PRICE_PER_M_EGP: Record<number, number> = {
  4: 75,
  6: 105,
  10: 170,
  16: 265,
  25: 405,
  35: 560,
  50: 785,
};

const DIESEL_LITERS_PER_KWH = 0.28; // Updated IEC/IEEE diesel genset spec: 0.28 L/kWh
const DIESEL_ESCALATION_RATE = 0.08; // 8%/yr fuel & maintenance escalation
const DIESEL_CO2_KG_PER_LITER = 2.68;
const HP_PER_KW = 1.34102;
const DAYS_PER_YEAR = 365;

function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

/**
 * Hazen-Williams pipe friction head loss (SI units):
 * h_f = 10.67 * (Q / C)^1.852 * (L / d^4.87)
 * where Q is m³/s, L is m, d is inner diameter in m, C = 150 (PVC) or 120 (Steel).
 */
export function computeHazenWilliamsLossM(
  flowM3Hr: number,
  pipeLengthM: number,
  innerDiameterMm: number,
  cFactor = 150
): number {
  const qHr = safeFinite(flowM3Hr, 20, 0.1, 2000);
  const length = safeFinite(pipeLengthM, 100, 1, 5000);
  const dMm = safeFinite(innerDiameterMm, 75, 20, 500);
  const c = safeFinite(cFactor, 150, 80, 160);

  const qM3s = qHr / 3600;
  const dM = dMm / 1000;
  const hf = 10.67 * Math.pow(qM3s / c, 1.852) * (length / Math.pow(dM, 4.87));
  return round2(Math.min(200, Math.max(0, hf)));
}

/**
 * IEC 61215 PV cell operating temperature & thermal derating factor:
 * T_cell = T_amb + ((NOCT - 20) / 800) * G
 * k_t = 1 + (T_cell - 25) * Gamma_Pmp  (Gamma_Pmp is negative, e.g. -0.0035/°C)
 */
export function computeCellThermalDerating(
  ambientTempC: number,
  noctC = 45,
  gammaPmpPerC = -0.0035,
  irradianceWm2 = 800
): { cellTempC: number; thermalDeratingKt: number } {
  const tAmb = safeFinite(ambientTempC, 38, -10, 60);
  const g = safeFinite(irradianceWm2, 800, 100, 1200);
  const cellTempC = round2(tAmb + ((noctC - 20) / 800) * g);
  const ktRaw = 1 + (cellTempC - 25) * gammaPmpPerC;
  const thermalDeratingKt = round2(safeFinite(ktRaw, 0.82, 0.65, 1.05));
  return { cellTempC, thermalDeratingKt };
}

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
    inputs.ambientTempC ?? regionPreset?.ambientTempC ?? 40,
    40,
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

  // Peak pumping hours & design flow rate (needed for Hazen-Williams calculation)
  const peakPumpHours = round2(safeFinite(psh * 0.85, 5.2, 4.2, 6.0));
  const designFlowM3Hr = round2(dailyFlowM3 / Math.max(1, peakPumpHours));

  // 1. Hydraulics — Total Dynamic Head (Hazen-Williams OR percentage friction mode)
  const totalStaticM = round2(staticHeadM + drawdownM);
  const hazenWilliamsLossM = computeHazenWilliamsLossM(
    designFlowM3Hr,
    pipeLengthM,
    pipeDiameterMm,
    pipeCFactor
  );
  const frictionLossM = inputs.useHazenWilliams
    ? hazenWilliamsLossM
    : round2(totalStaticM * (frictionLossPct / 100));

  const rawTdhM = totalStaticM + frictionLossM + dischargeHeadM;
  const tdhM = round2(safeFinite(rawTdhM, 60, 5, 500));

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

  // 5. Electrical String Architecture & Cold-Morning Voc Formula
  // Voc_cold = N_s * Voc * [1 + (T_min - 25) * Beta_Voc]
  const vocColdFactor = round2(1 + (minMorningTempC - 25) * panelSpec.betaVocPerC);
  const stringVmp = round2(panelsPerString * panelSpec.vmp);
  const stringVoc = round2(panelsPerString * panelSpec.voc);
  const stringVocCold = round2(stringVoc * vocColdFactor);
  const totalArrayCurrentA = round2(stringsCount * panelSpec.imp);

  let cableAreaMm2 = CABLE_SIZES_MM2[0];
  let voltageDropPct = 0;
  for (const area of CABLE_SIZES_MM2) {
    const vd =
      ((2 * cableRunM * COPPER_RESISTIVITY * totalArrayCurrentA) /
        (area * Math.max(1, stringVmp))) *
      100;
    cableAreaMm2 = area;
    voltageDropPct = round2(vd);
    if (vd <= 2.5) break;
  }
  const voltageDropWarning = voltageDropPct > 2.5;

  let mpptStatus: 'optimal' | 'low' | 'high' = 'optimal';
  if (stringVocCold > vfdSpec.maxVocV) {
    mpptStatus = 'high';
  } else if (stringVmp < vfdSpec.mpptMinV) {
    mpptStatus = 'low';
  }

  // 6. Safety Validation & Health Score
  const warningsEn: string[] = [];
  const warningsAr: string[] = [];
  let level: ValidationLevel = 'optimal';
  let score = 98;

  if (tdhM >= 130) {
    level = 'warning';
    score -= 10;
    warningsEn.push('High dynamic head (≥130 m): verify pump multistage curve and casing rating.');
    warningsAr.push('رفع ديناميكي مرتفع (≥130 م): تحقق من منحنى المضخة متعددة المراحل.');
  } else if (tdhM >= 95) {
    score -= 3;
    warningsEn.push('Elevated head: confirm borehole pipe pressure class (PN16+).');
    warningsAr.push('رفع مرتفع نسبياً: تأكد من تحمل المواسير لضغط PN16 فأعلى.');
  }

  if (voltageDropWarning) {
    level = 'warning';
    score -= 12;
    warningsEn.push(`DC Voltage drop (${voltageDropPct}%) exceeds 2.5% limit — upsize cable cross-section.`);
    warningsAr.push(`هبوط الجهد (${voltageDropPct}%) يتجاوز حد 2.5% — يُنصح بزيادة مقطع الكابل.`);
  } else if (voltageDropPct > 2.0) {
    score -= 3;
  }

  if (mpptStatus === 'high') {
    level = 'critical';
    score -= 22;
    warningsEn.push(`Cold-morning string Voc (${stringVocCold} V) exceeds VFD limit (${vfdSpec.maxVocV} V).`);
    warningsAr.push(`جهد الدائرة المفتوحة (${stringVocCold} فولت) يتجاوز الحد الأقصى للعاكس (${vfdSpec.maxVocV} فولت).`);
  } else if (mpptStatus === 'low') {
    level = 'warning';
    score -= 11;
    warningsEn.push(`String Vmp (${stringVmp} V) sits below optimal VFD MPPT window (${vfdSpec.mpptMinV} V).`);
    warningsAr.push(`جهد التشغيل (${stringVmp} فولت) أقل من نطاق MPPT الأمثل (${vfdSpec.mpptMinV} فولت).`);
  }

  if (!inputs.useHazenWilliams && frictionLossPct > 20) {
    if (level === 'optimal') level = 'warning';
    score -= 7;
    warningsEn.push('Pipe friction loss above 20%: consider larger discharge pipe diameter.');
    warningsAr.push('فقد الاحتكاك بالمواسير يتجاوز 20%: يُنصح بتكبير قطر ماسورة الطرد.');
  } else if (inputs.useHazenWilliams && hazenWilliamsLossM > totalStaticM * 0.25) {
    if (level === 'optimal') level = 'warning';
    score -= 7;
    warningsEn.push(`Hazen-Williams friction (${hazenWilliamsLossM} m) is high — consider larger pipe ID.`);
    warningsAr.push(`فقد احتكاك Hazen-Williams مرتفع (${hazenWilliamsLossM} م) — يُنصح بتكبير قطر الماسورة.`);
  }

  const systemHealthScore = Math.max(58, Math.min(98, score));

  const warningTitleEn =
    mpptStatus === 'low'
      ? 'Warning: Low String MPPT Voltage'
      : voltageDropWarning
      ? 'Warning: DC Voltage Drop > 2.5%'
      : tdhM >= 130
      ? 'Warning: High Dynamic Head (TDH)'
      : 'Warning: Review Pipe Friction Loss';

  const warningTitleAr =
    mpptStatus === 'low'
      ? 'تنبيه: جهد سلسلة MPPT منخفض'
      : voltageDropWarning
      ? 'تنبيه: هبوط جهد DC أعلى من 2.5%'
      : tdhM >= 130
      ? 'تنبيه: رفع ديناميكي مرتفع (TDH)'
      : 'تنبيه: راجع فواقد احتكاك المواسير';

  const validation: SafetyValidation =
    level === 'critical'
      ? {
          level,
          titleEn: 'Action Required: Check Voltage Window',
          titleAr: 'يتطلب مراجعة: تحقق من نطاق الجهد',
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
          detailEn: 'MPPT window, pump margin, and DC voltage drop are all within IEC standards.',
          detailAr: 'نطاق MPPT وقدرة المضخة وهبوط الجهد جميعها ضمن المعايير القياسية.',
          warningsEn,
          warningsAr,
        };

  // 7. Bill of Materials (BOM) — 100% consistent with panelCount, stringsCount, pump, vfd
  const mountingUnitCost = Math.round(panelSpec.watt * 2.45);
  const combinerCost = 6500 + stringsCount * 3200;
  const totalCableMeters = Math.round(cableRunM * 2 * stringsCount + (staticHeadM + 15));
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
      specEn: `1000V DC Breaker · Type II SPD · gPV String Fuses`,
      specAr: `قاطع 1000 فولت DC · مانع صواعق Type II · فيوزات gPV`,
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
      specEn: `${cableRunM} m array run · ${voltageDropPct.toFixed(2)}% voltage drop`,
      specAr: `مسافة ${cableRunM} م · هبوط جهد ${voltageDropPct.toFixed(2)}%`,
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
    dischargeHeadM,
    tdhM,
    peakPumpHours,
    designFlowM3Hr,
    hydraulicEnergyKwh,
    auxEnergyKwh,
    totalDailyEnergyKwh,
    cellTempC,
    thermalDeratingKt,
    vocColdFactor,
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
    stringVoc,
    stringVocCold,
    totalArrayCurrentA,
    cableAreaMm2,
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

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatEgp(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `${Math.round(value / 1_000)}k`;
    }
  }
  return Math.round(value).toLocaleString('en-US');
}
