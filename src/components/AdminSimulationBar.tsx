import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, LayoutDashboard, Eye, X } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { SimulationMode } from '../utils/security';

const MODES: Array<{ id: SimulationMode; label: string; short: string }> = [
  { id: 'FREE', label: 'Guest / Free', short: 'Free' },
  { id: 'PRO', label: 'Pro Tier', short: 'Pro' },
  { id: 'ENTERPRISE', label: 'Enterprise EPC', short: 'EPC' },
  { id: 'ADMIN', label: 'Super Admin', short: 'Admin' },
];

export function AdminSimulationBar() {
  const {
    isSuperAdmin,
    simulationMode,
    setSimulationMode,
    openAdminModal,
    toggleSuperAdminSecret,
  } = useUser();

  return (
    <AnimatePresence>
      {isSuperAdmin && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          aria-label="Admin Simulation Mode"
          className="no-print fixed top-[74px] md:top-[76px] right-3 sm:right-6 z-40 max-w-[calc(100vw-1.5rem)]"
        >
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-2xl bg-white/95 dark:bg-[#0D1117]/95 border border-[#D97706]/50 dark:border-[#FF9E2C]/45 shadow-[0_14px_38px_-10px_rgba(217,119,6,0.28)] dark:shadow-[0_16px_44px_-10px_rgba(0,0,0,0.85),0_0_24px_-8px_rgba(255,158,44,0.45)] overflow-x-auto no-scrollbar">
            {/* Label */}
            <div className="inline-flex items-center gap-1.5 px-2 text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FF9E2C] whitespace-nowrap shrink-0">
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Simulation</span>
            </div>

            {/* 4 Instant Tier Switchers */}
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100 dark:bg-[#080B10] border border-slate-200 dark:border-white/[0.08]">
              {MODES.map((m) => {
                const active = simulationMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSimulationMode(m.id)}
                    className={`relative px-2.5 py-1 rounded-full font-mono text-[10.5px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-white dark:text-[#080B10]'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="adminSimModePill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className={`absolute inset-0 rounded-full shadow-sm ${
                          m.id === 'ADMIN'
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : m.id === 'ENTERPRISE'
                            ? 'bg-[#0284C7] dark:bg-[#06B6D4]'
                            : m.id === 'PRO'
                            ? 'bg-[#D97706] dark:bg-[#FF9E2C]'
                            : 'bg-[#0F172A] dark:bg-slate-200'
                        }`}
                      />
                    )}
                    <span className="relative z-10 hidden sm:inline">{m.label}</span>
                    <span className="relative z-10 sm:hidden">{m.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Open Admin Intelligence Dashboard */}
            <button
              type="button"
              onClick={openAdminModal}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] dark:bg-[#FF9E2C] hover:bg-[#1E293B] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] font-mono text-[10.5px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LayoutDashboard className="w-3 h-3" />
              <span>Admin Hub</span>
            </button>

            {/* Quick Exit Admin Simulation */}
            <button
              type="button"
              onClick={toggleSuperAdminSecret}
              title="Exit Admin Mode (Ctrl+Shift+A)"
              aria-label="Exit Admin Mode"
              className="w-6.5 h-6.5 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <span className="sr-only">
              <ShieldCheck className="w-3 h-3" />
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
