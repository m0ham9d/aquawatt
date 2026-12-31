import type { ReportLang } from '../../types/solar';

export interface ReportTranslation {
  dir: 'rtl' | 'ltr';
  lang: ReportLang;
  fontFamily: string;
  currency: string;
  docTitle: string;
  docSubtitle: string;
  preparedFor: string;
  projectLabel: string;
  summaryTitle: string;
  pvArrayLabel: string;
  pvPanelsUnit: string;
  pumpShaftLabel: string;
  pumpKwVfdPrefix: string;
  totalHeadLabel: string;
  flowRateLabel: string;
  dailyVolumeLabel: string;
  peakFlowLabel: string;
  paybackLabel: string;
  yearsUnit: string;
  monthPrefix: string;
  preliminaryBadge: string;
  pumpCurveNoticePrefix: string;
  pumpCurveNoticeBody: string;
  topologyTitle: string;
  topologyPv: string;
  topologyVfd: string;
  topologyPump: string;
  topologyTdh: string;
  roiTitle: string;
  roiNetSavings: string;
  roiAnnualSavings: string;
  roiAnnualDiesel: string;
  roiDieselLiters: string;
  roiCo2Saved: string;
  roiCapex: string;
  roiHorizonNote: string;
  roiYearLabel: string;
  roiSolarCol: string;
  roiDieselCol: string;
  roiSavingsCol: string;
  roiIrrLabel: string;
  roiAssumptionsNote: string;
  paybackNoFiveYear: string;
  paybackImmediate: string;
  financeNotApplicable: string;
  formulasTitle: string;
  tdhLabel: string;
  frictionRoughEstimateNote: string;
  hydEnergyLabel: string;
  pvReqLabel: string;
  cableSectionTitle: string;
  cableCrossSection: string;
  cableHomerun: string;
  cableSubmersible: string;
  cableTotal: string;
  cableVoltageDrop: string;
  cableStatusLabel: string;
  cableStatusOk: string;
  cableStatusWarn: string;
  cableTypeCol: string;
  cableDcLabel: string;
  cableAcLabel: string;
  cableLengthCol: string;
  cableCurrentCol: string;
  cableAmpacityCol: string;
  cableStatusAcOk: string;
  cableStatusAcWarn: string;
  cableMotorCurrentNote: string;
  bomTitle: string;
  bomBadge: string;
  bomColComponent: string;
  bomColSpec: string;
  bomColQty: string;
  bomColUnitPrice: string;
  bomColEstimate: string;
  bomTotalCapex: string;
  bomCostPerWp: string;
  bomExcludes: string;
  notesTitle: string;
  footerDisclaimer: string;
  refLabel: string;
  exportPdfBtn: string;
  exportingBtn: string;
  exportErrorMsg: string;
  exportBlockedCritical: string;
  reportLangLabel: string;
  langArLabel: string;
  langEnLabel: string;
  validationBoxTitle: string;
  validationLevelPrefix: string;
  validationStatusOptimal: string;
  validationStatusWarning: string;
  validationStatusCritical: string;
  blockersBoxTitle: string;
  infeasibleBadge: string;
}

export const REPORT_TRANSLATIONS: Record<ReportLang, ReportTranslation> = {
  en: {
    dir: 'ltr',
    lang: 'en',
    fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
    currency: 'EGP',
    docTitle: 'Preliminary Solar Pumping Design Estimate',
    docSubtitle: 'Preliminary design estimate — confirm equipment against manufacturer datasheets',
    preparedFor: 'Prepared for',
    projectLabel: 'Project',
    summaryTitle: 'Preliminary Engineering Summary',
    pvArrayLabel: 'PV Array',
    pvPanelsUnit: 'Panels',
    pumpShaftLabel: 'Pump Shaft',
    pumpKwVfdPrefix: 'VFD',
    totalHeadLabel: 'Total Head (TDH)',
    flowRateLabel: 'Flow Rate (Q)',
    dailyVolumeLabel: 'Daily Volume',
    peakFlowLabel: 'Peak Flow Rate',
    paybackLabel: 'Payback',
    yearsUnit: 'Yrs',
    monthPrefix: 'Month',
    preliminaryBadge: 'Preliminary',
    pumpCurveNoticePrefix: 'Pump Curve Notice',
    pumpCurveNoticeBody:
      'HP estimate only — verify target duty point against the manufacturer H-Q pump curve datasheet before ordering.',
    topologyTitle: 'System Architecture Topology',
    topologyPv: 'PV Array',
    topologyVfd: 'VFD',
    topologyPump: 'Pump',
    topologyTdh: 'TDH',
    roiTitle: '5-Year ROI & Fuel Savings',
    roiNetSavings: 'Net Savings (5-Yr)',
    roiAnnualSavings: 'Annual Savings',
    roiAnnualDiesel: 'Baseline Diesel Cost',
    roiDieselLiters: 'Diesel Avoided / Yr',
    roiCo2Saved: 'CO₂ Avoided / Yr',
    roiCapex: 'Initial Solar CAPEX',
    roiHorizonNote: '60-Month Horizon · 8%/yr Diesel Escalation',
    roiYearLabel: 'Period',
    roiSolarCol: 'Solar Cumulative',
    roiDieselCol: 'Diesel Cumulative',
    roiSavingsCol: 'Net Savings',
    roiIrrLabel: 'IRR (10-Yr)',
    roiAssumptionsNote:
      'Baseline: new diesel genset CAPEX vs solar CAPEX · 0.28 L/kWh fuel + 12% oil/service · 8%/yr diesel escalation · 1.5%/yr solar O&M · UNVERIFIED cost assumptions. Payback/net = 5 yrs; IRR = 10 yrs from the same cash flows.',
    paybackNoFiveYear: 'No payback within 5 years',
    paybackImmediate: 'Immediate',
    financeNotApplicable: 'Not applicable',
    formulasTitle: 'Hydraulic & PV Formula Breakdown',
    tdhLabel: 'TDH (m)',
    frictionRoughEstimateNote: 'Percentage friction — rough estimate',
    hydEnergyLabel: 'E_hyd (kWh/d)',
    pvReqLabel: 'PV_req (kWp)',
    cableSectionTitle: 'DC & Submersible Cable Sizing',
    cableCrossSection: 'Cross-Section',
    cableHomerun: 'DC Homerun (2× run)',
    cableSubmersible: 'Submersible Drop',
    cableTotal: 'Total Cable Length',
    cableVoltageDrop: 'Voltage Drop (ΔV)',
    cableStatusLabel: 'Status',
    cableStatusOk: '≤ 2.5% ΔV',
    cableStatusWarn: 'Exceeds 2.5%',
    cableTypeCol: 'Circuit',
    cableDcLabel: 'DC Array (PV → VFD)',
    cableAcLabel: 'AC Submersible 3-Ph (VFD → Pump)',
    cableLengthCol: 'Length',
    cableCurrentCol: 'Design I (A)',
    cableAmpacityCol: 'Ampacity (UNVERIFIED)',
    cableStatusAcOk: '≤ 3.0% ΔV',
    cableStatusAcWarn: 'Exceeds 3.0%',
    cableMotorCurrentNote:
      'Motor current is an estimate (380 V, 3-Ph, cosφ=0.85, η=0.83). Ampacity table and AC 3/4-core cable price are UNVERIFIED — confirm with datasheets and supplier quotes.',
    bomTitle: 'Bill of Materials Summary',
    bomBadge: 'Vendor-Neutral Estimate',
    bomColComponent: 'Component',
    bomColSpec: 'Specification',
    bomColQty: 'Qty',
    bomColUnitPrice: 'Unit Price',
    bomColEstimate: 'Estimate',
    bomTotalCapex: 'Total CAPEX',
    bomCostPerWp: 'EGP/Wp',
    bomExcludes: 'Excludes borehole drilling & civil trenching',
    notesTitle: 'Engineering Notes & Limitations',
    footerDisclaimer:
      'Preliminary design estimate only. Not a stamped engineering design or compliance sign-off. Verify final pump, VFD, string voltage, and cable selection against manufacturer datasheets prior to procurement.',
    refLabel: 'REF',
    exportPdfBtn: 'Export PDF',
    exportingBtn: 'Generating...',
    exportErrorMsg: 'Unable to open PDF print view. Please allow printing in your browser and try again.',
    exportBlockedCritical:
      'PDF export is disabled because the current design has critical validation issues. Resolve the critical warnings in the calculator before exporting.',
    reportLangLabel: 'Report Language',
    langArLabel: 'العربية',
    langEnLabel: 'English',
    validationBoxTitle: 'Design Validation & Warnings',
    validationLevelPrefix: 'Validation level',
    validationStatusOptimal: 'Optimal',
    validationStatusWarning: 'Warning',
    validationStatusCritical: 'Critical',
    blockersBoxTitle: 'Design Blockers (Export Blocked)',
    infeasibleBadge: 'Infeasible',
  },
  ar: {
    dir: 'rtl',
    lang: 'ar',
    fontFamily: '"Cairo", "Inter", ui-sans-serif, system-ui, sans-serif',
    currency: 'EGP',
    docTitle: 'تقدير تصميمي مبدئي لضخ المياه بالطاقة الشمسية',
    docSubtitle: 'تقدير تصميمي مبدئي — يجب مطابقة المعدات مع نشرات الشركات المصنعة',
    preparedFor: 'مُعَد لصالح',
    projectLabel: 'المشروع',
    summaryTitle: 'الملخص المبدئي للتصميم',
    pvArrayLabel: 'مصفوفة الألواح (PV)',
    pvPanelsUnit: 'لوح',
    pumpShaftLabel: 'قدرة المضخة',
    pumpKwVfdPrefix: 'انفرتر',
    totalHeadLabel: 'الرفع الديناميكي (TDH)',
    flowRateLabel: 'معدل التدفق (Q)',
    dailyVolumeLabel: 'الإنتاجية اليومية',
    peakFlowLabel: 'معدل الضخ بالساعة',
    paybackLabel: 'فترة الاسترداد',
    yearsUnit: 'سنة',
    monthPrefix: 'الشهر',
    preliminaryBadge: 'تقدير مبدئي',
    pumpCurveNoticePrefix: 'تنبيه منحنى المضخة',
    pumpCurveNoticeBody:
      'تقدير مبدئي للقدرة بالحصان فقط — يُرجى مطابقة نقطة التشغيل مع منحنى الأداء (H-Q) الخاص بالشركة المصنعة قبل الشراء.',
    topologyTitle: 'مخطط بنية النظام',
    topologyPv: 'الألواح',
    topologyVfd: 'الانفرتر VFD',
    topologyPump: 'المضخة',
    topologyTdh: 'الرفع TDH',
    roiTitle: 'العائد على الاستثمار ووفورات الوقود (5 سنوات)',
    roiNetSavings: 'صافي الوفر (5 سنوات)',
    roiAnnualSavings: 'الوفر السنوي التقديري',
    roiAnnualDiesel: 'تكلفة الديزل السنوية',
    roiDieselLiters: 'استهلاك الديزل المُوفَّر/سنة',
    roiCo2Saved: 'خفض انبعاثات CO₂/سنة',
    roiCapex: 'التكلفة الرأسمالية (CAPEX)',
    roiHorizonNote: 'أفق زمني 60 شهراً · زيادة سنوية 8% للديزل',
    roiYearLabel: 'الفترة',
    roiSolarCol: 'تراكمي الطاقة الشمسية',
    roiDieselCol: 'تراكمي الديزل',
    roiSavingsCol: 'صافي الوفر',
    roiIrrLabel: 'معدل العائد الداخلي (10 سنوات)',
    roiAssumptionsNote:
      'خط الأساس: مولد ديزل جديد مقابل تكلفة الطاقة الشمسية · استهلاك 0.28 لتر/ك.و.س + 12% زيوت وصيانة · زيادة سنوية للديزل 8% · صيانة شمسية 1.5%/سنة · افتراضات تكلفة غير مؤكدة. الاسترداد وصافي الوفر خلال 5 سنوات؛ IRR خلال 10 سنوات من نفس التدفقات النقدية.',
    paybackNoFiveYear: 'لا يوجد استرداد خلال 5 سنوات',
    paybackImmediate: 'فوري',
    financeNotApplicable: 'غير قابل للتطبيق',
    formulasTitle: 'تفاصيل المعادلات الهيدروليكية والطاقة الشمسية',
    tdhLabel: 'الرفع الكلي TDH (m)',
    frictionRoughEstimateNote: 'احتكاك بالنسبة المئوية — تقدير تقريبي',
    hydEnergyLabel: 'الطاقة الهيدروليكية (kWh/d)',
    pvReqLabel: 'القدرة المطلوبة PV (kWp)',
    cableSectionTitle: 'تحديد مقاسات الكابلات (DC والغاطسة)',
    cableCrossSection: 'مقطع الكابل',
    cableHomerun: 'كابل DC الرئيسي (ذهاب وعودة)',
    cableSubmersible: 'الكابل الغاطس للبئر',
    cableTotal: 'إجمالي أطوال الكابلات',
    cableVoltageDrop: 'هبوط الجهد (ΔV)',
    cableStatusLabel: 'الحالة',
    cableStatusOk: '≤ 2.5% ΔV',
    cableStatusWarn: 'يتجاوز 2.5%',
    cableTypeCol: 'الدائرة',
    cableDcLabel: 'كابل DC (الألواح ← العاكس)',
    cableAcLabel: 'كابل AC غاطس 3 فاز (العاكس ← المضخة)',
    cableLengthCol: 'الطول',
    cableCurrentCol: 'التيار (A)',
    cableAmpacityCol: 'السعة (غير مؤكد)',
    cableStatusAcOk: '≤ 3.0% ΔV',
    cableStatusAcWarn: 'يتجاوز 3.0%',
    cableMotorCurrentNote:
      'تيار المحرك تقديري (380 فولت، ثلاثي الطور، cosφ=0.85، η=0.83). جدول السعة وسعر كابل AC غير مؤكدين — يُرجى التأكيد من نشرات البيانات وعروض الموردين.',
    bomTitle: 'ملخص جدول الكميات والمواصفات (BOM)',
    bomBadge: 'تقدير محايد للشركات',
    bomColComponent: 'البند / المكون',
    bomColSpec: 'المواصفات الفنية',
    bomColQty: 'الكمية',
    bomColUnitPrice: 'سعر الوحدة',
    bomColEstimate: 'التكلفة التقديرية',
    bomTotalCapex: 'إجمالي التكلفة الرأسمالية:',
    bomCostPerWp: 'EGP/Wp',
    bomExcludes: 'لا يشمل أعمال حفر البئر والأعمال المدنية',
    notesTitle: 'الملاحظات الهندسية والحدود',
    footerDisclaimer:
      'تقدير تصميمي مبدئي فقط وليس تصميماً تنفيذياً مختوماً. يُرجى مطابقة اختيار المضخة والعاكس وجهد السلاسل ومقاس الكابلات مع كتالوجات الشركات المصنعة قبل التوريد.',
    refLabel: 'المرجع',
    exportPdfBtn: 'تصدير PDF',
    exportingBtn: 'جاري التجهيز...',
    exportErrorMsg: 'تعذّر فتح نافذة طباعة PDF. يرجى السماح بالطباعة في المتصفح والمحاولة مرة أخرى.',
    exportBlockedCritical:
      'تم تعطيل تصدير PDF لأن التصميم الحالي يحتوي على تحذيرات حرجة. يرجى معالجة المشاكل الحرجة في الحاسبة قبل التصدير.',
    reportLangLabel: 'لغة التقرير',
    langArLabel: 'العربية',
    langEnLabel: 'English',
    validationBoxTitle: 'حالة التحقق والتحذيرات التصميمية',
    validationLevelPrefix: 'مستوى التحقق',
    validationStatusOptimal: 'مثالي',
    validationStatusWarning: 'تحذير',
    validationStatusCritical: 'حرج',
    blockersBoxTitle: 'موانع التصميم (تم حظر التصدير)',
    infeasibleBadge: 'غير ممكن',
  },
};

export function getReportCopy(lang: ReportLang): ReportTranslation {
  return REPORT_TRANSLATIONS[lang] ?? REPORT_TRANSLATIONS.en;
}
