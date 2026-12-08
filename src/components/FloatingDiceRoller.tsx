import { useEffect, useState, type FormEvent } from 'react';
import { ChevronUp, Dices, Minus, Plus, RotateCcw, X } from 'lucide-react';

type D20Mode = 'normal' | 'adv' | 'dis';

interface DiceRollEntry {
  id: string;
  label: string;
  formula: string;
  detail: string;
  total: number;
  nat?: 1 | 20;
  timestamp: string;
  rerun: {
    sides?: number;
    count?: number;
    modifier?: number;
    d20Mode?: D20Mode;
    customFormula?: string;
    label?: string;
  };
}

const HISTORY_STORAGE_KEY = 'vistani_floating_dice_history_v1';
const OPEN_STORAGE_KEY = 'vistani_floating_dice_open_v1';

const PRIMARY_DICE = [
  { sides: 20, label: 'd20', hint: 'Check / Atk' },
  { sides: 6, label: 'd6', hint: 'Damage' },
  { sides: 8, label: 'd8', hint: 'Damage' },
];

const SECONDARY_DICE = [4, 10, 12, 100];

const QUICK_PRESETS: Array<{
  id: string;
  label: string;
  count: number;
  sides: number;
  useModifier: boolean;
}> = [
  { id: 'check', label: 'Skill d20', count: 1, sides: 20, useModifier: true },
  { id: '2d6', label: '2d6 Dmg', count: 2, sides: 6, useModifier: true },
  { id: '1d8', label: '1d8 Dmg', count: 1, sides: 8, useModifier: true },
  { id: '2d8', label: '2d8 Dmg', count: 2, sides: 8, useModifier: true },
];

function rollSingleDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

function formatMod(mod: number): string {
  if (mod === 0) return '';
  return mod > 0 ? `+${mod}` : `${mod}`;
}

function formatModSpaced(mod: number): string {
  if (mod === 0) return '';
  return mod > 0 ? ` + ${mod}` : ` - ${Math.abs(mod)}`;
}

function loadSavedHistory(): DiceRollEntry[] {
  try {
    const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DiceRollEntry[]) : [];
  } catch {
    return [];
  }
}

function loadSavedOpen(): boolean {
  try {
    return window.sessionStorage.getItem(OPEN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

interface FloatingDiceRollerProps {
  tribeName: string;
}

export function FloatingDiceRoller({ tribeName }: FloatingDiceRollerProps) {
  const [isOpen, setIsOpen] = useState<boolean>(loadSavedOpen);
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [d20Mode, setD20Mode] = useState<D20Mode>('normal');
  const [customInput, setCustomInput] = useState('');
  const [formulaError, setFormulaError] = useState<string | null>(null);
  const [history, setHistory] = useState<DiceRollEntry[]>(loadSavedHistory);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(OPEN_STORAGE_KEY, String(isOpen));
    } catch {
      // Ignore storage errors
    }
  }, [isOpen]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const pushEntry = (entry: Omit<DiceRollEntry, 'id' | 'timestamp'>) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setHistory((prev) => [
      { ...entry, id: `${Date.now()}-${Math.random()}`, timestamp },
      ...prev.slice(0, 9),
    ]);
  };

  const executeStandardRoll = (
    sides: number,
    rollCount: number,
    rollMod: number,
    mode: D20Mode,
    customLabel?: string,
  ) => {
    setFormulaError(null);

    if (sides === 20 && rollCount === 1 && mode !== 'normal') {
      const a = rollSingleDie(20);
      const b = rollSingleDie(20);
      const chosen = mode === 'adv' ? Math.max(a, b) : Math.min(a, b);
      const total = chosen + rollMod;
      const nat = chosen === 20 ? 20 : chosen === 1 ? 1 : undefined;
      const modeTag = mode === 'adv' ? 'Adv' : 'Dis';
      pushEntry({
        label: customLabel ?? `d20 (${modeTag})`,
        formula: `1d20${formatMod(rollMod)}`,
        detail: `${modeTag} [${a}, ${b}] → ${chosen}${formatModSpaced(rollMod)}`,
        total,
        nat,
        rerun: { sides: 20, count: 1, modifier: rollMod, d20Mode: mode, label: customLabel },
      });
      return;
    }

    const rolls: number[] = [];
    for (let i = 0; i < rollCount; i += 1) {
      rolls.push(rollSingleDie(sides));
    }
    const sum = rolls.reduce((acc, n) => acc + n, 0);
    const total = sum + rollMod;
    const nat =
      sides === 20 && rollCount === 1
        ? rolls[0] === 20
          ? 20
          : rolls[0] === 1
            ? 1
            : undefined
        : undefined;

    pushEntry({
      label: customLabel ?? `${rollCount}d${sides}${formatMod(rollMod)}`,
      formula: `${rollCount}d${sides}${formatMod(rollMod)}`,
      detail: `[${rolls.join(', ')}]${formatModSpaced(rollMod)}`,
      total,
      nat,
      rerun: { sides, count: rollCount, modifier: rollMod, d20Mode: 'normal', label: customLabel },
    });
  };

  const executeCustomFormula = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, '');
    const match = cleaned.match(/^(\d{1,2})?d(\d{1,3})([+-]\d{1,3})?$/i);
    if (!match) {
      setFormulaError('Use format like 2d6+3, 1d8, or d20-1.');
      return;
    }
    const parsedCount = match[1] ? Number(match[1]) : 1;
    const parsedSides = Number(match[2]);
    const parsedMod = match[3] ? Number(match[3]) : 0;

    if (parsedCount < 1 || parsedCount > 20 || parsedSides < 2 || parsedSides > 100) {
      setFormulaError('Keep dice between 1–20 count and d2–d100.');
      return;
    }
    setFormulaError(null);
    executeStandardRoll(parsedSides, parsedCount, parsedMod, 'normal', cleaned);
  };

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    executeCustomFormula(customInput);
  };

  const handleRerun = (entry: DiceRollEntry) => {
    if (entry.rerun.customFormula) {
      executeCustomFormula(entry.rerun.customFormula);
      return;
    }
    if (entry.rerun.sides) {
      executeStandardRoll(
        entry.rerun.sides,
        entry.rerun.count ?? 1,
        entry.rerun.modifier ?? 0,
        entry.rerun.d20Mode ?? 'normal',
        entry.rerun.label,
      );
    }
  };

  const latest = history[0];

  // Compact Floating Dock Mode: Instant 1-click d20, d6, d8 + live roll readout + expand toggle
  if (!isOpen) {
    return (
      <div
        aria-label="Quick floating dice roller bar"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-1.5 rounded-xl border border-[#C9C4B8] bg-[#FAF9F6]/95 p-1.5 shadow-lg"
      >
        <div className="flex items-center gap-1">
          {PRIMARY_DICE.map((die) => (
            <button
              key={die.sides}
              type="button"
              onClick={() =>
                executeStandardRoll(
                  die.sides,
                  die.sides === 20 && d20Mode !== 'normal' ? 1 : count,
                  modifier,
                  die.sides === 20 ? d20Mode : 'normal',
                )
              }
              title={`Quick roll ${die.label} (${die.hint})`}
              className="px-2.5 py-1.5 rounded-lg border border-[#B97A88] bg-[#F8ECEE] hover:bg-[#6E2B3A] text-[#6E2B3A] hover:text-[#FAF8F5] font-mono tabular-nums text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {die.label}
            </button>
          ))}
        </div>

        {latest && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            title={`Latest: ${latest.label} ${latest.detail} — Click to open full dice tray`}
            className="px-2.5 py-1 rounded-lg border border-[#D6D2C7] bg-[#FFFFFF] flex items-center gap-1.5 hover:border-[#6E2B3A] transition-colors"
          >
            <span className="text-[11px] text-[#646770] font-mono hidden sm:inline">
              {latest.formula}
            </span>
            <span
              className={`font-mono tabular-nums text-sm font-semibold ${
                latest.nat === 20
                  ? 'text-[#216640]'
                  : latest.nat === 1
                    ? 'text-[#8E1F2E]'
                    : 'text-[#6E2B3A]'
              }`}
            >
              {latest.total}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Expand full dice roller"
          title="Expand dice roller (modifiers, Adv/Dis, presets, log)"
          className="inline-flex items-center gap-1 rounded-lg bg-[#6E2B3A] text-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium hover:bg-[#5B2230] transition-colors whitespace-nowrap"
        >
          <Dices className="w-3.5 h-3.5 shrink-0" />
          <ChevronUp className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Floating Dice Roller"
      className="fixed bottom-5 right-5 z-40 w-[336px] max-w-[calc(100vw-2rem)] rounded-xl border border-[#CFCAC0] bg-[#FFFFFF] shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#ECEAE3] border-b border-[#D6D2C7] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Dices className="w-4 h-4 text-[#6E2B3A] shrink-0" />
          <div className="min-w-0">
            <h2 className="text-xs font-semibold text-[#2D3038] leading-tight">
              Table Dice Roller
            </h2>
            <p className="text-[11px] text-[#646770] truncate">{tribeName} Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              title="Clear roll log"
              className="p-1.5 rounded text-[#646770] hover:text-[#2D3038] hover:bg-[#E2DFD7] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Collapse to compact dice bar"
            title="Collapse to compact d20 / d6 / d8 bar"
            className="p-1.5 rounded text-[#52555E] hover:text-[#2D3038] hover:bg-[#E2DFD7] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Latest Roll Spotlight */}
        {latest ? (
          <div className="rounded-lg border border-[#D6D2C7] bg-[#FAF9F6] px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#2D3038] truncate">{latest.label}</p>
              <p className="text-[11px] font-mono tabular-nums text-[#646770] truncate">
                {latest.detail}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span
                className={`font-mono tabular-nums text-2xl font-semibold leading-none ${
                  latest.nat === 20
                    ? 'text-[#216640]'
                    : latest.nat === 1
                      ? 'text-[#8E1F2E]'
                      : 'text-[#6E2B3A]'
                }`}
              >
                {latest.total}
              </span>
              {latest.nat && (
                <span
                  className={`block text-[10px] font-mono font-semibold mt-0.5 ${
                    latest.nat === 20 ? 'text-[#216640]' : 'text-[#8E1F2E]'
                  }`}
                >
                  Nat {latest.nat}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#D6D2C7] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#646770]">
            Click <strong className="font-medium text-[#2D3038]">d20</strong>,{' '}
            <strong className="font-medium text-[#2D3038]">d6</strong>, or{' '}
            <strong className="font-medium text-[#2D3038]">d8</strong> below for instant skill checks or damage rolls.
          </div>
        )}

        {/* Primary D&D Dice Row: d20, d6, d8 */}
        <div className="grid grid-cols-3 gap-2">
          {PRIMARY_DICE.map((die) => (
            <button
              key={die.sides}
              type="button"
              onClick={() =>
                executeStandardRoll(
                  die.sides,
                  die.sides === 20 && d20Mode !== 'normal' ? 1 : count,
                  modifier,
                  die.sides === 20 ? d20Mode : 'normal',
                )
              }
              className="rounded-lg border border-[#B97A88] bg-[#F8ECEE] hover:bg-[#6E2B3A] text-[#6E2B3A] hover:text-[#FAF8F5] py-2 px-2 text-center transition-colors group"
            >
              <span className="block font-mono tabular-nums text-base font-semibold leading-tight">
                {die.sides === 20 && d20Mode !== 'normal' ? '1' : count}
                {die.label}
                {formatMod(modifier)}
              </span>
              <span className="block text-[10px] opacity-80 mt-0.5">{die.hint}</span>
            </button>
          ))}
        </div>

        {/* Secondary Polyhedral Row: d4, d10, d12, d100 */}
        <div className="grid grid-cols-4 gap-1.5">
          {SECONDARY_DICE.map((sides) => (
            <button
              key={sides}
              type="button"
              onClick={() => executeStandardRoll(sides, count, modifier, 'normal')}
              className="py-1.5 rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-xs font-mono tabular-nums font-medium text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
            >
              d{sides}
            </button>
          ))}
        </div>

        {/* Count, Modifier & Advantage Controls */}
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#ECE9E1]">
          <div className="flex items-center justify-between rounded-md border border-[#D6D2C7] bg-[#FAF9F6] px-2 py-1">
            <span className="text-[11px] text-[#646770]">Dice</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease dice count"
                onClick={() => setCount((c) => Math.max(1, c - 1))}
                className="p-0.5 rounded text-[#52555E] hover:text-[#2D3038] hover:bg-[#ECEAE3]"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-5 text-center font-mono tabular-nums text-xs font-semibold text-[#2D3038]">
                {count}
              </span>
              <button
                type="button"
                aria-label="Increase dice count"
                onClick={() => setCount((c) => Math.min(12, c + 1))}
                className="p-0.5 rounded text-[#52555E] hover:text-[#2D3038] hover:bg-[#ECEAE3]"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#D6D2C7] bg-[#FAF9F6] px-2 py-1">
            <span className="text-[11px] text-[#646770]">Mod</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease modifier"
                onClick={() => setModifier((m) => Math.max(-10, m - 1))}
                className="p-0.5 rounded text-[#52555E] hover:text-[#2D3038] hover:bg-[#ECEAE3]"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setModifier(0)}
                title="Reset modifier to 0"
                className="w-7 text-center font-mono tabular-nums text-xs font-semibold text-[#2D3038] hover:text-[#6E2B3A]"
              >
                {modifier >= 0 ? `+${modifier}` : modifier}
              </button>
              <button
                type="button"
                aria-label="Increase modifier"
                onClick={() => setModifier((m) => Math.min(20, m + 1))}
                className="p-0.5 rounded text-[#52555E] hover:text-[#2D3038] hover:bg-[#ECEAE3]"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* d20 Mode Switcher */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#646770]">d20 Mode</span>
          <div className="inline-flex rounded-md bg-[#ECEAE3] p-0.5 border border-[#D6D2C7]">
            {(
              [
                ['normal', 'Normal'],
                ['adv', 'Adv'],
                ['dis', 'Dis'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setD20Mode(mode)}
                className={`px-2.5 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                  d20Mode === mode
                    ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                    : 'text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Check / Damage Presets */}
        <div className="flex flex-wrap gap-1">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                executeStandardRoll(
                  preset.sides,
                  preset.count,
                  preset.useModifier ? modifier : 0,
                  preset.sides === 20 ? d20Mode : 'normal',
                  `${preset.label}${formatMod(modifier)}`,
                )
              }
              className="px-2 py-1 text-[11px] font-medium rounded border border-[#DCD8CE] bg-[#FFFFFF] text-[#454851] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Custom Dice Formula Input */}
        <form onSubmit={handleCustomSubmit} className="space-y-1">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                if (formulaError) setFormulaError(null);
              }}
              placeholder="Custom roll (e.g. 3d6+4, 1d8+2)"
              aria-label="Custom dice roll formula"
              className="flex-1 rounded-md border border-[#D6D2C7] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-mono text-[#2D3038] placeholder:font-sans placeholder:text-[#868890] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#6E2B3A]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
            >
              Roll
            </button>
          </div>
          {formulaError && <p className="text-[11px] text-[#8E1F2E]">{formulaError}</p>}
        </form>

        {/* Recent Roll Log */}
        {history.length > 1 && (
          <div className="pt-2 border-t border-[#ECE9E1] space-y-1">
            <p className="text-[11px] font-medium text-[#646770]">
              Recent Rolls (click to re-roll)
            </p>
            <div className="max-h-28 overflow-y-auto space-y-1 pr-0.5">
              {history.slice(1).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleRerun(entry)}
                  className="w-full text-left px-2.5 py-1.5 rounded border border-[#ECE9E1] bg-[#FAF9F6] hover:border-[#B97A88] flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-[#2D3038] truncate block">
                      {entry.label}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[#747780] truncate block">
                      {entry.detail} · {entry.timestamp}
                    </span>
                  </div>
                  <span
                    className={`font-mono tabular-nums text-sm font-semibold shrink-0 ${
                      entry.nat === 20
                        ? 'text-[#216640]'
                        : entry.nat === 1
                          ? 'text-[#8E1F2E]'
                          : 'text-[#6E2B3A]'
                    }`}
                  >
                    {entry.total}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
