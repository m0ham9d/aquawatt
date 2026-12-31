export type ReportLang = 'ar' | 'en';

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
  betaVocPerC: number; // negative e.g. -0.0028
  betaVmpPerC: number; // negative e.g. -0.0035
}

export interface CommercialPumpSize {
  hp: number;
  kw: number;
  priceEgp: number;
}

export interface CommercialVfdSize {
  kw: number;
  priceEgp: number;
  mpptMinV: number;
  mpptMaxV: number;
  maxVocV: number;
}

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
  surfaceCableRunM?: number;
}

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

export type PaybackStatus = 'achieved' | 'immediate' | 'no_payback' | 'not_applicable';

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
  pipeDiameterMm: number;
  pipeVelocityMs: number;
  pipeVelocityWarning: boolean;
  pipeInfeasible: boolean;
  dischargeHeadM: number;
  tdhSubTotalM: number;
  tdhM: number;
  tdhExceedsLimit: boolean;
  tdhFormula: string;
  peakPumpHours: number;
  designFlowM3Hr: number;
  hydraulicEnergyKwh: number;
  auxEnergyKwh: number;
  totalDailyEnergyKwh: number;

  // Thermal & IEC Cell Physics
  ambientTempC: number;
  cellTempC: number;
  thermalDeratingKt: number;
  recommendedPerformanceRatio: number;
  highPrNotice: boolean;
  motorEff: number;
  vfdEff: number;
  vmpHotFactor: number;
  vocColdFactor: number;
  copperResistivityAtTemp: number;

  // PV Array
  requiredPvKw: number;
  pvFormula: string;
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
  stringVmpHot: number;
  stringVoc: number;
  stringVocHot: number;
  stringVocCold: number;
  totalArrayCurrentA: number;
  cableAreaMm2: number;
  dcCableAmpacityA: number;
  dcCableRequiredAmpacityA: number;
  dcHomerunMeters: number;
  submersibleCableMeters: number;
  surfaceCableRunM: number;
  acMotorCurrentEstA: number;
  acCableRequiredAmpacityA: number;
  acCableAreaMm2: number;
  acCableAmpacityA: number;
  acCableMeters: number;
  acVoltageDropPct: number;
  acVoltageDropWarning: boolean;
  totalCableMeters: number;
  voltageDropPct: number;
  voltageDropWarning: boolean;
  mpptStatus: 'optimal' | 'low' | 'high';
  systemHealthScore: number;

  // Economics & ROI
  bom: BomItem[];
  totalCostEgp: number;
  costPerWattEgp: number;
  financeApplicable: boolean;
  dieselGensetCapexEgp: number;
  solarMaintenanceRate: number;
  dieselMaintenanceFactor: number;
  dieselEscalationRate: number;
  annualDieselLiters: number;
  annualDieselCostEgp: number;
  annualSolarSavingsEgp: number;
  annualCo2Kg: number;
  paybackStatus: PaybackStatus;
  paybackMonths: number | null;
  paybackYears: number | null;
  fiveYearNetSavingsEgp: number;
  irrPct: number | null;
  annualCashFlows10Yr: number[];
  roiSeries: RoiPoint[];
  breakEvenPoint: RoiPoint | null;

  // Feasibility & Validation
  feasible: boolean;
  blockersEn: string[];
  blockersAr: string[];
  validation: SafetyValidation;
}

export type ScreenId = 'home' | 'calculator' | 'topology' | 'breakdown' | 'report';
export type ThemeMode = 'dark' | 'light';

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  inputs: SizingInputs;
  bomOverrides?: Record<string, number>;
  bomItemSignatures?: Record<string, string>;
}

export interface ReportSettings {
  engineerName: string;
  clientName: string;
  logoDataUrl: string | null;
  reportLang: ReportLang;
  showTopology: boolean;
  showCost: boolean;
  showRoiChart: boolean;
  showFormulas: boolean;
  minimalTemplate: boolean;
}
