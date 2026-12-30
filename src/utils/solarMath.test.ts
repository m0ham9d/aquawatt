import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSolarPumping,
  computeCellThermalDerating,
  computeCopperResistivityAtTemp,
  computeHazenWilliamsLossM,
  computePipeVelocityMs,
  DEFAULT_INPUTS,
  PUMP_CURVE_DISCLAIMER_EN,
  verifyTdhConsistency,
} from './solarMath';
import {
  hasPlanAccess,
  isSuperAdminEmail,
  isValidEmail,
  normalizePlan,
  resolveEffectivePlan,
  sanitizeAvatarUrl,
  sanitizeCsvCell,
  sanitizeForHtmlExport,
  sanitizeLogoDataUrl,
} from './security';
import { buildWhiteLabelUrl } from './adminStore';
import { resolveCheckoutTarget } from './checkout';
import { computeTenYearIrrPct } from '../lib/calculations/roi';
import { sanitizeBomOverride, validateSizingInputs } from '../lib/validation/sizingSchema';
import { REPORT_TRANSLATIONS } from '../lib/i18n/reportTranslations';
import { buildPrintableReportHtml } from '../services/pdfExport';
import { DEFAULT_REPORT_SETTINGS } from '../services/storage';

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

test('Supabase plan mapping, avatar URL validation, and checkout URL resolver', () => {
  assert.equal(normalizePlan('free'), 'FREE');
  assert.equal(normalizePlan('pro'), 'PRO');
  assert.equal(normalizePlan('enterprise'), 'ENTERPRISE');
  assert.equal(normalizePlan('unknown'), 'FREE');
  assert.equal(normalizePlan(undefined), 'FREE');

  assert.equal(
    sanitizeAvatarUrl('https://lh3.googleusercontent.com/a/avatar-123'),
    'https://lh3.googleusercontent.com/a/avatar-123'
  );
  assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeAvatarUrl('http://insecure.example.com/a.png'), undefined);
  assert.equal(sanitizeAvatarUrl('data:image/png;base64,abc'), undefined);

  const lemon = resolveCheckoutTarget(
    'PRO',
    'annual',
    { lemonProUrl: 'https://aquawatt.lemonsqueezy.com/buy/abc123' },
    { userId: 'usr-99', email: 'eng@example.com' }
  );
  assert.equal(lemon.provider, 'lemonsqueezy');
  assert.ok(lemon.url.includes('checkout%5Bemail%5D=eng%40example.com'));
  assert.ok(lemon.url.includes('checkout%5Bcustom%5D%5Buser_id%5D=usr-99'));

  const paymob = resolveCheckoutTarget(
    'PRO',
    'monthly',
    {
      lemonProUrl: 'javascript:alert(1)',
      paymobProUrl: 'https://accept.paymob.com/api/acceptance/iframes/123',
    },
    { userId: 'usr-99', email: 'eng@example.com' }
  );
  assert.equal(paymob.provider, 'paymob');
  assert.ok(!paymob.url.includes('eng@example.com'));

  const wa = resolveCheckoutTarget('ENTERPRISE', 'annual', {});
  assert.equal(wa.provider, 'whatsapp');
  assert.ok(wa.url.startsWith('https://wa.me/201126368563?text='));
});

test('Bug 1: printed TDH formula exactly matches real calculation output in % and Hazen-Williams modes', () => {
  const noDischargeInputs = {
    ...DEFAULT_INPUTS,
    staticHeadM: 55,
    drawdownM: 10,
    frictionLossPct: 12,
    dischargeHeadM: 0,
    useHazenWilliams: false,
  };
  const noDischargeRes = calculateSolarPumping(noDischargeInputs);
  // (55 + 10) * 1.12 = 72.80 m
  assert.equal(noDischargeRes.tdhM, 72.8);
  assert.equal(noDischargeRes.tdhSubTotalM, 72.8);
  assert.equal(noDischargeRes.tdhFormula, '(55 + 10) × (1 + 12%) = 72.80 m');
  assert.equal(verifyTdhConsistency(noDischargeInputs, noDischargeRes), true);

  const withDischargeInputs = {
    ...noDischargeInputs,
    dischargeHeadM: 15,
  };
  const withDischargeRes = calculateSolarPumping(withDischargeInputs);
  // [(55 + 10) * 1.12] + 15 = 72.80 + 15 = 87.80 m
  assert.equal(withDischargeRes.tdhSubTotalM, 72.8);
  assert.equal(withDischargeRes.tdhM, 87.8);
  assert.equal(withDischargeRes.tdhFormula, '[(55 + 10) × (1 + 12%)] + 15 = 87.80 m');
  assert.equal(verifyTdhConsistency(withDischargeInputs, withDischargeRes), true);

  const hwInputs = {
    ...withDischargeInputs,
    useHazenWilliams: true,
    pipeMaterial: 'pvc' as const,
    pipeLengthM: 120,
    pipeDiameterMm: 75,
  };
  const hwRes = calculateSolarPumping(hwInputs);
  assert.ok(hwRes.tdhFormula.includes('(h_f) + 15 ='));
  assert.ok(hwRes.tdhFormula.endsWith(`${hwRes.tdhM.toFixed(2)} m`));
  assert.equal(verifyTdhConsistency(hwInputs, hwRes), true);
});

test('Bug 2: cable BOM uses combiner-to-VFD homerun topology without multiplying run by string count', () => {
  const bigFarm = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    dailyFlowM3: 320,
    staticHeadM: 75,
    drawdownM: 8,
    cableRunM: 90,
  });
  assert.ok(bigFarm.stringsCount >= 2, `expected multi-string array, got ${bigFarm.stringsCount}`);
  assert.equal(bigFarm.dcHomerunMeters, 180);
  assert.equal(bigFarm.submersibleCableMeters, 88);
  assert.equal(bigFarm.totalCableMeters, 268);

  const cableItem = bigFarm.bom.find((i) => i.id === 'dc-submersible-cable');
  assert.ok(cableItem);
  assert.equal(cableItem.qty, 268);
  const inflatedLegacyMeters = Math.round(90 * 2 * bigFarm.stringsCount + (75 + 15));
  assert.ok(
    cableItem.qty < inflatedLegacyMeters,
    `expected ${cableItem.qty}m < legacy inflated ${inflatedLegacyMeters}m`
  );
  assert.ok(cableItem.specEn.includes('homerun'));
});

test('Bug 3: ambient temperature corrects copper resistivity and derates PV Vmp/Voc for MPPT and ΔV checks', () => {
  const r20 = computeCopperResistivityAtTemp(20);
  const r42 = computeCopperResistivityAtTemp(42);
  assert.equal(r20, 0.0175);
  // R(42) = 0.0175 * (1 + 0.00393 * 22) = 0.01901305
  assert.ok(Math.abs(r42 - 0.0175 * (1 + 0.00393 * 22)) < 1e-6);
  assert.ok(r42 > r20 * 1.08);

  const cool = calculateSolarPumping({ ...DEFAULT_INPUTS, ambientTempC: 20, cableRunM: 60 });
  const hotAswan = calculateSolarPumping({ ...DEFAULT_INPUTS, ambientTempC: 42, cableRunM: 60 });

  assert.ok(hotAswan.stringVmpHot < hotAswan.stringVmp);
  assert.ok(hotAswan.stringVmpHot < cool.stringVmpHot);
  assert.ok(hotAswan.copperResistivityAtTemp > cool.copperResistivityAtTemp);
  // At same cable cross-section or higher ambient, hot condition raises ΔV% or forces larger cable
  assert.ok(
    hotAswan.voltageDropPct > cool.voltageDropPct || hotAswan.cableAreaMm2 > cool.cableAreaMm2
  );

  // Default Aswan (42°C ambient -> 67°C cell): STC Vmp is 459.8V (>= 400V VFD min),
  // but derated Vmp_hot drops to ~392V (< 400V) and MUST trigger MPPT low warning!
  const aswanDefault = calculateSolarPumping(DEFAULT_INPUTS);
  assert.ok(aswanDefault.stringVmp >= aswanDefault.vfdSpec.mpptMinV);
  assert.ok(aswanDefault.stringVmpHot < aswanDefault.vfdSpec.mpptMinV);
  assert.equal(aswanDefault.mpptStatus, 'low');
  assert.ok(aswanDefault.validation.titleEn.toLowerCase().includes('mppt'));
});

test('Bug 4: Hazen-Williams responds strictly to inner diameter and triggers pipe velocity warnings', () => {
  const hf32 = computeHazenWilliamsLossM(22.8, 120, 32, 150);
  const hf50 = computeHazenWilliamsLossM(22.8, 120, 50, 150);
  const hf75 = computeHazenWilliamsLossM(22.8, 120, 75, 150);
  const hf90 = computeHazenWilliamsLossM(22.8, 120, 90, 150);

  assert.ok(hf32 > hf50, `expected 32mm (${hf32}m) > 50mm (${hf50}m)`);
  assert.ok(hf50 > hf75, `expected 50mm (${hf50}m) > 75mm (${hf75}m)`);
  assert.ok(hf75 > hf90, `expected 75mm (${hf75}m) > 90mm (${hf90}m)`);
  // Exact SI formula check: 10.67 * 120 * (22.8/3600)^1.852 / (150^1.852 * 0.032^4.87) ≈ 193.09 m
  assert.ok(Math.abs(hf32 - 193.09) < 0.1, `expected ~193.09m at 32mm L=120m, got ${hf32}m`);
  const hf32Long = computeHazenWilliamsLossM(22.8, 150, 32, 150);
  assert.ok(hf32Long > 200, `expected unclamped head loss > 200m at L=150m, got ${hf32Long}m`);

  const v32 = computePipeVelocityMs(22.8, 32);
  const v90 = computePipeVelocityMs(22.8, 90);
  assert.ok(v32 > 2.5, `expected 32mm velocity > 2.5 m/s, got ${v32}`);
  assert.ok(v90 < 2.0, `expected 90mm velocity < 2.0 m/s, got ${v90}`);

  const res32 = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: true,
    pipeMaterial: 'pvc',
    pipeLengthM: 120,
    pipeDiameterMm: 32,
  });
  const res90 = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: true,
    pipeMaterial: 'pvc',
    pipeLengthM: 120,
    pipeDiameterMm: 90,
  });

  assert.ok(res32.hazenWilliamsLossM > res90.hazenWilliamsLossM * 10);
  assert.equal(res32.pipeInfeasible, true);
  assert.equal(res32.pipeVelocityWarning, true);
  assert.equal(res32.validation.level, 'critical');
  assert.ok(res32.validation.titleEn.toLowerCase().includes('pipe'));
  assert.equal(res90.pipeInfeasible, false);
  assert.equal(res90.pipeVelocityWarning, false);
});

test('Bug 5: pump curve disclaimer instructs verifying H-Q datasheet before ordering', () => {
  assert.ok(PUMP_CURVE_DISCLAIMER_EN.includes('HP estimate only'));
  assert.ok(PUMP_CURVE_DISCLAIMER_EN.includes('H-Q'));
  assert.ok(PUMP_CURVE_DISCLAIMER_EN.includes('before ordering'));
});

test('Zod validation accepts default inputs and safely clamps invalid values with readable issues', () => {
  const ok = validateSizingInputs(DEFAULT_INPUTS);
  assert.equal(ok.valid, true);
  assert.equal(ok.issues.length, 0);
  assert.equal(ok.data.psh, DEFAULT_INPUTS.psh);

  const bad = validateSizingInputs({
    ...DEFAULT_INPUTS,
    psh: Number.NaN,
    dailyFlowM3: -25,
    staticHeadM: 9999,
    pumpEfficiencyPct: 5,
    ambientTempC: Number.POSITIVE_INFINITY,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.issues.length >= 4);
  assert.equal(bad.data.psh, DEFAULT_INPUTS.psh);
  assert.equal(bad.data.dailyFlowM3, DEFAULT_INPUTS.dailyFlowM3);
  assert.equal(bad.data.staticHeadM, DEFAULT_INPUTS.staticHeadM);
  assert.equal(bad.data.pumpEfficiencyPct, DEFAULT_INPUTS.pumpEfficiencyPct);
  assert.equal(bad.data.ambientTempC, DEFAULT_INPUTS.ambientTempC);

  const nullOutcome = validateSizingInputs(null);
  assert.equal(nullOutcome.valid, false);
  assert.equal(nullOutcome.data.dailyFlowM3, DEFAULT_INPUTS.dailyFlowM3);
});

test('sanitizeBomOverride accepts valid numeric prices and rejects blank, negative, NaN, Infinity, or extremes', () => {
  assert.equal(sanitizeBomOverride(7500), 7500);
  assert.equal(sanitizeBomOverride('12499.6'), 12500);
  assert.equal(sanitizeBomOverride(0), 0);
  assert.equal(sanitizeBomOverride('0'), 0);
  assert.equal(sanitizeBomOverride(''), null);
  assert.equal(sanitizeBomOverride('   '), null);
  assert.equal(sanitizeBomOverride(-1), null);
  assert.equal(sanitizeBomOverride(Number.NaN), null);
  assert.equal(sanitizeBomOverride(Number.POSITIVE_INFINITY), null);
  assert.equal(sanitizeBomOverride(10_000_000), null);
  assert.equal(sanitizeBomOverride('not-a-number'), null);
});

test('computeTenYearIrrPct matches default Aswan ROI case and guards zero/negative inputs', () => {
  assert.equal(computeTenYearIrrPct(0, 100000), 0);
  assert.equal(computeTenYearIrrPct(300000, 0), 0);
  assert.equal(computeTenYearIrrPct(-50000, 100000), 0);

  const res = calculateSolarPumping(DEFAULT_INPUTS);
  const irr = computeTenYearIrrPct(res.totalCostEgp, res.annualSolarSavingsEgp);
  assert.ok(irr > 10 && irr < 100, `expected realistic IRR between 10% and 100%, got ${irr}%`);
});

test('audit regression: golden outputs unchanged and unsafe SVG logos are blocked', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(res.tdhM, 59.36);
  assert.equal(res.pumpHp, 10);
  assert.equal(res.arrayKw, 6.05);
  assert.equal(res.totalCostEgp, 217528);
  assert.equal(res.fiveYearNetSavingsEgp, 187170);

  const emptyAndZero = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    psh: '' as unknown as number,
    dailyFlowM3: 0,
    staticHeadM: 0,
    drawdownM: -5,
    pumpEfficiencyPct: 0,
    cableRunM: 0,
    dieselPriceEgp: Number.NaN,
  });
  for (const val of [
    emptyAndZero.tdhM,
    emptyAndZero.requiredPvKw,
    emptyAndZero.pumpHpExact,
    emptyAndZero.totalCostEgp,
    emptyAndZero.paybackMonths,
    emptyAndZero.voltageDropPct,
  ]) {
    assert.ok(Number.isFinite(val), `expected finite output, got ${val}`);
  }

  const badSvg = `data:image/svg+xml;base64,${Buffer.from('<svg><foreignObject></foreignObject></svg>').toString('base64')}`;
  const badSvgEvent = `data:image/svg+xml;base64,${Buffer.from('<svg onload="alert(1)"></svg>').toString('base64')}`;
  assert.equal(sanitizeLogoDataUrl(badSvg), null);
  assert.equal(sanitizeLogoDataUrl(badSvgEvent), null);
});

test('bilingual reportTranslations keeps complete matching ar and en keys', () => {
  const enKeys = Object.keys(REPORT_TRANSLATIONS.en).sort();
  const arKeys = Object.keys(REPORT_TRANSLATIONS.ar).sort();
  assert.deepEqual(arKeys, enKeys);
  assert.equal(REPORT_TRANSLATIONS.ar.dir, 'rtl');
  assert.equal(REPORT_TRANSLATIONS.en.dir, 'ltr');
  for (const key of enKeys) {
    assert.ok(String(REPORT_TRANSLATIONS.en[key as keyof typeof REPORT_TRANSLATIONS.en]).trim().length > 0);
    assert.ok(String(REPORT_TRANSLATIONS.ar[key as keyof typeof REPORT_TRANSLATIONS.ar]).trim().length > 0);
  }
});

test('buildPrintableReportHtml renders RTL Cairo for Arabic, LTR Inter for English, escapes XSS, and preserves exact numbers', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  const dirtySettings = {
    ...DEFAULT_REPORT_SETTINGS,
    engineerName: '<script>alert("xss")</script>Nile Eng',
    clientName: '<img src=x onerror=alert(1)>Farm 2',
    logoDataUrl: 'javascript:alert(1)',
  };

  const arHtml = buildPrintableReportHtml({
    inputs: { ...DEFAULT_INPUTS, projectName: '<b>Well A</b>' },
    result: res,
    settings: dirtySettings,
    lang: 'ar',
  });
  const enHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: res,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });

  // Direction & fonts
  assert.ok(arHtml.includes('lang="ar" dir="rtl"'));
  assert.ok(arHtml.includes('Cairo'));
  assert.ok(enHtml.includes('lang="en" dir="ltr"'));
  assert.ok(enHtml.includes('Inter'));

  // Print pagination rules
  assert.ok(arHtml.includes('size: A4 portrait'));
  assert.ok(arHtml.includes('break-inside: avoid'));

  // Strict XSS neutralization (no executable tags or dangerous schemes)
  assert.ok(!arHtml.includes('<script'));
  assert.ok(!arHtml.includes('<img src=x'));
  assert.ok(!arHtml.includes('javascript:alert(1)'));

  // Identical English engineering numerals in both AR and EN reports
  for (const num of ['6.05 kWp', '10 HP', '59.4 m', '217,528 EGP', '187,170 EGP', '1.12%']) {
    assert.ok(arHtml.includes(num), `AR report missing ${num}`);
    assert.ok(enHtml.includes(num), `EN report missing ${num}`);
  }
});
