import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  BillingCycle,
  GatedFeature,
  hasPlanAccess,
  isSuperAdminEmail,
  isValidEmail,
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
import {
  fetchOrCreateUserPlan,
  isSupabaseConfigured,
  mapSupabaseUser,
  supabase,
} from '../lib/supabase';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  company?: string;
  phone?: string;
  provider: 'email' | 'google';
  plan: SubscriptionPlan;
  createdAt: string;
}

export interface EmailLinkInput {
  name?: string;
  email: string;
  company?: string;
  phone?: string;
}

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface UserContextValue {
  user: UserProfile | null;
  plan: SubscriptionPlan; // effective plan taking Super-Admin simulation into account
  storedPlan: SubscriptionPlan; // authoritative plan loaded from Supabase `profiles`
  billingCycle: BillingCycle;
  authLoading: boolean;
  planLoading: boolean;
  supabaseConfigured: boolean;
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
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmailLink: (input: EmailLinkInput) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshProfilePlan: () => Promise<void>;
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

const LEGACY_SESSION_KEY = 'aquawatt_user_session_v1';
const ADMIN_OVERRIDE_KEY = 'aquawatt_admin_override_v1';

const UserContext = createContext<UserContextValue | null>(null);

function loadAdminOverride(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_OVERRIDE_KEY) === '1';
  } catch {
    return false;
  }
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [storedPlan, setStoredPlan] = useState<SubscriptionPlan>('FREE');
  const [billingCycle] = useState<BillingCycle>('annual');
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [planLoading, setPlanLoading] = useState<boolean>(false);

  const [adminOverride, setAdminOverride] = useState<boolean>(() => loadAdminOverride());
  const [simulationMode, setSimulationModeState] = useState<SimulationMode>('ADMIN');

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

  const activeUserIdRef = useRef<string | null>(null);

  const isSuperAdmin = adminOverride || isSuperAdminEmail(user?.email);
  const effectivePlan = resolveEffectivePlan(storedPlan, isSuperAdmin, simulationMode);

  // Clear any legacy local mock session left over from earlier preview builds
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADMIN_OVERRIDE_KEY, adminOverride ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [adminOverride]);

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

  // Sync Supabase auth session and authoritative `profiles.plan` subscription tier
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const applySessionUser = (
      sessionUser: Parameters<typeof mapSupabaseUser>[0] | null,
      announceSignIn: boolean
    ) => {
      if (!mounted) return;

      if (!sessionUser) {
        activeUserIdRef.current = null;
        setUser(null);
        setStoredPlan('FREE');
        setPlanLoading(false);
        setAuthLoading(false);
        return;
      }

      const mapped = mapSupabaseUser(sessionUser);
      if (!mapped) {
        activeUserIdRef.current = null;
        setUser(null);
        setStoredPlan('FREE');
        setPlanLoading(false);
        setAuthLoading(false);
        return;
      }

      const isNewSessionUser = activeUserIdRef.current !== mapped.id;
      activeUserIdRef.current = mapped.id;

      setUser((prev) => ({
        ...mapped,
        plan: isNewSessionUser ? 'FREE' : prev?.plan ?? 'FREE',
      }));
      setAuthLoading(false);
      setPlanLoading(true);

      // Defer Supabase table query outside the auth event lock to avoid client deadlocks
      window.setTimeout(() => {
        void (async () => {
          const loadedPlan = await fetchOrCreateUserPlan(sessionUser);
          if (!mounted || activeUserIdRef.current !== mapped.id) return;

          setStoredPlan(loadedPlan);
          setPlanLoading(false);
          setUser((prev) =>
            prev && prev.id === mapped.id ? { ...prev, plan: loadedPlan } : prev
          );

          if (isSuperAdminEmail(mapped.email)) {
            setSimulationModeState('ADMIN');
          }

          if (announceSignIn && isNewSessionUser) {
            upsertLead({
              name: mapped.name,
              email: mapped.email,
              company: mapped.company,
              phone: mapped.phone,
              status: loadedPlan === 'FREE' ? 'TRIAL' : loadedPlan,
            });
            setAuthModalOpen(false);
            showToast(
              isSuperAdminEmail(mapped.email)
                ? 'Super-Admin unlocked! All Enterprise modules & telemetry active.'
                : `Welcome back, ${mapped.name.split(' ')[0]}!`
            );
          }
        })();
      }, 0);
    };

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.warn('Supabase getSession error:', error.message);
        }
        applySessionUser(data.session?.user ?? null, false);
      })
      .catch(() => {
        if (mounted) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      applySessionUser(session?.user ?? null, event === 'SIGNED_IN');
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [showToast, upsertLead]);

  const refreshProfilePlan = useCallback(async () => {
    if (!supabase) return;
    setPlanLoading(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setStoredPlan('FREE');
        return;
      }
      const nextPlan = await fetchOrCreateUserPlan(data.user);
      setStoredPlan(nextPlan);
      setUser((prev) => (prev ? { ...prev, plan: nextPlan } : prev));
    } finally {
      setPlanLoading(false);
    }
  }, []);

  const canUse = (feature: GatedFeature) => hasPlanAccess(effectivePlan, feature);

  const signInWithGoogle = async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  };

  const signInWithEmailLink = async ({
    name,
    email,
    company,
    phone,
  }: EmailLinkInput): Promise<AuthActionResult> => {
    const cleanEmail = sanitizeInputText(email, 160).toLowerCase();
    const cleanName = sanitizeInputText(name ?? '', 80);
    const cleanCompany = sanitizeInputText(company ?? '', 80);
    const cleanPhone = sanitizeInputText(phone ?? '', 32);

    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          ...(cleanName ? { full_name: cleanName } : {}),
          ...(cleanCompany ? { company: cleanCompany } : {}),
          ...(cleanPhone ? { phone: cleanPhone } : {}),
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    upsertLead({
      name: cleanName || cleanEmail.split('@')[0] || 'Engineer',
      email: cleanEmail,
      company: cleanCompany || undefined,
      phone: cleanPhone || undefined,
      status: 'TRIAL',
    });

    showToast('Check your email for the secure sign-in link.');
    return { ok: true };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch((err) => {
        console.warn('Supabase signOut error:', err);
      });
    }
    activeUserIdRef.current = null;
    setUser(null);
    setStoredPlan('FREE');
    setAdminOverride(false);
    setSimulationModeState('ADMIN');
    setAdminModalOpen(false);
    showToast('Signed out.');
  };

  const toggleSuperAdminSecret = useCallback(() => {
    setAdminOverride((prev) => {
      const next = !prev;
      if (next) {
        setSimulationModeState('ADMIN');
        showToast('Super-Admin Simulation Mode activated.');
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
        authLoading,
        planLoading,
        supabaseConfigured: isSupabaseConfigured,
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
        signInWithGoogle,
        signInWithEmailLink,
        signOut,
        refreshProfilePlan,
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
