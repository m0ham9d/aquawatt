import type {
  CommercialPumpSize,
  CommercialVfdSize,
  PanelSpec,
  PanelWattage,
  RegionPreset,
  SizingInputs,
} from '../../types/solar';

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
    betaVmpPerC: -0.0035,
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
    betaVmpPerC: -0.0034,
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
    betaVmpPerC: -0.0033,
  },
};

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

export const DEFAULT_INPUTS: SizingInputs = {
  projectName: 'Aswan Drip Sector B',
  regionId: 'aswan',
  psh: 6.2,
  deratingFactor: 0.75,
  dailyFlowM3: 120,
  staticHeadM: 45,
  drawdownM: 8,
  frictionLossPct: 12,
  pumpEfficiencyPct: 65,
  panelWatt: 550,
  includeAuxLoads: false,
  auxLoadKwh: 2.5,
  cableRunM: 35,
  surfaceCableRunM: 10,
  dieselPriceEgp: 15.5,
  useHazenWilliams: false,
  pipeMaterial: 'pvc',
  pipeLengthM: 120,
  pipeDiameterMm: 75,
  dischargeHeadM: 0,
  ambientTempC: 42,
  minMorningTempC: 12,
};

export const COPPER_RESISTIVITY_20C = 0.0175; // Ohm·mm²/m at 20°C
export const COPPER_TEMP_COEFF = 0.00393; // /°C temperature coefficient of annealed copper
export const CABLE_SIZES_MM2 = [4, 6, 10, 16, 25, 35, 50];
export const CABLE_AMPACITY_A: Record<number, number> = {
  4: 44,
  6: 57,
  10: 79,
  16: 107,
  25: 142,
  35: 176,
  50: 221,
}; // UNVERIFIED - confirm with cable datasheet and ambient derating
export const CABLE_PRICE_PER_M_EGP: Record<number, number> = {
  4: 75,
  6: 105,
  10: 170,
  16: 265,
  25: 405,
  35: 560,
  50: 785,
};
// UNVERIFIED - confirm with datasheet (estimated 3/4-core submersible AC cable price, ~2x single-core DC copper cable)
export const AC_CABLE_PRICE_PER_M_EGP: Record<number, number> = {
  4: 150,
  6: 210,
  10: 340,
  16: 530,
  25: 810,
  35: 1120,
  50: 1570,
};

export const PUMP_CURVE_DISCLAIMER_EN =
  "HP estimate only — verify target duty point against the manufacturer's H-Q pump curve datasheet before ordering.";
export const PUMP_CURVE_DISCLAIMER_AR =
  'تقدير مبدئي للقدرة (HP) فقط — يجب التحقق من نقطة التشغيل المطلوبة على منحنى الأداء (H-Q) في نشرة المصنّع قبل الطلب.';

export const DIESEL_LITERS_PER_KWH = 0.28; // Updated IEC/IEEE diesel genset spec: 0.28 L/kWh
export const DIESEL_ESCALATION_RATE = 0.08; // 8%/yr fuel & maintenance escalation
export const SOLAR_MAINTENANCE_RATE = 0.015; // UNVERIFIED - confirm with datasheet (1.5%/yr solar CAPEX O&M)
export const DIESEL_MAINTENANCE_FACTOR = 1.12; // UNVERIFIED - confirm with datasheet (+12% oil/filters/service baseline)
export const DIESEL_GENSET_KW_PRICE_EGP = 9000; // UNVERIFIED - confirm with supplier quote
export const DIESEL_GENSET_PUMP_PRICE_FACTOR = 0.72; // UNVERIFIED - confirm with supplier quote
export const DIESEL_CO2_KG_PER_LITER = 2.68;
export const HP_PER_KW = 1.34102;
export const DAYS_PER_YEAR = 365;
export const MOTOR_EFF = 0.83; // UNVERIFIED - confirm with datasheet
export const VFD_EFF = 0.97; // UNVERIFIED - confirm with datasheet
export const PR_NON_THERMAL_FACTOR = 0.90; // UNVERIFIED - confirm with datasheet (soiling, mismatch, wiring & non-thermal array losses)
