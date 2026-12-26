import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine,
  ReferenceDot,
} from 'recharts';
import {
  Printer,
  Upload,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  ShieldCheck,
  Lock,
  Crown,
  MessageCircle,
  BadgeCheck,
} from 'lucide-react';
import { Lang, TRANSLATIONS } from '../utils/i18n';
import { ReportSettings } from '../utils/storage';
import {
  formatEgp,
  PUMP_CURVE_DISCLAIMER_AR,
  PUMP_CURVE_DISCLAIMER_EN,
  REGION_PRESETS,
  SizingInputs,
  SizingResult,
} from '../utils/solarMath';
import { sanitizeExternalUrl, sanitizeInputText, sanitizeLogoDataUrl } from '../utils/security';
import { useUser } from '../context/UserContext';
import { AquaWattLogo } from './AquaWattLogo';

interface ReportScreenProps {
  lang: Lang;
  inputs: SizingInputs;
  result: SizingResult;
  settings: ReportSettings;
  onChangeSettings: (next: ReportSettings) => void;
  onSaveProject: (name: string) => void;
}

/** Deterministic crisp inline SVG QR verification watermark keyed to certificate ref */
function QrWatermark({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 15;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid: Array<{ x: number; y: number }> = [];
    const inFinder = (x: number, y: number) =>
      (x < 4 && y < 4) || (x >= size - 4 && y < 4) || (x < 4 && y >= size - 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (inFinder(x, y)) continue;
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        if ((hash >>> 0) % 100 < 48) {
          grid.push({ x, y });
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 15 15"
      className="w-14 h-14 text-[#0F172A] shrink-0"
      role="img"
      aria-label={`Verification QR code for ${seed}`}
    >
      <rect width="15" height="15" fill="#F8FAFC" rx="1" />
      {/* 3 Corner Finder Squares */}
      <rect x="0.5" y="0.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="1.5" y="1.5" width="1" height="1" fill="currentColor" />
      <rect x="11.5" y="0.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="12.5" y="1.5" width="1" height="1" fill="currentColor" />
      <rect x="0.5" y="11.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="1.5" y="12.5" width="1" height="1" fill="currentColor" />
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="0.92" height="0.92" fill="currentColor" />
      ))}
    </svg>
  );
}

function DarkToggleRow({
  label,
  checked,
  isRtl,
  onToggle,
}: {
  label: string;
  checked: boolean;
  isRtl: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-[12.5px] font-medium text-[#334155] dark:text-slate-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] ${
          checked
            ? 'bg-[#D97706] dark:bg-[#FF9E2C] border-[#D97706] dark:border-[#FF9E2C]'
            : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/15'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4.5 w-4.5 rounded-full bg-white shadow transform transition-transform mt-[2px] ${
            checked
              ? isRtl
                ? '-translate-x-5.5'
                : 'translate-x-5.5'
              : isRtl
              ? '-translate-x-0.5'
              : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function ReportScreen({
  lang,
  inputs,
  result,
  settings,
  onChangeSettings,
}: ReportScreenProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { canUse, openPricingModal } = useUser();

  const hasCleanPdf = canUse('clean_pdf');
  const hasCustomLogo = canUse('custom_logo');
  const hasWhatsApp = canUse('whatsapp_share');
  const hasPriorityBadge = canUse('priority_badge');

  const region = REGION_PRESETS.find((r) => r.id === inputs.regionId);
  const regionLabelEn = region ? `${region.nameEn} (${inputs.psh} PSH)` : `Custom (${inputs.psh} PSH)`;
  const regionLabelAr = region ? `${region.nameAr} (${inputs.psh} س/يوم)` : `موقع مخصص (${inputs.psh} س/يوم)`;
  const dateStr = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const docRef = `AQ-CERT-2026-${String(result.panelCount).padStart(2, '0')}${result.pumpHp}`;

  const update = <K extends keyof ReportSettings>(key: K, value: ReportSettings[K]) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safeUrl = sanitizeLogoDataUrl(reader.result);
        if (safeUrl) {
          update('logoDataUrl', safeUrl);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleWhatsAppShare = () => {
    if (!hasWhatsApp) {
      openPricingModal('whatsapp_share');
      return;
    }
    const cleanProject = sanitizeInputText(settings.clientName || inputs.projectName, 80);
    const cleanEng = sanitizeInputText(settings.engineerName, 60);
    const summaryLines = [
      `AquaWatt Solar Pumping Proposal (${docRef})`,
      `Project: ${cleanProject}`,
      `Prepared by: ${cleanEng}`,
      `PV Array: ${result.arrayKw.toFixed(2)} kWp (${result.panelCount} × ${result.panelSpec.watt}W, ${result.stringsCount}S×${result.panelsPerString}P)`,
      `Pump & VFD: ${result.pumpHp} HP (${result.pumpKw} kW) / ${result.vfdKw} kW VFD`,
      `TDH: ${result.tdhM.toFixed(1)} m · Flow: ${inputs.dailyFlowM3} m³/day`,
      settings.showCost ? `Estimated CAPEX: ${formatEgp(result.totalCostEgp)} EGP` : '',
      `Est. Payback: ${result.paybackYears.toFixed(1)} years`,
    ].filter(Boolean);
    const waHref = sanitizeExternalUrl(
      `https://wa.me/?text=${encodeURIComponent(summaryLines.join('\n'))}`
    );
    if (waHref) {
      window.open(waHref, '_blank', 'noopener,noreferrer');
    }
  };

  const safeLogoUrl = settings.logoDataUrl ? sanitizeLogoDataUrl(settings.logoDataUrl) : null;
  const isExecutive = settings.minimalTemplate;
  const breakEvenMonth = result.breakEvenPoint?.month ?? null;
  const netSavingsCompact = formatEgp(result.fiveYearNetSavingsEgp, true);

  return (
    <div className="print-stage bg-[#F8FAFC] dark:bg-[#080B10] cad-grid-bg min-h-screen pt-36 md:pt-28 print:pt-0 pb-12 flex flex-col lg:flex-row lg:items-start gap-6 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      {/* LEFT SIDE: Dual-Theme Studio Customizer Controls (330px, hidden on print) */}
      <aside className="no-print w-full lg:w-[330px] shrink-0 lg:sticky lg:top-28 precision-card precision-card-accent backdrop-blur-2xl rounded-2xl overflow-hidden flex flex-col">
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#D97706] dark:text-[#FF9E2C] font-semibold">
                PDF Proposal Studio
              </div>
              <h1 className="text-base font-bold text-[#0F172A] dark:text-white mt-0.5">
                {t.report.sidebarTitle}
              </h1>
            </div>
            <SlidersHorizontal className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="report-engineer-name"
                className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1.5"
              >
                {t.report.engineerLabel}
              </label>
              <input
                id="report-engineer-name"
                type="text"
                maxLength={80}
                value={settings.engineerName}
                onChange={(e) => update('engineerName', sanitizeInputText(e.target.value, 80))}
                className="w-full min-h-[42px] px-4 py-2 text-sm text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C]/60 focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/20 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="report-client-name"
                className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1.5"
              >
                {t.report.clientLabel}
              </label>
              <input
                id="report-client-name"
                type="text"
                maxLength={80}
                value={settings.clientName}
                onChange={(e) => update('clientName', sanitizeInputText(e.target.value, 80))}
                className="w-full min-h-[42px] px-4 py-2 text-sm text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C]/60 focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/20 transition-all"
              />
            </div>

            {/* White-Label Custom Logo Upload (Enterprise) */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!hasCustomLogo) {
                      openPricingModal('custom_logo');
                      return;
                    }
                    fileInputRef.current?.click();
                  }}
                  className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#334155] dark:text-slate-200 bg-[#F8FAFC] dark:bg-[#0D1117] hover:bg-slate-100 dark:hover:bg-[#1C2430] border border-dashed border-slate-300 dark:border-white/20 rounded-full transition-colors cursor-pointer"
                >
                  {hasCustomLogo ? (
                    <Upload className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FF9E2C]" />
                  )}
                  <span>
                    {lang === 'ar'
                      ? hasCustomLogo
                        ? 'رفع شعار الشركة'
                        : 'شعار الشركة (Enterprise)'
                      : hasCustomLogo
                      ? 'Upload Company Logo'
                      : 'Custom Logo (Enterprise)'}
                  </span>
                </button>
                {hasCustomLogo && safeLogoUrl && (
                  <button
                    type="button"
                    onClick={() => update('logoDataUrl', null)}
                    aria-label={t.report.removeLogo}
                    className="p-2.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-full border border-rose-200 dark:border-rose-500/25 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Priority Engineering Support Badge (Enterprise) */}
            {hasPriorityBadge && (
              <div className="px-3.5 py-2 rounded-xl bg-sky-50 dark:bg-[#06B6D4]/12 border border-sky-200 dark:border-[#06B6D4]/30 flex items-center gap-2 text-[11px] font-mono font-bold text-[#0369A1] dark:text-[#67E8F9]">
                <BadgeCheck className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? 'دعم هندسي ذو أولوية' : 'Priority Engineering Support'}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-2">
              {lang === 'ar' ? 'أقسام الشهادة' : 'Certificate Sections'}
            </h2>
            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <DarkToggleRow
                label={lang === 'ar' ? 'إظهار التكلفة والأسعار (ج.م)' : 'Show Cost & Pricing (EGP)'}
                checked={settings.showCost}
                isRtl={isRtl}
                onToggle={() => update('showCost', !settings.showCost)}
              />
              <DarkToggleRow
                label={lang === 'ar' ? 'تضمين مخطط العائد (5 سنوات)' : 'Include 5-Year ROI Chart'}
                checked={settings.showRoiChart}
                isRtl={isRtl}
                onToggle={() => update('showRoiChart', !settings.showRoiChart)}
              />
              <DarkToggleRow
                label={lang === 'ar' ? 'تضمين المعادلات الهندسية' : 'Include Engineering Formulas'}
                checked={settings.showFormulas}
                isRtl={isRtl}
                onToggle={() => update('showFormulas', !settings.showFormulas)}
              />
              <DarkToggleRow
                label={lang === 'ar' ? 'إضافة صفحة ملخص عربية' : 'Add Arabic Summary Page'}
                checked={settings.showArabicPage}
                isRtl={isRtl}
                onToggle={() => update('showArabicPage', !settings.showArabicPage)}
              />
            </div>
          </div>

          {/* Template Switcher: Technical Dossier vs. Executive Summary */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-2.5">
              {lang === 'ar' ? 'نمط الوثيقة' : 'Document Mode'}
            </h2>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-[#0D1117] border border-slate-200 dark:border-white/[0.08] rounded-full">
              <button
                type="button"
                onClick={() => update('minimalTemplate', false)}
                className={`relative min-h-[38px] py-2 text-[11px] font-semibold rounded-full transition-colors cursor-pointer ${
                  !isExecutive ? 'text-white dark:text-[#080B10]' : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {!isExecutive && (
                  <motion.span
                    layoutId="reportTemplatePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 bg-gradient-to-r from-[#D97706] to-[#B45309] dark:from-[#FF9E2C] dark:to-[#FDBA74] rounded-full"
                  />
                )}
                <span className="relative z-10">
                  {lang === 'ar' ? 'ملف تقني' : 'Technical Dossier'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => update('minimalTemplate', true)}
                className={`relative min-h-[38px] py-2 text-[11px] font-semibold rounded-full transition-colors cursor-pointer ${
                  isExecutive ? 'text-white dark:text-[#080B10]' : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {isExecutive && (
                  <motion.span
                    layoutId="reportTemplatePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 bg-gradient-to-r from-[#0284C7] to-[#0369A1] dark:from-[#06B6D4] dark:to-[#5EEAD4] rounded-full"
                  />
                )}
                <span className="relative z-10">
                  {lang === 'ar' ? 'ملخص تنفيذي' : 'Executive Summary'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-slate-200 dark:border-white/[0.08] bg-[#F1F5F9]/90 dark:bg-[#0D1117]/80 space-y-2.5">
          {!hasCleanPdf && (
            <button
              type="button"
              onClick={() => openPricingModal('clean_pdf')}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-50 dark:bg-[#FF9E2C]/12 border border-amber-200 dark:border-[#FF9E2C]/35 text-[11px] font-mono font-bold text-[#B45309] dark:text-[#FDBA74] hover:bg-amber-100 dark:hover:bg-[#FF9E2C]/20 transition-colors cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إزالة العلامة المائية (Pro)' : 'Remove watermark (Pro)'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="shimmer-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-sm font-bold transition-all cursor-pointer shadow-[0_10px_28px_-8px_rgba(217,119,6,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] dark:focus-visible:ring-white"
          >
            <Printer className="w-4 h-4" />
            <span>{lang === 'ar' ? 'طباعة / تصدير PDF A4' : 'Print / Export A4 PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className={`w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
              hasWhatsApp
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-sm'
                : 'bg-white dark:bg-[#121824] text-[#334155] dark:text-slate-200 border-slate-300 dark:border-white/15 hover:border-emerald-500/60'
            }`}
          >
            {hasWhatsApp ? (
              <MessageCircle className="w-4 h-4" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>
              {lang === 'ar'
                ? hasWhatsApp
                  ? 'مشاركة العرض عبر واتساب'
                  : 'مشاركة واتساب (Enterprise)'
                : hasWhatsApp
                ? 'Share Proposal on WhatsApp'
                : 'WhatsApp Share (Enterprise)'}
            </span>
          </button>
        </div>
      </aside>

      {/* RIGHT SIDE: Centered Bankable A4 Engineering Certificate */}
      <div className="flex-1 min-w-0 flex flex-col items-center gap-6 print:block">
        <article
          aria-label={t.report.proposalHeading}
          className="print-only-sheet relative w-full max-w-[794px] bg-white rounded-2xl print:rounded-none shadow-[0_24px_60px_-16px_rgba(15,23,42,0.16)] dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] print:shadow-none border border-slate-200/90 dark:border-white/10 print:border-0 overflow-hidden text-[#0F172A]"
        >
          {/* Free Tier Diagonal Watermark (visible on screen & print) */}
          {!hasCleanPdf && (
            <div
              aria-label="AquaWatt Demo Watermark"
              className="pointer-events-none select-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
            >
              <div className="-rotate-28 flex flex-col items-center gap-12 opacity-20">
                <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-widest uppercase text-[#0F172A] border-y-2 border-[#0F172A]/60 py-2 px-6 whitespace-nowrap">
                  AquaWatt Demo — Upgrade to Pro to remove
                </span>
                <span className="font-mono text-xl sm:text-2xl font-extrabold tracking-widest uppercase text-[#0F172A] whitespace-nowrap">
                  AquaWatt Demo — Upgrade to Pro to remove
                </span>
              </div>
            </div>
          )}

          {/* Top Certificate Accent Strip */}
          {!isExecutive && (
            <div className="h-2 w-full bg-gradient-to-r from-[#080B10] via-[#0F4C5C] to-[#FF9E2C]" />
          )}

          {/* Header Band */}
          <header
            className={`px-8 sm:px-10 pt-7 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-5 border-b ${
              isExecutive
                ? 'bg-[#080B10] text-white border-white/10'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                {hasCustomLogo && safeLogoUrl ? (
                  <img
                    src={safeLogoUrl}
                    alt={settings.engineerName}
                    className="h-9 max-w-[130px] object-contain rounded bg-white p-0.5 border border-slate-200"
                  />
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      isExecutive
                        ? 'bg-white/10 text-white border border-white/15'
                        : 'bg-[#080B10] text-white'
                    }`}
                  >
                    <AquaWattLogo className="w-4 h-4 shrink-0" light />
                    <span>AquaWatt</span>
                  </span>
                )}
                <span
                  className={`font-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                    isExecutive
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}
                >
                  {isExecutive ? 'BANKABLE EXECUTIVE SUMMARY' : 'OFFICIAL ENGINEERING DOSSIER'}
                </span>
                {hasPriorityBadge && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 font-bold">
                    <BadgeCheck className="w-3 h-3" />
                    <span>PRIORITY EPC</span>
                  </span>
                )}
              </div>

              <h2
                className={`mt-3 text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight ${
                  isExecutive ? 'text-white' : 'text-[#080B10]'
                }`}
              >
                {lang === 'ar'
                  ? 'شهادة التصميم الفني للضخ الشمسي'
                  : 'Solar Pumping Engineering Certificate'}
              </h2>
              <p className={`mt-1 text-xs ${isExecutive ? 'text-slate-300' : 'text-slate-600'}`}>
                {settings.engineerName} · {t.report.preparedFor}:{' '}
                <strong className={isExecutive ? 'text-white' : 'text-[#080B10]'}>
                  {settings.clientName || inputs.projectName}
                </strong>
              </p>
            </div>

            {/* Official QR Verification Block */}
            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
              <div className="p-1 rounded-lg bg-white border border-slate-200 shadow-xs">
                <QrWatermark seed={docRef} />
              </div>
              <div className="sm:text-end space-y-0.5">
                <div
                  dir="ltr"
                  className={`font-mono text-[10.5px] font-bold tabular-nums ${
                    isExecutive ? 'text-[#FF9E2C]' : 'text-[#0F4C5C]'
                  }`}
                >
                  {docRef}
                </div>
                <div className={`font-mono text-[10px] tabular-nums ${isExecutive ? 'text-slate-400' : 'text-slate-500'}`}>
                  {dateStr}
                </div>
                <div className={`text-[10px] ${isExecutive ? 'text-slate-400' : 'text-slate-500'}`}>
                  {lang === 'ar' ? regionLabelAr : regionLabelEn}
                </div>
              </div>
            </div>
          </header>

          <div className="px-8 sm:px-10 py-6 space-y-5">
            {/* 4-Column Certificate KPI Grid */}
            <section className="print-avoid-break grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {lang === 'ar' ? 'قدرة الألواح' : 'PV Capacity'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#080B10] tabular-nums" dir="ltr">
                  {result.arrayKw.toFixed(2)} kWp
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 mt-0.5 tabular-nums" dir="ltr">
                  {result.panelCount} × {result.panelSpec.watt}W
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {lang === 'ar' ? 'المضخة' : 'Pump Rating'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#080B10] tabular-nums" dir="ltr">
                  {result.pumpHp} HP
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 mt-0.5 tabular-nums" dir="ltr">
                  {result.pumpKw} kW / VFD {result.vfdKw}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {lang === 'ar' ? 'الرفع الكلي' : 'Dynamic Head'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#0F4C5C] tabular-nums" dir="ltr">
                  {result.tdhM.toFixed(1)} m
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 mt-0.5 tabular-nums" dir="ltr">
                  {inputs.dailyFlowM3} m³/day
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#080B10] text-white border border-[#080B10]">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {lang === 'ar' ? 'فترة الاسترداد' : 'Payback'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#FF9E2C] tabular-nums" dir="ltr">
                  {result.paybackYears.toFixed(1)} yrs
                </div>
                <div className="font-mono text-[10.5px] font-semibold text-emerald-400 mt-0.5 tabular-nums">
                  {result.systemHealthScore}% {result.validation.level === 'optimal' ? 'VERIFIED' : 'REVIEW'}
                </div>
              </div>
            </section>

            {/* Pump Curve Verification Disclaimer (No Fixed Ladder Assumption) */}
            <div className="print-avoid-break rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-[10.5px] leading-snug text-[#92400E]">
              <strong className="font-mono uppercase tracking-wide me-1.5">
                {lang === 'ar'
                  ? `تنبيه منحنى المضخة (${result.pumpHp} HP · ${result.designFlowM3Hr.toFixed(1)} م³/س @ ${result.tdhM.toFixed(2)} م):`
                  : `Pump Curve Notice (${result.pumpHp} HP · ${result.designFlowM3Hr.toFixed(1)} m³/h @ ${result.tdhM.toFixed(2)} m):`}
              </strong>
              {lang === 'ar' ? PUMP_CURVE_DISCLAIMER_AR : PUMP_CURVE_DISCLAIMER_EN}
            </div>

            {/* Topology Summary + Mini 5-Year ROI */}
            <section className="print-avoid-break grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
              <div
                className={`p-4 rounded-2xl border border-slate-200/80 bg-white flex flex-col justify-between ${
                  settings.showRoiChart ? 'sm:col-span-7' : 'sm:col-span-12'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-xs font-bold text-[#080B10]">
                    {lang === 'ar' ? 'معمارية المنظومة المعتمدة' : 'Certified System Topology'}
                  </h3>
                  <span className="font-mono text-[10.5px] font-semibold text-[#0F4C5C] tabular-nums" dir="ltr">
                    {result.stringsCount}S×{result.panelsPerString}P · Vmp {result.stringVmpHot.toFixed(0)}V@{result.cellTempC.toFixed(0)}°C
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5" dir="ltr">
                  <div className="flex-1 text-center py-2 px-2 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <div className="text-[10px] font-bold text-[#080B10]">PV Array</div>
                    <div className="font-mono text-[9.5px] text-slate-600 tabular-nums mt-0.5">
                      {result.panelCount}×{result.panelSpec.watt}W
                    </div>
                  </div>
                  <ArrowRight className="w-3 h-3 text-[#FF9E2C] shrink-0" />
                  <div className="flex-1 text-center py-2 px-2 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <div className="text-[10px] font-bold text-[#080B10]">VFD</div>
                    <div className="font-mono text-[9.5px] text-slate-600 tabular-nums mt-0.5">
                      {result.vfdKw} kW
                    </div>
                  </div>
                  <ArrowRight className="w-3 h-3 text-[#06B6D4] shrink-0" />
                  <div className="flex-1 text-center py-2 px-2 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <div className="text-[10px] font-bold text-[#080B10]">Pump</div>
                    <div className="font-mono text-[9.5px] text-slate-600 tabular-nums mt-0.5">
                      {result.pumpHp} HP
                    </div>
                  </div>
                  <ArrowRight className="w-3 h-3 text-[#14B8A6] shrink-0" />
                  <div className="flex-1 text-center py-2 px-2 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <div className="text-[10px] font-bold text-[#080B10]">Head</div>
                    <div className="font-mono text-[9.5px] text-slate-600 tabular-nums mt-0.5">
                      {result.tdhM.toFixed(1)}m
                    </div>
                  </div>
                </div>
              </div>

              {settings.showRoiChart && (
                <div className="sm:col-span-5 p-4 rounded-2xl border border-slate-200/80 bg-white flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#080B10]">
                      {lang === 'ar' ? 'العائد (5 سنوات)' : '5-Year ROI'}
                    </h3>
                    {breakEvenMonth !== null && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold tabular-nums">
                        M{breakEvenMonth}
                      </span>
                    )}
                  </div>

                  <div className="flex items-end justify-between gap-3 mt-3">
                    <div className="shrink-0">
                      <div className="text-xs font-bold text-[#080B10]">Break-even</div>
                      <div className="font-mono text-[10.5px] font-semibold text-[#0F4C5C] tabular-nums mt-0.5" dir="ltr">
                        +{netSavingsCompact} EGP
                      </div>
                    </div>

                    <div className="h-12 w-28 shrink-0" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={result.roiSeries} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                          <Line type="monotone" dataKey="solarCumulative" stroke="#10B981" strokeWidth={2} dot={false} isAnimationActive={false} />
                          <Line type="monotone" dataKey="dieselCumulative" stroke="#D97706" strokeWidth={1.6} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                          {breakEvenMonth !== null && result.breakEvenPoint && (
                            <>
                              <ReferenceLine x={breakEvenMonth} stroke="#0F4C5C" strokeOpacity={0.35} strokeDasharray="2 2" />
                              <ReferenceDot x={breakEvenMonth} y={result.breakEvenPoint.solarCumulative} r={3} fill="#10B981" stroke="#FFFFFF" strokeWidth={1} />
                            </>
                          )}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Conditional Formulas Box */}
            {settings.showFormulas && !isExecutive && (
              <section className="print-avoid-break rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F4C5C]">
                    {t.report.formulasTitle}
                  </h3>
                  <span className="font-mono text-[9.5px] text-slate-500 tabular-nums" dir="ltr">
                    T_amb {result.ambientTempC}°C · T_cell {result.cellTempC.toFixed(1)}°C · R_Cu {result.copperResistivityAtTemp.toFixed(4)} Ω·mm²/m
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[10.5px] tabular-nums" dir="ltr">
                  <div>
                    <div className="font-bold text-[#080B10]">TDH (m)</div>
                    <div className="text-slate-600 mt-0.5">{result.tdhFormula}</div>
                  </div>
                  <div>
                    <div className="font-bold text-[#080B10]">E_hyd (kWh/d)</div>
                    <div className="text-slate-600 mt-0.5">
                      ({inputs.dailyFlowM3}×{result.tdhM.toFixed(2)})÷(367×{(inputs.pumpEfficiencyPct / 100).toFixed(2)}) = <strong>{result.hydraulicEnergyKwh.toFixed(2)}</strong>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-[#080B10]">PV_req (kWp)</div>
                    <div className="text-slate-600 mt-0.5">
                      {result.totalDailyEnergyKwh.toFixed(1)}÷({inputs.psh}×{inputs.deratingFactor.toFixed(2)}) = <strong>{result.requiredPvKw.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* BOM Table */}
            <section className="print-avoid-break pt-1">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <h3 className="text-sm font-bold text-[#080B10]">{t.report.bomHeading}</h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Vendor-Neutral Spec
                </span>
              </div>

              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="py-2 text-start font-semibold">{t.breakdown.colItem}</th>
                    <th className="py-2 px-2 text-start font-semibold">{t.breakdown.colSpec}</th>
                    <th className="py-2 text-end font-semibold">
                      {settings.showCost ? 'ESTIMATE' : t.breakdown.colQty}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.bom.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 font-semibold text-[#080B10] pe-2">
                        {lang === 'ar' ? item.nameAr : item.nameEn}{' '}
                        <span className="font-mono font-normal text-slate-500 text-[11px] tabular-nums">
                          ({item.qty} {lang === 'ar' ? item.unitAr : item.unitEn})
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono text-[10.5px] text-slate-500">
                        {lang === 'ar' ? item.specAr : item.specEn}
                      </td>
                      <td className="py-2 text-end font-mono font-bold text-[#080B10] tabular-nums whitespace-nowrap" dir="ltr">
                        {settings.showCost
                          ? `${formatEgp(item.totalPriceEgp)} EGP`
                          : `${item.qty} ${lang === 'ar' ? item.unitAr : item.unitEn}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="pt-3 mt-1 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  {lang === 'ar'
                    ? 'لا يشمل أعمال حفر البئر والحفر المدني'
                    : 'Excludes borehole drilling & civil trenching'}
                </span>
                {settings.showCost && (
                  <div className="flex items-baseline gap-2 font-mono tabular-nums" dir="ltr">
                    <span className="text-slate-500 text-[11px] uppercase">Total CAPEX:</span>
                    <span className="text-lg font-bold text-[#080B10]">
                      {formatEgp(result.totalCostEgp)} EGP
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* Certificate Verification Footer */}
            <footer className="print-avoid-break pt-4 border-t border-slate-200 text-[10.5px] text-slate-500 leading-relaxed flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex items-start gap-2 max-w-md">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  {lang === 'ar'
                    ? 'وثيقة تصميم أولية صادرة وفق معايير IEC 61724 و Hazen-Williams. يجب مطابقة اختيار المعدات النهائي مع نشرات المصنّعين قبل التنفيذ.'
                    : 'Preliminary bankable sizing dossier per IEC 61724 & Hazen-Williams standards. Final equipment must be verified against OEM datasheets prior to procurement.'}
                </p>
              </div>
              <div className="sm:text-end shrink-0">
                <div className="font-bold text-[#080B10]">{settings.engineerName}</div>
                <div className="font-mono text-[9.5px] text-slate-400" dir="ltr">
                  VERIFY: {docRef}
                </div>
              </div>
            </footer>
          </div>
        </article>

        {/* Optional Page 2: Arabic Executive Summary */}
        {settings.showArabicPage && (
          <article
            dir="rtl"
            lang="ar"
            aria-label="ملخص العرض الفني بالعربية"
            className="print-only-sheet relative w-full max-w-[794px] bg-white rounded-3xl print:rounded-none shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] print:shadow-none border border-white/10 print:border-0 overflow-hidden text-[#0F172A] print:mt-6"
            style={{ breakBefore: 'page', pageBreakBefore: 'always' }}
          >
            {!hasCleanPdf && (
              <div className="pointer-events-none select-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden">
                <span className="-rotate-25 font-mono text-2xl font-extrabold tracking-widest uppercase text-[#0F172A] opacity-20 border-y-2 border-[#0F172A]/60 py-2 px-6 whitespace-nowrap" dir="ltr">
                  AquaWatt Demo — Upgrade to Pro to remove
                </span>
              </div>
            )}
            <div className="h-2 w-full bg-gradient-to-r from-[#080B10] via-[#0F4C5C] to-[#FF9E2C]" />
            <div className="px-8 sm:px-10 py-8 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#080B10]">
                    الملخص التنفيذي للعرض الفني (النسخة العربية)
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    إعداد: {settings.engineerName} · العميل: {settings.clientName}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-[#0F4C5C] tabular-nums" dir="ltr">
                  {docRef}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500">قدرة الألواح</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums" dir="ltr">{result.arrayKw.toFixed(2)} kWp</div>
                  <div className="text-slate-600 font-mono" dir="ltr">{result.panelCount} × {result.panelSpec.watt}W</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500">قدرة المضخة</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums" dir="ltr">{result.pumpHp} HP</div>
                  <div className="text-slate-600 font-mono" dir="ltr">{result.pumpKw} kW</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500">الرفع الكلي</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums" dir="ltr">{result.tdhM.toFixed(1)} m</div>
                  <div className="text-slate-600 font-mono" dir="ltr">{inputs.dailyFlowM3} m³/day</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#080B10] text-white">
                  <div className="text-slate-400">فترة الاسترداد</div>
                  <div className="mt-1 font-mono text-lg font-bold text-[#FF9E2C] tabular-nums" dir="ltr">{result.paybackYears.toFixed(1)} yrs</div>
                  <div className="text-emerald-400 font-mono" dir="ltr">{formatEgp(result.annualSolarSavingsEgp)} EGP/yr</div>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                يعتمد هذا التصميم على موقع {regionLabelAr} باحتياج يومي قدره {inputs.dailyFlowM3} متر مكعب،
                ومنسوب مياه ساكن {inputs.staticHeadM} متر، مع مصفوفة متوازنة تضم{' '}
                {result.stringsCount} {result.stringsCount === 1 ? 'سلسلة' : 'سلاسل'} ×{' '}
                {result.panelsPerString} لوح شمسي، وعاكس VFD بقدرة {result.vfdKw} كيلوواط.
                {settings.showCost
                  ? ` التكلفة الإجمالية التقديرية: ${formatEgp(result.totalCostEgp)} جنيه مصري (لا تشمل حفر البئر).`
                  : ''}
              </p>

              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-[11px] text-[#92400E] leading-snug">
                <strong>تنبيه المضخة ({result.pumpHp} HP · {result.designFlowM3Hr.toFixed(1)} م³/س @ {result.tdhM.toFixed(2)} م):</strong>{' '}
                {PUMP_CURVE_DISCLAIMER_AR}
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
