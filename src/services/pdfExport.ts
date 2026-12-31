import { computeDocumentRef, formatEgp, formatSignedEgp, REGION_PRESETS } from '../lib/calculations';
import { getReportCopy } from '../lib/i18n/reportTranslations';
import type { ReportLang, ReportSettings, SizingInputs, SizingResult } from '../types/solar';
import { sanitizeForHtmlExport, sanitizeLogoDataUrl } from '../utils/security';

export interface PdfExportOptions {
  inputs: SizingInputs;
  result: SizingResult;
  settings: ReportSettings;
  lang?: ReportLang;
}

function buildMiniRoiSvg(result: SizingResult): string {
  const pts = result.roiSeries;
  if (pts.length < 2) return '';
  const w = 260;
  const h = 76;
  const pad = 6;
  const maxVal = Math.max(
    1,
    ...pts.map((p) => Math.max(p.solarCumulative, p.dieselCumulative))
  );
  const toX = (month: number) => (pad + (month / 60) * (w - pad * 2)).toFixed(1);
  const toY = (val: number) => (h - pad - (val / maxVal) * (h - pad * 2)).toFixed(1);

  const solarPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.month)},${toY(p.solarCumulative)}`)
    .join(' ');
  const dieselPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.month)},${toY(p.dieselCumulative)}`)
    .join(' ');
  const be = result.breakEvenPoint;
  const beDot = be
    ? `<line x1="${toX(be.month)}" y1="${pad}" x2="${toX(be.month)}" y2="${h - pad}" stroke="#0ea5e9" stroke-width="1" stroke-dasharray="3 3" opacity="0.55" />
       <circle cx="${toX(be.month)}" cy="${toY(be.solarCumulative)}" r="3.5" fill="#10b981" stroke="#ffffff" stroke-width="1.2" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="ROI Chart">
    <path d="${dieselPath}" fill="none" stroke="#f97316" stroke-width="1.8" stroke-dasharray="4 3" />
    <path d="${solarPath}" fill="none" stroke="#10b981" stroke-width="2.1" />
    ${beDot}
  </svg>`;
}

/**
 * Generates a self-contained, XSS-safe, A4 print-styled HTML report with
 * Cairo (Arabic RTL) or Inter (English LTR) and strictly English numerals (0-9).
 */
export function buildPrintableReportHtml(options: PdfExportOptions): string {
  const { inputs, result, settings } = options;
  const lang: ReportLang = options.lang ?? settings.reportLang ?? 'en';
  const isAr = lang === 'ar';
  const copy = getReportCopy(lang);
  const alignStart = isAr ? 'right' : 'left';
  const alignEnd = isAr ? 'left' : 'right';
  const arrowChar = isAr ? '←' : '→';

  const safeProject = sanitizeForHtmlExport(inputs.projectName, 80) || 'Solar Project';
  const safeEngineer = sanitizeForHtmlExport(settings.engineerName, 80) || safeProject;
  const safeClient = sanitizeForHtmlExport(settings.clientName, 80) || safeProject;
  const safeLogoUrl = settings.logoDataUrl ? sanitizeLogoDataUrl(settings.logoDataUrl) : null;

  const region = REGION_PRESETS.find((r) => r.id === inputs.regionId);
  const rawRegionLabel = region
    ? `${isAr ? region.nameAr : region.nameEn} (${inputs.psh} PSH)`
    : `${isAr ? 'موقع مخصص' : 'Custom'} (${inputs.psh} PSH)`;
  const safeRegionLabel = sanitizeForHtmlExport(rawRegionLabel, 80);

  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const docRef = computeDocumentRef(inputs, result);
  const breakEvenMonth = result.breakEvenPoint?.month ?? null;

  const brandBlock = safeLogoUrl
    ? `<img src="${safeLogoUrl}" alt="${safeEngineer}" class="logo-img" />`
    : `<div class="brand-name"><span class="brand-dot"></span>AquaWatt</div>`;

  const valLevel = result.validation.level;
  const valStatusLabel =
    valLevel === 'critical'
      ? copy.validationStatusCritical
      : valLevel === 'warning'
      ? copy.validationStatusWarning
      : copy.validationStatusOptimal;
  const valTitle = sanitizeForHtmlExport(
    isAr ? result.validation.titleAr : result.validation.titleEn,
    160
  );
  const valWarnings = isAr ? result.validation.warningsAr : result.validation.warningsEn;
  const valDetail = sanitizeForHtmlExport(
    isAr ? result.validation.detailAr : result.validation.detailEn,
    300
  );
  const valBody =
    valWarnings.length > 0
      ? `<ul class="val-list">${valWarnings
          .map((w) => `<li>${sanitizeForHtmlExport(w, 300)}</li>`)
          .join('')}</ul>`
      : `<p class="val-detail">${valDetail}</p>`;
  const blockersList = isAr ? result.blockersAr : result.blockersEn;
  const blockersBox =
    !result.feasible && blockersList.length > 0
      ? `<section class="val-box val-critical avoid-break" data-testid="pdf-blockers-box">
    <div class="val-head">
      <strong>${copy.blockersBoxTitle}</strong>
      <span class="val-pill">${copy.infeasibleBadge}</span>
    </div>
    <ul class="val-list">${blockersList
      .map((b) => `<li>${sanitizeForHtmlExport(b, 300)}</li>`)
      .join('')}</ul>
  </section>`
      : '';
  const validationBox = `${blockersBox}<section class="val-box val-${valLevel} avoid-break" data-testid="pdf-validation-box">
    <div class="val-head">
      <strong>${copy.validationBoxTitle}</strong>
      <span class="val-pill">${copy.validationLevelPrefix}: ${valStatusLabel} (<span class="ltr mono">${valLevel}</span>)</span>
    </div>
    <div class="val-title">${valTitle}</div>
    ${valBody}
  </section>`;

  const topologySection = settings.showTopology
    ? `<section class="card avoid-break">
        <div class="section-head">
          <h3>${copy.topologyTitle}</h3>
          <span class="ltr mono accent">${result.panelsPerString}S x ${result.stringsCount}P · Vmp ${result.stringVmpHot.toFixed(0)}V</span>
        </div>
        <div class="topo-row">
          <div class="topo-node"><strong>${copy.topologyPv}</strong><span class="ltr mono">${result.arrayKw.toFixed(2)} kWp</span></div>
          <div class="topo-arrow">${arrowChar}</div>
          <div class="topo-node"><strong>${copy.topologyVfd}</strong><span class="ltr mono">${result.vfdKw} kW</span></div>
          <div class="topo-arrow">${arrowChar}</div>
          <div class="topo-node"><strong>${copy.topologyPump}</strong><span class="ltr mono">${result.pumpHp} HP</span></div>
          <div class="topo-arrow">${arrowChar}</div>
          <div class="topo-node"><strong>${copy.topologyTdh}</strong><span class="ltr mono">${result.tdhM.toFixed(1)} m</span></div>
        </div>
      </section>`
    : '';

  const formulasSection = settings.showFormulas
    ? `<section class="card muted avoid-break">
        <div class="section-head">
          <h3>${copy.formulasTitle}</h3>
          <span class="ltr mono small">T_amb ${result.ambientTempC}°C · T_cell ${result.cellTempC.toFixed(1)}°C · R_Cu ${result.copperResistivityAtTemp.toFixed(4)} Ω·mm²/m</span>
        </div>
        <div class="grid-3">
          <div><div class="micro">${copy.tdhLabel}</div><div class="ltr mono formula">${sanitizeForHtmlExport(result.tdhFormula, 120)}</div>${!inputs.useHazenWilliams ? `<div class="small">${copy.frictionRoughEstimateNote}</div>` : ''}</div>
          <div><div class="micro">${copy.hydEnergyLabel}</div><div class="ltr mono formula">(${inputs.dailyFlowM3}×${result.tdhM.toFixed(2)})÷(367×${(inputs.pumpEfficiencyPct / 100).toFixed(2)}) = <strong>${result.hydraulicEnergyKwh.toFixed(2)}</strong></div></div>
          <div><div class="micro">${copy.pvReqLabel}</div><div class="ltr mono formula">${sanitizeForHtmlExport(result.pvFormula, 160)}</div><div class="ltr mono small">η_motor = ${result.motorEff.toFixed(2)}, η_VFD = ${result.vfdEff.toFixed(2)} (UNVERIFIED)</div></div>
        </div>
      </section>`
    : '';

  const roiMilestones = [12, 24, 36, 48, 60]
    .map((m) => result.roiSeries.find((p) => p.month === m))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const paybackBadgeText = !result.financeApplicable
    ? copy.financeNotApplicable
    : result.paybackStatus === 'immediate'
    ? copy.paybackImmediate
    : breakEvenMonth !== null
    ? `${copy.monthPrefix} ${breakEvenMonth}`
    : copy.paybackNoFiveYear;
  const irrText = !result.financeApplicable
    ? copy.financeNotApplicable
    : result.irrPct === null
    ? result.paybackStatus === 'immediate'
      ? copy.paybackImmediate
      : copy.financeNotApplicable
    : `${result.irrPct.toFixed(1)}%`;

  const roiSection = settings.showRoiChart
    ? `<section class="card avoid-break">
        <div class="section-head">
          <h3>${copy.roiTitle}</h3>
          <span class="pill-emerald ${isAr ? '' : 'ltr mono'}">${paybackBadgeText}</span>
        </div>
        <div class="roi-flex">
          <div class="roi-stats">
            <div><span class="micro">${copy.roiNetSavings}</span><strong class="${!result.financeApplicable ? '' : result.fiveYearNetSavingsEgp >= 0 ? 'emerald' : 'orange'} ltr mono">${result.financeApplicable ? `${formatSignedEgp(result.fiveYearNetSavingsEgp)} ${copy.currency}` : copy.financeNotApplicable}</strong></div>
            <div><span class="micro">${copy.roiAnnualSavings}</span><strong class="ltr mono">${result.financeApplicable ? `${formatSignedEgp(result.annualSolarSavingsEgp)} ${copy.currency}` : copy.financeNotApplicable}</strong></div>
            <div><span class="micro">${copy.roiIrrLabel}</span><strong class="cyan ltr mono">${irrText}</strong></div>
            <div><span class="micro">${copy.roiDieselLiters}</span><strong class="ltr mono">${formatEgp(result.annualDieselLiters)} L</strong></div>
            <div><span class="micro">${copy.roiCo2Saved}</span><strong class="ltr mono">${formatEgp(result.annualCo2Kg)} kg</strong></div>
            <div><span class="micro">${copy.roiAnnualDiesel}</span><strong class="ltr mono">${result.financeApplicable ? `${formatEgp(result.annualDieselCostEgp)} ${copy.currency}` : copy.financeNotApplicable}</strong></div>
          </div>
          <div class="roi-chart">${buildMiniRoiSvg(result)}</div>
        </div>
        <table class="data-table compact">
          <thead>
            <tr>
              <th>${copy.roiYearLabel}</th>
              <th class="num">${copy.roiSolarCol}</th>
              <th class="num">${copy.roiDieselCol}</th>
              <th class="num">${copy.roiSavingsCol}</th>
            </tr>
          </thead>
          <tbody>
            ${roiMilestones
              .map(
                (p) => `<tr>
                  <td><span class="ltr mono">Yr ${Math.round(p.month / 12)} (M${p.month})</span></td>
                  <td class="num"><span class="ltr mono">${formatEgp(p.solarCumulative)} ${copy.currency}</span></td>
                  <td class="num"><span class="ltr mono">${formatEgp(p.dieselCumulative)} ${copy.currency}</span></td>
                  <td class="num ${p.savingsCumulative >= 0 ? 'emerald' : 'orange'}"><span class="ltr mono">${formatSignedEgp(p.savingsCumulative)} ${copy.currency}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
        <p class="small" style="margin:6px 0 0;">${copy.roiAssumptionsNote} (<span class="ltr mono">${formatEgp(result.dieselGensetCapexEgp)} ${copy.currency}</span>)</p>
      </section>`
    : '';

  const bomRows = result.bom
    .map((item) => {
      const name = sanitizeForHtmlExport(isAr ? item.nameAr : item.nameEn, 120);
      const spec = sanitizeForHtmlExport(isAr ? item.specAr : item.specEn, 160);
      const unit = sanitizeForHtmlExport(isAr ? item.unitAr : item.unitEn, 24);
      const rightCell = settings.showCost
        ? `<td class="num"><span class="ltr mono">${formatEgp(item.unitPriceEgp)}</span></td><td class="num bold"><span class="ltr mono">${formatEgp(item.totalPriceEgp)} ${copy.currency}</span></td>`
        : '';
      return `<tr>
        <td><strong>${name}</strong></td>
        <td class="spec">${spec}</td>
        <td class="num"><span class="ltr mono">${item.qty} ${unit}</span></td>
        ${rightCell}
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="${lang}" dir="${copy.dir}">
<head>
  <meta charset="UTF-8" />
  <title>AquaWatt — ${safeProject}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; background: #ffffff; color: #0f172a;
      font-family: ${copy.fontFamily};
      font-size: 11px; line-height: 1.45;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
    .mono { font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .top-bar { height: 5px; background: linear-gradient(90deg, #0b1120, #0ea5e9, #f97316); border-radius: 3px; margin-bottom: 14px; }
    .avoid-break { break-inside: avoid; page-break-inside: avoid; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 12px; }
    .brand-name { font-weight: 800; font-size: 14px; display: inline-flex; align-items: center; gap: 6px; }
    .brand-dot { width: 10px; height: 10px; border-radius: 3px; background: #f97316; display: inline-block; }
    .logo-img { max-height: 34px; max-width: 140px; object-fit: contain; }
    .badge { font-size: 9px; font-weight: 700; color: #ea580c; background: #fff7ed; border: 1px solid #fed7aa; padding: 2px 6px; border-radius: 4px; margin-inline-start: 6px; }
    h1 { font-size: 18px; margin: 6px 0 2px; font-weight: 800; line-height: 1.3; }
    .sub { font-size: 10.5px; color: #475569; margin: 0; }
    .meta-col { text-align: ${alignEnd}; font-size: 9.5px; color: #475569; min-width: 140px; }
    .doc-ref { font-weight: 700; color: #0284c7; font-size: 10px; }
    .val-box { border-radius: 8px; padding: 9px 11px; margin-bottom: 10px; border: 1.5px solid #cbd5e1; }
    .val-box.val-optimal { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    .val-box.val-warning { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
    .val-box.val-critical { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
    .val-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; font-size: 10.5px; }
    .val-pill { font-size: 9px; font-weight: 700; padding: 2px 7px; border-radius: 999px; background: rgba(255,255,255,0.75); border: 1px solid currentColor; }
    .val-title { font-size: 10px; font-weight: 700; margin-bottom: 2px; }
    .val-detail { font-size: 9.5px; margin: 2px 0 0; }
    .val-list { margin: 4px 0 0; padding-inline-start: 18px; font-size: 9.5px; }
    .val-list li { margin-bottom: 2px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
    .kpi { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 8px; padding: 8px 10px; }
    .kpi.dark { background: #0b1120; color: #ffffff; border-color: #0b1120; }
    .kpi-label { font-size: 9px; color: #64748b; font-weight: 600; }
    .kpi.dark .kpi-label { color: #cbd5e1; }
    .kpi-val { font-size: 15px; font-weight: 800; margin-top: 3px; }
    .kpi-sub { font-size: 9px; color: #64748b; margin-top: 1px; }
    .orange { color: #ea580c; } .cyan { color: #0284c7; } .emerald { color: #047857; } .accent { color: #0284c7; font-weight: 700; font-size: 9.5px; }
    .notice { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; border-radius: 7px; padding: 7px 10px; font-size: 9.5px; margin-bottom: 10px; }
    .card { border: 1px solid #e2e8f0; border-radius: 9px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff; }
    .card.muted { background: #f8fafc; }
    .section-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
    h3 { font-size: 11.5px; font-weight: 700; margin: 0; color: #0f172a; }
    .small { font-size: 8.5px; color: #64748b; }
    .micro { display: block; font-size: 8.5px; color: #64748b; font-weight: 600; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .formula { font-size: 9.2px; color: #334155; margin-top: 2px; word-break: break-word; }
    .topo-row { display: flex; align-items: center; gap: 6px; }
    .topo-node { flex: 1; text-align: center; padding: 6px 4px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 9.5px; }
    .topo-node strong { display: block; font-size: 9.5px; color: #0f172a; }
    .topo-arrow { color: #0ea5e9; font-weight: 800; font-size: 13px; }
    .pill-emerald { font-size: 9px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 999px; }
    .roi-flex { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px; }
    .roi-stats { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 12px; font-size: 10.5px; }
    .roi-chart { flex-shrink: 0; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
    .data-table th { text-align: ${alignStart}; font-weight: 700; color: #475569; border-bottom: 1.5px solid #cbd5e1; padding: 5px 4px; background: #f8fafc; font-size: 9px; }
    .data-table td { text-align: ${alignStart}; border-bottom: 1px solid #f1f5f9; padding: 5px 4px; vertical-align: top; }
    .data-table tr { break-inside: avoid; page-break-inside: avoid; }
    .data-table th.num, .data-table td.num { text-align: ${alignEnd}; white-space: nowrap; }
    .data-table td.spec { color: #475569; font-size: 8.8px; }
    .data-table td.bold { font-weight: 700; }
    .data-table.compact td, .data-table.compact th { padding: 3.5px 4px; }
    .total-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-top: 8px; margin-top: 4px; border-top: 1.5px solid #cbd5e1; font-size: 10px; }
    .total-val { font-size: 14px; font-weight: 800; color: #ea580c; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-top: 12px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 9px; color: #64748b; }
    .footer strong { color: #0f172a; font-size: 10px; }
  </style>
</head>
<body>
  <div class="top-bar"></div>
  <header class="header avoid-break">
    <div>
      <div>${brandBlock}<span class="badge ltr">PRO V3</span></div>
      <h1>${copy.docTitle}</h1>
      <p class="sub">${safeEngineer} · ${copy.preparedFor}: <strong>${safeClient}</strong></p>
      <p class="sub">${copy.projectLabel}: <strong>${safeProject}</strong> · <span class="ltr">${safeRegionLabel}</span></p>
    </div>
    <div class="meta-col">
      <div class="doc-ref ltr mono">${docRef}</div>
      <div class="ltr">${dateStr}</div>
    </div>
  </header>

  ${validationBox}

  <section class="kpi-grid avoid-break">
    <div class="kpi">
      <div class="kpi-label">${copy.pvArrayLabel}</div>
      <div class="kpi-val orange ltr mono">${result.arrayKw.toFixed(2)} kWp</div>
      <div class="kpi-sub ltr mono">${result.panelCount} × ${result.panelSpec.watt}W</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${copy.pumpShaftLabel}</div>
      <div class="kpi-val ltr mono">${result.pumpHp} HP</div>
      <div class="kpi-sub ltr mono">${result.pumpKw} kW / VFD ${result.vfdKw} kW</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${copy.totalHeadLabel}</div>
      <div class="kpi-val cyan ltr mono">${result.tdhM.toFixed(1)} m</div>
      <div class="kpi-sub ltr mono">${inputs.dailyFlowM3} m³/d · ${result.designFlowM3Hr.toFixed(1)} m³/h</div>
    </div>
    <div class="kpi dark">
      <div class="kpi-label">${copy.paybackLabel}</div>
      <div class="kpi-val orange">${
        !result.financeApplicable
          ? copy.financeNotApplicable
          : result.paybackStatus === 'immediate'
          ? copy.paybackImmediate
          : result.paybackYears === null
          ? `<span style="font-size:10px;">${copy.paybackNoFiveYear}</span>`
          : `<span class="ltr mono">${result.paybackYears.toFixed(1)}</span> ${copy.yearsUnit}`
      }</div>
      <div class="kpi-sub" style="color:#34d399;font-weight:700;">${paybackBadgeText}</div>
    </div>
  </section>

  <div class="notice avoid-break">
    <strong>${copy.pumpCurveNoticePrefix} (<span class="ltr mono">${result.pumpHp} HP · ${result.designFlowM3Hr.toFixed(1)} m³/h @ ${result.tdhM.toFixed(2)} m</span>):</strong>
    ${copy.pumpCurveNoticeBody}
  </div>

  ${topologySection}

  <section class="card avoid-break">
    <div class="section-head">
      <h3>${copy.cableSectionTitle}</h3>
      <span class="pill-emerald ${isAr ? '' : 'ltr mono'}">${result.voltageDropWarning || result.acVoltageDropWarning ? copy.cableStatusWarn : `${copy.cableStatusOk} · ${copy.cableStatusAcOk}`}</span>
    </div>
    <table class="data-table compact">
      <thead>
        <tr>
          <th>${copy.cableTypeCol}</th>
          <th>${copy.cableCrossSection}</th>
          <th>${copy.cableLengthCol}</th>
          <th class="num">${copy.cableCurrentCol}</th>
          <th class="num">${copy.cableAmpacityCol}</th>
          <th class="num">${copy.cableVoltageDrop}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${copy.cableDcLabel}</strong></td>
          <td><span class="ltr mono bold">${result.cableAreaMm2 > 0 ? `${result.cableAreaMm2} mm²` : '—'}</span></td>
          <td><span class="ltr mono">${result.dcHomerunMeters} m</span></td>
          <td class="num"><span class="ltr mono">${result.dcCableRequiredAmpacityA.toFixed(1)} A</span></td>
          <td class="num"><span class="ltr mono">${result.dcCableAmpacityA > 0 ? `${result.dcCableAmpacityA} A` : '—'}</span></td>
          <td class="num ${result.voltageDropWarning ? 'orange' : 'emerald'} bold"><span class="ltr mono">${result.voltageDropPct.toFixed(2)}%</span></td>
        </tr>
        <tr>
          <td><strong>${copy.cableAcLabel}</strong></td>
          <td><span class="ltr mono bold">${result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2} mm²` : '—'}</span></td>
          <td><span class="ltr mono">${result.acCableMeters} m</span></td>
          <td class="num"><span class="ltr mono">~${result.acMotorCurrentEstA.toFixed(1)} A (est.)</span></td>
          <td class="num"><span class="ltr mono">${result.acCableAmpacityA > 0 ? `${result.acCableAmpacityA} A` : '—'}</span></td>
          <td class="num ${result.acVoltageDropWarning ? 'orange' : 'emerald'} bold"><span class="ltr mono">${result.acVoltageDropPct.toFixed(2)}%</span></td>
        </tr>
      </tbody>
    </table>
    <p class="small" style="margin:6px 0 0;">${copy.cableMotorCurrentNote}</p>
  </section>

  ${formulasSection}
  ${roiSection}

  <section class="card avoid-break">
    <div class="section-head">
      <h3>${copy.bomTitle}</h3>
      <span class="small">${copy.bomBadge}</span>
    </div>
    <table class="data-table">
      <thead>
        <tr>
          <th>${copy.bomColComponent}</th>
          <th>${copy.bomColSpec}</th>
          <th class="num">${copy.bomColQty}</th>
          ${settings.showCost ? `<th class="num">${copy.bomColUnitPrice}</th><th class="num">${copy.bomColEstimate}</th>` : ''}
        </tr>
      </thead>
      <tbody>${bomRows}</tbody>
    </table>
    <div class="total-bar">
      <span class="small">${copy.bomExcludes}</span>
      ${settings.showCost ? `<div><span class="small">${copy.bomTotalCapex}</span> <span class="total-val ltr mono">${formatEgp(result.totalCostEgp)} ${copy.currency}</span> <span class="small ltr mono">(${result.costPerWattEgp.toFixed(1)} ${copy.bomCostPerWp})</span></div>` : ''}
    </div>
  </section>

  <footer class="footer avoid-break">
    <div style="max-width:70%;"><strong>${copy.notesTitle}:</strong> ${copy.footerDisclaimer}</div>
    <div style="text-align:${alignEnd};">
      <strong>${safeEngineer}</strong>
      <div>${copy.refLabel}: <span class="ltr mono">${docRef}</span></div>
    </div>
  </footer>
</body>
</html>`;
}

async function waitForFontsAndImages(doc: Document): Promise<void> {
  const fontReady =
    'fonts' in doc && doc.fonts?.ready ? doc.fonts.ready.catch(() => undefined) : Promise.resolve();
  const images = Array.from(doc.images);
  const imgPromises = images.map(
    (img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
          })
  );
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 2500));
  await Promise.race([Promise.all([fontReady, ...imgPromises]), timeout]);
}

/**
 * Prints the bilingual A4 HTML report using a sandboxed hidden iframe so
 * Arabic letters connect via HarfBuzz native shaping, fonts load completely,
 * and no popup windows or global page dir/theme mutations occur.
 */
export async function exportBilingualPdf(options: PdfExportOptions): Promise<void> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    throw new Error('PDF export is only available in the browser.');
  }
  const lang: ReportLang = options.lang ?? options.settings.reportLang ?? 'en';
  if (!options.result.feasible || options.result.validation.level === 'critical') {
    throw new Error(getReportCopy(lang).exportBlockedCritical);
  }

  const html = buildPrintableReportHtml(options);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';

  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => resolve(), 3000);
      iframe.addEventListener(
        'load',
        () => {
          window.clearTimeout(timer);
          resolve();
        },
        { once: true }
      );
      iframe.addEventListener(
        'error',
        () => {
          window.clearTimeout(timer);
          reject(new Error('Unable to load printable report frame.'));
        },
        { once: true }
      );
      iframe.srcdoc = html;
    });

    const win = iframe.contentWindow;
    const doc = iframe.contentDocument ?? win?.document;
    if (!win || !doc) {
      throw new Error('Unable to initialize PDF print frame.');
    }

    await waitForFontsAndImages(doc);
    win.focus();
    win.print();
  } catch (err) {
    cleanup();
    throw err;
  }

  cleanup();
}
