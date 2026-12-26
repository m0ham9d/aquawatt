import { BillingCycle, sanitizeExternalUrl, SubscriptionPlan } from './security';

export type CheckoutProvider = 'lemonsqueezy' | 'paymob' | 'whatsapp';

export interface CheckoutTarget {
  url: string;
  provider: CheckoutProvider;
}

export interface CheckoutEnvUrls {
  lemonProUrl?: string;
  lemonEnterpriseUrl?: string;
  paymobProUrl?: string;
  paymobEnterpriseUrl?: string;
}

export interface CheckoutBuyer {
  userId?: string;
  email?: string;
}

const DEFAULT_WHATSAPP_NUMBER = '201126368563';

function isLemonSqueezyHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'lemonsqueezy.com' || lower.endsWith('.lemonsqueezy.com');
}

function attachLemonBuyerParams(baseUrl: string, buyer?: CheckoutBuyer): string {
  if (!buyer?.email && !buyer?.userId) return baseUrl;
  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== 'https:' || !isLemonSqueezyHost(parsed.hostname)) {
      return baseUrl;
    }
    if (buyer.email) {
      parsed.searchParams.set('checkout[email]', buyer.email);
    }
    if (buyer.userId) {
      parsed.searchParams.set('checkout[custom][user_id]', buyer.userId);
    }
    return parsed.toString();
  } catch {
    return baseUrl;
  }
}

export function buildWhatsAppCheckoutUrl(
  plan: Exclude<SubscriptionPlan, 'FREE'>,
  cycle: BillingCycle,
  buyer?: CheckoutBuyer
): string {
  const tierLabel = plan === 'ENTERPRISE' ? 'EPC Enterprise' : 'Engineer Pro';
  const cycleLabel = cycle === 'annual' ? 'Annual (Save 20%)' : 'Monthly';
  const lines = [
    `Hello Mohamed, I would like to subscribe to AquaWatt ${tierLabel} (${cycleLabel}).`,
    buyer?.email ? `Account Email: ${buyer.email}` : '',
  ].filter(Boolean);
  return `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join(' '))}`;
}

/**
 * Pure checkout target resolver for Pro & Enterprise subscriptions.
 * Priority: Lemon Squeezy URL -> Paymob URL -> WhatsApp invoicing fallback.
 */
export function resolveCheckoutTarget(
  plan: Exclude<SubscriptionPlan, 'FREE'>,
  cycle: BillingCycle,
  envUrls: CheckoutEnvUrls,
  buyer?: CheckoutBuyer
): CheckoutTarget {
  const rawLemon =
    plan === 'ENTERPRISE' ? envUrls.lemonEnterpriseUrl : envUrls.lemonProUrl;
  const safeLemon = typeof rawLemon === 'string' ? sanitizeExternalUrl(rawLemon) : null;
  if (safeLemon && safeLemon.startsWith('https://')) {
    return {
      url: attachLemonBuyerParams(safeLemon, buyer),
      provider: 'lemonsqueezy',
    };
  }

  const rawPaymob =
    plan === 'ENTERPRISE' ? envUrls.paymobEnterpriseUrl : envUrls.paymobProUrl;
  const safePaymob = typeof rawPaymob === 'string' ? sanitizeExternalUrl(rawPaymob) : null;
  if (safePaymob && safePaymob.startsWith('https://')) {
    return {
      url: safePaymob,
      provider: 'paymob',
    };
  }

  return {
    url: buildWhatsAppCheckoutUrl(plan, cycle, buyer),
    provider: 'whatsapp',
  };
}

/** Read configured checkout URLs from Vite environment variables. */
export function getConfiguredCheckoutEnv(): CheckoutEnvUrls {
  return {
    lemonProUrl: import.meta.env.VITE_LEMON_SQUEEZY_PRO_URL as string | undefined,
    lemonEnterpriseUrl: import.meta.env.VITE_LEMON_SQUEEZY_ENTERPRISE_URL as string | undefined,
    paymobProUrl: import.meta.env.VITE_PAYMOB_PRO_URL as string | undefined,
    paymobEnterpriseUrl: import.meta.env.VITE_PAYMOB_ENTERPRISE_URL as string | undefined,
  };
}
