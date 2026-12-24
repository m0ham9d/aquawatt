import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Crown, Sparkles, ShieldCheck, Zap, Building2, MessageCircle } from 'lucide-react';
import { Lang } from '../utils/i18n';
import { BillingCycle, GatedFeature, sanitizeExternalUrl, SubscriptionPlan } from '../utils/security';
import { useUser } from '../context/UserContext';

const ENTERPRISE_INVOICE_WA = sanitizeExternalUrl(
  'https://wa.me/201126368563?text=I%20want%20to%20license%20AquaWatt%20for%20my%20company'
) as string;

interface PricingModalProps {
  lang: Lang;
}

type Currency = 'USD' | 'EGP';

const FEATURE_HIGHLIGHT_TEXT: Record<GatedFeature, { en: string; ar: string; plan: SubscriptionPlan }> = {
  edit_bom: {
    en: 'Unlock live BOM unit pricing & custom vendor quotes with Pro.',
    ar: 'افتح تعديل أسعار جدول الكميات الحية وعروض الموردين مع باقة Pro.',
    plan: 'PRO',
  },
  clean_pdf: {
    en: 'Remove the demo watermark and export clean bankable PDF certificates with Pro.',
    ar: 'أزل العلامة المائية التجريبية وصدّر شهادات PDF احترافية مع باقة Pro.',
    plan: 'PRO',
  },
  unlimited_projects: {
    en: 'Save unlimited client irrigation sizing projects with Pro.',
    ar: 'احفظ عدداً غير محدود من مشاريع تصميم الري مع باقة Pro.',
    plan: 'PRO',
  },
  custom_logo: {
    en: 'Upload your white-label company logo onto PDF certificates with Enterprise.',
    ar: 'ارفع شعار شركتك الخاص على شهادات PDF مع باقة Enterprise.',
    plan: 'ENTERPRISE',
  },
  whatsapp_share: {
    en: 'Share formatted engineering proposals directly via WhatsApp with Enterprise.',
    ar: 'شارك ملخص العرض الهندسي مباشرة عبر واتساب مع باقة Enterprise.',
    plan: 'ENTERPRISE',
  },
  priority_badge: {
    en: 'Activate Priority Engineering Support badge with Enterprise.',
    ar: 'فعّل شارة الدعم الهندسي ذي الأولوية مع باقة Enterprise.',
    plan: 'ENTERPRISE',
  },
};

export function PricingModal({ lang }: PricingModalProps) {
  const {
    pricingModalOpen,
    pricingHighlightFeature,
    closePricingModal,
    plan: currentPlan,
    billingCycle: storedCycle,
    selectPlan,
  } = useUser();

  const isRtl = lang === 'ar';
  const [cycle, setCycle] = useState<BillingCycle>(storedCycle);
  const [currency, setCurrency] = useState<Currency>('USD');

  useEffect(() => {
    setCycle(storedCycle);
  }, [storedCycle, pricingModalOpen]);

  useEffect(() => {
    if (!pricingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePricingModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pricingModalOpen, closePricingModal]);

  const discount = cycle === 'annual' ? 0.8 : 1;

  const formatPrice = (usdMonthly: number, egpMonthly: number) => {
    if (currency === 'USD') {
      const val = Math.round(usdMonthly * discount);
      return { amount: `$${val}`, unit: isRtl ? '/شهر' : '/mo' };
    }
    const val = Math.round(egpMonthly * discount);
    return { amount: `${val.toLocaleString('en-US')} EGP`, unit: isRtl ? '/شهر' : '/mo' };
  };

  const highlight = pricingHighlightFeature
    ? FEATURE_HIGHLIGHT_TEXT[pricingHighlightFeature]
    : null;

  const tiers: Array<{
    id: SubscriptionPlan;
    name: string;
    tagEn: string;
    tagAr: string;
    usdMonthly: number;
    egpMonthly: number;
    icon: typeof Zap;
    accent?: 'pro' | 'enterprise';
    featuresEn: string[];
    featuresAr: string[];
    ctaEn: string;
    ctaAr: string;
  }> = [
    {
      id: 'FREE',
      name: 'Free Guest',
      tagEn: 'Students & Quick Checks',
      tagAr: 'للطلاب والفحص السريع',
      usdMonthly: 0,
      egpMonthly: 0,
      icon: Zap,
      featuresEn: [
        'Unlimited on-screen sizing calculations',
        'Hazen-Williams & IEC cell temp physics',
        'Up to 3 saved projects locally',
        'Watermarked PDF demo certificate',
        'Read-only Bill of Materials',
      ],
      featuresAr: [
        'حسابات تصميم غير محدودة على الشاشة',
        'معادلات Hazen-Williams وحرارة الخلايا IEC',
        'حفظ حتى 3 مشاريع محلياً',
        'تصدير PDF تجريبي بعلامة مائية',
        'جدول كميات للقراءة فقط',
      ],
      ctaEn: currentPlan === 'FREE' ? 'Current Plan' : 'Switch to Free',
      ctaAr: currentPlan === 'FREE' ? 'الباقة الحالية' : 'التحويل للمجانية',
    },
    {
      id: 'PRO',
      name: 'Engineer Pro',
      tagEn: 'Independent Solar Engineers',
      tagAr: 'لمهندسي الطاقة الشمسية المستقلين',
      usdMonthly: 19,
      egpMonthly: 499,
      icon: Sparkles,
      accent: 'pro',
      featuresEn: [
        'Clean unbranded A4 PDF certificates',
        'Editable BOM unit pricing & overrides',
        'Unlimited saved client projects',
        '5-Year diesel escalation ROI modeling',
        'Bilingual Arabic summary page export',
      ],
      featuresAr: [
        'شهادات PDF A4 نظيفة بدون علامة مائية',
        'تعديل حي لأسعار جدول الكميات والوحدات',
        'حفظ عدد غير محدود من المشاريع',
        'تحليل عائد 5 سنوات مع تضخم الديزل',
        'تصدير صفحة ملخص تنفيذية بالعربية',
      ],
      ctaEn: currentPlan === 'PRO' ? 'Current Plan' : 'Upgrade to Pro',
      ctaAr: currentPlan === 'PRO' ? 'الباقة الحالية' : 'الترقية إلى Pro',
    },
    {
      id: 'ENTERPRISE',
      name: 'EPC Enterprise',
      tagEn: 'Solar Contractors & Farms',
      tagAr: 'لشركات المقاولات والمزارع الكبرى',
      usdMonthly: 69,
      egpMonthly: 1999,
      icon: Building2,
      accent: 'enterprise',
      featuresEn: [
        'Everything included in Engineer Pro',
        'White-label custom company logo upload',
        'Direct WhatsApp client proposal sharing',
        'Priority Engineering Support badge',
        'Multi-site bankable proposal workflow',
      ],
      featuresAr: [
        'جميع مزايا باقة Engineer Pro',
        'رفع شعار شركتك الخاص على الشهادة',
        'مشاركة العرض الهندسي مباشرة عبر واتساب',
        'شارة الدعم الهندسي ذي الأولوية',
        'سير عمل مخصص لمشاريع المقاولات المتعددة',
      ],
      ctaEn: currentPlan === 'ENTERPRISE' ? 'Current Plan' : 'Activate Enterprise',
      ctaAr: currentPlan === 'ENTERPRISE' ? 'الباقة الحالية' : 'تفعيل Enterprise',
    },
  ];

  return (
    <AnimatePresence>
      {pricingModalOpen && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={isRtl ? 'باقات AquaWatt Pro' : 'AquaWatt Pro Plans'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closePricingModal}
            className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative z-10 my-auto w-full max-w-5xl rounded-3xl bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/12 shadow-[0_32px_90px_-18px_rgba(15,23,42,0.3)] dark:shadow-[0_36px_110px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden text-[#0F172A] dark:text-slate-100"
          >
            <div className="h-1 w-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#0284C7] dark:from-[#FF9E2C] dark:via-[#FDE047] dark:to-[#06B6D4]" />

            <div className="p-5 sm:p-7 lg:p-8 max-h-[88vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#D97706] dark:text-[#FF9E2C] font-semibold">
                    {isRtl ? 'الباقات والترقية' : 'Plans & Entitlements'}
                  </div>
                  <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                    {isRtl ? 'اختر باقة التصميم المناسبة لفريقك' : 'Upgrade Your Solar Engineering Studio'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closePricingModal}
                  aria-label={isRtl ? 'إغلاق' : 'Close'}
                  className="w-9 h-9 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Contextual Feature Unlock Banner */}
              {highlight && (
                <div className="mt-4 px-4 py-3 rounded-2xl bg-amber-50 dark:bg-[#FF9E2C]/10 border border-amber-200 dark:border-[#FF9E2C]/30 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#92400E] dark:text-[#FDBA74]">
                  <Crown className="w-4 h-4 shrink-0 text-[#D97706] dark:text-[#FF9E2C]" />
                  <span>{isRtl ? highlight.ar : highlight.en}</span>
                </div>
              )}

              {/* Billing Cycle & Currency Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#080B10] border border-slate-200 dark:border-white/[0.08]">
                  {(['monthly', 'annual'] as const).map((opt) => {
                    const active = cycle === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCycle(opt)}
                        className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                          active
                            ? 'text-[#0F172A] dark:text-white'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="billingCyclePill"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 rounded-full bg-white dark:bg-[#1C2430] border border-slate-200 dark:border-white/10 shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {opt === 'monthly'
                            ? isRtl
                              ? 'شهري'
                              : 'Monthly'
                            : isRtl
                            ? 'سنوي'
                            : 'Annual'}
                        </span>
                        {opt === 'annual' && (
                          <span className="relative z-10 px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold">
                            {isRtl ? 'خصم 20%' : 'Save 20%'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#080B10] border border-slate-200 dark:border-white/[0.08] font-mono text-[11px]">
                  {(['USD', 'EGP'] as const).map((cur) => {
                    const active = currency === cur;
                    return (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#080B10]'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {cur}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Tier Cards Grid */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {tiers.map((tier) => {
                  const Icon = tier.icon;
                  const price = formatPrice(tier.usdMonthly, tier.egpMonthly);
                  const isCurrent = currentPlan === tier.id;
                  const isRecommended = highlight
                    ? highlight.plan === tier.id
                    : tier.id === 'PRO';

                  return (
                    <div
                      key={tier.id}
                      className={`relative rounded-2xl p-5 flex flex-col justify-between border transition-all ${
                        tier.accent === 'enterprise'
                          ? 'bg-[#F8FAFC] dark:bg-[#101826] border-[#0284C7]/50 dark:border-[#06B6D4]/45 shadow-[0_12px_34px_-12px_rgba(2,132,199,0.25)]'
                          : isRecommended
                          ? 'bg-amber-50/45 dark:bg-[#17181E] border-[#D97706]/60 dark:border-[#FF9E2C]/55 shadow-[0_14px_38px_-12px_rgba(217,119,6,0.28)]'
                          : 'bg-[#F8FAFC] dark:bg-[#121824] border-slate-200 dark:border-white/[0.08]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                              tier.accent === 'enterprise'
                                ? 'bg-sky-50 dark:bg-[#06B6D4]/15 border-sky-200 dark:border-[#06B6D4]/30 text-[#0284C7] dark:text-[#06B6D4]'
                                : tier.accent === 'pro'
                                ? 'bg-amber-50 dark:bg-[#FF9E2C]/15 border-amber-200 dark:border-[#FF9E2C]/35 text-[#D97706] dark:text-[#FF9E2C]'
                                : 'bg-slate-200/70 dark:bg-white/[0.06] border-slate-300/70 dark:border-white/10 text-[#334155] dark:text-slate-300'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          {isCurrent ? (
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                              {isRtl ? 'مفعّلة' : 'Active'}
                            </span>
                          ) : isRecommended ? (
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FF9E2C]">
                              {tier.id === 'ENTERPRISE'
                                ? isRtl
                                  ? 'للشركات'
                                  : 'EPC Choice'
                                : isRtl
                                ? 'الأكثر طلباً'
                                : 'Recommended'}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-4 text-base font-bold text-[#0F172A] dark:text-white">
                          {tier.name}
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                          {isRtl ? tier.tagAr : tier.tagEn}
                        </p>

                        <div className="mt-4 pb-4 border-b border-slate-200/80 dark:border-white/[0.07] flex items-baseline gap-1" dir="ltr">
                          <span className="font-mono text-3xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                            {price.amount}
                          </span>
                          <span className="font-mono text-xs text-[#64748B] dark:text-slate-400">
                            {price.unit}
                          </span>
                        </div>

                        <ul className="mt-4 space-y-2.5 text-xs text-[#334155] dark:text-slate-300">
                          {(isRtl ? tier.featuresAr : tier.featuresEn).map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  tier.accent === 'enterprise'
                                    ? 'text-[#0284C7] dark:text-[#06B6D4]'
                                    : tier.accent === 'pro'
                                    ? 'text-[#D97706] dark:text-[#FF9E2C]'
                                    : 'text-emerald-600 dark:text-emerald-400'
                                }`}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => selectPlan(tier.id, cycle)}
                        className={`mt-6 w-full min-h-[44px] px-4 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer disabled:cursor-default disabled:opacity-70 ${
                          isCurrent
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                            : tier.accent === 'enterprise'
                            ? 'bg-[#0284C7] hover:bg-[#0369A1] dark:bg-[#06B6D4] dark:hover:bg-[#67E8F9] text-white dark:text-[#080B10] shadow-md'
                            : tier.accent === 'pro'
                            ? 'shimmer-btn bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] shadow-md'
                            : 'bg-white dark:bg-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.14] text-[#0F172A] dark:text-white border border-slate-300 dark:border-white/15'
                        }`}
                      >
                        {isRtl ? tier.ctaAr : tier.ctaEn}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Custom Enterprise Invoicing Bar */}
              <div className="mt-5 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#0F172A] dark:text-slate-200">
                  <div className="font-bold">
                    {isRtl ? 'ترخيص الشركات والفواتير المخصصة' : 'Need volume seats or company invoicing?'}
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400 mt-0.5">
                    {isRtl
                      ? 'تواصل مباشرة مع مهندس المنتج لإعداد باقة مخصصة وعلامة تجارية كاملة لشركتك.'
                      : 'Speak directly with Mohamed Magdy for EPC licensing, custom branding, and bank-transfer invoicing.'}
                  </p>
                </div>
                <a
                  href={ENTERPRISE_INVOICE_WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isRtl ? 'المؤسسات / فواتير مخصصة' : 'Enterprise / Custom Invoicing'}</span>
                </a>
              </div>

              {/* Integration-ready note */}
              <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isRtl
                      ? 'وضع المعاينة التفاعلية — يتم تفعيل الباقة محلياً وجاهز للربط مع Stripe أو Lemon Squeezy أو Paymob.'
                      : 'Interactive preview checkout — switches plan instantly in this browser and is ready for Stripe, Lemon Squeezy, or Paymob.'}
                  </span>
                </span>
                {cycle === 'annual' && (
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    {isRtl ? 'خصم 20% سنوياً' : '20% annual discount applied'}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
