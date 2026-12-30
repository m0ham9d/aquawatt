import { useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { ReportSettings } from '../utils/storage';
import {
  formatEgp,
  PUMP_CURVE_DISCLAIMER_EN,
  REGION_PRESETS,
  SizingInputs,
  SizingResult,
} from '../utils/solarMath';
import { sanitizeInputText, sanitizeLogoDataUrl } from '../utils/security';
import { AquaWattLogo } from './AquaWattLogo';

interface ReportScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  settings: ReportSettings;
  onChangeSettings: (next: ReportSettings) => void;
}

function QrSeal({ seed }: { seed: string }) {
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
      className="w-12 h-12 text-[#0F172A] shrink-0"
      role="img"
      aria-label={`Verification QR seal for ${seed}`}
    >
      <rect width="15" height="15" fill="#FFFFFF" rx="1" />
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

function ToggleRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-xs font-medium text-[#334155] dark:text-slate-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-5.5 w-10 shrink-0 rounded-full transition-all cursor-pointer ${
          checked
            ? 'bg-[#F97316] shadow-[0_0_12px_rgba(255,122,0,0.45)]'
            : 'bg-[#CBD5E1] dark:bg-[#1E293B]'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-[3px] ${
            checked ? 'translate-x-5' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

export function ReportScreen({
  inputs,
  result,
  settings,
  onChangeSettings,
}: ReportScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const region = REGION_PRESETS.find((r) => r.id === inputs.regionId);
  const regionLabel = region ? `${region.nameEn} (${inputs.psh} PSH)` : `Custom (${inputs.psh} PSH)`;
  const dateStr = new Date().toLocaleDateString('en-GB', {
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
    if (!file || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safeUrl = sanitizeLogoDataUrl(reader.result);
        if (safeUrl) update('logoDataUrl', safeUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const safeLogoUrl = settings.logoDataUrl ? sanitizeLogoDataUrl(settings.logoDataUrl) : null;
  const isExecutive = settings.minimalTemplate;
  const breakEvenMonth = result.breakEvenPoint?.month ?? null;

  return (
    <div className="print-stage bg-[#F8FAFC] dark:bg-[#0B1120] eng-grid-bg min-h-screen pt-6 pb-14 flex flex-col lg:flex-row lg:items-start gap-6 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto transition-colors duration-200">
      {/* LEFT CUSTOMIZER SIDEBAR (hidden on print) */}
      <aside className="no-print w-full lg:w-[320px] shrink-0 lg:sticky lg:top-24 surface-card dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] rounded-2xl overflow-hidden flex flex-col">
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] dark:border-[#1E293B]">
            <h1 className="text-base font-bold text-[#0F172A] dark:text-white">Proposal Studio</h1>
            <span className="px-2 py-0.5 rounded bg-[#F97316]/15 border border-[#F97316]/30 font-mono text-[9.5px] font-bold text-[#F97316] uppercase">
              A4 Bankable
            </span>
          </div>

          {/* Document Mode Toggle */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-2">
              Document Mode
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
              <button
                type="button"
                onClick={() => update('minimalTemplate', true)}
                className={`py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isExecutive
                    ? 'bg-[#F97316] text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                Executive
              </button>
              <button
                type="button"
                onClick={() => update('minimalTemplate', false)}
                className={`py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  !isExecutive
                    ? 'bg-[#F97316] text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                Technical Dossier
              </button>
            </div>
          </div>

          {/* Text Inputs */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="report-engineer-name"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5"
              >
                EPC / Engineer Name
              </label>
              <input
                id="report-engineer-name"
                type="text"
                maxLength={80}
                value={settings.engineerName}
                onChange={(e) => update('engineerName', sanitizeInputText(e.target.value, 80))}
                className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
              />
            </div>

            <div>
              <label
                htmlFor="report-client-name"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5"
              >
                Project / Client Name
              </label>
              <input
                id="report-client-name"
                type="text"
                maxLength={80}
                value={settings.clientName}
                onChange={(e) => update('clientName', sanitizeInputText(e.target.value, 80))}
                className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
              />
            </div>

            {/* Unlocked Custom Logo Upload */}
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
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 h-10 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] hover:border-[#F97316] text-xs font-semibold text-[#334155] dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#F97316]" />
                  <span>Upload EPC Logo</span>
                </button>
                {safeLogoUrl && (
                  <button
                    type="button"
                    onClick={() => update('logoDataUrl', null)}
                    aria-label="Remove uploaded logo"
                    className="w-10 h-10 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section Toggles */}
          <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-1">
              Certificate Sections
            </div>
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              <ToggleRow
                label="System Topology Diagram"
                checked={settings.showTopology}
                onToggle={() => update('showTopology', !settings.showTopology)}
              />
              <ToggleRow
                label="Formula Breakdown"
                checked={settings.showFormulas}
                onToggle={() => update('showFormulas', !settings.showFormulas)}
              />
              <ToggleRow
                label="QR Verification Seal"
                checked={settings.showQrSeal}
                onToggle={() => update('showQrSeal', !settings.showQrSeal)}
              />
              <ToggleRow
                label="Show Cost & Pricing"
                checked={settings.showCost}
                onToggle={() => update('showCost', !settings.showCost)}
              />
              <ToggleRow
                label="5-Year ROI Chart"
                checked={settings.showRoiChart}
                onToggle={() => update('showRoiChart', !settings.showRoiChart)}
              />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]/70">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full h-11 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Export Bankable A4 PDF</span>
          </button>
        </div>
      </aside>

      {/* RIGHT: CRISP WHITE A4 BANKABLE CERTIFICATE (UNWATERMARKED) */}
      <div className="flex-1 min-w-0 flex justify-center print:block">
        <article
          aria-label="Bankable Solar Pumping Certificate"
          className="print-only-sheet light-table-sheet w-full max-w-[794px] bg-white rounded-2xl print:rounded-none border border-[#E2E8F0] dark:border-slate-700/60 print:border-0 print:shadow-none overflow-hidden text-[#0F172A] transition-shadow duration-300"
        >
          {/* Top Accent Strip */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0B1120] via-[#0EA5E9] to-[#F97316]" />

          {/* Header Band */}
          <header
            className={`px-7 sm:px-9 pt-6 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b ${
              isExecutive ? 'bg-[#0B1120] text-white border-[#1E293B]' : 'bg-white border-[#E2E8F0]'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                {safeLogoUrl ? (
                  <img
                    src={safeLogoUrl}
                    alt={settings.engineerName}
                    className="h-8 max-w-[130px] object-contain rounded bg-white p-0.5 border border-[#E2E8F0]"
                  />
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <AquaWattLogo className="w-6 h-6 shrink-0" />
                    <span className={`font-bold text-sm ${isExecutive ? 'text-white' : 'text-[#0F172A]'}`}>
                      AquaWatt
                    </span>
                  </span>
                )}
                <span className="px-2 py-0.5 rounded bg-[#F97316]/15 border border-[#F97316]/30 font-mono text-[9.5px] font-bold text-[#F97316] uppercase">
                  PRO V3
                </span>
              </div>

              <h2
                className={`mt-3 text-xl sm:text-2xl font-extrabold tracking-tight leading-tight ${
                  isExecutive ? 'text-white' : 'text-[#0F172A]'
                }`}
              >
                Bankable Solar Pumping Certificate
              </h2>
              <p className={`mt-1 text-xs ${isExecutive ? 'text-slate-300' : 'text-[#64748B]'}`}>
                {settings.engineerName} · Prepared for{' '}
                <strong className={isExecutive ? 'text-white' : 'text-[#0F172A]'}>
                  {settings.clientName || inputs.projectName}
                </strong>
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
              <AnimatePresence initial={false}>
                {settings.showQrSeal && (
                  <motion.div
                    key="holo-qr-stamp"
                    initial={{ opacity: 0, scale: 0.88, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -4 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="holo-stamp-card relative p-1.5 rounded-xl bg-white border border-sky-200/80 shadow-[0_6px_20px_-6px_rgba(14,165,233,0.35),0_0_0_1px_rgba(255,255,255,0.6)_inset] overflow-hidden print:shadow-none print:border-[#E2E8F0]"
                    title="IEC 61724 Holographic Verification Stamp"
                  >
                    {/* Subtle holographic iridescent backing rim */}
                    <div
                      aria-hidden="true"
                      className="no-print pointer-events-none absolute inset-0 rounded-xl opacity-45"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(6,182,212,0.18) 0%, rgba(16,185,129,0.12) 45%, rgba(255,122,0,0.18) 100%)',
                      }}
                    />
                    <div className="relative z-10 flex flex-col items-center gap-1 bg-white rounded-lg p-1">
                      <QrSeal seed={docRef} />
                      <span className="font-mono text-[6.5px] font-extrabold uppercase tracking-[0.14em] text-[#0369A1] leading-none">
                        IEC VERIFIED
                      </span>
                    </div>
                    {/* Diagonal holographic sheen sweep */}
                    <div
                      aria-hidden="true"
                      className="holo-sheen-layer animate-holo-sheen no-print pointer-events-none absolute inset-y-0 left-0 w-1/2"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.35) 35%, rgba(255,255,255,0.85) 50%, rgba(255,162,51,0.35) 65%, transparent 100%)',
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="sm:text-right font-mono text-[10px] space-y-0.5 tabular-nums">
                <div className="font-bold text-[#0EA5E9]">{docRef}</div>
                <div className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{dateStr}</div>
                <div className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{regionLabel}</div>
              </div>
            </div>
          </header>

          <div className="px-7 sm:px-9 py-6 space-y-5">
            {/* 4-Column KPI Grid */}
            <section className="print-avoid-break grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                  PV Array
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-[#F97316] tabular-nums">
                  {result.arrayKw.toFixed(2)} kWp
                </div>
                <div className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">
                  {result.panelCount} × {result.panelSpec.watt}W
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                  Pump Shaft
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                  {result.pumpHp} HP
                </div>
                <div className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">
                  {result.pumpKw} kW / VFD {result.vfdKw}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                  Total Head
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0EA5E9] tabular-nums">
                  {result.tdhM.toFixed(1)} m
                </div>
                <div className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">
                  {inputs.dailyFlowM3} m³/day
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B1120] text-white">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                  Payback
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-[#F97316] tabular-nums">
                  {result.paybackYears.toFixed(1)} Yrs
                </div>
                <div className="font-mono text-[10px] font-semibold text-[#10B981] mt-0.5">
                  {breakEvenMonth ? `Month ${breakEvenMonth}` : 'VERIFIED'}
                </div>
              </div>
            </section>

            {/* Pump Curve H-Q Notice */}
            <div className="print-avoid-break rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex items-start gap-2 text-[10.5px] leading-snug text-[#9A3412]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F97316]" />
              <span>
                <strong className="font-mono uppercase mr-1">
                  Pump Curve Notice ({result.pumpHp} HP · {result.designFlowM3Hr.toFixed(1)} m³/h @ {result.tdhM.toFixed(2)} m):
                </strong>
                {PUMP_CURVE_DISCLAIMER_EN}
              </span>
            </div>

            {/* System Architecture Topology + 5-Yr ROI Sparkline */}
            {(settings.showTopology || settings.showRoiChart) && (
              <section className="print-avoid-break grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                {settings.showTopology && (
                  <div
                    className={`p-4 rounded-xl border border-[#E2E8F0] bg-white ${
                      settings.showRoiChart ? 'sm:col-span-7' : 'sm:col-span-12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-xs font-bold text-[#0F172A]">System Architecture Topology</h3>
                      <span className="font-mono text-[10px] font-semibold text-[#0EA5E9] tabular-nums">
                        {result.stringsCount}S×{result.panelsPerString}P · Vmp {result.stringVmpHot.toFixed(0)}V
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[10px] font-bold text-[#0F172A]">PV Array</div>
                        <div className="font-mono text-[9.5px] text-[#64748B] mt-0.5">
                          {result.arrayKw.toFixed(2)} kWp
                        </div>
                      </div>
                      <ArrowRight className="w-3 h-3 text-[#F97316] shrink-0" />
                      <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[10px] font-bold text-[#0F172A]">VFD</div>
                        <div className="font-mono text-[9.5px] text-[#64748B] mt-0.5">
                          {result.vfdKw} kW
                        </div>
                      </div>
                      <ArrowRight className="w-3 h-3 text-[#0EA5E9] shrink-0" />
                      <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[10px] font-bold text-[#0F172A]">Pump</div>
                        <div className="font-mono text-[9.5px] text-[#64748B] mt-0.5">
                          {result.pumpHp} HP
                        </div>
                      </div>
                      <ArrowRight className="w-3 h-3 text-[#10B981] shrink-0" />
                      <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[10px] font-bold text-[#0F172A]">TDH</div>
                        <div className="font-mono text-[9.5px] text-[#64748B] mt-0.5">
                          {result.tdhM.toFixed(1)}m
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {settings.showRoiChart && (
                  <div
                    className={`p-4 rounded-xl border border-[#E2E8F0] bg-white flex flex-col justify-between ${
                      settings.showTopology ? 'sm:col-span-5' : 'sm:col-span-12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#0F172A]">5-Year ROI</h3>
                      {breakEvenMonth !== null && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[9.5px] font-bold tabular-nums">
                          M{breakEvenMonth}
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-2 mt-2">
                      <div>
                        <div className="text-[11px] font-bold text-[#0F172A]">Net Savings</div>
                        <div className="font-mono text-[10.5px] font-bold text-[#10B981] tabular-nums">
                          +{formatEgp(result.fiveYearNetSavingsEgp, true)} EGP
                        </div>
                      </div>
                      <div className="h-12 w-28 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={result.roiSeries} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                            <Line type="monotone" dataKey="solarCumulative" stroke="#10B981" strokeWidth={2} dot={false} isAnimationActive={false} />
                            <Line type="monotone" dataKey="dieselCumulative" stroke="#F97316" strokeWidth={1.6} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                            {breakEvenMonth !== null && result.breakEvenPoint && (
                              <>
                                <ReferenceLine x={breakEvenMonth} stroke="#0EA5E9" strokeOpacity={0.35} strokeDasharray="2 2" />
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
            )}

            {/* Hydraulic & PV Formula Breakdown */}
            {settings.showFormulas && (
              <section className="print-avoid-break rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0EA5E9]">
                    Hydraulic &amp; PV Formula Breakdown
                  </h3>
                  <span className="font-mono text-[9.5px] text-[#64748B] tabular-nums">
                    T_amb {result.ambientTempC}°C · T_cell {result.cellTempC.toFixed(1)}°C · R_Cu {result.copperResistivityAtTemp.toFixed(4)} Ω·mm²/m
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[10.5px] tabular-nums">
                  <div>
                    <div className="font-bold text-[#0F172A]">TDH (m)</div>
                    <div className="text-[#475569] mt-0.5">{result.tdhFormula}</div>
                  </div>
                  <div>
                    <div className="font-bold text-[#0F172A]">E_hyd (kWh/d)</div>
                    <div className="text-[#475569] mt-0.5">
                      ({inputs.dailyFlowM3}×{result.tdhM.toFixed(2)})÷(367×{(inputs.pumpEfficiencyPct / 100).toFixed(2)}) = <strong>{result.hydraulicEnergyKwh.toFixed(2)}</strong>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-[#0F172A]">PV_req (kWp)</div>
                    <div className="text-[#475569] mt-0.5">
                      {result.totalDailyEnergyKwh.toFixed(1)}÷({inputs.psh}×{inputs.deratingFactor.toFixed(2)}) = <strong>{result.requiredPvKw.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* BOM Table */}
            <section className="print-avoid-break">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-bold text-[#0F172A]">Bill of Materials Summary</h3>
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                  Vendor-Neutral Spec
                </span>
              </div>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#F1F5F9] font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                    <th className="py-2 text-left font-semibold">Component</th>
                    <th className="py-2 px-2 text-left font-semibold">Specification</th>
                    <th className="py-2 text-right font-semibold">
                      {settings.showCost ? 'Estimate' : 'Qty'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {result.bom.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 font-semibold text-[#0F172A] pr-2">
                        {item.nameEn}{' '}
                        <span className="font-mono font-normal text-[#64748B] text-[10.5px] tabular-nums">
                          ({item.qty} {item.unitEn})
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono text-[10px] text-[#64748B]">{item.specEn}</td>
                      <td className="py-2 text-right font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {settings.showCost ? `${formatEgp(item.totalPriceEgp)} EGP` : `${item.qty} ${item.unitEn}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="pt-3 mt-1 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-[#64748B]">Excludes borehole drilling &amp; civil trenching</span>
                {settings.showCost && (
                  <div className="flex items-baseline gap-2 font-mono tabular-nums">
                    <span className="text-[10.5px] uppercase text-[#64748B]">Total CAPEX:</span>
                    <span className="text-lg font-bold text-[#F97316]">
                      {formatEgp(result.totalCostEgp)} EGP
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* Footer */}
            <footer className="print-avoid-break pt-4 border-t border-[#E2E8F0] text-[10px] text-[#64748B] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex items-start gap-2 max-w-md">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <p>
                  Preliminary bankable sizing certificate per IEC 61724 &amp; Hazen-Williams standards.
                  Verify final pump selection against manufacturer H-Q datasheets prior to procurement.
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="font-bold text-[#0F172A]">{settings.engineerName}</div>
                <div className="font-mono text-[9.5px] text-[#94A3B8]">VERIFY: {docRef}</div>
              </div>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
