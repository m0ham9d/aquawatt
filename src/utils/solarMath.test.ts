import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSolarPumping,
  computeCellThermalDerating,
  computeHazenWilliamsLossM,
  DEFAULT_INPUTS,
} from './solarMath';
import {
  hasPlanAccess,
  isSuperAdminEmail,
  isValidEmail,
  resolveEffectivePlan,
  sanitizeCsvCell,
  sanitizeForHtmlExport,
  sanitizeLogoDataUrl,
} from './security';
import { buildWhiteLabelUrl } from './adminStore';

test('default Aswan inputs compute exact TDH, hydraulic energy, and PV capacity', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  // TDH = (45 + 8) * 1.12 = 59.36 m
  assert.equal(res.tdhM, 59.36);
  // Daily Hydraulic Energy = (120 * 59.36) / (367 * 0.65) = 29.86 kWh
  assert.equal(res.hydraulicEnergyKwh, 29.86);
  // Required PV = 29.86 / (6.2 * 0.82) = 5.87 kWp
  assert.equal(res.requiredPvKw, 5.87);
  // Panel count consistency across strings and BOM
  assert.equal(res.panelCount, res.stringsCount * res.panelsPerString);
  assert.equal(res.arrayKw, Math.round(((res.panelCount * DEFAULT_INPUTS.panelWatt) / 1000) * 100) / 100);
  const pvBom = res.bom.find((item) => item.id === 'pv-modules');
  assert.ok(pvBom);
  assert.equal(pvBom.qty, res.panelCount);
});

test('Hazen-Williams pipe friction computes realistic SI losses for PVC vs Steel', () => {
  const pvcLoss = computeHazenWilliamsLossM(22.8, 120, 75, 150);
  const steelLoss = computeHazenWilliamsLossM(22.8, 120, 75, 120);
  assert.ok(pvcLoss > 0 && pvcLoss < 20, `expected reasonable PVC loss, got ${pvcLoss}`);
  assert.ok(steelLoss > pvcLoss, 'rougher steel pipe (C=120) must have higher loss than PVC (C=150)');

  const hwResult = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: true,
    pipeMaterial: 'pvc',
    pipeLengthM: 120,
    pipeDiameterMm: 75,
    dischargeHeadM: 5,
  });
  assert.equal(
    hwResult.tdhM,
    Math.round((hwResult.totalStaticM + hwResult.hazenWilliamsLossM + 5) * 100) / 100
  );
});

test('IEC cell temperature derating and cold-morning Voc factor compute accurately', () => {
  const { cellTempC, thermalDeratingKt } = computeCellThermalDerating(42, 45, -0.0035, 800);
  // T_cell = 42 + ((45 - 20) / 800) * 800 = 67 °C
  assert.equal(cellTempC, 67);
  // k_t = 1 + (67 - 25) * -0.0035 = 0.853 -> 0.85
  assert.equal(thermalDeratingKt, 0.85);
  const res = calculateSolarPumping({ ...DEFAULT_INPUTS, minMorningTempC: 5 });
  assert.ok(res.vocColdFactor > 1.05);
  assert.ok(res.stringVocCold > res.stringVoc);
});

test('defensive clamping blocks NaN, Infinity, and negative inputs safely', () => {
  const res = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    psh: Number.NaN,
    dailyFlowM3: Number.POSITIVE_INFINITY,
    staticHeadM: -50,
    pumpEfficiencyPct: 0,
    cableRunM: -10,
  });
  assert.ok(Number.isFinite(res.tdhM) && res.tdhM >= 5);
  assert.ok(Number.isFinite(res.requiredPvKw) && res.requiredPvKw > 0);
  assert.ok(Number.isFinite(res.voltageDropPct) && res.voltageDropPct >= 0);
});

test('VFD inverter enforces >= 1.25x safety margin and ROI spans 61 points (0..60)', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  assert.ok(res.vfdMarginRatio >= 1.24, `expected VFD margin >= 1.25x, got ${res.vfdMarginRatio}`);
  assert.equal(res.roiSeries.length, 61);
  assert.equal(res.roiSeries[0].month, 0);
  assert.equal(res.roiSeries[60].month, 60);
  assert.ok(res.paybackMonths > 0);
  assert.ok(res.pumpHpExact > 0);
});

test('BOM unit-cost overrides dynamically recalculate total cost and payback', () => {
  const base = calculateSolarPumping(DEFAULT_INPUTS);
  const edited = calculateSolarPumping(DEFAULT_INPUTS, { 'pv-modules': 9000 });
  const editedPv = edited.bom.find((i) => i.id === 'pv-modules');
  assert.equal(editedPv?.unitPriceEgp, 9000);
  assert.equal(editedPv?.totalPriceEgp, edited.panelCount * 9000);
  assert.ok(edited.totalCostEgp > base.totalCostEgp);
  assert.ok(edited.paybackMonths >= base.paybackMonths);
});

test('XSS sanitization, logo validation, email check, and subscription gating work properly', () => {
  const dirty = '<script>alert("xss")</script>Nile Farm';
  const escaped = sanitizeForHtmlExport(dirty);
  assert.ok(!escaped.includes('<script>'));
  assert.equal(sanitizeLogoDataUrl('javascript:alert(1)'), null);
  assert.equal(
    sanitizeLogoDataUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='),
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='
  );
  assert.equal(isValidEmail('engineer@aquawatt.io'), true);
  assert.equal(isValidEmail('bad-email'), false);

  assert.equal(hasPlanAccess('FREE', 'edit_bom'), false);
  assert.equal(hasPlanAccess('FREE', 'clean_pdf'), false);
  assert.equal(hasPlanAccess('PRO', 'edit_bom'), true);
  assert.equal(hasPlanAccess('PRO', 'clean_pdf'), true);
  assert.equal(hasPlanAccess('PRO', 'custom_logo'), false);
  assert.equal(hasPlanAccess('ENTERPRISE', 'custom_logo'), true);
  assert.equal(hasPlanAccess('ENTERPRISE', 'whatsapp_share'), true);
});

test('Super-Admin bypass, simulation tier resolver, CSV neutralization, and white-label URL builder', () => {
  assert.equal(isSuperAdminEmail('mohamed.magdy.eng.2006@gmail.com'), true);
  assert.equal(isSuperAdminEmail('  MOHAMED.MAGDY.ENG.2006@GMAIL.COM '), true);
  assert.equal(isSuperAdminEmail('guest@example.com'), false);

  assert.equal(resolveEffectivePlan('FREE', false, 'ADMIN'), 'FREE');
  assert.equal(resolveEffectivePlan('FREE', true, 'ADMIN'), 'ENTERPRISE');
  assert.equal(resolveEffectivePlan('FREE', true, 'PRO'), 'PRO');
  assert.equal(resolveEffectivePlan('ENTERPRISE', true, 'FREE'), 'FREE');

  assert.equal(sanitizeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(sanitizeCsvCell('+cmd'), `"'+cmd"`);
  assert.equal(sanitizeCsvCell('Aswan "South"'), `"Aswan ""South"""`);

  const wlUrl = buildWhiteLabelUrl('https://aquawatt.app', {
    companyName: 'HelioPump <EPC>',
    contactInfo: 'sales@heliopump.eg',
    regionId: 'toshka',
  });
  assert.ok(wlUrl.includes('wl_company=HelioPump'));
  assert.ok(!wlUrl.includes('%3C'));
  assert.ok(wlUrl.includes('wl_region=toshka'));
});
