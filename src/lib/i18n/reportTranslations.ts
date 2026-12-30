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
  verifiedSeal: string;
  iecVerifiedTitle: string;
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
  verifiedBadge: string;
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
  formulasTitle: string;
  tdhLabel: string;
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
  verifyLabel: string;
  exportPdfBtn: string;
  exportingBtn: string;
  exportErrorMsg: string;
  reportLangLabel: string;
  langArLabel: string;
  langEnLabel: string;
  validationStatusOptimal: string;
  validationStatusWarning: string;
  validationStatusCritical: string;
}

export const REPORT_TRANSLATIONS: Record<ReportLang, ReportTranslation> = {
  en: {
    dir: 'ltr',
    lang: 'en',
    fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
    currency: 'EGP',
    docTitle: 'Bankable Solar Pumping Certificate',
    docSubtitle: 'IEC 61724 & Hazen-Williams Engineering Proposal',
    preparedFor: 'Prepared for',
    projectLabel: 'Project',
    verifiedSeal: 'IEC VERIFIED',
    iecVerifiedTitle: 'IEC 61724 Holographic Verification Stamp',
    summaryTitle: 'Executive Engineering Summary',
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
    verifiedBadge: 'VERIFIED',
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
    formulasTitle: 'Hydraulic & PV Formula Breakdown',
    tdhLabel: 'TDH (m)',
    hydEnergyLabel: 'E_hyd (kWh/d)',
    pvReqLabel: 'PV_req (kWp)',
    cableSectionTitle: 'DC & Submersible Cable Sizing',
    cableCrossSection: 'Cross-Section',
    cableHomerun: 'DC Homerun (2× run)',
    cableSubmersible: 'Submersible Drop',
    cableTotal: 'Total Cable Length',
    cableVoltageDrop: 'Voltage Drop (ΔV)',
    cableStatusLabel: 'Compliance',
    cableStatusOk: 'Pass (≤ 2.5%)',
    cableStatusWarn: 'Exceeds 2.5%',
    bomTitle: 'Bill of Materials Summary',
    bomBadge: 'Vendor-Neutral Spec',
    bomColComponent: 'Component',
    bomColSpec: 'Specification',
    bomColQty: 'Qty',
    bomColUnitPrice: 'Unit Price',
    bomColEstimate: 'Estimate',
    bomTotalCapex: 'Total CAPEX',
    bomCostPerWp: 'EGP/Wp',
    bomExcludes: 'Excludes borehole drilling & civil trenching',
    notesTitle: 'Engineering Notes & Verification',
    footerDisclaimer:
      'Preliminary bankable sizing certificate per IEC 61724 & Hazen-Williams standards. Verify final pump selection against manufacturer H-Q datasheets prior to procurement.',
    verifyLabel: 'VERIFY',
    exportPdfBtn: 'Export PDF',
    exportingBtn: 'Generating...',
    exportErrorMsg: 'Unable to open PDF print view. Please allow printing in your browser and try again.',
    reportLangLabel: 'Report Language',
    langArLabel: 'العربية',
    langEnLabel: 'English',
    validationStatusOptimal: 'Optimal',
    validationStatusWarning: 'Review',
    validationStatusCritical: 'Action Required',
  },
  ar: {
    dir: 'rtl',
    lang: 'ar',
    fontFamily: '"Cairo", "Inter", ui-sans-serif, system-ui, sans-serif',
    currency: 'EGP',
    docTitle: 'شهادة تصميم مضخة مياه شمسية معتمدة',
    docSubtitle: 'عرض فني ومالي وفق معايير IEC 61724 و Hazen-Williams',
    preparedFor: 'مُعَد لصالح',
    projectLabel: 'المشروع',
    verifiedSeal: 'IEC معتمد',
    iecVerifiedTitle: 'ختم التحقق الهندسي IEC 61724',
    summaryTitle: 'الملخص التنفيذي للتصميم',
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
    verifiedBadge: 'معتمد',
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
    formulasTitle: 'تفاصيل المعادلات الهيدروليكية والطاقة الشمسية',
    tdhLabel: 'الرفع الكلي TDH (m)',
    hydEnergyLabel: 'الطاقة الهيدروليكية (kWh/d)',
    pvReqLabel: 'القدرة المطلوبة PV (kWp)',
    cableSectionTitle: 'تحديد مقاسات الكابلات (DC والغاطسة)',
    cableCrossSection: 'مقطع الكابل',
    cableHomerun: 'كابل DC الرئيسي (ذهاب وعودة)',
    cableSubmersible: 'الكابل الغاطس للبئر',
    cableTotal: 'إجمالي أطوال الكابلات',
    cableVoltageDrop: 'هبوط الجهد (ΔV)',
    cableStatusLabel: 'حالة المطابقة',
    cableStatusOk: 'مقبول (≤ 2.5%)',
    cableStatusWarn: 'يتجاوز 2.5%',
    bomTitle: 'ملخص جدول الكميات والمواصفات (BOM)',
    bomBadge: 'مواصفات محايدة للشركات',
    bomColComponent: 'البند / المكون',
    bomColSpec: 'المواصفات الفنية',
    bomColQty: 'الكمية',
    bomColUnitPrice: 'سعر الوحدة',
    bomColEstimate: 'التكلفة التقديرية',
    bomTotalCapex: 'إجمالي التكلفة الرأسمالية:',
    bomCostPerWp: 'EGP/Wp',
    bomExcludes: 'لا يشمل أعمال حفر البئر والأعمال المدنية',
    notesTitle: 'الملاحظات الهندسية والاعتماد',
    footerDisclaimer:
      'شهادة تقدير هندسي ومالي مبدئية وفق معايير IEC 61724 و Hazen-Williams. يُرجى اعتماد اختيار المضخة النهائي من كتالوج الشركة المصنعة (منحنى H-Q) قبل التوريد.',
    verifyLabel: 'رمز التحقق',
    exportPdfBtn: 'تصدير PDF',
    exportingBtn: 'جاري التجهيز...',
    exportErrorMsg: 'تعذّر فتح نافذة طباعة PDF. يرجى السماح بالطباعة في المتصفح والمحاولة مرة أخرى.',
    reportLangLabel: 'لغة التقرير',
    langArLabel: 'العربية',
    langEnLabel: 'English',
    validationStatusOptimal: 'مثالي',
    validationStatusWarning: 'مراجعة',
    validationStatusCritical: 'يتطلب إجراء',
  },
};

export function getReportCopy(lang: ReportLang): ReportTranslation {
  return REPORT_TRANSLATIONS[lang] ?? REPORT_TRANSLATIONS.en;
}
