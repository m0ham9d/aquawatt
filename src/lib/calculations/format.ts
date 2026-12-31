import type { SizingInputs, SizingResult } from '../../types/solar';

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatEgp(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `${Math.round(value / 1_000)}k`;
    }
  }
  return Math.round(value).toLocaleString('en-US');
}

export function formatSignedEgp(value: number, compact = false): string {
  const rounded = Math.round(value);
  if (rounded > 0) return `+${formatEgp(rounded, compact)}`;
  if (rounded < 0) return `-${formatEgp(Math.abs(rounded), compact)}`;
  return '0';
}

/** Deterministic short hash (FNV-1a 32-bit) over key inputs and sizing outputs. */
export function computeDocumentRef(inputs: SizingInputs, result: SizingResult): string {
  const payload = JSON.stringify({
    p: inputs.projectName,
    r: inputs.regionId,
    psh: inputs.psh,
    pr: inputs.deratingFactor,
    q: inputs.dailyFlowM3,
    hs: inputs.staticHeadM,
    dd: inputs.drawdownM,
    fr: inputs.frictionLossPct,
    hw: Boolean(inputs.useHazenWilliams),
    pm: inputs.pipeMaterial ?? 'pvc',
    pl: inputs.pipeLengthM ?? 120,
    pd: inputs.pipeDiameterMm ?? 75,
    dh: inputs.dischargeHeadM ?? 0,
    eff: inputs.pumpEfficiencyPct,
    pw: inputs.panelWatt,
    dcRun: inputs.cableRunM,
    acRun: inputs.surfaceCableRunM ?? 10,
    aux: inputs.includeAuxLoads ? inputs.auxLoadKwh : 0,
    dp: inputs.dieselPriceEgp,
    ta: inputs.ambientTempC ?? null,
    tm: inputs.minMorningTempC ?? null,
    tdh: result.tdhM,
    pv: result.requiredPvKw,
    pc: result.panelCount,
    ser: result.panelsPerString,
    par: result.stringsCount,
    pump: result.pumpKw,
    vfd: result.vfdKw,
    dcA: result.cableAreaMm2,
    acA: result.acCableAreaMm2,
    capex: result.totalCostEgp,
    pb: result.paybackMonths,
    net5: result.fiveYearNetSavingsEgp,
    irr: result.irrPct,
    ok: result.feasible,
  });

  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `AQ-EST-${hex}`;
}
