import { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';
import { ArrowRight, ArrowLeft, Gauge, Sun, FileText } from 'lucide-react';
import { Lang, ScreenId, TRANSLATIONS } from '../utils/i18n';
import { SizingResult } from '../utils/solarMath';
import { ThemeMode } from '../utils/storage';
import { LiveSchematic } from './LiveSchematic';

interface LandingScreenProps {
  lang: Lang;
  theme: ThemeMode;
  result: SizingResult;
  onNavigate: (screen: ScreenId) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_solar_farm_1798135838330.jpg';

function KpiCountUp({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const controls = animate(0, target, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setVal(v),
    });
    return () => controls.stop();
  }, [target]);

  const formatted = Number.isInteger(target) ? Math.round(val).toString() : val.toFixed(1);
  return (
    <span className="font-mono tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function LandingScreen({ lang, theme, result, onNavigate }: LandingScreenProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const [imgError, setImgError] = useState(false);

  const isOptimal = result.validation.level === 'optimal';
  const statusText = isOptimal
    ? lang === 'ar'
      ? `مثالي ${result.systemHealthScore}%`
      : `Optimal ${result.systemHealthScore}%`
    : lang === 'ar'
    ? 'يتطلب مراجعة'
    : 'Review Needed';

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#080B10] cad-grid-bg text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      {/* Dual-Theme Architectural Hero */}
      <section className="relative w-full min-h-[620px] lg:h-[750px] overflow-hidden bg-[#F1F5F9] dark:bg-[#080B10] flex items-center">
        {!imgError ? (
          <img
            src={HERO_IMAGE}
            alt="Sunlit agricultural solar farm beside irrigated farmland rows"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-22 dark:opacity-68 transition-opacity duration-300"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#F8FAFC] via-[#F1F5F9] to-[#E2E8F0] dark:from-[#080B10] dark:via-[#0D1117] dark:to-[#121824]" />
        )}

        {/* Measured Directional Theme Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? isRtl
                ? 'linear-gradient(to left, rgba(8,11,16,0.92) 0%, rgba(8,11,16,0.72) 48%, rgba(8,11,16,0.28) 100%)'
                : 'linear-gradient(to right, rgba(8,11,16,0.92) 0%, rgba(8,11,16,0.72) 48%, rgba(8,11,16,0.28) 100%)'
              : isRtl
              ? 'linear-gradient(to left, rgba(248,250,252,0.95) 0%, rgba(248,250,252,0.82) 52%, rgba(248,250,252,0.35) 100%)'
              : 'linear-gradient(to right, rgba(248,250,252,0.95) 0%, rgba(248,250,252,0.82) 52%, rgba(248,250,252,0.35) 100%)',
          }}
        />

        {/* Seamless Bottom Fade */}
        <div
          className="absolute inset-x-0 bottom-0 h-56 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(to top, #080B10 0%, rgba(8,11,16,0.88) 36%, rgba(8,11,16,0) 100%)'
              : 'linear-gradient(to top, #F8FAFC 0%, rgba(248,250,252,0.88) 38%, rgba(248,250,252,0) 100%)',
          }}
        />

        {/* Ambient Radiant Radial Gradient adapted to active theme */}
        <div
          className="pointer-events-none absolute -top-24 left-1/4 w-[620px] h-[380px] rounded-full blur-[120px] opacity-60 dark:opacity-25 bg-gradient-to-br from-amber-500/20 via-amber-400/10 to-transparent"
        />
        <div
          className="pointer-events-none absolute bottom-12 right-10 w-[420px] h-[280px] rounded-full blur-[110px] opacity-35 dark:opacity-18"
          style={{ background: isDark ? '#06B6D4' : '#0284C7' }}
        />

        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-14 md:pt-28 lg:pt-16 lg:pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 text-start"
            >
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#B45309] dark:text-[#FDBA74] mb-4">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D97706] dark:bg-[#FF9E2C] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D97706] dark:bg-[#FF9E2C]" />
                </span>
                <span>
                  {lang === 'ar' ? 'IEC 61724 · هندسة الضخ الشمسي' : 'IEC 61724 · Hazen-Williams Engine'}
                </span>
              </div>

              <h1
                className="text-[#0F172A] dark:text-white font-bold tracking-tight leading-[1.03]"
                style={{ fontSize: 'clamp(2.55rem, 5.4vw, 4.35rem)', textWrap: 'balance' }}
              >
                {t.hero.titleLine1}
                <br />
                <span className="bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#D97706] dark:from-white dark:via-[#FDBA74] dark:to-[#FF9E2C] bg-clip-text text-transparent">
                  {t.hero.titleLine2}
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#334155] dark:text-slate-300 max-w-xl leading-relaxed">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="shimmer-btn inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-sm font-bold transition-all cursor-pointer whitespace-nowrap shadow-[0_14px_32px_-8px_rgba(217,119,6,0.45)] dark:shadow-[0_14px_36px_-10px_rgba(255,158,44,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] dark:focus-visible:ring-white"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('breakdown')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-full bg-white/90 dark:bg-[#121824]/85 backdrop-blur-xl text-[#0F172A] dark:text-white text-sm font-semibold border border-slate-300/90 dark:border-white/10 hover:bg-white dark:hover:bg-[#1C2430] hover:border-slate-400 dark:hover:border-white/25 transition-all cursor-pointer whitespace-nowrap shadow-md dark:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#06B6D4]"
                >
                  <span>{t.hero.secondaryCta}</span>
                </button>
              </div>
            </motion.div>

            {/* Right 3D Tilted Interactive Mini-Calculator Telemetry Preview */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 hero-perspective"
            >
              <div className="hero-tilt-card precision-card precision-card-accent backdrop-blur-2xl rounded-2xl p-6 sm:p-7 relative overflow-hidden">
                <div
                  className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full blur-[70px] opacity-20 dark:opacity-25"
                  style={{ background: isDark ? '#06B6D4' : '#0284C7' }}
                />

                <div className="relative flex items-center justify-between gap-4 pb-4 border-b border-slate-200/90 dark:border-white/[0.08]">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
                      Live Sizing HUD
                    </div>
                    <span className="text-sm font-bold text-[#0F172A] dark:text-white">
                      {t.hero.previewLabel}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold ${
                      isOptimal
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#B45309] dark:text-amber-400'
                    }`}
                  >
                    <span className="relative flex h-2 w-2">
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                          isOptimal ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      <span
                        className={`relative inline-flex rounded-full h-2 w-2 ${
                          isOptimal ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                    </span>
                    <span>{statusText}</span>
                  </span>
                </div>

                <dl className="relative divide-y divide-slate-200/80 dark:divide-white/[0.07]">
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {t.hero.tdhLabel}
                    </dt>
                    <dd className="font-mono text-lg font-bold text-[#0284C7] dark:text-[#06B6D4] tabular-nums" dir="ltr">
                      {result.tdhM.toFixed(1)} m
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {t.hero.pumpLabel}
                    </dt>
                    <dd className="font-mono text-lg font-bold text-[#0F172A] dark:text-white tabular-nums" dir="ltr">
                      {result.pumpHp} HP
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {t.hero.pvLabel}
                    </dt>
                    <dd className="font-mono text-lg font-bold text-[#D97706] dark:text-[#FF9E2C] tabular-nums" dir="ltr">
                      {result.arrayKw.toFixed(2)} kWp
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-3.5">
                    <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {t.hero.panelsLabel}
                    </dt>
                    <dd className="font-mono text-sm font-semibold text-[#334155] dark:text-slate-200 tabular-nums" dir="ltr">
                      {result.panelCount} × {result.panelSpec.watt}W ({result.stringsCount}S×{result.panelsPerString}P)
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="mt-5 w-full min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{lang === 'ar' ? 'تعديل معطيات التصميم' : 'Open Interactive Calculator'}</span>
                  <ArrowIcon className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FF9E2C]" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Precision KPI Strip */}
      <section className="w-full bg-white/80 dark:bg-[#0D1117]/80 border-t border-b border-slate-200/90 dark:border-white/[0.08]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8">
            <div className="px-4 sm:px-6 lg:border-e border-slate-200 dark:border-white/[0.08] first:ps-0">
              <span className="block w-6 h-0.5 bg-[#D97706] dark:bg-[#FF9E2C] mb-3 rounded-full" aria-hidden="true" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                <KpiCountUp target={3} suffix={lang === 'ar' ? ' د' : ' min'} />
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 font-medium">
                {t.kpis[0].label}
              </p>
            </div>

            <div className="px-4 sm:px-6 lg:border-e border-slate-200 dark:border-white/[0.08]">
              <span className="block w-6 h-0.5 bg-[#0284C7] dark:bg-[#06B6D4] mb-3 rounded-full" aria-hidden="true" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                <KpiCountUp target={1.5} prefix="±" suffix="%" />
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 font-medium">
                {t.kpis[1].label}
              </p>
            </div>

            <div className="px-4 sm:px-6 lg:border-e border-slate-200 dark:border-white/[0.08]">
              <span className="block w-6 h-0.5 bg-emerald-600 dark:bg-[#10B981] mb-3 rounded-full" aria-hidden="true" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                <KpiCountUp target={100} suffix="%" />
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 font-medium">
                {t.kpis[2].label}
              </p>
            </div>

            <div className="px-4 sm:px-6">
              <span className="block w-6 h-0.5 bg-[#B45309] dark:bg-[#EAB308] mb-3 rounded-full" aria-hidden="true" />
              <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                PDF
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 font-medium">
                {t.kpis[3].label}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Schematic Showcase + 3 Feature Modules */}
      <section className="w-full bg-[#F8FAFC] dark:bg-[#080B10] cad-grid-bg">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
          <LiveSchematic lang={lang} result={result} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="precision-card precision-card-accent rounded-2xl p-7 hover:-translate-y-0.5 transition-all flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-[#06B6D4]/12 border border-sky-200 dark:border-[#06B6D4]/25 flex items-center justify-center mb-5">
                <Gauge className="w-5 h-5 text-[#0284C7] dark:text-[#06B6D4]" strokeWidth={1.9} />
              </div>
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">{t.features[0].title}</h2>
              <p className="mt-2 text-sm text-[#334155] dark:text-slate-400 leading-relaxed">{t.features[0].desc}</p>
            </div>

            <div className="precision-card precision-card-accent rounded-2xl p-7 hover:-translate-y-0.5 transition-all flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-[#FF9E2C]/12 border border-amber-200 dark:border-[#FF9E2C]/25 flex items-center justify-center mb-5">
                <Sun className="w-5 h-5 text-[#D97706] dark:text-[#FF9E2C]" strokeWidth={1.9} />
              </div>
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">{t.features[1].title}</h2>
              <p className="mt-2 text-sm text-[#334155] dark:text-slate-400 leading-relaxed">{t.features[1].desc}</p>
            </div>

            <div className="precision-card precision-card-accent rounded-2xl p-7 hover:-translate-y-0.5 transition-all flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-[#10B981]/12 border border-emerald-200 dark:border-[#10B981]/25 flex items-center justify-center mb-5">
                <FileText className="w-5 h-5 text-emerald-700 dark:text-[#10B981]" strokeWidth={1.9} />
              </div>
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">{t.features[2].title}</h2>
              <p className="mt-2 text-sm text-[#334155] dark:text-slate-400 leading-relaxed">{t.features[2].desc}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
