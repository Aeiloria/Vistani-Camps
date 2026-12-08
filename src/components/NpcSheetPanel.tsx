import { useState } from 'react';
import {
  Dices,
  Heart,
  Shield,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  Clock,
  ExternalLink,
} from 'lucide-react';
import type {
  AbilityKey,
  NpcAction,
  NpcAttitude,
  NpcCharacter,
  NpcRuntimeState,
  PerspectiveMode,
  TribeId,
} from '../types/vistani';
import { TRIBE_CAMPS } from '../data/vistaniData';
import { NpcAvatar, NpcVisualStudio } from './NpcVisuals';
import { NpcDialogueRunner } from './NpcDialogueRunner';
import type { CustomNpcVisual, PortraitGenStyle, TokenRingStyle } from '../utils/portraitStorage';

type RollMode = 'normal' | 'advantage' | 'disadvantage';

interface RollEntry {
  id: string;
  label: string;
  detail: string;
  total: number;
  nat?: 1 | 20;
  timestamp: string;
}

const ABILITY_ORDER: Array<{ key: AbilityKey; label: string }> = [
  { key: 'str', label: 'STR' },
  { key: 'dex', label: 'DEX' },
  { key: 'con', label: 'CON' },
  { key: 'int', label: 'INT' },
  { key: 'wis', label: 'WIS' },
  { key: 'cha', label: 'CHA' },
];

const CONDITION_LIST = [
  'Charmed',
  'Frightened',
  'Poisoned',
  'Restrained',
  'Prone',
  'Incapacitated',
  'Concentrating',
  'Wraithform',
];

const ATTITUDE_OPTIONS: Array<{ id: NpcAttitude; label: string; activeClass: string }> = [
  { id: 'helpful', label: 'Helpful', activeClass: 'bg-[#E8F5EE] border-[#96C9AB] text-[#1E5E3A]' },
  { id: 'cautious', label: 'Cautious', activeClass: 'bg-[#FDF4E3] border-[#E0BC80] text-[#7C4A0C]' },
  { id: 'guarded', label: 'Guarded', activeClass: 'bg-[#FCEEE6] border-[#E5B091] text-[#8C3B14]' },
  { id: 'hostile', label: 'Hostile', activeClass: 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]' },
];

export function getDefaultNpcRuntimeState(npc: NpcCharacter): NpcRuntimeState {
  return {
    currentHp: npc.maxHp,
    tempHp: 0,
    conditions: [],
    usedResources: {},
    attitude: npc.tribeId === 'naiat' || npc.tribeId === 'zarovan' ? 'cautious' : 'guarded',
    note: '',
  };
}

function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

function formatMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

function rollDiceFormula(formula: string): { total: number; detail: string } {
  const match = formula.trim().match(/^(\d+)d(\d+)([+-]\d+)?$/i);
  if (!match) {
    return { total: 0, detail: formula };
  }
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const bonus = match[3] ? Number(match[3]) : 0;
  const rolls: number[] = [];
  for (let i = 0; i < count; i += 1) {
    rolls.push(rollDie(sides));
  }
  const sum = rolls.reduce((acc, n) => acc + n, 0) + bonus;
  const bonusPart = bonus === 0 ? '' : bonus > 0 ? ` + ${bonus}` : ` - ${Math.abs(bonus)}`;
  return {
    total: sum,
    detail: `[${rolls.join(', ')}]${bonusPart}`,
  };
}

interface NpcSheetPanelProps {
  npc: NpcCharacter;
  runtime: NpcRuntimeState;
  onUpdateRuntime: (next: NpcRuntimeState) => void;
  perspective: PerspectiveMode;
  onJumpToCamp?: (tribeId: TribeId) => void;
  customVisual?: CustomNpcVisual;
  onUploadPortrait?: (file: File) => Promise<void>;
  onGeneratePortrait?: (style: PortraitGenStyle) => Promise<void>;
  onResetPortrait?: () => Promise<void>;
  onUpdateVisualPrefs?: (prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean }) => void;
}

export function NpcSheetPanel({
  npc,
  runtime,
  onUpdateRuntime,
  perspective,
  onJumpToCamp,
  customVisual,
  onUploadPortrait,
  onGeneratePortrait,
  onResetPortrait,
  onUpdateVisualPrefs,
}: NpcSheetPanelProps) {
  const [rollMode, setRollMode] = useState<RollMode>('normal');
  const [rollLog, setRollLog] = useState<RollEntry[]>([]);
  const [customHpAmount, setCustomHpAmount] = useState('5');

  const tribe = TRIBE_CAMPS.find((t) => t.id === npc.tribeId);
  const hpPercent = Math.max(0, Math.min(100, Math.round((runtime.currentHp / npc.maxHp) * 100)));

  const pushRoll = (label: string, total: number, detail: string, nat?: 1 | 20) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setRollLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, label, total, detail, nat, timestamp },
      ...prev.slice(0, 5),
    ]);
  };

  const handleRollD20 = (label: string, bonus: number) => {
    const first = rollDie(20);
    if (rollMode === 'normal') {
      const nat = first === 20 ? 20 : first === 1 ? 1 : undefined;
      pushRoll(label, first + bonus, `d20 (${first}) ${formatMod(bonus)}`, nat);
      return;
    }
    const second = rollDie(20);
    const chosen = rollMode === 'advantage' ? Math.max(first, second) : Math.min(first, second);
    const nat = chosen === 20 ? 20 : chosen === 1 ? 1 : undefined;
    const tag = rollMode === 'advantage' ? 'Adv' : 'Dis';
    pushRoll(label, chosen + bonus, `${tag} [${first}, ${second}] → ${chosen} ${formatMod(bonus)}`, nat);
  };

  const handleRollActionAttack = (action: NpcAction) => {
    if (action.attackBonus === undefined) return;
    handleRollD20(`${action.name} Attack`, action.attackBonus);
  };

  const handleRollActionDamage = (action: NpcAction) => {
    if (!action.damageDice) return;
    const result = rollDiceFormula(action.damageDice);
    pushRoll(
      `${action.name} Damage`,
      result.total,
      `${action.damageDice} ${result.detail}${action.damageType ? ` ${action.damageType}` : ''}`,
    );
  };

  const adjustHp = (delta: number) => {
    if (delta < 0) {
      const damage = Math.abs(delta);
      const absorbed = Math.min(runtime.tempHp, damage);
      const remainingDamage = damage - absorbed;
      onUpdateRuntime({
        ...runtime,
        tempHp: runtime.tempHp - absorbed,
        currentHp: Math.max(0, runtime.currentHp - remainingDamage),
      });
    } else {
      onUpdateRuntime({
        ...runtime,
        currentHp: Math.min(npc.maxHp, runtime.currentHp + delta),
      });
    }
  };

  const handleCustomHp = (direction: 'damage' | 'heal') => {
    const parsed = parseInt(customHpAmount, 10);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    adjustHp(direction === 'damage' ? -parsed : parsed);
  };

  const handleToggleCondition = (condition: string) => {
    const exists = runtime.conditions.includes(condition);
    onUpdateRuntime({
      ...runtime,
      conditions: exists
        ? runtime.conditions.filter((c) => c !== condition)
        : [...runtime.conditions, condition],
    });
  };

  const handleToggleResourcePip = (resourceId: string, pipIndex: number) => {
    const currentUsed = runtime.usedResources[resourceId] ?? 0;
    const targetUsed = pipIndex + 1 === currentUsed ? pipIndex : pipIndex + 1;
    onUpdateRuntime({
      ...runtime,
      usedResources: {
        ...runtime.usedResources,
        [resourceId]: targetUsed,
      },
    });
  };

  const handleRest = (kind: 'short' | 'long') => {
    const nextUsed = { ...runtime.usedResources };
    for (const res of npc.resources) {
      if (kind === 'short' && res.recharge === 'Short Rest') {
        nextUsed[res.id] = 0;
      }
      if (kind === 'long' && (res.recharge === 'Short Rest' || res.recharge === 'Long Rest')) {
        nextUsed[res.id] = 0;
      }
    }
    onUpdateRuntime({
      ...runtime,
      currentHp: kind === 'long' ? npc.maxHp : Math.min(npc.maxHp, runtime.currentHp + Math.ceil(npc.maxHp * 0.25)),
      tempHp: kind === 'long' ? 0 : runtime.tempHp,
      conditions: kind === 'long' ? [] : runtime.conditions,
      usedResources: nextUsed,
    });
  };

  const initiativeBonus = getModifier(npc.abilities.dex) + (npc.fluidInitiative ? 2 : 0);

  return (
    <div className="space-y-6">
      {/* Top Character Identity & Quick Rest / Initiative Bar */}
      <div className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-5 lg:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#E5E1D8] pb-4">
          <div className="flex items-start gap-4 min-w-0">
            <NpcAvatar
              npc={npc}
              customVisual={customVisual}
              size="lg"
              hpRatio={runtime.currentHp / npc.maxHp}
            />
            <div className="space-y-1 min-w-0">
              <p className="text-xs text-[#646770]">
                {tribe ? `${tribe.name} (${tribe.tasque})` : npc.tribeId} · {npc.archetype} · CR{' '}
                <span className="font-mono tabular-nums">{npc.cr}</span> · {npc.alignment}
              </p>
              <h3 className="text-2xl lg:text-3xl font-semibold text-[#2D3038] tracking-tight">
                {npc.name}
              </h3>
              <p className="text-sm text-[#5A5D66]">{npc.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleRollD20(
                  npc.fluidInitiative ? 'Fluid Initiative (Re-Roll Round)' : 'Initiative',
                  initiativeBonus,
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" />
              Initiative ({formatMod(initiativeBonus)})
            </button>
            <button
              type="button"
              onClick={() => handleRest('short')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#2D3038] transition-colors whitespace-nowrap"
              title="Restores Short Rest charges and 25% HP"
            >
              <Sun className="w-3.5 h-3.5" />
              Short Rest
            </button>
            <button
              type="button"
              onClick={() => handleRest('long')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#2D3038] transition-colors whitespace-nowrap"
              title="Restores full HP, Short & Long Rest charges, and clears conditions"
            >
              <Moon className="w-3.5 h-3.5" />
              Long Rest
            </button>
            {onJumpToCamp && (
              <button
                type="button"
                onClick={() => onJumpToCamp(npc.tribeId)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#52555E] hover:text-[#6E2B3A] hover:border-[#B97A88] transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Camp
              </button>
            )}
          </div>
        </div>

        {/* Core Vitals Row + Live HP Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Combat Stats Summary */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#646770] flex items-center gap-1 mb-0.5">
                <Shield className="w-3.5 h-3.5 text-[#6E2B3A]" />
                Armor Class
              </p>
              <p className="font-mono tabular-nums text-xl font-semibold text-[#2D3038]">
                {npc.ac}
              </p>
              <p className="text-xs text-[#5A5D66] leading-snug">{npc.armorNote}</p>
            </div>
            <div>
              <p className="text-xs text-[#646770] mb-0.5">Speed & Senses</p>
              <p className="font-mono tabular-nums text-sm font-semibold text-[#2D3038]">
                {npc.speed}
              </p>
              <p className="text-xs text-[#5A5D66] leading-snug mt-0.5">{npc.senses}</p>
            </div>
            <div className="col-span-2 pt-2 border-t border-[#ECE9E1]">
              <p className="text-xs text-[#646770] mb-0.5">Languages</p>
              <p className="text-xs text-[#3C3F47]">{npc.languages}</p>
              {npc.fluidInitiative && (
                <p className="text-xs font-medium text-[#28425C] flex items-center gap-1.5 mt-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  Fluid Time: Re-roll Initiative at the start of every round.
                </p>
              )}
            </div>
          </div>

          {/* Interactive HP & Temp HP Controller */}
          <div className="lg:col-span-7 space-y-3 lg:border-l lg:border-[#ECE9E1] lg:pl-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#6E2B3A]" />
                <span className="text-xs font-medium text-[#5A5D66]">Hit Points</span>
                <span className="font-mono tabular-nums text-xl font-semibold text-[#2D3038]">
                  {runtime.currentHp} / {npc.maxHp}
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
                    : hpPercent <= 50
                      ? 'text-[#7C4A0C]'
                      : 'text-[#1E5E3A]'
                }`}
              >
                {runtime.currentHp === 0
                  ? 'Down / 0 HP'
                  : hpPercent <= 50
                    ? `Bloodied (${hpPercent}%)`
                    : `${hpPercent}%`}
              </span>
            </div>

            {/* HP Progress Bar */}
            <div className="h-2.5 w-full rounded-full bg-[#ECEAE3] overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  hpPercent <= 25
                    ? 'bg-[#8E1F2E]'
                    : hpPercent <= 55
                      ? 'bg-[#B86E1D]'
                      : 'bg-[#2C7A4B]'
                }`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>

            {/* Quick HP Buttons + Custom Delta + Temp HP */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[-10, -5, -1].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => adjustHp(amt)}
                  className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#E09BA5] bg-[#FCEBEE] text-[#8E1F2E] hover:bg-[#F7DCE1] transition-colors"
                >
                  {amt}
                </button>
              ))}
              {[1, 5, 10].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => adjustHp(amt)}
                  className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#96C9AB] bg-[#E8F5EE] text-[#1E5E3A] hover:bg-[#D7ECE0] transition-colors"
                >
                  +{amt}
                </button>
              ))}

              <div className="flex items-center gap-1 ml-auto">
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={customHpAmount}
                  onChange={(e) => setCustomHpAmount(e.target.value)}
                  aria-label="Custom HP change amount"
                  className="w-14 rounded border border-[#D6D2C7] bg-[#F7F6F2] px-2 py-1 text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                />
                <button
                  type="button"
                  onClick={() => handleCustomHp('damage')}
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#8E1F2E] hover:border-[#8E1F2E] transition-colors whitespace-nowrap"
                >
                  Damage
                </button>
                <button
                  type="button"
                  onClick={() => handleCustomHp('heal')}
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#1E5E3A] hover:border-[#1E5E3A] transition-colors whitespace-nowrap"
                >
                  Heal
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRuntime({ ...runtime, tempHp: runtime.tempHp + 5 })
                  }
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#28425C] hover:border-[#28425C] transition-colors whitespace-nowrap"
                  title="Add +5 Temporary HP"
                >
                  +5 Temp
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Table Dice Roller Output Strip */}
      <div className="rounded-xl border border-[#D6D2C7] bg-[#ECEAE3] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Dices className="w-4 h-4 text-[#6E2B3A]" />
            <span className="text-xs font-semibold text-[#2D3038]">
              Interactive Table Dice Roller
            </span>
            <span className="text-xs text-[#646770] hidden sm:inline">
              · Click any Ability, Save, Skill, or Attack below to roll
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-md bg-[#FFFFFF] p-0.5 border border-[#D6D2C7]">
              {(
                [
                  ['normal', 'Normal'],
                  ['advantage', 'Advantage'],
                  ['disadvantage', 'Disadvantage'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRollMode(mode)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    rollMode === mode
                      ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                      : 'text-[#52555E] hover:text-[#2D3038]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {rollLog.length > 0 && (
              <button
                type="button"
                onClick={() => setRollLog([])}
                className="inline-flex items-center gap-1 text-xs text-[#5A5D66] hover:text-[#2D3038] whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {rollLog.length === 0 ? (
          <p className="text-xs text-[#646770]">
            No rolls yet for {npc.name}. Click Initiative, an Ability Check/Save, a Skill, or an Attack button to roll live.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {rollLog.map((entry, idx) => (
              <div
                key={entry.id}
                className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-3 ${
                  idx === 0
                    ? 'bg-[#FFFFFF] border-[#6E2B3A]'
                    : 'bg-[#F7F6F2] border-[#D6D2C7]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#2D3038] truncate">{entry.label}</p>
                  <p className="text-[11px] font-mono tabular-nums text-[#646770] truncate">
                    {entry.detail} · {entry.timestamp}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`font-mono tabular-nums text-lg font-semibold ${
                      entry.nat === 20
                        ? 'text-[#1E5E3A]'
                        : entry.nat === 1
                          ? 'text-[#8E1F2E]'
                          : 'text-[#6E2B3A]'
                    }`}
                  >
                    {entry.total}
                  </span>
                  {entry.nat && (
                    <span
                      className={`block text-[10px] font-mono font-semibold ${
                        entry.nat === 20 ? 'text-[#1E5E3A]' : 'text-[#8E1F2E]'
                      }`}
                    >
                      Nat {entry.nat}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6 Ability Scores Grid (Clickable Checks & Saves) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {ABILITY_ORDER.map(({ key, label }) => {
          const score = npc.abilities[key];
          const mod = getModifier(score);
          const saveBonus = npc.savingThrows[key] ?? mod;
          const isProficientSave = npc.savingThrows[key] !== undefined;

          return (
            <div
              key={key}
              className="rounded-lg border border-[#D6D2C7] bg-[#FFFFFF] p-3 text-center space-y-2"
            >
              <p className="text-xs font-semibold text-[#646770]">{label}</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#2D3038] leading-none">
                {formatMod(mod)}
              </p>
              <p className="font-mono tabular-nums text-xs text-[#646770]">{score}</p>
              <div className="grid grid-cols-2 gap-1 pt-1 border-t border-[#ECE9E1]">
                <button
                  type="button"
                  onClick={() => handleRollD20(`${label} Check`, mod)}
                  className="py-1 text-[11px] font-medium rounded bg-[#F4F3EF] text-[#3C3F47] hover:bg-[#6E2B3A] hover:text-[#FAF8F5] transition-colors"
                >
                  Check
                </button>
                <button
                  type="button"
                  onClick={() => handleRollD20(`${label} Save`, saveBonus)}
                  className={`py-1 text-[11px] font-mono tabular-nums font-medium rounded transition-colors ${
                    isProficientSave
                      ? 'bg-[#F8ECEE] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5]'
                      : 'bg-[#F4F3EF] text-[#52555E] hover:bg-[#6E2B3A] hover:text-[#FAF8F5]'
                  }`}
                >
                  Sv {formatMod(saveBonus)}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Main Sheet Body: Visuals/Skills/Resources/Conditions + Actions/Lore */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Portrait/Token/Profile Studio, Skills, Resource Trackers, Attitude & Conditions */}
        <div className="lg:col-span-5 space-y-6">
          <NpcVisualStudio
            key={npc.id}
            npc={npc}
            customVisual={customVisual}
            hpPercent={hpPercent}
            onUploadPortrait={onUploadPortrait}
            onGeneratePortrait={onGeneratePortrait}
            onResetPortrait={onResetPortrait}
            onUpdatePrefs={onUpdateVisualPrefs}
          />

          {/* Clickable Proficient Skills */}
          <section className="space-y-2.5">
            <h4 className="text-sm font-semibold text-[#2D3038]">Proficient Skills (Click to Roll)</h4>
            <div className="flex flex-wrap gap-1.5">
              {npc.skills.map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => handleRollD20(skill.name, skill.bonus)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                >
                  <span>{skill.name}</span>
                  <span className="font-mono tabular-nums text-[#6E2B3A]">
                    {formatMod(skill.bonus)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Limited-Use Abilities & Spell Slot Pips */}
          <section className="space-y-3 pt-4 border-t border-[#DCD8CE]">
            <h4 className="text-sm font-semibold text-[#2D3038]">
              Limited Charges & Spell Slots
            </h4>
            <div className="space-y-2.5">
              {npc.resources.map((res) => {
                const used = runtime.usedResources[res.id] ?? 0;
                const remaining = Math.max(0, res.max - used);
                return (
                  <div
                    key={res.id}
                    className="rounded-lg border border-[#DCD8CE] bg-[#FFFFFF] px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#2D3038] truncate">{res.name}</p>
                      <p className="text-[11px] text-[#646770]">
                        {res.recharge} ·{' '}
                        <span className="font-mono tabular-nums">
                          {remaining}/{res.max} left
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {Array.from({ length: res.max }).map((_, idx) => {
                        const isSpent = idx < used;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleToggleResourcePip(res.id, idx)}
                            aria-label={`${res.name} charge ${idx + 1} ${isSpent ? 'spent' : 'available'}`}
                            title={isSpent ? 'Click to restore charge' : 'Click to spend charge'}
                            className={`w-6 h-6 rounded border text-[11px] font-mono tabular-nums font-medium transition-colors ${
                              isSpent
                                ? 'bg-[#ECEAE3] border-[#CCC7BB] text-[#8A8C94] line-through'
                                : 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230]'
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
          </section>

          {/* Attitude & Active Conditions */}
          <section className="space-y-4 pt-4 border-t border-[#DCD8CE]">
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-[#2D3038]">NPC Attitude Toward Party</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {ATTITUDE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateRuntime({ ...runtime, attitude: opt.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      runtime.attitude === opt.id
                        ? opt.activeClass
                        : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#2D3038]">Active Conditions</h4>
                {runtime.conditions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateRuntime({ ...runtime, conditions: [] })}
                    className="text-xs text-[#646770] hover:text-[#2D3038]"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONDITION_LIST.map((cond) => {
                  const active = runtime.conditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => handleToggleCondition(cond)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                        active
                          ? cond === 'Wraithform'
                            ? 'bg-[#E8EFF6] border-[#9BB5CE] text-[#28425C]'
                            : 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                          : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Actions, Roleplay, DM Secret, Gear & Notes */}
        <div className="lg:col-span-7 space-y-6">
          {/* Actions, Reactions & Traits */}
          <section className="space-y-3">
            <h4 className="text-sm font-semibold text-[#2D3038]">Actions, Traits & Abilities</h4>
            <div className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
              {npc.actions.map((action) => (
                <div key={action.id} className="py-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-semibold text-[#2D3038]">{action.name}</span>
                      <span className="text-xs text-[#646770]">· {action.kind}</span>
                      {action.saveDc && (
                        <span className="text-xs font-mono tabular-nums font-medium text-[#6E2B3A]">
                          · DC {action.saveDc} {action.saveAbility}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {action.attackBonus !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleRollActionAttack(action)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#B97A88] bg-[#F8ECEE] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
                        >
                          <Dices className="w-3 h-3" />
                          Hit {formatMod(action.attackBonus)}
                        </button>
                      )}
                      {action.damageDice && (
                        <button
                          type="button"
                          onClick={() => handleRollActionDamage(action)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                        >
                          Dmg {action.damageDice}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[#454851] leading-relaxed">{action.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Roleplay Profile & Perspective-Aware DM Secret */}
          <section className="space-y-4">
            <blockquote className="rounded-lg border border-[#DCD8CE] bg-[#FFFFFF] px-4 py-3 font-display text-base italic text-[#2D3038] leading-relaxed">
              {npc.voiceCue}
            </blockquote>

            {tribe && (
              <NpcDialogueRunner
                key={`panel-dlg-${npc.id}`}
                npc={npc}
                tribe={tribe}
                attitude={runtime.attitude}
                perspective={perspective}
                onUpdateAttitude={(next) => onUpdateRuntime({ ...runtime, attitude: next })}
                onAppendNote={(line) => {
                  const trimmed = runtime.note.trim();
                  const nextNote = trimmed ? `${trimmed}\n- ${line}` : `- ${line}`;
                  onUpdateRuntime({ ...runtime, note: nextNote });
                }}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
              <div>
                <p className="font-semibold text-[#646770] mb-1">Appearance</p>
                <p className="text-[#3C3F47]">{npc.appearance}</p>
              </div>
              <div>
                <p className="font-semibold text-[#646770] mb-1">Table Mannerism</p>
                <p className="text-[#3C3F47]">{npc.mannerism}</p>
              </div>
            </div>

            <div className="rounded-lg border border-[#DCD8CE] bg-[#FFFFFF] p-4 space-y-1.5 text-xs leading-relaxed">
              <p className="font-semibold text-[#6E2B3A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {perspective === 'dm' ? 'DM Reality Secret & Campaign Hook' : 'Hidden Motives (DM Only)'}
              </p>
              {perspective === 'dm' ? (
                <p className="text-[#2D3038]">{npc.dmSecret}</p>
              ) : (
                <p className="text-[#747780] italic">
                  Switch to DM Reality in the top toolbar to reveal true motives, hidden lore, and Blood Hunter / Hag / Strahd connections.
                </p>
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-[#646770]">Signature Gear & Keepsakes</p>
              <p className="text-[#3C3F47]">{npc.signatureGear.join(' · ')}</p>
            </div>
          </section>

          {/* Per-NPC Live Session Scratchpad */}
          <section className="space-y-2 pt-3 border-t border-[#DCD8CE]">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor={`npc-note-${npc.id}`}
                className="text-xs font-semibold text-[#2D3038]"
              >
                DM Notes for {npc.name}
              </label>
              <span className="text-[11px] text-[#646770]">Saved locally</span>
            </div>
            <textarea
              id={`npc-note-${npc.id}`}
              rows={3}
              value={runtime.note}
              onChange={(e) => onUpdateRuntime({ ...runtime, note: e.target.value })}
              placeholder={`Track bargains, stolen keys, promises, or curses involving ${npc.name}...`}
              className="w-full rounded-lg bg-[#FFFFFF] border border-[#D6D2C7] p-3 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A] leading-relaxed"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
