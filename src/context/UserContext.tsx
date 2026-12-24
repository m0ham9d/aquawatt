import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  BillingCycle,
  GatedFeature,
  hasPlanAccess,
  isSuperAdminEmail,
  isValidEmail,
  normalizePlan,
  resolveEffectivePlan,
  sanitizeInputText,
  SimulationMode,
  SubscriptionPlan,
} from '../utils/security';
import {
  buildLeadsCsv,
  LeadRecord,
  loadLeads,
  loadTelemetry,
  loadWhiteLabel,
  parseWhiteLabelFromUrl,
  ProjectTelemetry,
  saveLeads,
  saveTelemetry,
  saveWhiteLabel,
  triggerCsvDownload,
  WhiteLabelConfig,
} from '../utils/adminStore';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  provider: 'email' | 'google';
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  createdAt: string;
}

export interface EmailSignInInput {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  region?: string;
}

interface UserContextValue {
  user: UserProfile | null;
  plan: SubscriptionPlan; // effective plan taking Super-Admin simulation into account
  storedPlan: SubscriptionPlan;
  billingCycle: BillingCycle;
  isSuperAdmin: boolean;
  simulationMode: SimulationMode;
  setSimulationMode: (mode: SimulationMode) => void;
  toggleSuperAdminSecret: () => void;
  authModalOpen: boolean;
  pricingModalOpen: boolean;
  adminModalOpen: boolean;
  pricingHighlightFeature: GatedFeature | null;
  toastMessage: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openPricingModal: (highlightFeature?: GatedFeature) => void;
  closePricingModal: () => void;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  canUse: (feature: GatedFeature) => boolean;
  signInWithEmail: (input: EmailSignInInput) => { ok: boolean; error?: string };
  signInWithGoogleDemo: (region?: string) => void;
  signOut: () => void;
  selectPlan: (plan: SubscriptionPlan, cycle: BillingCycle) => void;
  // Admin & Telemetry
  leads: LeadRecord[];
  telemetry: ProjectTelemetry;
  trackCalculation: (regionName: string, arrayKw: number) => void;
  deleteLead: (id: string) => void;
  exportLeadsCsv: () => void;
  // White-label client preview
  whiteLabel: WhiteLabelConfig | null;
  applyWhiteLabel: (config: WhiteLabelConfig | null) => void;
}

const SESSION_KEY = 'aquawatt_user_session_v1';
const ADMIN_OVERRIDE_KEY = 'aquawatt_admin_override_v1';

const UserContext = createContext<UserContextValue | null>(null);

function loadStoredSession(): {
  user: UserProfile | null;
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  adminOverride: boolean;
  simulationMode: SimulationMode;
} {
  try {
    const adminRaw = window.localStorage.getItem(ADMIN_OVERRIDE_KEY);
    const adminOverride = adminRaw === '1';
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return {
        user: null,
        plan: 'FREE',
        billingCycle: 'annual',
        adminOverride,
        simulationMode: 'ADMIN',
      };
    }
    const parsed = JSON.parse(raw) as Partial<{
      user: UserProfile | null;
      plan: SubscriptionPlan;
      billingCycle: BillingCycle;
      simulationMode: SimulationMode;
    }>;
    const plan = normalizePlan(parsed.plan);
    const billingCycle: BillingCycle = parsed.billingCycle === 'monthly' ? 'monthly' : 'annual';
    const simulationMode: SimulationMode =
      parsed.simulationMode === 'FREE' ||
      parsed.simulationMode === 'PRO' ||
      parsed.simulationMode === 'ENTERPRISE' ||
      parsed.simulationMode === 'ADMIN'
        ? parsed.simulationMode
        : 'ADMIN';
    const user =
      parsed.user && typeof parsed.user.email === 'string' && isValidEmail(parsed.user.email)
        ? {
            id: sanitizeInputText(parsed.user.id, 40) || 'usr-local',
            name: sanitizeInputText(parsed.user.name, 60) || 'Engineer',
            email: sanitizeInputText(parsed.user.email, 120),
            company: parsed.user.company ? sanitizeInputText(parsed.user.company, 80) : undefined,
            phone: parsed.user.phone ? sanitizeInputText(parsed.user.phone, 32) : undefined,
            provider: parsed.user.provider === 'google' ? ('google' as const) : ('email' as const),
            plan,
            billingCycle,
            createdAt: typeof parsed.user.createdAt === 'string' ? parsed.user.createdAt : new Date().toISOString(),
          }
        : null;
    return { user, plan, billingCycle, adminOverride, simulationMode };
  } catch {
    return {
      user: null,
      plan: 'FREE',
      billingCycle: 'annual',
      adminOverride: false,
      simulationMode: 'ADMIN',
    };
  }
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const initial = loadStoredSession();
  const [user, setUser] = useState<UserProfile | null>(initial.user);
  const [storedPlan, setStoredPlan] = useState<SubscriptionPlan>(initial.plan);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initial.billingCycle);
  const [adminOverride, setAdminOverride] = useState<boolean>(initial.adminOverride);
  const [simulationMode, setSimulationModeState] = useState<SimulationMode>(initial.simulationMode);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [pricingHighlightFeature, setPricingHighlightFeature] = useState<GatedFeature | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [leads, setLeads] = useState<LeadRecord[]>(() => loadLeads());
  const [telemetry, setTelemetry] = useState<ProjectTelemetry>(() => loadTelemetry());
  const [whiteLabel, setWhiteLabelState] = useState<WhiteLabelConfig | null>(() => {
    const fromUrl = parseWhiteLabelFromUrl();
    if (fromUrl) {
      saveWhiteLabel(fromUrl);
      return fromUrl;
    }
    return loadWhiteLabel();
  });

  const isSuperAdmin = adminOverride || isSuperAdminEmail(user?.email);
  const effectivePlan = resolveEffectivePlan(storedPlan, isSuperAdmin, simulationMode);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ user, plan: storedPlan, billingCycle, simulationMode })
      );
      window.localStorage.setItem(ADMIN_OVERRIDE_KEY, adminOverride ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [user, storedPlan, billingCycle, simulationMode, adminOverride]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const upsertLead = useCallback(
    (entry: {
      name: string;
      email: string;
      company?: string;
      phone?: string;
      region?: string;
      status: SubscriptionPlan | 'TRIAL';
    }) => {
      const cleanEmail = sanitizeInputText(entry.email, 120).toLowerCase();
      if (!isValidEmail(cleanEmail)) return;
      setLeads((prev) => {
        const existing = prev.find((l) => l.email.toLowerCase() === cleanEmail);
        const now = new Date().toISOString();
        const next = existing
          ? prev.map((l) =>
              l.email.toLowerCase() === cleanEmail
                ? {
                    ...l,
                    name: sanitizeInputText(entry.name, 60) || l.name,
                    company: sanitizeInputText(entry.company ?? '', 80) || l.company,
                    phone: sanitizeInputText(entry.phone ?? '', 32) || l.phone,
                    region: sanitizeInputText(entry.region ?? '', 32) || l.region,
                    calculationsCount: l.calculationsCount + 1,
                    status: entry.status,
                    lastActive: now,
                  }
                : l
            )
          : [
              {
                id: `lead-${Date.now().toString(36)}`,
                name: sanitizeInputText(entry.name, 60) || 'Engineer',
                email: cleanEmail,
                company: sanitizeInputText(entry.company ?? '', 80) || 'Independent',
                phone: sanitizeInputText(entry.phone ?? '', 32) || '—',
                region: sanitizeInputText(entry.region ?? '', 32) || 'Aswan',
                calculationsCount: 1,
                status: entry.status,
                lastActive: now,
                source: 'auth' as const,
              },
              ...prev,
            ];
        saveLeads(next);
        return next;
      });
    },
    []
  );

  const canUse = (feature: GatedFeature) => hasPlanAccess(effectivePlan, feature);

  const signInWithEmail = ({
    name,
    email,
    company,
    phone,
    region = 'Aswan',
  }: EmailSignInInput): { ok: boolean; error?: string } => {
    const cleanEmail = sanitizeInputText(email, 120).toLowerCase();
    const cleanName = sanitizeInputText(name, 60) || cleanEmail.split('@')[0] || 'Engineer';
    const cleanCompany = sanitizeInputText(company ?? '', 80);
    const cleanPhone = sanitizeInputText(phone ?? '', 32);

    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const masterBypass = isSuperAdminEmail(cleanEmail);
    const nextPlan: SubscriptionPlan = masterBypass ? 'ENTERPRISE' : storedPlan;

    const profile: UserProfile = {
      id: `usr-${Date.now().toString(36)}`,
      name: masterBypass ? 'Mohamed Magdy' : cleanName,
      email: cleanEmail,
      company: cleanCompany || (masterBypass ? 'AquaWatt Architecture' : undefined),
      phone: cleanPhone || (masterBypass ? '+20 112 636 8563' : undefined),
      provider: 'email',
      plan: nextPlan,
      billingCycle,
      createdAt: new Date().toISOString(),
    };

    setUser(profile);
    if (masterBypass) {
      setStoredPlan('ENTERPRISE');
      setAdminOverride(true);
      setSimulationModeState('ADMIN');
    }

    upsertLead({
      name: profile.name,
      email: profile.email,
      company: profile.company,
      phone: profile.phone,
      region,
      status: masterBypass ? 'ENTERPRISE' : nextPlan === 'FREE' ? 'TRIAL' : nextPlan,
    });

    setAuthModalOpen(false);
    showToast(
      masterBypass
        ? 'Super-Admin unlocked! All Enterprise modules & telemetry active.'
        : 'Welcome, Engineer! Project saved to cloud telemetry.'
    );
    return { ok: true };
  };

  const signInWithGoogleDemo = (region = 'Aswan') => {
    const profile: UserProfile = {
      id: `goog-${Date.now().toString(36)}`,
      name: 'Eng. Karim Hassan',
      email: 'karim.hassan@nilesolar.eg',
      company: 'Nile Solar Pumps',
      phone: '+20 100 412 8891',
      provider: 'google',
      plan: storedPlan,
      billingCycle,
      createdAt: new Date().toISOString(),
    };
    setUser(profile);
    upsertLead({
      name: profile.name,
      email: profile.email,
      company: profile.company,
      phone: profile.phone,
      region,
      status: storedPlan === 'FREE' ? 'TRIAL' : storedPlan,
    });
    setAuthModalOpen(false);
    showToast('Welcome, Engineer! Project saved to cloud telemetry.');
  };

  const signOut = () => {
    setUser(null);
    setStoredPlan('FREE');
    setAdminOverride(false);
    setSimulationModeState('ADMIN');
    setAdminModalOpen(false);
  };

  const selectPlan = (nextPlan: SubscriptionPlan, cycle: BillingCycle) => {
    setStoredPlan(nextPlan);
    setBillingCycle(cycle);
    if (isSuperAdmin) {
      setSimulationModeState(nextPlan);
    }
    setUser((prev) => (prev ? { ...prev, plan: nextPlan, billingCycle: cycle } : null));
    setPricingModalOpen(false);
    setPricingHighlightFeature(null);
    showToast(`Plan switched to ${nextPlan} (${cycle}).`);
  };

  const toggleSuperAdminSecret = useCallback(() => {
    setAdminOverride((prev) => {
      const next = !prev;
      if (next) {
        setSimulationModeState('ADMIN');
        showToast('Super-Admin Simulation Mode activated for Mohamed Magdy.');
      } else {
        setAdminModalOpen(false);
        showToast('Exited Super-Admin Simulation Mode.');
      }
      return next;
    });
  }, [showToast]);

  const setSimulationMode = (mode: SimulationMode) => {
    setSimulationModeState(mode);
  };

  const trackCalculation = useCallback((regionName: string, arrayKw: number) => {
    if (!Number.isFinite(arrayKw) || arrayKw <= 0) return;
    const cleanRegion = sanitizeInputText(regionName, 24) || 'Aswan';
    setTelemetry((prev) => {
      const next: ProjectTelemetry = {
        totalCalculations: prev.totalCalculations + 1,
        cumulativeArrayKw: Math.round((prev.cumulativeArrayKw + arrayKw) * 100) / 100,
        regionCounts: {
          ...prev.regionCounts,
          [cleanRegion]: (prev.regionCounts[cleanRegion] ?? 0) + 1,
        },
        lastUpdated: new Date().toISOString(),
      };
      saveTelemetry(next);
      return next;
    });
  }, []);

  const deleteLead = (id: string) => {
    setLeads((prev) => {
      const next = prev.filter((l) => l.id !== id);
      saveLeads(next);
      return next;
    });
  };

  const exportLeadsCsv = () => {
    const csv = buildLeadsCsv(leads);
    triggerCsvDownload(csv, 'aquawatt-leads');
    showToast(`Exported ${leads.length} lead records to CSV.`);
  };

  const applyWhiteLabel = (config: WhiteLabelConfig | null) => {
    setWhiteLabelState(config);
    saveWhiteLabel(config);
  };

  const openPricingModal = (highlightFeature?: GatedFeature) => {
    setPricingHighlightFeature(highlightFeature ?? null);
    setPricingModalOpen(true);
  };

  const closePricingModal = () => {
    setPricingModalOpen(false);
    setPricingHighlightFeature(null);
  };

  return (
    <UserContext.Provider
      value={{
        user,
        plan: effectivePlan,
        storedPlan,
        billingCycle,
        isSuperAdmin,
        simulationMode,
        setSimulationMode,
        toggleSuperAdminSecret,
        authModalOpen,
        pricingModalOpen,
        adminModalOpen,
        pricingHighlightFeature,
        toastMessage,
        showToast,
        clearToast,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        openPricingModal,
        closePricingModal,
        openAdminModal: () => {
          if (isSuperAdmin) setAdminModalOpen(true);
        },
        closeAdminModal: () => setAdminModalOpen(false),
        canUse,
        signInWithEmail,
        signInWithGoogleDemo,
        signOut,
        selectPlan,
        leads,
        telemetry,
        trackCalculation,
        deleteLead,
        exportLeadsCsv,
        whiteLabel,
        applyWhiteLabel,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
