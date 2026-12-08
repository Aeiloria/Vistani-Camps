import { useEffect, useState, type FormEvent } from 'react';
import {
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';

export type TimerSourceKind = 'vistani-curse' | 'hag-coven' | 'camp-ritual';

export interface ActiveRitualTimer {
  id: string;
  name: string;
  kind: TimerSourceKind;
  target: string;
  escapeClause: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  /** Wall-clock timestamp (ms) when the timer will reach 0 if isRunning is true */
  endsAtMs?: number;
}

const STORAGE_KEY = 'vistani_ritual_timers_v1';

const KIND_META: Record<
  TimerSourceKind,
  { label: string; textClass: string; borderClass: string }
> = {
  'vistani-curse': {
    label: 'Vistani Curse',
    textClass: 'text-[#6E2B3A]',
    borderClass: 'border-[#B97A88]',
  },
  'hag-coven': {
    label: 'Hag Coven',
    textClass: 'text-[#543A59]',
    borderClass: 'border-[#9F82A6]',
  },
  'camp-ritual': {
    label: 'Camp Ritual',
    textClass: 'text-[#28425C]',
    borderClass: 'border-[#8CA5BF]',
  },
};

export interface RitualTimerPreset {
  id: string;
  name: string;
  kind: TimerSourceKind;
  durationSeconds: number;
  durationLabel: string;
  escapeClause: string;
}

const CANON_PRESETS: RitualTimerPreset[] = [
  {
    id: 'evil-eye',
    name: 'Vistani Evil Eye',
    kind: 'vistani-curse',
    durationSeconds: 60,
    durationLabel: '1 min (10 rds)',
    escapeClause: 'Ends early if caster loses concentration or target succeeds on repeat save.',
  },
  {
    id: 'blue-moon-rite',
    name: 'Midnight Blue-Moon Rite',
    kind: 'camp-ritual',
    durationSeconds: 600,
    durationLabel: '10 min',
    escapeClause: 'Disrupted if an outsider breaks the wagon circle or draws steel inside camp.',
  },
  {
    id: 'hag-haunting',
    name: 'Night Hag Nightmare Haunting',
    kind: 'hag-coven',
    durationSeconds: 3600,
    durationLabel: '1 hr',
    escapeClause: 'Broken by Protection from Evil and Good, Magic Circle, or forcing the hag to flee.',
  },
  {
    id: 'vatraska-nightmare',
    name: 'Vatraska Waking Nightmare Vapor',
    kind: 'vistani-curse',
    durationSeconds: 28800,
    durationLabel: '8 hr',
    escapeClause: 'Purged by Vatraska botanical cure or Lesser Restoration; blocks Long Rest benefit.',
  },
  {
    id: 'hag-bargain-toll',
    name: 'Coven Bargain Grace Window',
    kind: 'hag-coven',
    durationSeconds: 86400,
    durationLabel: '24 hr',
    escapeClause: 'Fulfill the exact wording of the three hags’ bargain before next dusk.',
  },
];

function computeCurrentRemaining(timer: ActiveRitualTimer, nowMs: number): number {
  if (!timer.isRunning || !timer.endsAtMs) {
    return Math.max(0, timer.remainingSeconds);
  }
  return Math.max(0, Math.ceil((timer.endsAtMs - nowMs) / 1000));
}

function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return days > 0 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
}

function loadSavedTimers(): ActiveRitualTimer[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ActiveRitualTimer[];
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed
      .filter((t) => t && typeof t.id === 'string' && typeof t.name === 'string')
      .map((t) => {
        const rem = computeCurrentRemaining(t, now);
        return {
          ...t,
          remainingSeconds: rem,
          isRunning: t.isRunning && rem > 0,
          endsAtMs: t.isRunning && rem > 0 ? t.endsAtMs : undefined,
        };
      });
  } catch {
    return [];
  }
}

interface RitualCountdownTimerProps {
  externalAddRequest?: {
    nonce: number;
    name: string;
    kind: TimerSourceKind;
    durationSeconds: number;
    escapeClause: string;
  } | null;
}

export function RitualCountdownTimer({ externalAddRequest }: RitualCountdownTimerProps) {
  const [timers, setTimers] = useState<ActiveRitualTimer[]>(loadSavedTimers);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom timer form fields
  const [customName, setCustomName] = useState('');
  const [customKind, setCustomKind] = useState<TimerSourceKind>('vistani-curse');
  const [customTarget, setCustomTarget] = useState('');
  const [customEscape, setCustomEscape] = useState('');
  const [customHours, setCustomHours] = useState('0');
  const [customMinutes, setCustomMinutes] = useState('10');
  const [customSeconds, setCustomSeconds] = useState('0');

  // Persist timers whenever list changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timers));
    } catch {
      // Ignore storage quota issues
    }
  }, [timers]);

  // 1-second heartbeat only while at least one timer is actively running
  const hasRunning = timers.some((t) => t.isRunning);
  useEffect(() => {
    if (!hasRunning) return;
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.isRunning || !t.endsAtMs) return t;
          const rem = Math.max(0, Math.ceil((t.endsAtMs - current) / 1000));
          if (rem === 0) {
            return { ...t, remainingSeconds: 0, isRunning: false, endsAtMs: undefined };
          }
          return { ...t, remainingSeconds: rem };
        }),
      );
    }, 500);
    return () => window.clearInterval(interval);
  }, [hasRunning]);

  // Handle external one-click "Track Timer" triggers from the Ritual Compendium
  useEffect(() => {
    if (!externalAddRequest) return;
    const now = Date.now();
    const newTimer: ActiveRitualTimer = {
      id: `ritual-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: externalAddRequest.name,
      kind: externalAddRequest.kind,
      target: '',
      escapeClause: externalAddRequest.escapeClause,
      totalSeconds: externalAddRequest.durationSeconds,
      remainingSeconds: externalAddRequest.durationSeconds,
      isRunning: true,
      endsAtMs: now + externalAddRequest.durationSeconds * 1000,
    };
    setNowMs(now);
    setTimers((prev) => [newTimer, ...prev]);
  }, [externalAddRequest]);

  const addPresetTimer = (preset: RitualTimerPreset) => {
    const now = Date.now();
    const next: ActiveRitualTimer = {
      id: `${preset.id}-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: preset.name,
      kind: preset.kind,
      target: '',
      escapeClause: preset.escapeClause,
      totalSeconds: preset.durationSeconds,
      remainingSeconds: preset.durationSeconds,
      isRunning: true,
      endsAtMs: now + preset.durationSeconds * 1000,
    };
    setNowMs(now);
    setTimers((prev) => [next, ...prev]);
  };

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) return;
    const hrs = Math.max(0, parseInt(customHours, 10) || 0);
    const mins = Math.max(0, parseInt(customMinutes, 10) || 0);
    const secs = Math.max(0, parseInt(customSeconds, 10) || 0);
    const total = Math.max(6, hrs * 3600 + mins * 60 + secs);

    const now = Date.now();
    const next: ActiveRitualTimer = {
      id: `custom-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      kind: customKind,
      target: customTarget.trim(),
      escapeClause: customEscape.trim(),
      totalSeconds: total,
      remainingSeconds: total,
      isRunning: true,
      endsAtMs: now + total * 1000,
    };
    setNowMs(now);
    setTimers((prev) => [next, ...prev]);
    setCustomName('');
    setCustomTarget('');
    setCustomEscape('');
    setShowCustomForm(false);
  };

  const toggleRunning = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const currentRem = computeCurrentRemaining(t, now);
        if (t.isRunning) {
          return {
            ...t,
            remainingSeconds: currentRem,
            isRunning: false,
            endsAtMs: undefined,
          };
        }
        const restartFrom = currentRem === 0 ? t.totalSeconds : currentRem;
        return {
          ...t,
          remainingSeconds: restartFrom,
          isRunning: true,
          endsAtMs: now + restartFrom * 1000,
        };
      }),
    );
  };

  const adjustTimerSeconds = (id: string, deltaSeconds: number) => {
    const now = Date.now();
    setNowMs(now);
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const currentRem = computeCurrentRemaining(t, now);
        const nextRem = Math.max(0, currentRem + deltaSeconds);
        const nextTotal = Math.max(t.totalSeconds, nextRem);
        return {
          ...t,
          totalSeconds: nextTotal,
          remainingSeconds: nextRem,
          isRunning: t.isRunning && nextRem > 0,
          endsAtMs: t.isRunning && nextRem > 0 ? now + nextRem * 1000 : undefined,
        };
      }),
    );
  };

  const advanceAllTimers = (advanceSeconds: number) => {
    const now = Date.now();
    setNowMs(now);
    setTimers((prev) =>
      prev.map((t) => {
        const currentRem = computeCurrentRemaining(t, now);
        const nextRem = Math.max(0, currentRem - advanceSeconds);
        return {
          ...t,
          remainingSeconds: nextRem,
          isRunning: t.isRunning && nextRem > 0,
          endsAtMs: t.isRunning && nextRem > 0 ? now + nextRem * 1000 : undefined,
        };
      }),
    );
  };

  const resetTimer = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              remainingSeconds: t.totalSeconds,
              isRunning: false,
              endsAtMs: undefined,
            }
          : t,
      ),
    );
  };

  const updateTimerTarget = (id: string, target: string) => {
    setTimers((prev) => prev.map((t) => (t.id === id ? { ...t, target } : t)));
  };

  const removeTimer = (id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  };

  const activeCount = timers.filter((t) => computeCurrentRemaining(t, nowMs) > 0).length;
  const expiredCount = timers.length - activeCount;

  return (
    <section
      id="ritual-countdown-timers"
      aria-label="Curse and Ritual Countdown Timers"
      className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-5 lg:p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECE9E1] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6E2B3A] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Live Table &amp; In-Game Duration Tracker
          </p>
          <h2 className="text-2xl font-semibold text-[#2D3038]">
            Active Curse &amp; Ritual Timers
          </h2>
          <p className="text-sm text-[#5A5D66]">
            Track Vistani Evil Eye windows, Coven Hag hauntings, or Midnight Blue-Moon rites in real time—or step forward by combat rounds, minutes, and rests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {timers.length > 0 && (
            <span className="text-xs font-mono tabular-nums text-[#646770] mr-1">
              {activeCount} Active{expiredCount > 0 ? ` · ${expiredCount} Expired` : ''}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowCustomForm((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              showCustomForm
                ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                : 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {showCustomForm ? 'Close Custom Form' : 'New Custom Timer'}
          </button>
        </div>
      </div>

      {/* Quick Canon Presets Strip */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#646770]">
          Quick-Start Vistani &amp; Hag Presets:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CANON_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => addPresetTimer(preset)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FAF9F6] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3 text-[#6E2B3A]" />
              <span>{preset.name}</span>
              <span className="font-mono tabular-nums text-[11px] text-[#646770]">
                · {preset.durationLabel}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Timer Creator Form */}
      {showCustomForm && (
        <form
          onSubmit={handleCreateCustom}
          className="rounded-lg border border-[#D6D2C7] bg-[#F7F6F2] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="timer-name" className="text-xs font-medium text-[#454851]">
                Curse or Ritual Name
              </label>
              <input
                id="timer-name"
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Curse of Brittle Iron, Hag Eye Scry"
                className="w-full rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="timer-kind" className="text-xs font-medium text-[#454851]">
                Category
              </label>
              <select
                id="timer-kind"
                value={customKind}
                onChange={(e) => setCustomKind(e.target.value as TimerSourceKind)}
                className="w-full rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
              >
                <option value="vistani-curse">Vistani Curse</option>
                <option value="hag-coven">Hag Coven</option>
                <option value="camp-ritual">Camp Ritual</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="timer-target" className="text-xs font-medium text-[#454851]">
                Afflicted Target / Camp (optional)
              </label>
              <input
                id="timer-target"
                type="text"
                value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                placeholder="e.g. Blood Hunter, Party Wagon"
                className="w-full rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5 space-y-1">
              <span className="text-xs font-medium text-[#454851] block">
                Duration (Hours / Minutes / Seconds)
              </span>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex items-center gap-1 rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-2 py-1">
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={customHours}
                    onChange={(e) => setCustomHours(e.target.value)}
                    aria-label="Hours"
                    className="w-full text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none"
                  />
                  <span className="text-[11px] text-[#646770]">hr</span>
                </label>
                <label className="flex items-center gap-1 rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-2 py-1">
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    aria-label="Minutes"
                    className="w-full text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none"
                  />
                  <span className="text-[11px] text-[#646770]">min</span>
                </label>
                <label className="flex items-center gap-1 rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-2 py-1">
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={customSeconds}
                    onChange={(e) => setCustomSeconds(e.target.value)}
                    aria-label="Seconds"
                    className="w-full text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none"
                  />
                  <span className="text-[11px] text-[#646770]">sec</span>
                </label>
              </div>
            </div>

            <div className="md:col-span-5 space-y-1">
              <label htmlFor="timer-escape" className="text-xs font-medium text-[#454851]">
                Escape Clause / Break Condition (optional)
              </label>
              <input
                id="timer-escape"
                type="text"
                value={customEscape}
                onChange={(e) => setCustomEscape(e.target.value)}
                placeholder="e.g. Return the stolen key unarmed before moonset"
                className="w-full rounded-md border border-[#CCC7BB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full px-3.5 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
              >
                Start Timer
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Global In-Game Time Step Bar (when 2+ timers exist) */}
      {timers.length > 1 && (
        <div className="rounded-lg border border-[#E2DFD7] bg-[#ECEAE3] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#3C3F47]">
            Advance All Active Timers (In-Game Time):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                [6, '+1 Rd (6s)'],
                [60, '+1 Min'],
                [600, '+10 Min'],
                [3600, '+1 Hr (Short Rest)'],
                [28800, '+8 Hr (Long Rest)'],
              ] as const
            ).map(([secs, label]) => (
              <button
                key={secs}
                type="button"
                onClick={() => advanceAllTimers(secs)}
                className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded border border-[#CCC7BB] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Countdown Timer Cards */}
      {timers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D6D2C7] bg-[#FAF9F6] px-5 py-6 text-center space-y-1">
          <p className="text-sm font-medium text-[#2D3038]">
            No active curses or rituals ticking right now.
          </p>
          <p className="text-xs text-[#646770]">
            Click any preset above, create a custom timer, or click <strong className="font-medium text-[#3C3F47]">Track Timer</strong> on any entry in the Ritual Compendium below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {timers.map((timer) => {
            const rem = computeCurrentRemaining(timer, nowMs);
            const pct =
              timer.totalSeconds > 0
                ? Math.max(0, Math.min(100, Math.round((rem / timer.totalSeconds) * 100)))
                : 0;
            const isExpired = rem === 0;
            const kindMeta = KIND_META[timer.kind];

            return (
              <article
                key={timer.id}
                className={`rounded-lg border p-4 space-y-3 transition-colors ${
                  isExpired
                    ? 'border-[#E09BA5] bg-[#FCEBEE]/60'
                    : timer.isRunning
                      ? `${kindMeta.borderClass} bg-[#FAF9F6]`
                      : 'border-[#DCD8CE] bg-[#FAF9F6]'
                }`}
              >
                {/* Card Header & Large Digital Countdown */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className={`text-[11px] font-medium ${kindMeta.textClass}`}>
                      {kindMeta.label} · {isExpired ? 'Expired' : timer.isRunning ? 'Running' : 'Paused'}
                    </p>
                    <h3 className="text-base font-semibold text-[#2D3038] leading-snug">
                      {timer.name}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono tabular-nums text-2xl font-semibold leading-none ${
                        isExpired
                          ? 'text-[#8E1F2E]'
                          : pct <= 25
                            ? 'text-[#8C520C]'
                            : 'text-[#2D3038]'
                      }`}
                    >
                      {formatDuration(rem)}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[#646770] mt-1">
                      of {formatDuration(timer.totalSeconds)}
                    </p>
                  </div>
                </div>

                {/* Countdown Progress Bar */}
                <div className="h-2 w-full rounded-full bg-[#E5E2D9] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isExpired
                        ? 'bg-[#8E1F2E]'
                        : pct <= 25
                          ? 'bg-[#B86E1D]'
                          : 'bg-[#6E2B3A]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Target Note & Escape Clause */}
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={timer.target}
                    onChange={(e) => updateTimerTarget(timer.id, e.target.value)}
                    placeholder="Target / afflicted PC or camp note..."
                    aria-label={`Target note for ${timer.name}`}
                    className="w-full rounded border border-[#DDD9CF] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#2D3038] placeholder:text-[#8A8C94] focus:outline-none focus:border-[#6E2B3A]"
                  />
                  {timer.escapeClause && (
                    <p className="text-xs text-[#52555E] leading-relaxed">
                      <span className="font-medium text-[#6E2B3A]">Break / Note:</span>{' '}
                      {timer.escapeClause}
                    </p>
                  )}
                </div>

                {/* Play/Pause, In-Game Step Controls, Reset & Delete */}
                <div className="pt-2 border-t border-[#E5E1D8] flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleRunning(timer.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      timer.isRunning
                        ? 'bg-[#ECEAE3] border border-[#CCC7BB] text-[#2D3038] hover:border-[#6E2B3A]'
                        : 'bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230]'
                    }`}
                  >
                    {timer.isRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        {isExpired ? 'Restart' : 'Start'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => adjustTimerSeconds(timer.id, -6)}
                    title="Advance 1 D&D combat round (6 seconds)"
                    className="px-2 py-1.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    -1 Rd
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimerSeconds(timer.id, -60)}
                    className="px-2 py-1.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    -1m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimerSeconds(timer.id, -600)}
                    className="px-2 py-1.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    -10m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimerSeconds(timer.id, -3600)}
                    className="px-2 py-1.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    -1h
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimerSeconds(timer.id, 60)}
                    title="Extend timer by 1 minute"
                    className="px-2 py-1.5 text-[11px] font-mono tabular-nums font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#1E5E3A] hover:border-[#1E5E3A] transition-colors whitespace-nowrap"
                  >
                    +1m
                  </button>

                  <div className="flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => resetTimer(timer.id)}
                      title="Reset timer to full duration"
                      className="p-1.5 rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#52555E] hover:text-[#2D3038] hover:border-[#6E2B3A] transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTimer(timer.id)}
                      title="Dismiss timer"
                      className="p-1.5 rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#646770] hover:text-[#8E1F2E] hover:border-[#E09BA5] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
