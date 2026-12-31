import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { DEFAULT_INPUTS, REGION_PRESETS } from '../lib/calculations';
import { sanitizeProjectNameDraft } from '../lib/validation/bomOverrideState';
import type { RegionId, ScreenId, SizingInputs, SizingResult } from '../types/solar';
import { sanitizeInputText } from '../utils/security';
import { BlockersBanner } from './common';
import { PIPE_PRESETS_MM } from './calculator/constants';
import { SiteIrradianceCard } from './calculator/SiteIrradianceCard';
import { WellHydraulicsCard } from './calculator/WellHydraulicsCard';
import { ElectricalPrefsCard } from './calculator/ElectricalPrefsCard';
import { LiveOutputDeck } from './calculator/LiveOutputDeck';
import { MobileSummaryBar } from './calculator/MobileSummaryBar';

interface CalculatorScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  onChangeInputs: (next: SizingInputs) => void;
  onSaveProject: (name: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export function CalculatorScreen({
  inputs,
  result,
  onChangeInputs,
  onSaveProject,
  onNavigate,
}: CalculatorScreenProps) {
  const [justSaved, setJustSaved] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftProjectName, setDraftProjectName] = useState(inputs.projectName);
  const [nameFocused, setNameFocused] = useState(false);

  useEffect(() => {
    if (!nameFocused) {
      setDraftProjectName(inputs.projectName);
    }
  }, [inputs.projectName, nameFocused]);

  const update = <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const commitProjectName = () => {
    setNameFocused(false);
    const clean = sanitizeInputText(draftProjectName, 80) || DEFAULT_INPUTS.projectName;
    setDraftProjectName(clean);
    if (clean !== inputs.projectName) {
      update('projectName', clean);
    }
  };

  const handleRegionChange = (regionId: RegionId) => {
    const preset = REGION_PRESETS.find((r) => r.id === regionId);
    if (!preset) return;
    onChangeInputs({
      ...inputs,
      regionId,
      psh: preset.psh,
      ambientTempC: preset.ambientTempC,
      minMorningTempC: preset.minMorningTempC,
      dieselPriceEgp: preset.dieselPriceEgp,
    });
  };

  const handleQuickSave = () => {
    const clean = sanitizeInputText(draftProjectName, 80) || DEFAULT_INPUTS.projectName;
    setDraftProjectName(clean);
    onSaveProject(clean);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const frictionMeta = useMemo(() => {
    const frictionPctOfTdh = result.tdhM > 0 ? (result.frictionLossM / result.tdhM) * 100 : 0;
    const frictionWarning = frictionPctOfTdh > 15;
    const currentPipeMm = inputs.pipeDiameterMm ?? result.pipeDiameterMm ?? 75;
    const suggestedPipeMm =
      PIPE_PRESETS_MM.find((mm) => mm > currentPipeMm) ?? Math.min(250, currentPipeMm + 25);
    const frictionTooltip = frictionWarning
      ? `High friction loss (${frictionPctOfTdh.toFixed(1)}% of TDH > 15%). Upsize pipe to ${suggestedPipeMm}mm or larger to reduce pump head and energy loss.`
      : `Friction loss is ${frictionPctOfTdh.toFixed(1)}% of TDH (within 15% target).`;
    return { frictionPctOfTdh, frictionWarning, frictionTooltip };
  }, [inputs.pipeDiameterMm, result.frictionLossM, result.pipeDiameterMm, result.tdhM]);

  const isOptimal = result.validation.level === 'optimal';
  const vdOk = !result.voltageDropWarning;
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;

  return (
    <div className="bg-[#F4F7FB] dark:bg-[#0A0E17] min-h-screen pb-40 lg:pb-12 transition-colors duration-200">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
          <div className="min-w-0 w-full sm:w-auto">
            <input
              id="project-name-input"
              aria-label="Project Name"
              type="text"
              maxLength={80}
              value={draftProjectName}
              onFocus={() => setNameFocused(true)}
              onBlur={commitProjectName}
              onChange={(e) => setDraftProjectName(sanitizeProjectNameDraft(e.target.value, 80))}
              placeholder="Project Name"
              className="w-full sm:w-64 h-9 px-3.5 rounded-lg font-mono text-xs font-medium bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeInputs({ ...DEFAULT_INPUTS })}
              className="h-9 px-3.5 rounded-full bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-xs font-semibold text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleQuickSave}
              className="h-9 px-4 rounded-full bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{justSaved ? 'Saved!' : 'Save Project'}</span>
            </button>
          </div>
        </div>

        {!result.feasible && (
          <BlockersBanner
            blockers={result.blockersEn}
            className="mb-4 sm:mb-5"
            testId="calculator-blockers-banner"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-7 space-y-4 sm:space-y-5">
            <SiteIrradianceCard
              inputs={inputs}
              result={result}
              onUpdate={update}
              onRegionChange={handleRegionChange}
            />
            <WellHydraulicsCard
              inputs={inputs}
              result={result}
              frictionPctOfTdh={frictionMeta.frictionPctOfTdh}
              frictionWarning={frictionMeta.frictionWarning}
              frictionTooltip={frictionMeta.frictionTooltip}
              onUpdate={update}
            />
            <ElectricalPrefsCard inputs={inputs} result={result} onUpdate={update} />
          </div>

          <aside className="hidden lg:block lg:col-span-5 xl:col-span-5 lg:sticky lg:top-22">
            <div className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_16px_40px_-20px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-5 xl:p-6">
              <LiveOutputDeck
                result={result}
                isOptimal={isOptimal}
                vdOk={vdOk}
                vocSafe={vocSafe}
                frictionWarning={frictionMeta.frictionWarning}
                onNavigate={onNavigate}
              />
            </div>
          </aside>
        </div>
      </div>

      <MobileSummaryBar
        result={result}
        sheetOpen={sheetOpen}
        onOpenSheet={() => setSheetOpen(true)}
        onCloseSheet={() => setSheetOpen(false)}
        onNavigate={onNavigate}
        sheetContent={
          <LiveOutputDeck
            result={result}
            isOptimal={isOptimal}
            vdOk={vdOk}
            vocSafe={vocSafe}
            frictionWarning={frictionMeta.frictionWarning}
            onNavigate={onNavigate}
            onCloseSheet={() => setSheetOpen(false)}
          />
        }
      />
    </div>
  );
}
