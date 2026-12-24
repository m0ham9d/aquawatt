import { SubscriptionPlan, sanitizeCsvCell, sanitizeInputText, sanitizeLogoDataUrl, sanitizePhoneDigits } from './security';

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  region: string;
  calculationsCount: number;
  status: SubscriptionPlan | 'TRIAL';
  lastActive: string;
  source: 'auth' | 'sample';
}

export interface ProjectTelemetry {
  totalCalculations: number;
  cumulativeArrayKw: number;
  regionCounts: Record<string, number>;
  lastUpdated: string;
}

export interface WhiteLabelConfig {
  companyName: string;
  contactInfo: string;
  regionId: string;
  logoDataUrl: string | null;
}

const LEADS_KEY = 'aquawatt_admin_leads_v1';
const TELEMETRY_KEY = 'aquawatt_telemetry_v1';
const WHITELABEL_KEY = 'aquawatt_whitelabel_v1';

const SEEDED_LEADS: LeadRecord[] = [
  {
    id: 'lead-seed-1',
    name: 'Eng. Karim Hassan',
    email: 'karim.hassan@nilesolar.eg',
    company: 'Nile Solar Pumps',
    phone: '+20 100 412 8891',
    region: 'Aswan',
    calculationsCount: 18,
    status: 'ENTERPRISE',
    lastActive: '2026-12-24T10:15:00.000Z',
    source: 'sample',
  },
  {
    id: 'lead-seed-2',
    name: 'Eng. Salma Mansour',
    email: 'salma@toshkafarms.com',
    company: 'Toshka AgTech EPC',
    phone: '+20 122 509 3314',
    region: 'Toshka',
    calculationsCount: 14,
    status: 'PRO',
    lastActive: '2026-12-24T08:40:00.000Z',
    source: 'sample',
  },
  {
    id: 'lead-seed-3',
    name: 'Eng. Youssef El-Sayed',
    email: 'youssef@uppernile-pv.eg',
    company: 'Upper Nile Irrigation',
    phone: '+20 111 783 2205',
    region: 'Minya',
    calculationsCount: 9,
    status: 'PRO',
    lastActive: '2026-12-23T17:20:00.000Z',
    source: 'sample',
  },
  {
    id: 'lead-seed-4',
    name: 'Eng. Omar Abdelrahman',
    email: 'omar.abdelrahman@siwahydro.eg',
    company: 'Siwa Oasis Hydro',
    phone: '+20 109 654 7120',
    region: 'Siwa',
    calculationsCount: 6,
    status: 'TRIAL',
    lastActive: '2026-12-22T14:05:00.000Z',
    source: 'sample',
  },
  {
    id: 'lead-seed-5',
    name: 'Eng. Nadia Ibrahim',
    email: 'nadia@farafracorp.eg',
    company: 'Farafra Green Farms',
    phone: '+20 128 331 9402',
    region: 'Farafra',
    calculationsCount: 5,
    status: 'FREE',
    lastActive: '2026-12-21T11:30:00.000Z',
    source: 'sample',
  },
  {
    id: 'lead-seed-6',
    name: 'Eng. Tarek Fawzy',
    email: 'tarek@deltasolareng.com',
    company: 'Delta Solar Engineering',
    phone: '+20 101 290 6450',
    region: 'Cairo',
    calculationsCount: 11,
    status: 'ENTERPRISE',
    lastActive: '2026-12-20T16:45:00.000Z',
    source: 'sample',
  },
];

const DEFAULT_TELEMETRY: ProjectTelemetry = {
  totalCalculations: 142,
  cumulativeArrayKw: 1256.7,
  regionCounts: {
    Aswan: 44,
    Toshka: 36,
    Minya: 28,
    Farafra: 16,
    Siwa: 11,
    Cairo: 7,
  },
  lastUpdated: new Date().toISOString(),
};

export function loadLeads(): LeadRecord[] {
  try {
    const raw = window.localStorage.getItem(LEADS_KEY);
    if (!raw) {
      window.localStorage.setItem(LEADS_KEY, JSON.stringify(SEEDED_LEADS));
      return SEEDED_LEADS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeadRecord[]) : SEEDED_LEADS;
  } catch {
    return SEEDED_LEADS;
  }
}

export function saveLeads(leads: LeadRecord[]): void {
  try {
    window.localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTelemetry(): ProjectTelemetry {
  try {
    const raw = window.localStorage.getItem(TELEMETRY_KEY);
    if (!raw) return DEFAULT_TELEMETRY;
    const parsed = JSON.parse(raw) as Partial<ProjectTelemetry>;
    return {
      totalCalculations:
        typeof parsed.totalCalculations === 'number' && Number.isFinite(parsed.totalCalculations)
          ? parsed.totalCalculations
          : DEFAULT_TELEMETRY.totalCalculations,
      cumulativeArrayKw:
        typeof parsed.cumulativeArrayKw === 'number' && Number.isFinite(parsed.cumulativeArrayKw)
          ? parsed.cumulativeArrayKw
          : DEFAULT_TELEMETRY.cumulativeArrayKw,
      regionCounts:
        parsed.regionCounts && typeof parsed.regionCounts === 'object'
          ? parsed.regionCounts
          : DEFAULT_TELEMETRY.regionCounts,
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_TELEMETRY;
  }
}

export function saveTelemetry(telemetry: ProjectTelemetry): void {
  try {
    window.localStorage.setItem(TELEMETRY_KEY, JSON.stringify(telemetry));
  } catch {
    // ignore quota errors
  }
}

export function buildLeadsCsv(leads: LeadRecord[]): string {
  const headers = [
    'Name',
    'Email',
    'Company',
    'Phone / WhatsApp',
    'Region',
    'Sizing Calculations',
    'Subscription Status',
    'Last Active',
    'Source',
  ];
  const rows = leads.map((lead) =>
    [
      sanitizeCsvCell(lead.name),
      sanitizeCsvCell(lead.email),
      sanitizeCsvCell(lead.company),
      sanitizeCsvCell(lead.phone),
      sanitizeCsvCell(lead.region),
      sanitizeCsvCell(lead.calculationsCount),
      sanitizeCsvCell(lead.status),
      sanitizeCsvCell(new Date(lead.lastActive).toISOString().slice(0, 10)),
      sanitizeCsvCell(lead.source),
    ].join(',')
  );
  // Prepend UTF-8 BOM so Microsoft Excel reads Arabic & Unicode characters cleanly
  return `\uFEFF${headers.map(sanitizeCsvCell).join(',')}\n${rows.join('\n')}`;
}

export function triggerCsvDownload(csv: string, filenamePrefix = 'aquawatt-leads'): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}-${dateStamp}.csv`;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Generate a sanitized shareable white-label preview link for pitch demos. */
export function buildWhiteLabelUrl(origin: string, config: {
  companyName: string;
  contactInfo: string;
  regionId: string;
}): string {
  const base = origin || 'https://aquawatt.app';
  const url = new URL(base);
  const cleanCompany = sanitizeInputText(config.companyName, 80);
  const cleanContact = sanitizeInputText(config.contactInfo, 80);
  const cleanRegion = sanitizeInputText(config.regionId, 24);
  if (cleanCompany) url.searchParams.set('wl_company', cleanCompany);
  if (cleanContact) url.searchParams.set('wl_contact', cleanContact);
  if (cleanRegion) url.searchParams.set('wl_region', cleanRegion);
  url.searchParams.set('screen', 'report');
  return url.toString();
}

/** Parse optional white-label query parameters safely from the URL bar. */
export function parseWhiteLabelFromUrl(): WhiteLabelConfig | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const companyName = sanitizeInputText(params.get('wl_company') ?? '', 80);
  if (!companyName) return null;
  return {
    companyName,
    contactInfo: sanitizeInputText(params.get('wl_contact') ?? '', 80),
    regionId: sanitizeInputText(params.get('wl_region') ?? 'aswan', 24) || 'aswan',
    logoDataUrl: null,
  };
}

export function loadWhiteLabel(): WhiteLabelConfig | null {
  try {
    const raw = window.localStorage.getItem(WHITELABEL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WhiteLabelConfig>;
    if (!parsed.companyName) return null;
    return {
      companyName: sanitizeInputText(parsed.companyName, 80),
      contactInfo: sanitizeInputText(parsed.contactInfo ?? '', 80),
      regionId: sanitizeInputText(parsed.regionId ?? 'aswan', 24) || 'aswan',
      logoDataUrl: parsed.logoDataUrl ? sanitizeLogoDataUrl(parsed.logoDataUrl) : null,
    };
  } catch {
    return null;
  }
}

export function saveWhiteLabel(config: WhiteLabelConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(WHITELABEL_KEY);
      return;
    }
    window.localStorage.setItem(WHITELABEL_KEY, JSON.stringify(config));
  } catch {
    // ignore quota errors
  }
}

export function formatWhatsAppLeadUrl(phone: string, leadName: string): string | null {
  const digits = sanitizePhoneDigits(phone);
  if (!digits || digits.length < 8) return null;
  const msg = encodeURIComponent(
    `Hello ${sanitizeInputText(leadName, 50)}, following up on your AquaWatt solar pumping sizing workspace.`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}
