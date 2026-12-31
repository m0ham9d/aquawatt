import type { PaybackStatus, RoiPoint } from '../../types/solar';
import {
  DIESEL_ESCALATION_RATE,
  DIESEL_MAINTENANCE_FACTOR,
  SOLAR_MAINTENANCE_RATE,
} from './constants';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface FinanceModelInput {
  solarCapexEgp: number;
  dieselGensetCapexEgp: number;
  annualDieselFuelCostEgp: number;
  dieselPriceEgp: number;
  escalationRate?: number;
  solarMaintenanceRate?: number;
  dieselMaintenanceFactor?: number;
}

export interface FinanceModelResult {
  financeApplicable: boolean;
  annualDieselCostEgp: number;
  annualSolarMaintenanceEgp: number;
  annualSolarSavingsEgp: number;
  paybackStatus: PaybackStatus;
  paybackMonths: number | null;
  paybackYears: number | null;
  fiveYearNetSavingsEgp: number;
  irrPct: number | null;
  annualCashFlows10Yr: number[];
  roiSeries: RoiPoint[];
  breakEvenPoint: RoiPoint | null;
}

/** Net Present Value for an annual cash flow array [CF0, CF1, ..., CFn] at decimal discount rate. */
export function computeNpv(cashFlows: number[], rate: number): number {
  if (cashFlows.length === 0 || rate <= -1) return Number.NaN;
  let total = 0;
  for (let t = 0; t < cashFlows.length; t++) {
    total += cashFlows[t] / Math.pow(1 + rate, t);
  }
  return total;
}

/**
 * Exact IRR (decimal, e.g. 0.385 for 38.5%) via bisection over [-99%, 1000%].
 * Returns null if there is no sign change or no real root within the bracket.
 */
export function computeIrrFromCashFlows(cashFlows: number[]): number | null {
  if (cashFlows.length < 2) return null;
  let hasPositive = false;
  let hasNegative = false;
  for (const cf of cashFlows) {
    if (cf > 0) hasPositive = true;
    if (cf < 0) hasNegative = true;
  }
  if (!hasPositive || !hasNegative) return null;

  let lo = -0.99;
  let hi = 10.0;
  const fLo = computeNpv(cashFlows, lo);
  const fHi = computeNpv(cashFlows, hi);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi)) return null;
  if (Math.abs(fLo) < 1e-9) return lo;
  if (Math.abs(fHi) < 1e-9) return hi;
  if (Math.sign(fLo) === Math.sign(fHi)) return null;

  const increasing = fHi > fLo;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const fMid = computeNpv(cashFlows, mid);
    if (!Number.isFinite(fMid)) return null;
    if (Math.abs(fMid) < 1e-9) return mid;
    if ((fMid > 0 && !increasing) || (fMid < 0 && increasing)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Single source of truth for payback, 5-year net savings, 60-month cumulative chart series,
 * and 10-year IRR using the same new diesel genset baseline and 8%/yr escalation.
 */
export function buildFinanceModel(input: FinanceModelInput): FinanceModelResult {
  const escalationRate = input.escalationRate ?? DIESEL_ESCALATION_RATE;
  const solarMaintenanceRate = input.solarMaintenanceRate ?? SOLAR_MAINTENANCE_RATE;
  const dieselMaintenanceFactor = input.dieselMaintenanceFactor ?? DIESEL_MAINTENANCE_FACTOR;

  const solarCapex = Number.isFinite(input.solarCapexEgp) ? Math.max(0, input.solarCapexEgp) : 0;
  const gensetCapex = Number.isFinite(input.dieselGensetCapexEgp)
    ? Math.max(0, input.dieselGensetCapexEgp)
    : 0;
  const dieselPriceValid = Number.isFinite(input.dieselPriceEgp) && input.dieselPriceEgp > 0;
  const annualDieselFuel = Number.isFinite(input.annualDieselFuelCostEgp)
    ? Math.max(0, input.annualDieselFuelCostEgp)
    : 0;

  const financeApplicable = solarCapex > 0 && dieselPriceValid;

  if (!financeApplicable) {
    const emptySeries: RoiPoint[] = [];
    for (let m = 0; m <= 60; m++) {
      emptySeries.push({
        month: m,
        label: `M${m}`,
        year: round2(m / 12),
        solarCumulative: 0,
        dieselCumulative: 0,
        savingsCumulative: 0,
      });
    }
    return {
      financeApplicable: false,
      annualDieselCostEgp: 0,
      annualSolarMaintenanceEgp: 0,
      annualSolarSavingsEgp: 0,
      paybackStatus: 'not_applicable',
      paybackMonths: null,
      paybackYears: null,
      fiveYearNetSavingsEgp: 0,
      irrPct: null,
      annualCashFlows10Yr: new Array(11).fill(0),
      roiSeries: emptySeries,
      breakEvenPoint: null,
    };
  }

  const annualSolarMaintenance = solarCapex * solarMaintenanceRate;
  const annualDieselBaseCost = annualDieselFuel * dieselMaintenanceFactor;

  // Build one 10-year annual cash flow series (Year 0 = net CAPEX vs new diesel genset)
  const annualCashFlows10Yr: number[] = [gensetCapex - solarCapex];
  for (let yr = 1; yr <= 10; yr++) {
    const dieselOpExYr = annualDieselBaseCost * Math.pow(1 + escalationRate, yr - 1);
    annualCashFlows10Yr.push(dieselOpExYr - annualSolarMaintenance);
  }

  // Derive 60-month cumulative chart series from the exact same parameters
  const roiSeries: RoiPoint[] = [];
  let solarCum = solarCapex;
  let dieselCum = gensetCapex;
  const m0Point: RoiPoint = {
    month: 0,
    label: 'M0',
    year: 0,
    solarCumulative: Math.round(solarCum),
    dieselCumulative: Math.round(dieselCum),
    savingsCumulative: Math.round(dieselCum - solarCum),
  };
  roiSeries.push(m0Point);

  let breakEvenPoint: RoiPoint | null = null;
  let paybackMonths: number | null = null;
  let paybackStatus: PaybackStatus = 'no_payback';

  if (annualCashFlows10Yr[0] >= 0) {
    breakEvenPoint = m0Point;
    paybackMonths = 0;
    paybackStatus = 'immediate';
  }

  for (let m = 1; m <= 60; m++) {
    const yearIdx = Math.floor((m - 1) / 12);
    const escalationFactor = Math.pow(1 + escalationRate, yearIdx);
    const monthlySolarOpEx = annualSolarMaintenance / 12;
    const monthlyDieselOpEx = (annualDieselBaseCost * escalationFactor) / 12;

    const prevDiff = dieselCum - solarCum;
    solarCum += monthlySolarOpEx;
    dieselCum += monthlyDieselOpEx;
    const currDiff = dieselCum - solarCum;

    const point: RoiPoint = {
      month: m,
      label: `M${m}`,
      year: round2(m / 12),
      solarCumulative: Math.round(solarCum),
      dieselCumulative: Math.round(dieselCum),
      savingsCumulative: Math.round(currDiff),
    };
    roiSeries.push(point);

    if (breakEvenPoint === null && prevDiff < 0 && currDiff >= 0) {
      breakEvenPoint = point;
      paybackMonths = m;
      paybackStatus = 'achieved';
    }
  }

  const paybackYears = paybackMonths !== null ? round2(paybackMonths / 12) : null;
  const fiveYearNetSavingsEgp = Math.round(dieselCum - solarCum);
  const irrDecimal = computeIrrFromCashFlows(annualCashFlows10Yr);
  const irrPct = irrDecimal !== null ? Math.round(irrDecimal * 1000) / 10 : null;

  return {
    financeApplicable: true,
    annualDieselCostEgp: Math.round(annualDieselBaseCost),
    annualSolarMaintenanceEgp: Math.round(annualSolarMaintenance),
    annualSolarSavingsEgp: Math.round(annualCashFlows10Yr[1]),
    paybackStatus,
    paybackMonths,
    paybackYears,
    fiveYearNetSavingsEgp,
    irrPct,
    annualCashFlows10Yr,
    roiSeries,
    breakEvenPoint,
  };
}

/**
 * 10-year IRR (%) using the unified new-diesel-genset baseline and 8%/yr diesel escalation.
 * Returns null when inapplicable or no finite sign-change IRR exists.
 */
export function computeTenYearIrrPct(
  solarCapex: number,
  annualYear1NetSavings: number,
  dieselGensetCapex = 0,
  escalationRate = DIESEL_ESCALATION_RATE
): number | null {
  if (!Number.isFinite(solarCapex) || solarCapex <= 0) return null;
  if (!Number.isFinite(annualYear1NetSavings)) return null;
  const netInitial = dieselGensetCapex - solarCapex;
  const cashFlows: number[] = [netInitial];
  for (let yr = 1; yr <= 10; yr++) {
    cashFlows.push(annualYear1NetSavings * Math.pow(1 + escalationRate, yr - 1));
  }
  const irr = computeIrrFromCashFlows(cashFlows);
  return irr !== null ? Math.round(irr * 1000) / 10 : null;
}
