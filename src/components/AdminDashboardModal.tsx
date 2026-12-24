import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Users,
  BarChart3,
  Link2,
  Download,
  Search,
  MessageCircle,
  Trash2,
  ShieldCheck,
  Copy,
  Check,
  Upload,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { Lang, ScreenId } from '../utils/i18n';
import { useUser } from '../context/UserContext';
import { buildWhiteLabelUrl, formatWhatsAppLeadUrl, LeadRecord } from '../utils/adminStore';
import { REGION_PRESETS } from '../utils/solarMath';
import { sanitizeExternalUrl, sanitizeInputText, sanitizeLogoDataUrl } from '../utils/security';

interface AdminDashboardModalProps {
  lang: Lang;
  onPreviewWhiteLabel: (screen: ScreenId, regionId: string) => void;
}

type AdminTab = 'leads' | 'telemetry' | 'whitelabel';
type StatusFilter = 'ALL' | LeadRecord['status'];

export function AdminDashboardModal({ lang, onPreviewWhiteLabel }: AdminDashboardModalProps) {
  const {
    isSuperAdmin,
    adminModalOpen,
    closeAdminModal,
    leads,
    telemetry,
    deleteLead,
    exportLeadsCsv,
    whiteLabel,
    applyWhiteLabel,
    showToast,
  } = useUser();

  const isAr = lang === 'ar';
  const [tab, setTab] = useState<AdminTab>('leads');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  // White-label provisioning state
  const [wlCompany, setWlCompany] = useState(whiteLabel?.companyName ?? 'HelioPump Solar EPC');
  const [wlContact, setWlContact] = useState(whiteLabel?.contactInfo ?? 'sales@heliopump.eg · +20 100 000 0000');
  const [wlRegion, setWlRegion] = useState(whiteLabel?.regionId ?? 'toshka');
  const [wlLogo, setWlLogo] = useState<string | null>(whiteLabel?.logoDataUrl ?? null);
  const [copiedLink, setCopiedLink] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!adminModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdminModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminModalOpen, closeAdminModal]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const regionStats = useMemo(() => {
    const entries = Object.entries(telemetry.regionCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    const maxCount = entries[0]?.count ?? 1;
    return entries.map((e) => ({
      ...e,
      pct: Math.round((e.count / maxCount) * 100),
    }));
  }, [telemetry.regionCounts]);

  const avgKw =
    telemetry.totalCalculations > 0
      ? telemetry.cumulativeArrayKw / telemetry.totalCalculations
      : 0;

  const topRegion = regionStats[0]?.name ?? 'Aswan';

  const generatedLink = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aquawatt.app';
    return buildWhiteLabelUrl(origin, {
      companyName: wlCompany,
      contactInfo: wlContact,
      regionId: wlRegion,
    });
  }, [wlCompany, wlContact, wlRegion]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safe = sanitizeLogoDataUrl(reader.result);
        if (safe) {
          setWlLogo(safe);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopiedLink(true);
      showToast('White-label client preview link copied.');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // clipboard fallback ignored in restricted frames
    }
  };

  const handleApplyWhiteLabelPreview = () => {
    const cleanCompany = sanitizeInputText(wlCompany, 80);
    if (!cleanCompany) return;
    applyWhiteLabel({
      companyName: cleanCompany,
      contactInfo: sanitizeInputText(wlContact, 80),
      regionId: sanitizeInputText(wlRegion, 24) || 'aswan',
      logoDataUrl: wlLogo,
    });
    closeAdminModal();
    onPreviewWhiteLabel('report', wlRegion);
    showToast(`White-label preview active for ${cleanCompany}.`);
  };

  const statusBadgeCls = (status: LeadRecord['status']) => {
    if (status === 'ENTERPRISE')
      return 'bg-sky-100 dark:bg-[#06B6D4]/15 text-[#0369A1] dark:text-[#67E8F9] border-sky-200 dark:border-[#06B6D4]/30';
    if (status === 'PRO')
      return 'bg-amber-100 dark:bg-[#FF9E2C]/15 text-[#B45309] dark:text-[#FDBA74] border-amber-200 dark:border-[#FF9E2C]/35';
    if (status === 'TRIAL')
      return 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30';
    return 'bg-slate-100 dark:bg-white/[0.06] text-[#475569] dark:text-slate-400 border-slate-200 dark:border-white/10';
  };

  return (
    <AnimatePresence>
      {isSuperAdmin && adminModalOpen && (
        <div
          className="no-print fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Intelligence Dashboard"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAdminModal}
            className="fixed inset-0 bg-slate-900/65 dark:bg-black/82 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative z-10 my-auto w-full max-w-6xl rounded-3xl bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/12 shadow-[0_32px_96px_-18px_rgba(15,23,42,0.34)] dark:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.94),inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden text-[#0F172A] dark:text-slate-100"
          >
            {/* Top Master Accent */}
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-[#FF9E2C] to-[#06B6D4]" />

            {/* Modal Header */}
            <div className="px-5 sm:px-7 py-5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Super-Admin Intelligence · Mohamed Magdy</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  {isAr ? 'لوحة قيادة الإدارة والعملاء المحتملين' : 'Admin Intelligence Dashboard'}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={exportLeadsCsv}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تصدير CSV' : 'Export Leads CSV'}</span>
                </button>
                <button
                  type="button"
                  onClick={closeAdminModal}
                  aria-label={isAr ? 'إغلاق لوحة الإدارة' : 'Close Admin Dashboard'}
                  className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="px-5 sm:px-7 pt-4 flex items-center gap-2 border-b border-slate-200/80 dark:border-white/[0.07] overflow-x-auto no-scrollbar">
              {[
                { id: 'leads' as const, label: isAr ? 'العملاء والمهندسون' : 'Leads & Engineers', icon: Users },
                { id: 'telemetry' as const, label: isAr ? 'إحصائيات المشاريع' : 'Project Telemetry', icon: BarChart3 },
                { id: 'whitelabel' as const, label: isAr ? 'روابط العلامة البيضاء' : 'White-Label Provisioning', icon: Link2 },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`relative pb-3 px-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-[#0F172A] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="adminTabLine"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#D97706] dark:bg-[#FF9E2C]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Content Area */}
            <div className="p-5 sm:p-7 max-h-[70vh] overflow-y-auto space-y-5">
              {/* Top KPI Strip across all tabs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Registered Leads
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                    {leads.length}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Total Calculations
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#D97706] dark:text-[#FF9E2C] tabular-nums">
                    {telemetry.totalCalculations.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Avg. PV Sizing
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#0284C7] dark:text-[#06B6D4] tabular-nums">
                    {avgKw.toFixed(2)} <span className="text-sm font-semibold">kWp</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Top Region
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 truncate">
                    {topRegion}
                  </div>
                </div>
              </div>

              {/* TAB 1: REGISTERED LEADS & ENGINEERS */}
              {tab === 'leads' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {(['ALL', 'ENTERPRISE', 'PRO', 'TRIAL', 'FREE'] as StatusFilter[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            statusFilter === st
                              ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#080B10] border-transparent'
                              : 'bg-[#F8FAFC] dark:bg-white/[0.04] text-[#64748B] dark:text-slate-400 border-slate-200 dark:border-white/[0.08] hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, company, region..."
                        className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#080B10] border border-slate-200 dark:border-white/10 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 dark:focus:ring-[#FF9E2C]/35"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] overflow-x-auto">
                    <table className="w-full min-w-[760px] text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#F1F5F9] dark:bg-[#080B10] font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 border-b border-slate-200 dark:border-white/[0.08]">
                          <th className="py-3 px-4 text-start">Engineer</th>
                          <th className="py-3 px-4 text-start">Company</th>
                          <th className="py-3 px-4 text-start">Phone / WhatsApp</th>
                          <th className="py-3 px-4 text-start">Region</th>
                          <th className="py-3 px-4 text-end">Calculations</th>
                          <th className="py-3 px-4 text-start">Status</th>
                          <th className="py-3 px-4 text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                        {filteredLeads.map((lead) => {
                          const waHref = formatWhatsAppLeadUrl(lead.phone, lead.name);
                          const safeWa = waHref ? sanitizeExternalUrl(waHref) : null;
                          return (
                            <tr
                              key={lead.id}
                              className="hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors"
                            >
                              <td className="py-3 px-4">
                                <div className="font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                                  <span>{lead.name}</span>
                                  {lead.source === 'auth' && (
                                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                                      NEW
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono text-[10.5px] text-[#64748B] dark:text-slate-400">
                                  {lead.email}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-[#334155] dark:text-slate-300 font-medium">
                                {lead.company}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#334155] dark:text-slate-300" dir="ltr">
                                {lead.phone}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#0284C7] dark:text-[#67E8F9]">
                                {lead.region}
                              </td>
                              <td className="py-3 px-4 text-end font-mono font-bold tabular-nums text-[#0F172A] dark:text-white">
                                {lead.calculationsCount}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full border font-mono text-[10px] font-bold ${statusBadgeCls(
                                    lead.status
                                  )}`}
                                >
                                  {lead.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-end">
                                <div className="inline-flex items-center gap-1">
                                  {safeWa && (
                                    <a
                                      href={safeWa}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`WhatsApp ${lead.name}`}
                                      className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 transition-colors"
                                    >
                                      <MessageCircle className="w-4 h-4" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => deleteLead(lead.id)}
                                    aria-label={`Delete ${lead.name}`}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredLeads.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-[#64748B] dark:text-slate-400">
                              No matching leads found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Includes initial sample engineering leads plus every live Auth submission captured in this browser.
                  </p>
                </div>
              )}

              {/* TAB 2: PROJECT TELEMETRY */}
              {tab === 'telemetry' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-5 space-y-4">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#0284C7] dark:text-[#06B6D4] font-semibold">
                        Active Irrigation Regions
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-white mt-0.5">
                        Regional Sizing Volume Distribution
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {regionStats.map((reg) => (
                        <div key={reg.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                              {reg.name}
                            </span>
                            <span className="text-[#64748B] dark:text-slate-400 tabular-nums">
                              {reg.count} sizings
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${reg.pct}%` }}
                              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                              className="h-full rounded-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#0284C7] dark:from-[#FF9E2C] dark:to-[#06B6D4]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold">
                        Subscription Mix
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                        Pipeline Conversion Snapshot
                      </h3>
                      {(['ENTERPRISE', 'PRO', 'TRIAL', 'FREE'] as const).map((tier) => {
                        const count = leads.filter((l) => l.status === tier).length;
                        return (
                          <div
                            key={tier}
                            className="flex items-center justify-between py-2 border-b border-slate-200/70 dark:border-white/[0.06] last:border-0 text-xs"
                          >
                            <span className={`px-2 py-0.5 rounded-full border font-mono text-[10px] font-bold ${statusBadgeCls(tier)}`}>
                              {tier}
                            </span>
                            <span className="font-mono font-bold text-[#0F172A] dark:text-white tabular-nums">
                              {count} {count === 1 ? 'account' : 'accounts'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] text-[11px] font-mono text-[#64748B] dark:text-slate-400">
                      Cumulative PV Sized: <strong className="text-[#0F172A] dark:text-white">{telemetry.cumulativeArrayKw.toFixed(1)} kWp</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: WHITE-LABEL CLIENT PROVISIONING */}
              {tab === 'whitelabel' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-5 space-y-4">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#D97706] dark:text-[#FF9E2C] font-semibold">
                        Custom Client Pitch Generator
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-white mt-0.5">
                        Provision White-Label Trial Environment
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="wl-company" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
                          Client Company Name
                        </label>
                        <input
                          id="wl-company"
                          type="text"
                          maxLength={80}
                          value={wlCompany}
                          onChange={(e) => setWlCompany(sanitizeInputText(e.target.value, 80))}
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#080B10] border border-slate-200 dark:border-white/10 text-xs font-medium text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 dark:focus:ring-[#FF9E2C]/35"
                        />
                      </div>
                      <div>
                        <label htmlFor="wl-region" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
                          Default Farm Region
                        </label>
                        <select
                          id="wl-region"
                          value={wlRegion}
                          onChange={(e) => setWlRegion(e.target.value)}
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#080B10] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]/30 dark:focus:ring-[#06B6D4]/35"
                        >
                          {REGION_PRESETS.filter((r) => r.id !== 'custom').map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.nameEn} ({r.psh} PSH)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="wl-contact" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
                        Contact Line (Email / Phone)
                      </label>
                      <input
                        id="wl-contact"
                        type="text"
                        maxLength={80}
                        value={wlContact}
                        onChange={(e) => setWlContact(sanitizeInputText(e.target.value, 80))}
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#080B10] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 dark:focus:ring-[#FF9E2C]/35"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#080B10] border border-dashed border-slate-300 dark:border-white/20 text-xs font-semibold text-[#334155] dark:text-slate-200 hover:border-[#0284C7] transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4]" />
                        <span>{wlLogo ? 'Change Client Logo' : 'Attach Client Logo (optional)'}</span>
                      </button>
                      {wlLogo && (
                        <img
                          src={wlLogo}
                          alt="Client preview logo"
                          className="h-9 max-w-[110px] object-contain rounded-lg bg-white p-1 border border-slate-200"
                        />
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#0284C7] dark:text-[#06B6D4] font-semibold">
                        Shareable Pitch URL
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-[#080B10] border border-slate-200 dark:border-white/10 font-mono text-[11px] text-[#334155] dark:text-slate-300 break-all" dir="ltr">
                        {generatedLink}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-[#080B10] text-xs font-bold cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedLink ? 'Copied' : 'Copy Pitch Link'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleApplyWhiteLabelPreview}
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0284C7] dark:bg-[#06B6D4] text-white dark:text-[#080B10] text-xs font-bold cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Preview Now</span>
                        </button>
                      </div>
                    </div>

                    {whiteLabel && (
                      <button
                        type="button"
                        onClick={() => {
                          applyWhiteLabel(null);
                          showToast('Cleared active white-label override.');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear active white-label ({whiteLabel.companyName})</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
