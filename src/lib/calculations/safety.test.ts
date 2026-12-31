import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSolarPumping, DEFAULT_INPUTS, REGION_PRESETS } from './index';
import { CABLE_AMPACITY_A } from './constants';
import type { PanelWattage } from '../../types/solar';

const DAILY_FLOWS = [20, 60, 120, 200, 300, 500] as const;
const STATIC_HEADS = [10, 45, 100, 150] as const;
const PANEL_WATTAGES: readonly PanelWattage[] = [550, 600, 650];

function forEachSweepCase(
  check: (params: {
    dailyFlowM3: number;
    staticHeadM: number;
    panelWatt: PanelWattage;
    label: string;
    result: ReturnType<typeof calculateSolarPumping>;
  }) => void
): void {
  for (const dailyFlowM3 of DAILY_FLOWS) {
    for (const staticHeadM of STATIC_HEADS) {
      for (const panelWatt of PANEL_WATTAGES) {
        const result = calculateSolarPumping({
          ...DEFAULT_INPUTS,
          dailyFlowM3,
          staticHeadM,
          panelWatt,
        });
        check({
          dailyFlowM3,
          staticHeadM,
          panelWatt,
          label: `Q=${dailyFlowM3}m3/d H=${staticHeadM}m P=${panelWatt}W`,
          result,
        });
      }
    }
  }
}

test('sweep: cold string Voc <= inverter maxVocV', () => {
  const violations: string[] = [];
  let feasibleCount = 0;
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) return;
    feasibleCount++;
    if (result.stringVocCold > result.vfdSpec.maxVocV) {
      violations.push(
        `${label}: Voc_cold=${result.stringVocCold}V > maxVoc=${result.vfdSpec.maxVocV}V`
      );
    }
  });
  assert.ok(feasibleCount > 0, 'expected feasible sweep cases');
  assert.equal(violations.length, 0, violations.join('\n'));
});

test('sweep: hot string Vmp within mpptMinV..mpptMaxV', () => {
  const violations: string[] = [];
  let feasibleCount = 0;
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) return;
    feasibleCount++;
    if (
      result.stringVmpHot < result.vfdSpec.mpptMinV ||
      result.stringVmpHot > result.vfdSpec.mpptMaxV
    ) {
      violations.push(
        `${label}: Vmp_hot=${result.stringVmpHot}V outside [${result.vfdSpec.mpptMinV}, ${result.vfdSpec.mpptMaxV}]V`
      );
    }
  });
  assert.ok(feasibleCount > 0, 'expected feasible sweep cases');
  assert.equal(violations.length, 0, violations.join('\n'));
});

test('sweep: DC cable ampacity >= 1.25 * Isc * stringsCount', () => {
  const violations: string[] = [];
  let feasibleCount = 0;
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) return;
    feasibleCount++;
    const requiredAmpacity = 1.25 * result.panelSpec.isc * result.stringsCount;
    const cableAmpacity = CABLE_AMPACITY_A[result.cableAreaMm2] ?? 0;
    if (cableAmpacity < requiredAmpacity) {
      violations.push(
        `${label}: ${result.cableAreaMm2}mm2 (${cableAmpacity}A) < ${requiredAmpacity.toFixed(2)}A required`
      );
    }
    if (result.voltageDropPct > 2.5) {
      violations.push(
        `${label}: DC ΔV=${result.voltageDropPct}% > 2.5%`
      );
    }
  });
  assert.ok(feasibleCount > 0, 'expected feasible sweep cases');
  assert.equal(violations.length, 0, violations.join('\n'));
});

test('sweep: AC submersible cable satisfies ampacity >= 1.25 * I_est and ΔV <= 3.0% at 380V', () => {
  const violations: string[] = [];
  let feasibleCount = 0;
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) return;
    feasibleCount++;
    const requiredAmpacity = 1.25 * ((result.pumpKw * 1000) / (1.732 * 380 * 0.85 * 0.83));
    const cableAmpacity = CABLE_AMPACITY_A[result.acCableAreaMm2] ?? 0;
    if (cableAmpacity < requiredAmpacity) {
      violations.push(
        `${label}: AC ${result.acCableAreaMm2}mm2 (${cableAmpacity}A) < ${requiredAmpacity.toFixed(2)}A required`
      );
    }
    if (result.acVoltageDropPct > 3.0) {
      violations.push(
        `${label}: AC ΔV=${result.acVoltageDropPct}% > 3.0%`
      );
    }
  });
  assert.ok(feasibleCount > 0, 'expected feasible sweep cases');
  assert.equal(violations.length, 0, violations.join('\n'));
});

test('sweep: pump kW >= 1.15 * shaft kW', () => {
  const violations: string[] = [];
  let feasibleCount = 0;
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) return;
    feasibleCount++;
    const requiredPumpKw = 1.15 * result.shaftKw;
    if (result.pumpKw < requiredPumpKw) {
      violations.push(
        `${label}: pumpKw=${result.pumpKw}kW < 1.15*shaftKw=${requiredPumpKw.toFixed(2)}kW`
      );
    }
  });
  assert.ok(feasibleCount > 0, 'expected feasible sweep cases');
  assert.equal(violations.length, 0, violations.join('\n'));
});

test('DEFAULT_INPUTS and all REGION_PRESETS are feasible with zero blockers', () => {
  const def = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(def.feasible, true);
  assert.equal(def.blockersEn.length, 0);
  assert.equal(def.blockersAr.length, 0);

  for (const preset of REGION_PRESETS) {
    const res = calculateSolarPumping({
      ...DEFAULT_INPUTS,
      regionId: preset.id,
      psh: preset.psh,
      ambientTempC: preset.ambientTempC,
      minMorningTempC: preset.minMorningTempC,
    });
    assert.equal(
      res.feasible,
      true,
      `preset ${preset.id} should be feasible, blockers: ${res.blockersEn.join('; ')}`
    );
    assert.equal(res.blockersEn.length, 0);
    assert.equal(res.blockersAr.length, 0);
  }
});

test('sweep: oversized pump and high-velocity 75mm pipe cases are flagged infeasible', () => {
  const infeasibleLabels: string[] = [];
  const outsideCatalogueLabels: string[] = [];
  const velocityBlockedLabels: string[] = [];
  forEachSweepCase(({ label, result }) => {
    if (!result.feasible) {
      infeasibleLabels.push(label);
      assert.equal(result.validation.level, 'critical', `${label}: expected critical level`);
      assert.equal(result.blockersAr.length, result.blockersEn.length);
      if (result.blockersEn.some((b) => b.includes('outside catalogue range'))) {
        outsideCatalogueLabels.push(label);
      }
      if (result.pipeVelocityMs > 2.5) {
        velocityBlockedLabels.push(label);
        assert.ok(
          result.blockersEn.some((b) => b.toLowerCase().includes('velocity')),
          `${label}: missing velocity blocker at v=${result.pipeVelocityMs} m/s`
        );
      }
    }
  });
  assert.equal(
    outsideCatalogueLabels.length,
    9,
    `expected 9 oversized pump sweep cases, got ${outsideCatalogueLabels.length}: ${outsideCatalogueLabels.join(', ')}`
  );
  assert.equal(
    velocityBlockedLabels.length,
    24,
    `expected 24 velocity-blocked 75mm sweep cases (Q=300 and Q=500), got ${velocityBlockedLabels.length}`
  );
  assert.equal(
    infeasibleLabels.length,
    24,
    `expected 24 total infeasible sweep cases at default 75mm, got ${infeasibleLabels.length}: ${infeasibleLabels.join(', ')}`
  );

  // Upsizing Q=300, H=45 from 75mm to 110mm clears the pipe velocity blocker
  const q300d75 = calculateSolarPumping({ ...DEFAULT_INPUTS, dailyFlowM3: 300, staticHeadM: 45, pipeDiameterMm: 75 });
  const q300d110 = calculateSolarPumping({ ...DEFAULT_INPUTS, dailyFlowM3: 300, staticHeadM: 45, pipeDiameterMm: 110 });
  assert.equal(q300d75.feasible, false);
  assert.equal(q300d75.pipeInfeasible, true);
  assert.equal(q300d110.feasible, true);
  assert.equal(q300d110.pipeInfeasible, false);
  assert.ok(q300d110.pipeVelocityMs <= 2.0, `expected v <= 2.0 m/s at 110mm, got ${q300d110.pipeVelocityMs}`);
});

