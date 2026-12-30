import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Phone,
  Mail,
  Linkedin,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  BadgeCheck,
  Sparkles,
} from 'lucide-react';

interface ArchitectDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PHONE_DISPLAY = '+20 112 636 8563';
const PHONE_TEL = 'tel:+201126368563';
const WHATSAPP_URL = 'https://wa.me/201126368563';
const EMAIL_ADDRESS = 'mohamed.magdy.eng.2006@gmail.com';
const EMAIL_MAILTO = `mailto:${EMAIL_ADDRESS}`;
const LINKEDIN_DISPLAY = 'linkedin.com/in/mohamed-magdy-3a48ba40b';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mohamed-magdy-3a48ba40b';

export function ArchitectDossierModal({ isOpen, onClose }: ArchitectDossierModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore clipboard errors in sandboxed frames
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
          />

          <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.dialog
              open
              aria-modal="true"
              aria-label="Mohamed Magdy — Lead Product Architect"
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="pointer-events-auto relative w-full max-w-xl m-0 p-0 bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] shadow-2xl overflow-hidden text-[#0F172A] dark:text-slate-100"
            >
              <div className="h-1 w-full bg-gradient-to-r from-[#0EA5E9] via-[#10B981] to-[#F97316]" />

              <div className="p-6 sm:p-7 space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative shrink-0 w-13 h-13 rounded-2xl bg-[#0B1120] border border-[#1E293B] flex items-center justify-center shadow-md">
                      <span className="font-mono text-base font-bold text-[#F97316]">MM</span>
                      <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#10B981] border-2 border-white dark:border-[#111827]" />
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-bold text-[#10B981] mb-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                        <span>Available for Architecture Consultations</span>
                      </div>
                      <h2 className="text-lg font-bold text-[#0F172A] dark:text-white leading-snug">
                        Mohamed Magdy — Lead Product Architect
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Contact Modal"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Bio */}
                <div className="space-y-2 pb-4 border-b border-[#E2E8F0] dark:border-[#1E293B]">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F97316]/12 border border-[#F97316]/25 font-mono text-[10.5px] font-semibold text-[#EA580C] dark:text-[#F97316]">
                    <Sparkles className="w-3 h-3" />
                    <span>Principal Product Designer &amp; Clean-Tech Systems Engineer</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    Designed and engineered AquaWatt PRO V3 — specializing in precision solar-hydraulic tools, high-density B2B engineering interfaces, and industrial design systems.
                  </p>
                </div>

                {/* Contact Rails */}
                <div className="space-y-3">
                  {/* WhatsApp / Phone */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[#10B981]/12 border border-[#10B981]/25 flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4 text-[#10B981]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          Direct Line / WhatsApp
                        </div>
                        <a
                          href={PHONE_TEL}
                          className="font-mono text-sm font-bold text-[#0F172A] dark:text-white hover:text-[#F97316] tabular-nums"
                        >
                          {PHONE_DISPLAY}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="h-9 px-3 rounded-full bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-mono font-semibold text-[#334155] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedPhone ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[#F97316]/12 border border-[#F97316]/25 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-[#F97316]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          Official Email
                        </div>
                        <a
                          href={EMAIL_MAILTO}
                          className="block font-mono text-xs font-bold text-[#0F172A] dark:text-white hover:text-[#F97316] truncate"
                        >
                          {EMAIL_ADDRESS}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="h-9 px-3 rounded-full bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-mono font-semibold text-[#334155] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={EMAIL_MAILTO}
                        className="h-9 px-3.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <span>Email</span>
                      </a>
                    </div>
                  </div>

                  {/* LinkedIn */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[#0EA5E9]/12 border border-[#0EA5E9]/25 flex items-center justify-center shrink-0">
                        <Linkedin className="w-4 h-4 text-[#0EA5E9]" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          <span>LinkedIn</span>
                          <span className="inline-flex items-center gap-0.5 text-[#0EA5E9] font-semibold">
                            <BadgeCheck className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        </div>
                        <a
                          href={LINKEDIN_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-mono text-xs font-bold text-[#0F172A] dark:text-white hover:text-[#0EA5E9] truncate"
                        >
                          {LINKEDIN_DISPLAY}
                        </a>
                      </div>
                    </div>
                    <a
                      href={LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-4 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>View Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between text-[10.5px] font-mono text-[#64748B] dark:text-slate-400">
                  <span>AQUAWATT PRO V3</span>
                  <span>EGYPT / EMEA · UTC+2</span>
                </div>
              </div>
            </motion.dialog>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
