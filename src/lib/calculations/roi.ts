/** Approximate 10-year IRR via bisection on CAPEX vs annual solar savings (+8%/yr diesel escalation) */
export function computeTenYearIrrPct(capex: number, annualSavings: number): number {
  if (capex <= 0 || annualSavings <= 0) return 0;
  const npv = (r: number) => {
    let total = -capex;
    for (let yr = 1; yr <= 10; yr++) {
      const cf = annualSavings * Math.pow(1.05, yr - 1);
      total += cf / Math.pow(1 + r, yr);
    }
    return total;
  };
  let lo = 0.0;
  let hi = 2.0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.round(((lo + hi) / 2) * 1000) / 10;
}
