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
import * as securityUtils from './security';
import {
  hasPlanAccess,
  isValidEmail,
  normalizePlan,
  sanitizeAvatarUrl,
  sanitizeCsvCell,
  sanitizeForHtmlExport,
  sanitizeLogoDataUrl,
} from './security';
import { buildWhiteLabelUrl } from './adminStore';
import { resolveCheckoutTarget } from './checkout';
import {
  computeIrrFromCashFlows,
  computeNpv,
  computeTenYearIrrPct,
} from '../lib/calculations/roi';
import { computeDocumentRef, formatSignedEgp } from '../lib/calculations/format';
import {
  sanitizeBomOverride,
  savedProjectSchema,
  SIZING_FIELD_LIMITS,
  sizingInputsSchema,
  validateSizingInputs,
} from '../lib/validation/sizingSchema';
import {
  computeBomItemSignatures,
  migrateSavedProjects,
  reconcileBomOverrides,
  sanitizeProjectNameDraft,
} from '../lib/validation/bomOverrideState';
import { sanitizeInputText } from './security';
import { REPORT_TRANSLATIONS } from '../lib/i18n/reportTranslations';
import { buildPrintableReportHtml } from '../services/pdfExport';
import { DEFAULT_REPORT_SETTINGS } from '../services/storage';

test('default Aswan inputs compute exact TDH, hydraulic energy, and PV capacity', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  // TDH = (45 + 8) * 1.12 = 59.36 m
  assert.equal(res.tdhM, 59.36);
  // Daily Hydraulic Energy = (120 * 59.36) / (367 * 0.65) = 29.86 kWh
  assert.equal(res.hydraulicEnergyKwh, 29.86);
  // Required PV = (29.86 / (0.83 * 0.97) + 0) / (6.2 * 0.75) = 7.98 kWp
  assert.equal(res.requiredPvKw, 7.98);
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
  assert.ok(res.paybackMonths !== null && res.paybackMonths > 0);
  assert.ok(res.pumpHpExact > 0);
});

test('BOM unit-cost overrides dynamically recalculate total cost and payback', () => {
  const base = calculateSolarPumping(DEFAULT_INPUTS);
  const edited = calculateSolarPumping(DEFAULT_INPUTS, { 'pv-modules': 9000 });
  const editedPv = edited.bom.find((i) => i.id === 'pv-modules');
  assert.equal(editedPv?.unitPriceEgp, 9000);
  assert.equal(editedPv?.totalPriceEgp, edited.panelCount * 9000);
  assert.ok(edited.totalCostEgp > base.totalCostEgp);
  assert.ok(
    edited.paybackMonths === null ||
      (base.paybackMonths !== null && edited.paybackMonths >= base.paybackMonths)
  );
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

test('client-only admin bypasses removed, CSV neutralization, and white-label URL builder', () => {
  // No client-only super-admin email check, override key, or plan escalation helper may exist
  assert.equal('SUPER_ADMIN_EMAIL' in securityUtils, false);
  assert.equal('isSuperAdminEmail' in securityUtils, false);
  assert.equal('resolveEffectivePlan' in securityUtils, false);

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
    pipeDiameterMm: 110,
  });
  assert.ok(bigFarm.stringsCount >= 2, `expected multi-string array, got ${bigFarm.stringsCount}`);
  assert.equal(bigFarm.dcHomerunMeters, 180);
  assert.equal(bigFarm.submersibleCableMeters, 88);
  assert.equal(bigFarm.acCableMeters, 98);
  assert.equal(bigFarm.totalCableMeters, 278);

  const dcCableItem = bigFarm.bom.find((i) => i.id === 'dc-cable');
  const acCableItem = bigFarm.bom.find((i) => i.id === 'ac-cable');
  assert.ok(dcCableItem);
  assert.ok(acCableItem);
  assert.equal(dcCableItem.qty, 180);
  assert.equal(acCableItem.qty, 98);
  assert.equal(dcCableItem.qty + acCableItem.qty, 278);
  const inflatedLegacyMeters = Math.round(90 * 2 * bigFarm.stringsCount + (75 + 15));
  assert.ok(
    dcCableItem.qty + acCableItem.qty < inflatedLegacyMeters,
    `expected ${dcCableItem.qty + acCableItem.qty}m < legacy inflated ${inflatedLegacyMeters}m`
  );
  assert.ok(dcCableItem.specEn.includes('homerun'));
  assert.ok(acCableItem.specEn.includes('UNVERIFIED'));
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
  assert.ok(hotAswan.vmpHotFactor < cool.vmpHotFactor);
  assert.ok(
    hotAswan.stringVmpHot / hotAswan.panelsPerString <
      cool.stringVmpHot / cool.panelsPerString
  );
  assert.ok(hotAswan.panelsPerString >= cool.panelsPerString);
  assert.ok(hotAswan.copperResistivityAtTemp > cool.copperResistivityAtTemp);
  // At same cable cross-section or higher ambient, hot condition raises ΔV% or forces larger cable
  assert.ok(
    hotAswan.voltageDropPct > cool.voltageDropPct || hotAswan.cableAreaMm2 > cool.cableAreaMm2
  );

  // Default Aswan (42°C ambient -> 67°C cell): constraint-based string selection
  // picks n=16 so derated Vmp_hot (570.49V) stays >= 540V (and >= 450V MPPT min)
  // while cold-morning Voc (827.46V) stays <= 850V VFD limit.
  const aswanDefault = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(aswanDefault.feasible, true);
  assert.equal(aswanDefault.panelsPerString, 16);
  assert.equal(aswanDefault.stringsCount, 1);
  assert.ok(aswanDefault.stringVmpHot >= aswanDefault.vfdSpec.mpptMinV);
  assert.ok(aswanDefault.stringVmpHot >= 540);
  assert.ok(aswanDefault.stringVocCold <= aswanDefault.vfdSpec.maxVocV);
  assert.equal(aswanDefault.mpptStatus, 'optimal');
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
  assert.equal(computeTenYearIrrPct(0, 100000), null);
  assert.equal(computeTenYearIrrPct(300000, 0), null);
  assert.equal(computeTenYearIrrPct(-50000, 100000), null);

  const res = calculateSolarPumping(DEFAULT_INPUTS);
  // New golden IRR with new-diesel-genset baseline (109,980 EGP) + 8%/yr escalation = 38.5%
  // (Old buggy IRR was 18.1%: ignored diesel genset CAPEX and used 5%/yr escalation.)
  const irr = computeTenYearIrrPct(
    res.totalCostEgp,
    res.annualSolarSavingsEgp,
    res.dieselGensetCapexEgp
  );
  assert.equal(res.irrPct, 38.5);
  assert.ok(irr !== null && irr > 30 && irr < 45, `expected realistic unified IRR, got ${irr}%`);
});

test('audit regression: golden outputs unchanged and unsafe SVG logos are blocked', () => {
  const res = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(res.tdhM, 59.36);
  assert.equal(res.pumpHp, 10);
  assert.equal(res.arrayKw, 8.8);
  assert.equal(res.totalCostEgp, 259618);
  assert.equal(res.fiveYearNetSavingsEgp, 141923);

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
    emptyAndZero.voltageDropPct,
  ]) {
    assert.ok(Number.isFinite(val), `expected finite output, got ${val}`);
  }
  assert.ok(
    emptyAndZero.paybackMonths === null ||
      (Number.isFinite(emptyAndZero.paybackMonths) && emptyAndZero.paybackMonths >= 0)
  );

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
  for (const num of ['8.80 kWp', '10 HP', '59.4 m', '259,618 EGP', '141,923 EGP', '0.77%', '2.38%']) {
    assert.ok(arHtml.includes(num), `AR report missing ${num}`);
    assert.ok(enHtml.includes(num), `EN report missing ${num}`);
  }
});

test('honest reporting: every warningsEn / warningsAr entry and validation level appear in report HTML', () => {
  const cases = [
    {
      label: 'critical multi-warning (narrow pipe + long cable + hot Aswan)',
      inputs: {
        ...DEFAULT_INPUTS,
        useHazenWilliams: true,
        pipeMaterial: 'pvc' as const,
        pipeLengthM: 120,
        pipeDiameterMm: 32,
        cableRunM: 250,
        ambientTempC: 48,
      },
      expectedLevel: 'critical' as const,
      requireWarnings: true,
    },
    {
      label: 'high friction warning',
      inputs: { ...DEFAULT_INPUTS, frictionLossPct: 25 },
      expectedLevel: 'warning' as const,
      requireWarnings: true,
    },
    {
      label: 'cool ambient optimal',
      inputs: {
        ...DEFAULT_INPUTS,
        dailyFlowM3: 200,
        staticHeadM: 30,
        panelWatt: 600 as const,
        ambientTempC: 15,
        minMorningTempC: 15,
        cableRunM: 20,
        pipeDiameterMm: 90,
      },
      expectedLevel: 'optimal' as const,
      requireWarnings: false,
    },
  ];

  for (const tc of cases) {
    const res = calculateSolarPumping(tc.inputs);
    assert.equal(res.validation.level, tc.expectedLevel, `${tc.label}: unexpected validation level`);

    const enHtml = buildPrintableReportHtml({
      inputs: tc.inputs,
      result: res,
      settings: DEFAULT_REPORT_SETTINGS,
      lang: 'en',
    });
    const arHtml = buildPrintableReportHtml({
      inputs: tc.inputs,
      result: res,
      settings: DEFAULT_REPORT_SETTINGS,
      lang: 'ar',
    });

    assert.ok(enHtml.includes('pdf-validation-box'), `${tc.label}: EN missing validation box`);
    assert.ok(arHtml.includes('pdf-validation-box'), `${tc.label}: AR missing validation box`);
    assert.ok(
      enHtml.includes(`(<span class="ltr mono">${res.validation.level}</span>)`),
      `${tc.label}: EN missing validation level`
    );
    assert.ok(
      arHtml.includes(`(<span class="ltr mono">${res.validation.level}</span>)`),
      `${tc.label}: AR missing validation level`
    );

    if (tc.requireWarnings) {
      assert.ok(res.validation.warningsEn.length > 0, `${tc.label}: expected warningsEn entries`);
      assert.ok(res.validation.warningsAr.length > 0, `${tc.label}: expected warningsAr entries`);
      for (const w of res.validation.warningsEn) {
        assert.ok(
          enHtml.includes(sanitizeForHtmlExport(w, 300)),
          `${tc.label}: EN HTML missing warning: ${w}`
        );
      }
      for (const w of res.validation.warningsAr) {
        assert.ok(
          arHtml.includes(sanitizeForHtmlExport(w, 300)),
          `${tc.label}: AR HTML missing warning: ${w}`
        );
      }
    } else {
      assert.ok(
        enHtml.includes(sanitizeForHtmlExport(res.validation.detailEn, 300)),
        `${tc.label}: EN HTML missing optimal detail`
      );
      assert.ok(
        arHtml.includes(sanitizeForHtmlExport(res.validation.detailAr, 300)),
        `${tc.label}: AR HTML missing optimal detail`
      );
    }
  }
});

test('honest reporting: removed claims are absent from EN/AR report HTML while pump curve disclaimer remains', () => {
  const forbiddenPhrases = [
    'IEC VERIFIED',
    'IEC 61724 Verified',
    'IEC 61724',
    'VERIFIED',
    'Bankable',
    'Certificate',
    'Formula Accuracy: ±1.5% IEC',
    '±1.5%',
    'meet IEC standards',
    'IEC 60364-7-712 compliant',
    'IEC 60364',
    'qr-card',
    'AQ-CERT',
    'شهادة',
    'معتمد',
    'ختم',
  ];

  const sampleInputs = [
    DEFAULT_INPUTS,
    { ...DEFAULT_INPUTS, ambientTempC: 20, minMorningTempC: 15, cableRunM: 20 },
  ];

  for (const inp of sampleInputs) {
    const res = calculateSolarPumping(inp);
    const enHtml = buildPrintableReportHtml({
      inputs: inp,
      result: res,
      settings: DEFAULT_REPORT_SETTINGS,
      lang: 'en',
    });
    const arHtml = buildPrintableReportHtml({
      inputs: inp,
      result: res,
      settings: DEFAULT_REPORT_SETTINGS,
      lang: 'ar',
    });

    for (const phrase of forbiddenPhrases) {
      const needle = phrase.toLowerCase();
      if (needle === 'verified') {
        assert.ok(!/\bverified\b/i.test(enHtml), `EN report contains removed phrase: ${phrase}`);
        assert.ok(!/\bverified\b/i.test(arHtml), `AR report contains removed phrase: ${phrase}`);
      } else {
        assert.ok(!enHtml.toLowerCase().includes(needle), `EN report contains removed phrase: ${phrase}`);
        assert.ok(!arHtml.toLowerCase().includes(needle), `AR report contains removed phrase: ${phrase}`);
      }
    }

    assert.ok(enHtml.includes('Preliminary design estimate'), 'EN report missing preliminary wording');
    assert.ok(arHtml.includes('تقدير تصميمي مبدئي'), 'AR report missing preliminary wording');
    assert.ok(enHtml.includes('H-Q pump curve datasheet'), 'EN report missing pump curve disclaimer');
    assert.ok(arHtml.includes('منحنى الأداء (H-Q)'), 'AR report missing pump curve disclaimer');
  }
});

test('constraint-based selection: pump outside catalogue range sets feasible=false, zero fake sizes, and renders blockers in report HTML', () => {
  const inp = { ...DEFAULT_INPUTS, dailyFlowM3: 500, staticHeadM: 150 };
  const res = calculateSolarPumping(inp);

  assert.equal(res.feasible, false);
  assert.equal(res.validation.level, 'critical');
  assert.equal(res.pumpKw, 0);
  assert.equal(res.pumpHp, 0);
  assert.equal(res.vfdKw, 0);
  assert.equal(res.panelCount, 0);
  assert.equal(res.stringsCount, 0);
  assert.equal(res.totalCostEgp, 0);
  assert.ok(res.blockersEn.some((b) => b.includes('outside catalogue range')));
  assert.equal(res.blockersAr.length, res.blockersEn.length);

  const pumpBom = res.bom.find((item) => item.id === 'submersible-pump');
  assert.ok(pumpBom);
  assert.equal(pumpBom.qty, 0);
  assert.equal(pumpBom.totalPriceEgp, 0);

  const enHtml = buildPrintableReportHtml({
    inputs: inp,
    result: res,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arHtml = buildPrintableReportHtml({
    inputs: inp,
    result: res,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });

  assert.ok(enHtml.includes('pdf-blockers-box'), 'EN report missing blockers box');
  assert.ok(arHtml.includes('pdf-blockers-box'), 'AR report missing blockers box');
  for (const b of res.blockersEn) {
    assert.ok(enHtml.includes(sanitizeForHtmlExport(b, 300)), `EN report missing blocker: ${b}`);
  }
  for (const b of res.blockersAr) {
    assert.ok(arHtml.includes(sanitizeForHtmlExport(b, 300)), `AR report missing blocker: ${b}`);
  }
});

test('constraint-based selection: keeps feasible design with reduced motor speed warning when only <540V options exist', () => {
  const res = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    ambientTempC: 58,
    minMorningTempC: -5,
    panelWatt: 550,
  });
  assert.equal(res.feasible, true);
  assert.ok(res.stringVmpHot >= res.vfdSpec.mpptMinV);
  assert.ok(res.stringVmpHot < 540);
  assert.ok(res.stringVocCold <= res.vfdSpec.maxVocV);
  assert.equal(res.validation.level, 'warning');
  assert.ok(res.validation.warningsEn.some((w) => w.includes('540') && w.toLowerCase().includes('reduced motor speed')));
  assert.ok(res.validation.warningsAr.some((w) => w.includes('540')));
});

test('cable sizing: AC submersible cable math, surfaceCableRunM validation, legacy override safety, and infeasibility blocker', () => {
  const def = calculateSolarPumping(DEFAULT_INPUTS);
  // Motor current estimate: 7500 / (1.732 * 380 * 0.85 * 0.83) = 16.15 A
  assert.equal(def.acMotorCurrentEstA, 16.15);
  assert.equal(def.acCableMeters, 68);
  assert.equal(def.acCableAreaMm2, 4);
  assert.equal(def.acVoltageDropPct, 2.38);

  const customSurface = calculateSolarPumping({ ...DEFAULT_INPUTS, surfaceCableRunM: 80 });
  assert.equal(customSurface.acCableMeters, 138);
  assert.ok(customSurface.acCableAreaMm2 > def.acCableAreaMm2);
  assert.ok(customSurface.acVoltageDropPct <= 3.0);

  // Schema validates 0..500 range for surfaceCableRunM
  assert.equal(validateSizingInputs({ ...DEFAULT_INPUTS, surfaceCableRunM: 0 }).valid, true);
  assert.equal(validateSizingInputs({ ...DEFAULT_INPUTS, surfaceCableRunM: 500 }).valid, true);
  assert.equal(validateSizingInputs({ ...DEFAULT_INPUTS, surfaceCableRunM: 501 }).valid, false);
  assert.equal(validateSizingInputs({ ...DEFAULT_INPUTS, surfaceCableRunM: -5 }).valid, false);

  // Legacy 'dc-submersible-cable' BOM override must never crash or produce NaN
  const withLegacyOverride = calculateSolarPumping(DEFAULT_INPUTS, { 'dc-submersible-cable': 123 });
  assert.equal(withLegacyOverride.totalCostEgp, def.totalCostEgp);
  assert.ok(withLegacyOverride.bom.some((b) => b.id === 'dc-cable'));
  assert.ok(withLegacyOverride.bom.some((b) => b.id === 'ac-cable'));
  assert.ok(!withLegacyOverride.bom.some((b) => b.id === 'dc-submersible-cable'));

  // Excessive AC cable run sets feasible=false with blocker
  const acTooLong = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    dailyFlowM3: 300,
    staticHeadM: 100,
    cableRunM: 300,
    surfaceCableRunM: 500,
  });
  assert.equal(acTooLong.feasible, false);
  assert.equal(acTooLong.acCableAreaMm2, 0);
  assert.equal(acTooLong.validation.level, 'critical');
  assert.ok(acTooLong.blockersEn.some((b) => b.includes('3-phase AC submersible cable')));
  assert.equal(acTooLong.blockersAr.length, acTooLong.blockersEn.length);

  // Both report languages render DC and AC cable rows
  const enHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enHtml.includes('DC Array (PV → VFD)'));
  assert.ok(enHtml.includes('AC Submersible 3-Ph (VFD → Pump)'));
  assert.ok(enHtml.includes('~16.1 A (est.)') || enHtml.includes('~16.2 A (est.)'));
  assert.ok(arHtml.includes('كابل DC'));
  assert.ok(arHtml.includes('كابل AC غاطس'));
});

test('PV energy model: MOTOR_EFF/VFD_EFF, default PR=0.75, aux loads, IEC PR button, >0.80 notice, and bilingual formula consistency', () => {
  const def = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(DEFAULT_INPUTS.deratingFactor, 0.75);
  assert.equal(def.motorEff, 0.83);
  assert.equal(def.vfdEff, 0.97);
  // (29.86 / (0.83 * 0.97) + 0) / (6.2 * 0.75) = 7.9760 -> 7.98 kWp
  assert.equal(def.requiredPvKw, 7.98);
  assert.equal(def.pvFormula, '(29.86 ÷ (0.83 × 0.97) + 0.00) ÷ (6.2 × 0.75) = 7.98 kWp');
  // IEC button sets PR = thermalDeratingKt * 0.90 (0.85 * 0.90 = 0.765 -> 0.77)
  assert.equal(def.thermalDeratingKt, 0.85);
  assert.equal(def.recommendedPerformanceRatio, 0.77);
  assert.equal(def.highPrNotice, false);

  // Auxiliary load bypasses motor/VFD efficiency losses
  const withAux = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    includeAuxLoads: true,
    auxLoadKwh: 2.5,
  });
  // (29.86 / (0.83 * 0.97) + 2.5) / (6.2 * 0.75) = 8.5137 -> 8.51 kWp
  assert.equal(withAux.requiredPvKw, 8.51);
  assert.equal(withAux.pvFormula, '(29.86 ÷ (0.83 × 0.97) + 2.50) ÷ (6.2 × 0.75) = 8.51 kWp');

  // Saved project with PR > 0.80 keeps stored value and emits bilingual notice
  const highPr = calculateSolarPumping({ ...DEFAULT_INPUTS, deratingFactor: 0.85 });
  assert.equal(highPr.highPrNotice, true);
  assert.equal(highPr.requiredPvKw, 7.04);
  assert.equal(highPr.validation.level, 'warning');
  assert.ok(highPr.validation.warningsEn.some((w) => w.includes('0.80')));
  assert.ok(highPr.validation.warningsAr.some((w) => w.includes('0.80')));

  // Same formula string appears identically in EN and AR report HTML
  const enHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enHtml.includes(def.pvFormula), 'EN report missing shared pvFormula');
  assert.ok(arHtml.includes(def.pvFormula), 'AR report missing shared pvFormula');
  assert.ok(enHtml.includes('η_motor = 0.83, η_VFD = 0.97 (UNVERIFIED)'));
  assert.ok(arHtml.includes('η_motor = 0.83, η_VFD = 0.97 (UNVERIFIED)'));
});

test('hydraulic checks: velocity in both modes, unclamped TDH > 600 m with matching formula, rough estimate label, and default TDH 59.36 m', () => {
  // Default case keeps exact TDH = 59.36 m
  const def = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(def.tdhM, 59.36);
  assert.equal(def.feasible, true);
  assert.equal(def.pipeVelocityMs, 1.43);

  // Percentage mode: warning above 2.0 m/s (feasible)
  const pctWarn = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: false,
    dailyFlowM3: 200,
    pipeDiameterMm: 75,
  });
  assert.ok(pctWarn.pipeVelocityMs > 2.0 && pctWarn.pipeVelocityMs <= 2.5);
  assert.equal(pctWarn.pipeVelocityWarning, true);
  assert.equal(pctWarn.pipeInfeasible, false);
  assert.equal(pctWarn.feasible, true);
  assert.equal(pctWarn.validation.level, 'warning');

  // Percentage mode: blocker above 2.5 m/s (infeasible)
  const pctBlock = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: false,
    dailyFlowM3: 300,
    pipeDiameterMm: 75,
  });
  assert.ok(pctBlock.pipeVelocityMs > 2.5);
  assert.equal(pctBlock.pipeInfeasible, true);
  assert.equal(pctBlock.feasible, false);
  assert.equal(pctBlock.validation.level, 'critical');
  assert.ok(pctBlock.blockersEn.some((b) => b.includes('2.5 m/s')));

  // Upsizing to 110mm preset clears the velocity blocker
  const pctUpsized = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    useHazenWilliams: false,
    dailyFlowM3: 300,
    pipeDiameterMm: 110,
  });
  assert.equal(pctUpsized.pipeInfeasible, false);
  assert.equal(pctUpsized.pipeVelocityWarning, false);
  assert.equal(pctUpsized.feasible, true);

  // TDH > 600 m is NOT clamped, sets feasible=false, and formula equals displayed TDH
  const extremeTdhInputs = {
    ...DEFAULT_INPUTS,
    useHazenWilliams: false,
    staticHeadM: 400,
    drawdownM: 100,
    frictionLossPct: 45,
    dischargeHeadM: 100,
  };
  const extremeTdh = calculateSolarPumping(extremeTdhInputs);
  // [(400 + 100) * 1.45] + 100 = 825.00 m
  assert.equal(extremeTdh.tdhM, 825);
  assert.equal(extremeTdh.tdhExceedsLimit, true);
  assert.equal(extremeTdh.feasible, false);
  assert.equal(extremeTdh.validation.level, 'critical');
  assert.equal(verifyTdhConsistency(extremeTdhInputs, extremeTdh), true);
  assert.ok(extremeTdh.tdhFormula.endsWith('825.00 m'));

  // Percentage mode shows 'rough estimate' in EN and 'تقدير تقريبي' in AR report HTML
  const enPctHtml = buildPrintableReportHtml({
    inputs: { ...DEFAULT_INPUTS, useHazenWilliams: false },
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arPctHtml = buildPrintableReportHtml({
    inputs: { ...DEFAULT_INPUTS, useHazenWilliams: false },
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enPctHtml.includes('rough estimate'));
  assert.ok(arPctHtml.includes('تقدير تقريبي'));

  // Hazen-Williams mode omits the rough estimate label
  const hwInputs = { ...DEFAULT_INPUTS, useHazenWilliams: true, pipeMaterial: 'pvc' as const, pipeLengthM: 120, pipeDiameterMm: 75 };
  const hwRes = calculateSolarPumping(hwInputs);
  const enHwHtml = buildPrintableReportHtml({
    inputs: hwInputs,
    result: hwRes,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arHwHtml = buildPrintableReportHtml({
    inputs: hwInputs,
    result: hwRes,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(!enHwHtml.includes('rough estimate'));
  assert.ok(!arHwHtml.includes('تقدير تقريبي'));
});

test('finance consistency: single cash flow series, zero prices, negative savings, no break-even, immediate payback, single minus sign, and NPV(IRR) ≈ 0', () => {
  // 1. Single cash flow series consistency & NPV(IRR) ≈ 0
  const def = calculateSolarPumping(DEFAULT_INPUTS);
  assert.equal(def.financeApplicable, true);
  assert.equal(def.paybackStatus, 'achieved');
  assert.equal(def.paybackMonths, 34);
  assert.equal(def.dieselEscalationRate, 0.08);
  assert.equal(def.annualCashFlows10Yr.length, 11);
  assert.equal(def.roiSeries[0].savingsCumulative, Math.round(def.annualCashFlows10Yr[0]));
  const sum5Yr = Math.round(
    def.annualCashFlows10Yr.slice(0, 6).reduce((acc, cf) => acc + cf, 0)
  );
  assert.equal(def.fiveYearNetSavingsEgp, sum5Yr);

  const exactIrr = computeIrrFromCashFlows(def.annualCashFlows10Yr);
  assert.ok(exactIrr !== null);
  const npvAtIrr = computeNpv(def.annualCashFlows10Yr, exactIrr);
  assert.ok(Math.abs(npvAtIrr) < 0.01, `expected NPV(IRR) ≈ 0, got ${npvAtIrr}`);
  assert.equal(def.irrPct, 38.5);

  // 2. Single minus sign helper (never +- or --)
  assert.equal(formatSignedEgp(12500), '+12,500');
  assert.equal(formatSignedEgp(-12500), '-12,500');
  assert.equal(formatSignedEgp(0), '0');

  // 3. Zero total cost / missing prices -> Not applicable
  const zeroCostOverrides = Object.fromEntries(def.bom.map((item) => [item.id, 0]));
  const zeroCost = calculateSolarPumping(DEFAULT_INPUTS, zeroCostOverrides);
  assert.equal(zeroCost.totalCostEgp, 0);
  assert.equal(zeroCost.financeApplicable, false);
  assert.equal(zeroCost.paybackStatus, 'not_applicable');
  assert.equal(zeroCost.paybackMonths, null);
  assert.equal(zeroCost.paybackYears, null);
  assert.equal(zeroCost.irrPct, null);

  const zeroDiesel = calculateSolarPumping({ ...DEFAULT_INPUTS, dieselPriceEgp: 0 });
  assert.equal(zeroDiesel.financeApplicable, false);
  assert.equal(zeroDiesel.paybackStatus, 'not_applicable');
  assert.equal(zeroDiesel.paybackMonths, null);
  assert.equal(zeroDiesel.irrPct, null);

  const enZeroHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: zeroCost,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arZeroHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: zeroCost,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enZeroHtml.includes('Not applicable'));
  assert.ok(arZeroHtml.includes('غير قابل للتطبيق'));

  // 4. Negative savings & no break-even within 5 years
  const noPayback = calculateSolarPumping(DEFAULT_INPUTS, { 'pv-modules': 60000 });
  assert.equal(noPayback.financeApplicable, true);
  assert.equal(noPayback.paybackStatus, 'no_payback');
  assert.equal(noPayback.paybackMonths, null);
  assert.equal(noPayback.paybackYears, null);
  assert.ok(noPayback.fiveYearNetSavingsEgp < 0);

  const enNoPbHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: noPayback,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arNoPbHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: noPayback,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enNoPbHtml.includes('No payback within 5 years'));
  assert.ok(arNoPbHtml.includes('لا يوجد استرداد خلال 5 سنوات'));
  assert.ok(!enNoPbHtml.includes('+-'));
  assert.ok(!enNoPbHtml.includes('--'));
  assert.ok(!arNoPbHtml.includes('+-'));
  assert.ok(!arNoPbHtml.includes('--'));

  // 5. Immediate payback when solar CAPEX <= new diesel genset CAPEX
  const cheapOverrides = Object.fromEntries(def.bom.map((item) => [item.id, 100]));
  const immediate = calculateSolarPumping(DEFAULT_INPUTS, cheapOverrides);
  assert.ok(immediate.totalCostEgp > 0 && immediate.totalCostEgp <= immediate.dieselGensetCapexEgp);
  assert.equal(immediate.paybackStatus, 'immediate');
  assert.equal(immediate.paybackMonths, 0);
  assert.equal(immediate.paybackYears, 0);
  assert.equal(immediate.breakEvenPoint?.month, 0);

  const enImmHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: immediate,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  assert.ok(enImmHtml.includes('Immediate'));

  // 6. Baseline & assumptions stated in both EN and AR reports
  const enDefHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arDefHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  assert.ok(enDefHtml.includes('new diesel genset'));
  assert.ok(enDefHtml.includes('8%/yr'));
  assert.ok(arDefHtml.includes('مولد ديزل جديد'));
  assert.ok(arDefHtml.includes('8%'));
});

test('report layout and data: no .ltr on td/th, aligned BOM column count, empty defaults with project fallback, hashed docRef, and series x parallel layout', () => {
  const def = calculateSolarPumping(DEFAULT_INPUTS);

  // 1. Default engineerName and clientName must be empty
  assert.equal(DEFAULT_REPORT_SETTINGS.engineerName, '');
  assert.equal(DEFAULT_REPORT_SETTINGS.clientName, '');

  const enHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'en',
  });
  const arHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: DEFAULT_REPORT_SETTINGS,
    lang: 'ar',
  });
  const noCostHtml = buildPrintableReportHtml({
    inputs: DEFAULT_INPUTS,
    result: def,
    settings: { ...DEFAULT_REPORT_SETTINGS, showCost: false },
    lang: 'en',
  });

  // 2. Never put .ltr class on any td or th element
  assert.ok(!/<(td|th)\b[^>]*class="[^"]*\bltr\b[^"]*"/i.test(enHtml), 'EN HTML has .ltr on td/th');
  assert.ok(!/<(td|th)\b[^>]*class="[^"]*\bltr\b[^"]*"/i.test(arHtml), 'AR HTML has .ltr on td/th');
  assert.ok(!/<(td|th)\b[^>]*class="[^"]*\bltr\b[^"]*"/i.test(noCostHtml), 'no-cost HTML has .ltr on td/th');

  // 3. BOM header count matches body cell count both with and without cost
  for (const [label, html, expectedCols] of [
    ['showCost=true', enHtml, 5],
    ['showCost=false', noCostHtml, 3],
  ] as const) {
    const bomSectionMatch = html.match(/<table class="data-table">([\s\S]*?)<\/table>/);
    assert.ok(bomSectionMatch, `${label}: missing BOM table`);
    const thCount = (bomSectionMatch[1].match(/<th\b/g) ?? []).length;
    const firstRowMatch = bomSectionMatch[1].match(/<tbody>\s*<tr>([\s\S]*?)<\/tr>/);
    assert.ok(firstRowMatch, `${label}: missing BOM body row`);
    const tdCount = (firstRowMatch[1].match(/<td\b/g) ?? []).length;
    assert.equal(thCount, expectedCols, `${label}: expected ${expectedCols} th`);
    assert.equal(tdCount, expectedCols, `${label}: expected ${expectedCols} td`);
  }

  // 4. Empty engineerName / clientName fall back to project name
  assert.ok(enHtml.includes(DEFAULT_INPUTS.projectName));
  assert.ok(!enHtml.includes('Nile AgTech'));
  assert.ok(!enHtml.includes('Toshka Farm — Well #2'));
  assert.ok(!enHtml.includes('AquaWatt Engineer'));

  // 5. Document reference is a deterministic short hash over inputs + key results
  const ref1 = computeDocumentRef(DEFAULT_INPUTS, def);
  const ref2 = computeDocumentRef(DEFAULT_INPUTS, def);
  const altInputs = { ...DEFAULT_INPUTS, dailyFlowM3: 150 };
  const refAlt = computeDocumentRef(altInputs, calculateSolarPumping(altInputs));
  assert.equal(ref1, ref2);
  assert.match(ref1, /^AQ-EST-[0-9A-F]{8}$/);
  assert.notEqual(ref1, refAlt);
  assert.ok(enHtml.includes(ref1), 'EN PDF missing hashed docRef');
  assert.ok(arHtml.includes(ref1), 'AR PDF missing hashed docRef');

  // 6. String layout displays series x parallel (16S x 1P for default Aswan case)
  assert.ok(enHtml.includes('16S x 1P'), 'EN report missing 16S x 1P string layout');
  assert.ok(arHtml.includes('16S x 1P'), 'AR report missing 16S x 1P string layout');
  assert.ok(!enHtml.includes('1S×16P'));
  assert.ok(!arHtml.includes('1S×16P'));
});

test('input handling: project name draft keeps spaces and empty value until commit', () => {
  assert.equal(sanitizeProjectNameDraft(''), '');
  assert.equal(sanitizeProjectNameDraft('   '), '   ');
  assert.equal(sanitizeProjectNameDraft('Aswan Sector '), 'Aswan Sector ');
  assert.equal(sanitizeProjectNameDraft('  Well <2> \u0007Name '), '  Well 2 Name ');
  // Trimming and fallback apply only on commit/save
  assert.equal(sanitizeInputText('Aswan Sector ', 80), 'Aswan Sector');
  assert.equal(sanitizeInputText('   ', 80) || DEFAULT_INPUTS.projectName, DEFAULT_INPUTS.projectName);
});

test('input handling: SIZING_FIELD_LIMITS is the single source of truth matching sizingInputsSchema', () => {
  const keys = Object.keys(SIZING_FIELD_LIMITS) as Array<keyof typeof SIZING_FIELD_LIMITS>;
  assert.ok(keys.length >= 16);
  for (const key of keys) {
    const { min, max } = SIZING_FIELD_LIMITS[key];
    const atMin = sizingInputsSchema.shape[key].safeParse(min);
    const atMax = sizingInputsSchema.shape[key].safeParse(max);
    const belowMin = sizingInputsSchema.shape[key].safeParse(min - 0.001);
    const aboveMax = sizingInputsSchema.shape[key].safeParse(max + 0.001);
    assert.equal(atMin.success, true, `${key} should accept min=${min}`);
    assert.equal(atMax.success, true, `${key} should accept max=${max}`);
    assert.equal(belowMin.success, false, `${key} should reject below min=${min}`);
    assert.equal(aboveMax.success, false, `${key} should reject above max=${max}`);
  }
});

test('input handling: saved project migration preserves legacy projects and strips obsolete cable override key', () => {
  const oldProject = {
    id: 'legacy-1',
    name: 'Old Minya Well',
    updatedAt: '2026-01-01T00:00:00.000Z',
    inputs: { ...DEFAULT_INPUTS, projectName: 'Old Minya Well', dailyFlowM3: 90 },
  };
  const projectWithLegacyOverride = {
    id: 'legacy-2',
    name: 'Legacy Cable Project',
    updatedAt: '2026-02-01T00:00:00.000Z',
    inputs: { ...DEFAULT_INPUTS, projectName: 'Legacy Cable Project' },
    bomOverrides: {
      'pv-modules': 8500,
      'dc-submersible-cable': 140,
    },
  };
  const malformedEntry = { id: '', inputs: null };

  const { projects, migrated } = migrateSavedProjects([
    oldProject,
    malformedEntry,
    projectWithLegacyOverride,
  ]);
  assert.equal(migrated, true);
  assert.equal(projects.length, 2);
  assert.equal(projects[0].id, 'legacy-1');
  assert.deepEqual(projects[0].bomOverrides, {});
  assert.deepEqual(projects[0].bomItemSignatures, {});
  assert.equal(projects[1].id, 'legacy-2');
  assert.deepEqual(projects[1].bomOverrides, { 'pv-modules': 8500 });
  assert.deepEqual(projects[1].bomItemSignatures, {});

  // Already-migrated projects do not trigger rewrite
  const secondPass = migrateSavedProjects(projects);
  assert.equal(secondPass.migrated, false);
  assert.equal(secondPass.projects.length, 2);

  // Round-trip through savedProjectSchema preserves overrides and signatures
  const defResult = calculateSolarPumping(DEFAULT_INPUTS);
  const sigs = computeBomItemSignatures(defResult);
  const saved = {
    id: 'p-roundtrip',
    name: 'Roundtrip Project',
    updatedAt: '2026-03-01T00:00:00.000Z',
    inputs: DEFAULT_INPUTS,
    bomOverrides: { 'pv-modules': 9100, 'dc-cable': 95 },
    bomItemSignatures: sigs,
  };
  const parsed = savedProjectSchema.parse(saved);
  assert.deepEqual(parsed.bomOverrides, { 'pv-modules': 9100, 'dc-cable': 95 });
  assert.deepEqual(parsed.bomItemSignatures, sigs);
});

test('input handling: BOM override reconciliation keeps unchanged items and clears overrides when model/size changes', () => {
  const baseResult = calculateSolarPumping(DEFAULT_INPUTS);
  const baseSigs = computeBomItemSignatures(baseResult);
  const overrides = {
    'pv-modules': 9200,
    'submersible-pump': 42000,
    'dc-cable': 88,
    'dc-submersible-cable': 120,
  };

  // Unrelated change (diesel price) keeps all valid overrides and drops legacy key
  const sameHardwareResult = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    dieselPriceEgp: 22,
  });
  const keepRec = reconcileBomOverrides(overrides, baseSigs, sameHardwareResult);
  assert.deepEqual(keepRec.nextOverrides, {
    'pv-modules': 9200,
    'submersible-pump': 42000,
    'dc-cable': 88,
  });
  assert.deepEqual(keepRec.clearedIds, []);
  assert.deepEqual(keepRec.removedLegacyKeys, ['dc-submersible-cable']);

  // Switching panel wattage 550W -> 600W clears pv-modules override (and any changed sizes) while keeping unchanged items
  const newPanelResult = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    panelWatt: 600,
  });
  const clearPanelRec = reconcileBomOverrides(
    keepRec.nextOverrides,
    baseSigs,
    newPanelResult
  );
  assert.ok(clearPanelRec.clearedIds.includes('pv-modules'));
  assert.ok(clearPanelRec.clearedItemsEn.includes('Solar Modules'));
  assert.ok(clearPanelRec.clearedItemsAr.includes('الألواح الشمسية'));
  assert.equal(clearPanelRec.nextOverrides['pv-modules'], undefined);
  assert.equal(clearPanelRec.nextOverrides['submersible-pump'], 42000);

  // Upsizing demand significantly clears pump override when pump model changes
  const biggerPumpResult = calculateSolarPumping({
    ...DEFAULT_INPUTS,
    dailyFlowM3: 240,
    staticHeadM: 60,
  });
  const clearPumpRec = reconcileBomOverrides(
    { 'submersible-pump': 42000 },
    baseSigs,
    biggerPumpResult
  );
  assert.deepEqual(clearPumpRec.clearedIds, ['submersible-pump']);
  assert.deepEqual(clearPumpRec.nextOverrides, {});
  assert.ok(clearPumpRec.clearedItemsEn.includes('Submersible Pump & Motor'));
  assert.ok(clearPumpRec.clearedItemsAr.includes('المضخة الغاطسة والمحرك'));

  // Missing prevSignatures (legacy project migrated without signatures) preserves valid item override and records signature
  const legacyRec = reconcileBomOverrides({ 'pv-modules': 9000 }, {}, baseResult);
  assert.deepEqual(legacyRec.nextOverrides, { 'pv-modules': 9000 });
  assert.deepEqual(legacyRec.clearedIds, []);
  assert.equal(legacyRec.nextSignatures['pv-modules'], `${baseResult.panelSpec.watt}W`);
});
