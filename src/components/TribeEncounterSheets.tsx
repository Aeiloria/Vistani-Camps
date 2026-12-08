import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dices,
  Heart,
  MessageSquare,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Swords,
  UserCheck,
} from 'lucide-react';
import type {
  NpcAttitude,
  NpcCharacter,
  NpcRuntimeState,
  PerspectiveMode,
  TribeCamp,
} from '../types/vistani';
import { getDefaultNpcRuntimeState, NpcSheetPanel } from './NpcSheetPanel';
import { NpcAvatar } from './NpcVisuals';
import { NpcDialogueRunner } from './NpcDialogueRunner';
import type { CustomNpcVisual, PortraitGenStyle, TokenRingStyle } from '../utils/portraitStorage';

const ENCOUNTER_CONDITIONS = [
  'Charmed',
  'Frightened',
  'Poisoned',
  'Restrained',
  'Prone',
  'Stunned',
  'Incapacitated',
  'Concentrating',
  'Wraithform',
];

const ATTITUDE_STYLES: Array<{ id: NpcAttitude; label: string; activeClass: string }> = [
  { id: 'helpful', label: 'Helpful', activeClass: 'bg-[#E8F5EE] border-[#96C9AB] text-[#1E5E3A]' },
  { id: 'cautious', label: 'Cautious', activeClass: 'bg-[#FDF4E3] border-[#E0BC80] text-[#7C4A0C]' },
  { id: 'guarded', label: 'Guarded', activeClass: 'bg-[#FCEEE6] border-[#E5B091] text-[#8C3B14]' },
  { id: 'hostile', label: 'Hostile', activeClass: 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]' },
];

function getMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

function fmtMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

interface QuickRollResult {
  label: string;
  total: number;
  detail: string;
  nat?: 1 | 20;
}

interface TribeEncounterSheetsProps {
  tribe: TribeCamp;
  campNpcs: NpcCharacter[];
  npcStates: Record<string, NpcRuntimeState>;
  onUpdateNpcState: (npcId: string, next: NpcRuntimeState) => void;
  perspective: PerspectiveMode;
  customVisuals: Record<string, CustomNpcVisual>;
  onUploadNpcPortrait: (npcId: string, file: File) => Promise<void>;
  onGenerateNpcPortrait: (npc: NpcCharacter, style: PortraitGenStyle) => Promise<void>;
  onResetNpcPortrait: (npcId: string) => Promise<void>;
  onUpdateNpcVisualPrefs: (
    npcId: string,
    prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean; trackerTag?: string },
  ) => void;
  compactTray?: boolean;
  onOpenFullTab?: () => void;
}

export function TribeEncounterSheets({
  tribe,
  campNpcs,
  npcStates,
  onUpdateNpcState,
  perspective,
  customVisuals,
  onUploadNpcPortrait,
  onGenerateNpcPortrait,
  onResetNpcPortrait,
  onUpdateNpcVisualPrefs,
  compactTray = false,
  onOpenFullTab,
}: TribeEncounterSheetsProps) {
  const [viewMode, setViewMode] = useState<'board' | 'focused'>('board');
  const [focusedNpcId, setFocusedNpcId] = useState<string>(campNpcs[0]?.id ?? '');
  const [expandedSheetIds, setExpandedSheetIds] = useState<string[]>([]);
  const [openDialogueIds, setOpenDialogueIds] = useState<string[]>(() =>
    !compactTray && campNpcs[0] ? [campNpcs[0].id] : [],
  );
  const [customDeltas, setCustomDeltas] = useState<Record<string, string>>({});
  const [initiatives, setInitiatives] = useState<Record<string, { total: number; die: number }>>({});
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [sortByInit, setSortByInit] = useState<boolean>(false);
  const [lastRolls, setLastRolls] = useState<Record<string, QuickRollResult>>({});

  const getRuntime = (npc: NpcCharacter): NpcRuntimeState =>
    npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);

  const toggleDialogueRunner = (npcId: string) => {
    setOpenDialogueIds((prev) =>
      prev.includes(npcId) ? prev.filter((id) => id !== npcId) : [...prev, npcId],
    );
  };

  const appendNpcNote = (npc: NpcCharacter, line: string) => {
    const runtime = getRuntime(npc);
    const trimmed = runtime.note.trim();
    const nextNote = trimmed ? `${trimmed}\n- ${line}` : `- ${line}`;
    onUpdateNpcState(npc.id, { ...runtime, note: nextNote });
  };

  const adjustNpcHp = (npc: NpcCharacter, delta: number) => {
    const runtime = getRuntime(npc);
    if (delta < 0) {
      const dmg = Math.abs(delta);
      const absorbed = Math.min(runtime.tempHp, dmg);
      const remaining = dmg - absorbed;
      onUpdateNpcState(npc.id, {
        ...runtime,
        tempHp: runtime.tempHp - absorbed,
        currentHp: Math.max(0, runtime.currentHp - remaining),
      });
    } else {
      onUpdateNpcState(npc.id, {
        ...runtime,
        currentHp: Math.min(npc.maxHp, runtime.currentHp + delta),
      });
    }
  };

  const applyCustomHp = (npc: NpcCharacter, direction: 'damage' | 'heal') => {
    const raw = customDeltas[npc.id] ?? '5';
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    adjustNpcHp(npc, direction === 'damage' ? -parsed : parsed);
  };

  const toggleCondition = (npc: NpcCharacter, condition: string) => {
    const runtime = getRuntime(npc);
    const exists = runtime.conditions.includes(condition);
    onUpdateNpcState(npc.id, {
      ...runtime,
      conditions: exists
        ? runtime.conditions.filter((c) => c !== condition)
        : [...runtime.conditions, condition],
    });
  };

  const toggleResourcePip = (npc: NpcCharacter, resourceId: string, pipIndex: number) => {
    const runtime = getRuntime(npc);
    const currentUsed = runtime.usedResources[resourceId] ?? 0;
    const targetUsed = pipIndex + 1 === currentUsed ? pipIndex : pipIndex + 1;
    onUpdateNpcState(npc.id, {
      ...runtime,
      usedResources: {
        ...runtime.usedResources,
        [resourceId]: targetUsed,
      },
    });
  };

  const restNpc = (npc: NpcCharacter, kind: 'short' | 'long') => {
    const runtime = getRuntime(npc);
    const nextUsed = { ...runtime.usedResources };
    for (const res of npc.resources) {
      if (kind === 'short' && res.recharge === 'Short Rest') {
        nextUsed[res.id] = 0;
      }
      if (kind === 'long' && (res.recharge === 'Short Rest' || res.recharge === 'Long Rest')) {
        nextUsed[res.id] = 0;
      }
    }
    onUpdateNpcState(npc.id, {
      ...runtime,
      currentHp:
        kind === 'long'
          ? npc.maxHp
          : Math.min(npc.maxHp, runtime.currentHp + Math.ceil(npc.maxHp * 0.25)),
      tempHp: kind === 'long' ? 0 : runtime.tempHp,
      conditions: kind === 'long' ? [] : runtime.conditions,
      usedResources: nextUsed,
    });
  };

  const rollIndividualInitiative = (npc: NpcCharacter) => {
    const die = rollD20();
    const bonus = getMod(npc.abilities.dex) + (npc.fluidInitiative ? 2 : 0);
    const total = die + bonus;
    setInitiatives((prev) => ({ ...prev, [npc.id]: { total, die } }));
    setLastRolls((prev) => ({
      ...prev,
      [npc.id]: {
        label: npc.fluidInitiative ? 'Fluid Initiative' : 'Initiative',
        total,
        detail: `d20 (${die}) ${fmtMod(bonus)}`,
        nat: die === 20 ? 20 : die === 1 ? 1 : undefined,
      },
    }));
  };

  const handleRollAllInitiative = () => {
    const nextInit: Record<string, { total: number; die: number }> = {};
    const nextRolls: Record<string, QuickRollResult> = { ...lastRolls };
    for (const npc of campNpcs) {
      const die = rollD20();
      const bonus = getMod(npc.abilities.dex) + (npc.fluidInitiative ? 2 : 0);
      const total = die + bonus;
      nextInit[npc.id] = { total, die };
      nextRolls[npc.id] = {
        label: npc.fluidInitiative ? 'Fluid Initiative' : 'Initiative',
        total,
        detail: `d20 (${die}) ${fmtMod(bonus)}`,
        nat: die === 20 ? 20 : die === 1 ? 1 : undefined,
      };
    }
    setInitiatives(nextInit);
    setLastRolls(nextRolls);
    setRoundNumber(1);
    setSortByInit(true);
  };

  const handleNextRound = () => {
    setRoundNumber((r) => r + 1);
    const nextInit = { ...initiatives };
    const nextRolls = { ...lastRolls };
    let fluidUpdated = false;
    for (const npc of campNpcs) {
      if (npc.fluidInitiative) {
        const die = rollD20();
        const bonus = getMod(npc.abilities.dex) + 2;
        const total = die + bonus;
        nextInit[npc.id] = { total, die };
        nextRolls[npc.id] = {
          label: `R${roundNumber + 1} Fluid Init`,
          total,
          detail: `d20 (${die}) ${fmtMod(bonus)}`,
          nat: die === 20 ? 20 : die === 1 ? 1 : undefined,
        };
        fluidUpdated = true;
      }
    }
    if (fluidUpdated) {
      setInitiatives(nextInit);
      setLastRolls(nextRolls);
    }
  };

  const handleResetAllCampNpcs = () => {
    for (const npc of campNpcs) {
      restNpc(npc, 'long');
    }
    setInitiatives({});
    setRoundNumber(1);
    setSortByInit(false);
  };

  const handleQuickRoll = (npc: NpcCharacter, label: string, bonus: number) => {
    const die = rollD20();
    setLastRolls((prev) => ({
      ...prev,
      [npc.id]: {
        label,
        total: die + bonus,
        detail: `d20 (${die}) ${fmtMod(bonus)}`,
        nat: die === 20 ? 20 : die === 1 ? 1 : undefined,
      },
    }));
  };

  const toggleExpandSheet = (npcId: string) => {
    setExpandedSheetIds((prev) =>
      prev.includes(npcId) ? prev.filter((id) => id !== npcId) : [...prev, npcId],
    );
  };

  const orderedNpcs = useMemo(() => {
    if (!sortByInit) return campNpcs;
    return [...campNpcs].sort((a, b) => {
      const ia = initiatives[a.id]?.total ?? -99;
      const ib = initiatives[b.id]?.total ?? -99;
      return ib - ia;
    });
  }, [campNpcs, sortByInit, initiatives]);

  const standingCount = campNpcs.filter((n) => getRuntime(n).currentHp > 0).length;
  const totalConditions = campNpcs.reduce((sum, n) => sum + getRuntime(n).conditions.length, 0);
  const focusedNpc = campNpcs.find((n) => n.id === focusedNpcId) ?? campNpcs[0];
  const hasAnyInit = Object.keys(initiatives).length > 0;

  // Compact Quick-Encounter Tray rendered across any Tribe tab
  if (compactTray) {
    return (
      <section
        aria-label={`${tribe.name} Encounter Quick Tracker`}
        className="rounded-xl border border-[#CFCAC0] bg-[#FFFFFF] p-4 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E1D8] pb-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold text-[#2D3038] flex items-center gap-2">
              <Swords className="w-4 h-4 text-[#6E2B3A]" />
              {tribe.name} Live Encounter Sheets
            </h2>
            <p className="text-xs text-[#646770] font-mono tabular-nums">
              {standingCount}/{campNpcs.length} Standing · {totalConditions} Active Conditions
              {hasAnyInit ? ` · Round ${roundNumber}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleRollAllInitiative}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" />
              Roll Camp Init
            </button>
            {hasAnyInit && (
              <button
                type="button"
                onClick={handleNextRound}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
              >
                Next Round
              </button>
            )}
            {onOpenFullTab && (
              <button
                type="button"
                onClick={onOpenFullTab}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#B97A88] bg-[#F8ECEE] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
              >
                Open Full Sheets Tab
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {orderedNpcs.map((npc) => {
            const runtime = getRuntime(npc);
            const hpPct = Math.max(0, Math.min(100, Math.round((runtime.currentHp / npc.maxHp) * 100)));
            const initEntry = initiatives[npc.id];

            return (
              <article
                key={npc.id}
                className="rounded-lg border border-[#DCD8CE] bg-[#FAF9F6] p-3.5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <NpcAvatar
                        npc={npc}
                        customVisual={customVisuals[npc.id]}
                        size="sm"
                        hpRatio={runtime.currentHp / npc.maxHp}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#2D3038] truncate">{npc.name}</p>
                        <p className="text-[11px] text-[#646770] font-mono tabular-nums truncate">
                          AC {npc.ac} · CR {npc.cr}
                          {initEntry ? ` · Init ${initEntry.total}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`font-mono tabular-nums text-xs font-semibold shrink-0 ${
                        runtime.currentHp === 0
                          ? 'text-[#8E1F2E]'
                          : hpPct <= 50
                            ? 'text-[#7C4A0C]'
                            : 'text-[#1E5E3A]'
                      }`}
                    >
                      {runtime.currentHp}/{npc.maxHp}
                      {runtime.tempHp > 0 ? ` +${runtime.tempHp}` : ''}
                    </span>
                  </div>

                  {/* HP Progress Bar + Quick Controls */}
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-[#E5E2D9] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          hpPct <= 25
                            ? 'bg-[#8E1F2E]'
                            : hpPct <= 55
                              ? 'bg-[#B86E1D]'
                              : 'bg-[#2C7A4B]'
                        }`}
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {[-5, -1].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => adjustNpcHp(npc, amt)}
                          className="px-2 py-0.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#E09BA5] bg-[#FCEBEE] text-[#8E1F2E] hover:bg-[#F7DCE1] transition-colors"
                        >
                          {amt}
                        </button>
                      ))}
                      {[1, 5].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => adjustNpcHp(npc, amt)}
                          className="px-2 py-0.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#96C9AB] bg-[#E8F5EE] text-[#1E5E3A] hover:bg-[#D7ECE0] transition-colors"
                        >
                          +{amt}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateNpcState(npc.id, { ...runtime, tempHp: runtime.tempHp + 5 })
                        }
                        className="px-2 py-0.5 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#28425C] hover:border-[#28425C] transition-colors whitespace-nowrap ml-auto"
                      >
                        +5 Temp
                      </button>
                    </div>
                  </div>

                  {/* Quick Conditions */}
                  <div className="flex flex-wrap gap-1">
                    {ENCOUNTER_CONDITIONS.slice(0, 6).map((cond) => {
                      const active = runtime.conditions.includes(cond);
                      return (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => toggleCondition(npc, cond)}
                          className={`px-2 py-0.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                              : 'bg-[#FFFFFF] border-[#DDD9CF] text-[#5A5D66] hover:text-[#2D3038]'
                          }`}
                        >
                          {cond}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Dialogue Toggle + Encounter Note */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => toggleDialogueRunner(npc.id)}
                    aria-expanded={openDialogueIds.includes(npc.id)}
                    className={`w-full inline-flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors ${
                      openDialogueIds.includes(npc.id)
                        ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                        : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#6E2B3A] hover:border-[#6E2B3A] hover:bg-[#F8ECEE]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3" />
                      Roleplay Dialogue Cues
                    </span>
                    {openDialogueIds.includes(npc.id) ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {openDialogueIds.includes(npc.id) && (
                    <NpcDialogueRunner
                      npc={npc}
                      tribe={tribe}
                      attitude={runtime.attitude}
                      perspective={perspective}
                      onUpdateAttitude={(next) =>
                        onUpdateNpcState(npc.id, { ...runtime, attitude: next })
                      }
                      onAppendNote={(line) => appendNpcNote(npc, line)}
                      compact
                    />
                  )}

                  <input
                    type="text"
                    value={runtime.note}
                    onChange={(e) => onUpdateNpcState(npc.id, { ...runtime, note: e.target.value })}
                    placeholder={`Quick note for ${npc.name.split(' ')[0]}...`}
                    aria-label={`Quick encounter note for ${npc.name}`}
                    className="w-full rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-2.5 py-1.5 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // Full Tribe NPC Sheets & Live Encounter Board View
  return (
    <div className="space-y-6">
      {/* Tribe Encounter Control Header */}
      <section className="rounded-xl border border-[#D6D2C7] bg-[#ECEAE3] p-4 lg:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-[#2D3038]">
              {tribe.name} Interactable Character Sheets
            </h2>
            <p className="text-xs text-[#5A5D66] font-mono tabular-nums">
              {standingCount}/{campNpcs.length} NPCs Standing · {totalConditions} Active Conditions
              {hasAnyInit ? ` · Combat Round ${roundNumber}` : ' · Ready for Encounter'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-md bg-[#FFFFFF] p-0.5 border border-[#D6D2C7]">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  viewMode === 'board'
                    ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                    : 'text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                All Camp Sheets ({campNpcs.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('focused')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  viewMode === 'focused'
                    ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                    : 'text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                Focused Statblock
              </button>
            </div>

            <button
              type="button"
              onClick={handleRollAllInitiative}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" />
              Roll All Initiative
            </button>

            {hasAnyInit && (
              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
                title="Advance round (auto re-rolls Fluid Initiative for Zarovan/Canjar NPCs)"
              >
                Round {roundNumber} → {roundNumber + 1}
              </button>
            )}

            <button
              type="button"
              onClick={handleResetAllCampNpcs}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#52555E] hover:text-[#2D3038] hover:border-[#9B9890] transition-colors whitespace-nowrap"
              title="Restore full HP, charges, and clear all conditions for this tribe"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Camp
            </button>
          </div>
        </div>
      </section>

      {viewMode === 'board' ? (
        /* ALL INDIVIDUAL INTERACTABLE NPC CHARACTER SHEETS SIDE-BY-SIDE */
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {orderedNpcs.map((npc) => {
              const runtime = getRuntime(npc);
              const hpPct = Math.max(
                0,
                Math.min(100, Math.round((runtime.currentHp / npc.maxHp) * 100)),
              );
              const initEntry = initiatives[npc.id];
              const isExpanded = expandedSheetIds.includes(npc.id);
              const roll = lastRolls[npc.id];
              const deltaValue = customDeltas[npc.id] ?? '5';
              const primaryAttack = npc.actions.find((a) => a.attackBonus !== undefined);
              const perceptionSkill = npc.skills.find((s) =>
                s.name.toLowerCase().includes('perception'),
              );
              const insightSkill = npc.skills.find((s) =>
                s.name.toLowerCase().includes('insight'),
              );

              return (
                <article
                  key={npc.id}
                  className={`rounded-xl border bg-[#FFFFFF] p-5 space-y-4 transition-colors ${
                    isExpanded ? 'xl:col-span-2 border-[#6E2B3A]' : 'border-[#D6D2C7]'
                  }`}
                >
                  {/* Individual NPC Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE9E1] pb-3.5">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <NpcAvatar
                        npc={npc}
                        customVisual={customVisuals[npc.id]}
                        size="md"
                        hpRatio={runtime.currentHp / npc.maxHp}
                      />
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-xl font-semibold text-[#2D3038] leading-tight">
                          {npc.name}
                        </h3>
                        <p className="text-xs text-[#5A5D66] truncate">{npc.role}</p>
                        <p className="text-xs text-[#646770] font-mono tabular-nums flex items-center gap-2 pt-0.5">
                          <span className="inline-flex items-center gap-1 text-[#2D3038] font-medium">
                            <Shield className="w-3.5 h-3.5 text-[#6E2B3A]" />
                            AC {npc.ac}
                          </span>
                          <span>·</span>
                          <span>CR {npc.cr}</span>
                          <span>·</span>
                          <span>{npc.speed}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => rollIndividualInitiative(npc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md border border-[#B97A88] bg-[#F8ECEE] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
                        title="Roll initiative for this NPC"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        {initEntry ? `Init ${initEntry.total}` : `Init ${fmtMod(getMod(npc.abilities.dex) + (npc.fluidInitiative ? 2 : 0))}`}
                      </button>

                      <button
                        type="button"
                        onClick={() => restNpc(npc, 'short')}
                        title="Short Rest (+25% HP & Short Rest charges)"
                        className="p-1.5 rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#52555E] hover:text-[#2D3038] hover:border-[#6E2B3A] transition-colors"
                      >
                        <Sun className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => restNpc(npc, 'long')}
                        title="Long Rest (Full HP, charges & clear conditions)"
                        className="p-1.5 rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#52555E] hover:text-[#2D3038] hover:border-[#6E2B3A] transition-colors"
                      >
                        <Moon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* HP Management Controls */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-[#6E2B3A]" />
                        <span className="font-mono tabular-nums text-lg font-semibold text-[#2D3038]">
                          {runtime.currentHp} / {npc.maxHp} HP
                        </span>
                        {runtime.tempHp > 0 && (
                          <span className="font-mono tabular-nums text-xs font-medium text-[#28425C]">
                            (+{runtime.tempHp} temp)
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums font-medium ${
                          runtime.currentHp === 0
                            ? 'text-[#8E1F2E]'
                            : hpPct <= 50
                              ? 'text-[#7C4A0C]'
                              : 'text-[#1E5E3A]'
                        }`}
                      >
                        {runtime.currentHp === 0
                          ? 'Down / 0 HP'
                          : hpPct <= 50
                            ? `Bloodied (${hpPct}%)`
                            : `${hpPct}%`}
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-[#ECEAE3] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          hpPct <= 25
                            ? 'bg-[#8E1F2E]'
                            : hpPct <= 55
                              ? 'bg-[#B86E1D]'
                              : 'bg-[#2C7A4B]'
                        }`}
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[-10, -5, -1].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => adjustNpcHp(npc, amt)}
                          className="px-2 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#E09BA5] bg-[#FCEBEE] text-[#8E1F2E] hover:bg-[#F7DCE1] transition-colors"
                        >
                          {amt}
                        </button>
                      ))}
                      {[1, 5, 10].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => adjustNpcHp(npc, amt)}
                          className="px-2 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#96C9AB] bg-[#E8F5EE] text-[#1E5E3A] hover:bg-[#D7ECE0] transition-colors"
                        >
                          +{amt}
                        </button>
                      ))}

                      <div className="flex items-center gap-1 ml-auto">
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={deltaValue}
                          onChange={(e) =>
                            setCustomDeltas((prev) => ({ ...prev, [npc.id]: e.target.value }))
                          }
                          aria-label={`Custom HP delta for ${npc.name}`}
                          className="w-12 rounded border border-[#D6D2C7] bg-[#F7F6F2] px-1.5 py-1 text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                        />
                        <button
                          type="button"
                          onClick={() => applyCustomHp(npc, 'damage')}
                          className="px-2 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#8E1F2E] hover:border-[#8E1F2E] transition-colors whitespace-nowrap"
                        >
                          Dmg
                        </button>
                        <button
                          type="button"
                          onClick={() => applyCustomHp(npc, 'heal')}
                          className="px-2 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#1E5E3A] hover:border-[#1E5E3A] transition-colors whitespace-nowrap"
                        >
                          Heal
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNpcState(npc.id, { ...runtime, tempHp: runtime.tempHp + 5 })
                          }
                          className="px-2 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#28425C] hover:border-[#28425C] transition-colors whitespace-nowrap"
                          title="Add +5 Temporary HP"
                        >
                          +5 Tmp
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Attitude & Condition Tracking */}
                  <div className="space-y-3 pt-2 border-t border-[#ECE9E1]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#646770] flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" />
                        Attitude
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {ATTITUDE_STYLES.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              onUpdateNpcState(npc.id, { ...runtime, attitude: opt.id })
                            }
                            className={`px-2 py-0.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                              runtime.attitude === opt.id
                                ? opt.activeClass
                                : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#646770]">
                          Conditions
                          {runtime.conditions.length > 0 && (
                            <span className="font-mono tabular-nums text-[#8E1F2E] ml-1">
                              ({runtime.conditions.length})
                            </span>
                          )}
                        </span>
                        {runtime.conditions.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onUpdateNpcState(npc.id, { ...runtime, conditions: [] })}
                            className="text-[11px] text-[#646770] hover:text-[#2D3038]"
                          >
                            Clear all
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {ENCOUNTER_CONDITIONS.map((cond) => {
                          const active = runtime.conditions.includes(cond);
                          return (
                            <button
                              key={cond}
                              type="button"
                              onClick={() => toggleCondition(npc, cond)}
                              className={`px-2 py-0.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                                active
                                  ? cond === 'Wraithform'
                                    ? 'bg-[#E8EFF6] border-[#9BB5CE] text-[#28425C]'
                                    : 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                                  : 'bg-[#FFFFFF] border-[#DDD9CF] text-[#52555E] hover:text-[#2D3038]'
                              }`}
                            >
                              {cond}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Encounter Charges & Quick Action Rolls */}
                  <div className="space-y-2.5 pt-2 border-t border-[#ECE9E1]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {npc.resources.map((res) => {
                        const used = runtime.usedResources[res.id] ?? 0;
                        return (
                          <div key={res.id} className="inline-flex items-center gap-1.5">
                            <span className="text-[11px] font-medium text-[#454851]">
                              {res.name}:
                            </span>
                            <div className="inline-flex items-center gap-1">
                              {Array.from({ length: res.max }).map((_, idx) => {
                                const spent = idx < used;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => toggleResourcePip(npc, res.id, idx)}
                                    title={spent ? 'Restore charge' : 'Spend charge'}
                                    aria-label={`${npc.name} ${res.name} charge ${idx + 1} ${spent ? 'spent' : 'available'}`}
                                    className={`w-5 h-5 rounded border text-[10px] font-mono tabular-nums font-medium transition-colors ${
                                      spent
                                        ? 'bg-[#ECEAE3] border-[#CCC7BB] text-[#8A8C94] line-through'
                                        : 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                                    }`}
                                  >
                                    {idx + 1}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {primaryAttack && primaryAttack.attackBonus !== undefined && (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickRoll(npc, primaryAttack.name, primaryAttack.attackBonus!)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                        >
                          <Dices className="w-3 h-3" />
                          {primaryAttack.name} ({fmtMod(primaryAttack.attackBonus)})
                        </button>
                      )}
                      {perceptionSkill && (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickRoll(npc, 'Perception', perceptionSkill.bonus)
                          }
                          className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                        >
                          Perception {fmtMod(perceptionSkill.bonus)}
                        </button>
                      )}
                      {insightSkill && (
                        <button
                          type="button"
                          onClick={() => handleQuickRoll(npc, 'Insight', insightSkill.bonus)}
                          className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                        >
                          Insight {fmtMod(insightSkill.bonus)}
                        </button>
                      )}
                      {roll && (
                        <span
                          className={`ml-auto text-xs font-mono tabular-nums font-semibold ${
                            roll.nat === 20
                              ? 'text-[#1E5E3A]'
                              : roll.nat === 1
                                ? 'text-[#8E1F2E]'
                                : 'text-[#6E2B3A]'
                          }`}
                        >
                          {roll.label}: {roll.total} ({roll.detail})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Interactive Miniature Roleplay Dialogue Runner */}
                  <div className="space-y-2.5 pt-2 border-t border-[#ECE9E1]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#52555E] inline-flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-[#6E2B3A]" />
                        Miniature Dialogue Runner
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDialogueRunner(npc.id)}
                        aria-expanded={openDialogueIds.includes(npc.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                          openDialogueIds.includes(npc.id)
                            ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                            : 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5]'
                        }`}
                      >
                        {openDialogueIds.includes(npc.id) ? (
                          <>
                            <ChevronUp className="w-3 h-3" />
                            Hide Dialogue Cues
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3 h-3" />
                            Run Roleplay Cues
                          </>
                        )}
                      </button>
                    </div>

                    {openDialogueIds.includes(npc.id) ? (
                      <NpcDialogueRunner
                        npc={npc}
                        tribe={tribe}
                        attitude={runtime.attitude}
                        perspective={perspective}
                        onUpdateAttitude={(next) =>
                          onUpdateNpcState(npc.id, { ...runtime, attitude: next })
                        }
                        onAppendNote={(line) => appendNpcNote(npc, line)}
                      />
                    ) : (
                      <p className="text-xs italic font-display text-[#454851] bg-[#FAF9F6] border border-[#E5E1D8] rounded-md px-3 py-2 line-clamp-2">
                        {npc.voiceCue}
                      </p>
                    )}
                  </div>

                  {/* Individual Quick Encounter Notes */}
                  <div className="space-y-1.5 pt-2 border-t border-[#ECE9E1]">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`enc-note-${npc.id}`}
                        className="text-xs font-medium text-[#52555E]"
                      >
                        Quick Encounter Notes
                      </label>
                      <span className="text-[11px] text-[#747780]">Saved automatically</span>
                    </div>
                    <textarea
                      id={`enc-note-${npc.id}`}
                      rows={2}
                      value={runtime.note}
                      onChange={(e) =>
                        onUpdateNpcState(npc.id, { ...runtime, note: e.target.value })
                      }
                      placeholder={`Track bargains, curse triggers, positioning, or damage for ${npc.name}...`}
                      className="w-full rounded-lg bg-[#FAF9F6] border border-[#D6D2C7] px-3 py-2 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#6E2B3A] leading-relaxed"
                    />
                  </div>

                  {/* Expand Full Statblock Sheet Footer */}
                  <div className="pt-2 border-t border-[#ECE9E1] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpandSheet(npc.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline whitespace-nowrap"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          Collapse Full Statblock
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          Expand Full Statblock &amp; Token Studio
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFocusedNpcId(npc.id);
                        setViewMode('focused');
                      }}
                      className="text-xs font-medium text-[#52555E] hover:text-[#2D3038] whitespace-nowrap"
                    >
                      Focus Solo View
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-[#D6D2C7]">
                      <NpcSheetPanel
                        key={`expanded-${npc.id}`}
                        npc={npc}
                        runtime={runtime}
                        onUpdateRuntime={(next) => onUpdateNpcState(npc.id, next)}
                        perspective={perspective}
                        customVisual={customVisuals[npc.id]}
                        onUploadPortrait={(file) => onUploadNpcPortrait(npc.id, file)}
                        onGeneratePortrait={(style) => onGenerateNpcPortrait(npc, style)}
                        onResetPortrait={() => onResetNpcPortrait(npc.id)}
                        onUpdateVisualPrefs={(prefs) => onUpdateNpcVisualPrefs(npc.id, prefs)}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* FOCUSED SINGLE STATBLOCK VIEW */
        focusedNpc && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {orderedNpcs.map((npc) => {
                const state = getRuntime(npc);
                const selected = npc.id === focusedNpc.id;
                return (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => setFocusedNpcId(npc.id)}
                    className={`text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-[#FFFFFF] border-[#6E2B3A] shadow-xs'
                        : 'bg-[#ECEAE3]/75 border-[#D6D2C7] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <NpcAvatar
                        npc={npc}
                        customVisual={customVisuals[npc.id]}
                        size="sm"
                        hpRatio={state.currentHp / npc.maxHp}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            selected ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                          }`}
                        >
                          {npc.name}
                        </p>
                        <p className="text-xs text-[#5A5D66] truncate">
                          {customVisuals[npc.id]?.trackerTag?.trim() || npc.archetype}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums text-xs shrink-0">
                      <span
                        className={`block font-medium ${
                          state.currentHp === 0
                            ? 'text-[#8E1F2E]'
                            : state.currentHp <= npc.maxHp * 0.5
                              ? 'text-[#7C4A0C]'
                              : 'text-[#1E5E3A]'
                        }`}
                      >
                        {state.currentHp}/{npc.maxHp} HP
                      </span>
                      <span className="block text-[11px] text-[#646770]">
                        CR {npc.cr}
                        {state.conditions.length > 0 ? ` · ${state.conditions.length} cond` : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <NpcSheetPanel
              key={focusedNpc.id}
              npc={focusedNpc}
              runtime={getRuntime(focusedNpc)}
              onUpdateRuntime={(next) => onUpdateNpcState(focusedNpc.id, next)}
              perspective={perspective}
              customVisual={customVisuals[focusedNpc.id]}
              onUploadPortrait={(file) => onUploadNpcPortrait(focusedNpc.id, file)}
              onGeneratePortrait={(style) => onGenerateNpcPortrait(focusedNpc, style)}
              onResetPortrait={() => onResetNpcPortrait(focusedNpc.id)}
              onUpdateVisualPrefs={(prefs) => onUpdateNpcVisualPrefs(focusedNpc.id, prefs)}
            />
          </div>
        )
      )}
    </div>
  );
}
