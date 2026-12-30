import { safeFinite } from '../../utils/security';
import type { SizingInputs, SizingResult } from '../../types/solar';
import { COPPER_RESISTIVITY_20C, COPPER_TEMP_COEFF } from './constants';

export function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

/**
 * Temperature-corrected copper resistivity:
 * R(T) = R_20 * [1 + 0.00393 * (T - 20)]
 */
export function computeCopperResistivityAtTemp(ambientTempC: number): number {
  const tAmb = safeFinite(ambientTempC, 42, -20, 85);
  return COPPER_RESISTIVITY_20C * (1 + COPPER_TEMP_COEFF * (tAmb - 20));
}

/**
 * Pipe internal flow velocity (m/s):
 * v = Q_m3s / (π * (D_m / 2)²)
 */
export function computePipeVelocityMs(flowM3Hr: number, innerDiameterMm: number): number {
  const qM3s = safeFinite(flowM3Hr, 20, 0.01, 2000) / 3600;
  const dM = safeFinite(innerDiameterMm, 75, 10, 1000) / 1000;
  const areaM2 = Math.PI * Math.pow(dM / 2, 2);
  return round2(qM3s / Math.max(1e-9, areaM2));
}

/**
 * Hazen-Williams pipe friction head loss (SI units):
 * h_f = 10.67 * L * (Q_m3s ^ 1.852) / ((C ^ 1.852) * (D_m ^ 4.87))
 * where Q_m3s is m³/s, L is m, D_m is inner diameter in m (mm / 1000), C = 150 (PVC) or 120 (Steel).
 */
export function computeHazenWilliamsLossM(
  flowM3Hr: number,
  pipeLengthM: number,
  innerDiameterMm: number,
  cFactor = 150
): number {
  const qHr = safeFinite(flowM3Hr, 20, 0.1, 2000);
  const length = safeFinite(pipeLengthM, 100, 1, 5000);
  const dMm = safeFinite(innerDiameterMm, 75, 16, 500);
  const c = safeFinite(cFactor, 150, 80, 160);

  const qM3s = qHr / 3600;
  const dM = dMm / 1000;
  const hf =
    (10.67 * length * Math.pow(qM3s, 1.852)) /
    (Math.pow(c, 1.852) * Math.pow(dM, 4.87));
  return round2(Math.min(10000, Math.max(0, hf)));
}

/**
 * Formats the exact step-by-step TDH equation string matching the real calculation output.
 */
export function formatTdhFormula(
  inputs: Pick<SizingInputs, 'staticHeadM' | 'drawdownM' | 'frictionLossPct' | 'useHazenWilliams'>,
  tdhParts: {
    frictionLossM: number;
    dischargeHeadM: number;
    tdhM: number;
  }
): string {
  const s = safeFinite(inputs.staticHeadM, 45, 5, 400);
  const dd = safeFinite(inputs.drawdownM, 8, 0, 100);
  const pct = safeFinite(inputs.frictionLossPct, 12, 0, 45);
  const dh = safeFinite(tdhParts.dischargeHeadM, 0, 0, 100);

  if (inputs.useHazenWilliams) {
    const base = `${s} + ${dd} + ${tdhParts.frictionLossM.toFixed(2)} (h_f)`;
    return dh > 0
      ? `${base} + ${dh} = ${tdhParts.tdhM.toFixed(2)} m`
      : `${base} = ${tdhParts.tdhM.toFixed(2)} m`;
  }

  const pctExpr = `(${s} + ${dd}) × (1 + ${pct}%)`;
  return dh > 0
    ? `[${pctExpr}] + ${dh} = ${tdhParts.tdhM.toFixed(2)} m`
    : `${pctExpr} = ${tdhParts.tdhM.toFixed(2)} m`;
}

/**
 * Independently evaluates the step-by-step TDH arithmetic from inputs and verifies
 * the printed formula matches the displayed TDH result within rounding tolerance.
 */
export function verifyTdhConsistency(
  inputs: SizingInputs,
  result: SizingResult
): boolean {
  const s = safeFinite(inputs.staticHeadM, 45, 5, 400);
  const dd = safeFinite(inputs.drawdownM, 8, 0, 100);
  const pct = safeFinite(inputs.frictionLossPct, 12, 0, 45);
  const dh = safeFinite(inputs.dischargeHeadM ?? 0, 0, 0, 100);
  const evalTdh = inputs.useHazenWilliams
    ? round2(s + dd + result.hazenWilliamsLossM + dh)
    : round2((s + dd) * (1 + pct / 100) + dh);
  return Math.abs(evalTdh - result.tdhM) <= 0.02;
}

/**
 * IEC 61215 PV cell operating temperature & thermal derating factor:
 * T_cell = T_amb + ((NOCT - 20) / 800) * G
 * k_t = 1 + (T_cell - 25) * Gamma_Pmp  (Gamma_Pmp is negative, e.g. -0.0035/°C)
 */
export function computeCellThermalDerating(
  ambientTempC: number,
  noctC = 45,
  gammaPmpPerC = -0.0035,
  irradianceWm2 = 800
): { cellTempC: number; thermalDeratingKt: number } {
  const tAmb = safeFinite(ambientTempC, 42, -10, 60);
  const g = safeFinite(irradianceWm2, 800, 100, 1200);
  const cellTempC = round2(tAmb + ((noctC - 20) / 800) * g);
  const ktRaw = 1 + (cellTempC - 25) * gammaPmpPerC;
  const thermalDeratingKt = round2(safeFinite(ktRaw, 0.82, 0.65, 1.05));
  return { cellTempC, thermalDeratingKt };
}
