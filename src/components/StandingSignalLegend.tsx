import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, Check, Maximize2, PanelRight, Pin, X } from 'lucide-react';
import type { SignalLevel, TribeCamp, TribeId } from '../types/vistani';
import { TRIBE_CAMPS } from '../data/vistaniData';

export interface SignalMeta {
  id: SignalLevel;
  group: 'green' | 'yellow' | 'red';
  colorName: 'Green' | 'Yellow' | 'Red';
  label: string;
  shortLabel: string;
  dotClass: string;
  buttonToneClass: string;
  headerToneClass: string;
  textToneClass: string;
}

export const SIGNAL_META: Record<SignalLevel, SignalMeta> = {
  green: {
    id: 'green',
    group: 'green',
    colorName: 'Green',
    label: 'Green · Welcomed',
    shortLabel: 'Green',
    dotClass: 'bg-[#216640]',
    buttonToneClass: 'text-[#216640] border-[#96C9AB] bg-[#E8F5EE]',
    headerToneClass: 'text-[#216640] border-[#96C9AB] bg-[#E8F5EE]',
    textToneClass: 'text-[#216640]',
  },
  yellow: {
    id: 'yellow',
    group: 'yellow',
    colorName: 'Yellow',
    label: 'Yellow · Guarded Hold',
    shortLabel: 'Yellow',
    dotClass: 'bg-[#B87A14]',
    buttonToneClass: 'text-[#7C4A0C] border-[#E0BC80] bg-[#FDF4E3]',
    headerToneClass: 'text-[#7C4A0C] border-[#E0BC80] bg-[#FDF4E3]',
    textToneClass: 'text-[#7C4A0C]',
  },
  red1: {
    id: 'red1',
    group: 'red',
    colorName: 'Red',
    label: 'Red Lv 1 · Small Insult',
    shortLabel: 'Red 1',
    dotClass: 'bg-[#C2561D]',
    buttonToneClass: 'text-[#8C3B14] border-[#E5B091] bg-[#FCEEE6]',
    headerToneClass: 'text-[#8C3B14] border-[#E5B091] bg-[#FCEEE6]',
    textToneClass: 'text-[#8C3B14]',
  },
  red2: {
    id: 'red2',
    group: 'red',
    colorName: 'Red',
    label: 'Red Lv 2 · Law Breach',
    shortLabel: 'Red 2',
    dotClass: 'bg-[#A62639]',
    buttonToneClass: 'text-[#8E1F2E] border-[#E09BA5] bg-[#FCEBEE]',
    headerToneClass: 'text-[#8E1F2E] border-[#E09BA5] bg-[#FCEBEE]',
    textToneClass: 'text-[#8E1F2E]',
  },
  red3: {
    id: 'red3',
    group: 'red',
    colorName: 'Red',
    label: 'Red Lv 3 · Hostile / Curse',
    shortLabel: 'Red 3',
    dotClass: 'bg-[#7D1D2B]',
    buttonToneClass: 'text-[#FAF8F5] border-[#7D1D2B] bg-[#7D1D2B]',
    headerToneClass: 'text-[#FAF8F5] border-[#7D1D2B] bg-[#7D1D2B]',
    textToneClass: 'text-[#7D1D2B]',
  },
};

export const SIGNAL_ORDER: SignalLevel[] = ['green', 'yellow', 'red1', 'red2', 'red3'];

export const UNIVERSAL_MEANINGS = {
  green:
    'Hospitality extended. Outsiders are admitted inside the firelight, granted fair trade or truthful warnings, and sheltered from Barovian hazards while they uphold camp law.',
  yellow:
    'Default wary posture toward strangers. The caravan keeps polite distance, conceals true cargo and intentions, and quietly evaluates the party before committing.',
  red:
    'Hospitality revoked. Vistani rarely waste lives in sloppy brawls — they escalate cleanly from pointed humiliation and road bans to expulsion, warning paaterns, and bloodline curses.',
};

type ColorFilter = 'all' | 'green' | 'yellow' | 'red';

interface StandingSignalTooltipProps {
  tribe: TribeCamp;
  currentLevel: SignalLevel;
  onChangeSignal: (level: SignalLevel) => void;
  onOpenLegend: (pinPanel?: boolean) => void;
  align?: 'left' | 'right';
  children: ReactNode;
}

export function StandingSignalTooltip({
  tribe,
  currentLevel,
  onChangeSignal,
  onOpenLegend,
  align = 'right',
  children,
}: StandingSignalTooltipProps) {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const handleEnter = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(true);
  };

  const handleLeave = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const currentMeta = SIGNAL_META[currentLevel];
  const activeRedLevel: SignalLevel =
    currentLevel === 'red1' || currentLevel === 'red2' || currentLevel === 'red3'
      ? currentLevel
      : 'red1';

  const summaryRows: Array<{
    key: 'green' | 'yellow' | 'red';
    targetLevel: SignalLevel;
    colorLabel: string;
    meaning: string;
    dotClass: string;
    accentText: string;
    activeSurface: string;
    tribeTitle: string;
    tribeShift: string;
  }> = [
    {
      key: 'green',
      targetLevel: 'green',
      colorLabel: 'Green · Welcomed',
      meaning: 'Hospitality & shelter granted',
      dotClass: 'bg-[#216640]',
      accentText: 'text-[#216640]',
      activeSurface: 'bg-[#E8F5EE] border-[#96C9AB]',
      tribeTitle: tribe.signals.green.title,
      tribeShift: tribe.signals.green.campReaction,
    },
    {
      key: 'yellow',
      targetLevel: 'yellow',
      colorLabel: 'Yellow · Guarded Hold',
      meaning: 'Wary distance; cargo & truth masked',
      dotClass: 'bg-[#B87A14]',
      accentText: 'text-[#7C4A0C]',
      activeSurface: 'bg-[#FDF4E3] border-[#E0BC80]',
      tribeTitle: tribe.signals.yellow.title,
      tribeShift: tribe.signals.yellow.campReaction,
    },
    {
      key: 'red',
      targetLevel: activeRedLevel,
      colorLabel:
        currentMeta.group === 'red'
          ? `${currentMeta.label}`
          : 'Red · Hostility & Curses (Lv 1–3)',
      meaning: 'Hospitality revoked; escalates from slight to curse',
      dotClass: currentMeta.group === 'red' ? currentMeta.dotClass : 'bg-[#8E1F2E]',
      accentText: 'text-[#8E1F2E]',
      activeSurface: 'bg-[#FCEBEE] border-[#E09BA5]',
      tribeTitle: tribe.signals[activeRedLevel].title,
      tribeShift: tribe.signals[activeRedLevel].campReaction,
    },
  ];

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      {children}

      {open && (
        <div
          role="tooltip"
          className={`absolute top-full pt-2 z-40 w-[372px] max-w-[calc(100vw-2rem)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="rounded-xl border border-[#C9C4B8] bg-[#FAF9F6] shadow-lg overflow-hidden text-left">
            <div className="px-4 py-2.5 bg-[#ECEAE3] border-b border-[#D6D2C7] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-[#6E2B3A] truncate">
                  Standing Signals · {tribe.name} ({tribe.tasque})
                </p>
                <p className="text-xs font-semibold text-[#2D3038] flex items-center gap-1.5 mt-0.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${currentMeta.dotClass}`} />
                  Active: {currentMeta.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenLegend(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#C9C4B8] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap shrink-0"
              >
                <Pin className="w-3 h-3" />
                Pin Legend
              </button>
            </div>

            <div className="p-3 space-y-2">
              {summaryRows.map((row) => {
                const isActive = currentMeta.group === row.key;
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onChangeSignal(row.targetLevel)}
                    className={`w-full text-left rounded-lg border p-2.5 transition-colors space-y-1 ${
                      isActive
                        ? row.activeSurface
                        : 'bg-[#FFFFFF] border-[#DFDBD2] hover:border-[#B5B0A4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${row.accentText}`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.dotClass}`} />
                        {row.colorLabel}
                      </span>
                      {isActive && (
                        <span className="text-[10px] font-mono uppercase tracking-wide text-[#2D3038]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#5A5D66]">{row.meaning}</p>
                    <p className="text-[11px] text-[#2D3038] leading-snug">
                      <span className="font-semibold">{row.tribeTitle}: </span>
                      {row.tribeShift}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="px-4 py-2.5 bg-[#ECEAE3]/80 border-t border-[#D6D2C7] flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#5A5D66]">Click a color to switch standing</span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenLegend(false);
                }}
                className="font-medium text-[#6E2B3A] hover:underline whitespace-nowrap"
              >
                Full Legend &amp; Red Lv 1–3 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface StandingSignalLegendProps {
  isOpen: boolean;
  isPinned: boolean;
  onClose: () => void;
  onTogglePin: () => void;
  activeTribe: TribeCamp | null;
  previewTribeId: TribeId;
  onSelectPreviewTribe: (id: TribeId) => void;
  signalsByTribe: Record<TribeId, SignalLevel>;
  onChangeSignal: (tribeId: TribeId, level: SignalLevel) => void;
  onOpenGuideRef?: (refId: string) => void;
}

export function StandingSignalLegend({
  isOpen,
  isPinned,
  onClose,
  onTogglePin,
  activeTribe,
  previewTribeId,
  onSelectPreviewTribe,
  signalsByTribe,
  onChangeSignal,
  onOpenGuideRef,
}: StandingSignalLegendProps) {
  const [colorFilter, setColorFilter] = useState<ColorFilter>('all');

  useEffect(() => {
    if (!isOpen || isPinned) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isPinned, onClose]);

  if (!isOpen) return null;

  const targetTribe =
    activeTribe ?? TRIBE_CAMPS.find((t) => t.id === previewTribeId) ?? TRIBE_CAMPS[0];
  const currentLevel = signalsByTribe[targetTribe.id] ?? 'yellow';
  const currentMeta = SIGNAL_META[currentLevel];

  const renderTierDetails = (level: SignalLevel, extraLabel?: string, extraText?: string) => {
    const meta = SIGNAL_META[level];
    const data = targetTribe.signals[level];
    const isCurrent = currentLevel === level;

    return (
      <div
        key={level}
        className={`rounded-lg border transition-colors ${
          isCurrent
            ? 'border-[#6E2B3A] bg-[#FFFFFF] shadow-xs'
            : 'border-[#DCD8CE] bg-[#FFFFFF]'
        }`}
      >
        <div
          className={`px-4 py-2.5 rounded-t-[7px] border-b flex items-center justify-between gap-3 ${meta.headerToneClass}`}
        >
          <div className="min-w-0 flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                level === 'red3' ? 'bg-[#FAF8F5]' : meta.dotClass
              }`}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{meta.label}</p>
              <p
                className={`text-xs truncate ${
                  level === 'red3' ? 'text-[#F3DCE0]' : 'opacity-85'
                }`}
              >
                {data.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeSignal(targetTribe.id, level)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
              isCurrent
                ? level === 'red3'
                  ? 'bg-[#FAF8F5] text-[#7D1D2B] border-[#FAF8F5]'
                  : 'bg-[#FFFFFF] text-[#2D3038] border-[#6E2B3A]'
                : level === 'red3'
                  ? 'bg-[#641621] text-[#FAF8F5] border-[#A85360] hover:bg-[#52121B]'
                  : 'bg-[#FFFFFF]/80 text-[#2D3038] border-current/25 hover:bg-[#FFFFFF]'
            }`}
          >
            {isCurrent && <Check className="w-3 h-3" />}
            {isCurrent ? 'Active' : 'Set Active'}
          </button>
        </div>

        <div className="p-4 space-y-2.5 text-xs leading-relaxed">
          <div className="rounded-md bg-[#F7F6F2] border border-[#E6E2D9] px-3 py-2">
            <span className="font-semibold text-[#2D3038]">
              {targetTribe.name} Behavioral Shift:{' '}
            </span>
            <span className="text-[#2D3038]">{data.campReaction}</span>
          </div>
          <div>
            <span className="font-medium text-[#646770]">Trigger: </span>
            <span className="text-[#3C3F47]">{data.trigger}</span>
          </div>
          <div>
            <span className="font-medium text-[#6E2B3A]">Table / Mechanical Effect: </span>
            <span className="text-[#2D3038]">{data.mechanicalEffect}</span>
          </div>
          {extraLabel && extraText && (
            <div className="pt-2 border-t border-[#ECE8DF]">
              <span className={`font-medium ${meta.textToneClass}`}>{extraLabel}: </span>
              <span className="text-[#3C3F47] italic">{extraText}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const legendBody = (
    <div className="flex flex-col h-full bg-[#F7F6F2] text-[#2D3038]">
      {/* Legend Header */}
      <div className="px-5 py-4 border-b border-[#D6D2C7] bg-[#ECEAE3] flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0 space-y-0.5">
          <h2 className="font-display text-2xl font-semibold text-[#2D3038] leading-tight">
            Standing Signal Legend
          </h2>
          <p className="text-xs text-[#5A5D66] truncate">
            {activeTribe
              ? `Synced to Active Tribe: ${targetTribe.name} · ${targetTribe.tasque} Tasque`
              : `Inspecting Tribe: ${targetTribe.name} · ${targetTribe.tasque} Tasque`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePin}
            className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              isPinned
                ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230]'
                : 'border-[#CCC7BB] bg-[#FFFFFF] text-[#3C3F47] hover:text-[#2D3038] hover:border-[#9E998E]'
            }`}
            title={
              isPinned
                ? 'Unpin back to centered modal view'
                : 'Pin persistently beside the workspace as you switch tribes'
            }
          >
            {isPinned ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Modal View
              </>
            ) : (
              <>
                <PanelRight className="w-3.5 h-3.5" />
                Pin Side Panel
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close standing signal legend"
            className="p-1.5 rounded-md text-[#52555E] hover:text-[#2D3038] hover:bg-[#DFDBD2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Tribe Standing Summary, Color Key & Filter Bar */}
      <div className="px-5 py-3 border-b border-[#DCD8CE] bg-[#FFFFFF] space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${currentMeta.dotClass}`} />
            <span className="text-[#646770]">Current ({targetTribe.name}):</span>
            <span className={`font-semibold ${currentMeta.textToneClass}`}>
              {currentMeta.label}
            </span>
          </div>

          {!activeTribe && (
            <label className="flex items-center gap-2 text-xs text-[#5A5D66]">
              <span>Tribe:</span>
              <select
                value={targetTribe.id}
                onChange={(e) => onSelectPreviewTribe(e.target.value as TribeId)}
                className="rounded border border-[#D6D2C7] bg-[#F7F6F2] px-2 py-1 text-xs font-medium text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
              >
                {TRIBE_CAMPS.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.name} ({SIGNAL_META[signalsByTribe[camp.id] ?? 'yellow'].shortLabel})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Color Filter Strip (Green / Yellow / Red) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all' as ColorFilter, label: 'All Signals', dot: null },
              { id: 'green' as ColorFilter, label: 'Green · Welcomed', dot: 'bg-[#216640]' },
              { id: 'yellow' as ColorFilter, label: 'Yellow · Guarded', dot: 'bg-[#B87A14]' },
              { id: 'red' as ColorFilter, label: 'Red · Hostile (1–3)', dot: 'bg-[#8E1F2E]' },
            ] as const
          ).map((tab) => {
            const active = colorFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setColorFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2D3038] border-[#2D3038] text-[#FAF8F5]'
                    : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#4B4E57] hover:text-[#2D3038]'
                }`}
              >
                {tab.dot && <span className={`w-2 h-2 rounded-full shrink-0 ${tab.dot}`} />}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Legend Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* GREEN SECTION */}
        {(colorFilter === 'all' || colorFilter === 'green') && (
          <section className="space-y-2.5">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#216640] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#216640] shrink-0" />
                Green — Welcomed Hospitality
              </h3>
              <p className="text-xs text-[#52555E] leading-relaxed">
                {UNIVERSAL_MEANINGS.green}
              </p>
            </div>
            {renderTierDetails('green', 'Earned Boon', targetTribe.signals.boon)}
          </section>
        )}

        {/* YELLOW SECTION */}
        {(colorFilter === 'all' || colorFilter === 'yellow') && (
          <section
            className={`space-y-2.5 ${colorFilter === 'all' ? 'pt-4 border-t border-[#DFDBD2]' : ''}`}
          >
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#7C4A0C] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B87A14] shrink-0" />
                Yellow — Guarded Hold
              </h3>
              <p className="text-xs text-[#52555E] leading-relaxed">
                {UNIVERSAL_MEANINGS.yellow}
              </p>
            </div>
            {renderTierDetails('yellow')}
          </section>
        )}

        {/* RED SECTION (Levels 1–3) */}
        {(colorFilter === 'all' || colorFilter === 'red') && (
          <section
            className={`space-y-3 ${colorFilter === 'all' ? 'pt-4 border-t border-[#DFDBD2]' : ''}`}
          >
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#8E1F2E] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8E1F2E] shrink-0" />
                Red — Escalating Hostility (Levels 1–3)
              </h3>
              <p className="text-xs text-[#52555E] leading-relaxed">
                {UNIVERSAL_MEANINGS.red}
              </p>
            </div>
            <div className="space-y-3">
              {renderTierDetails(
                'red1',
                'Small Insult Trigger',
                targetTribe.signals.smallHighLevelInsult,
              )}
              {renderTierDetails('red2')}
              {renderTierDetails(
                'red3',
                'Escape-Clause Curse',
                targetTribe.signals.curseTemplate,
              )}
            </div>
          </section>
        )}

        {onOpenGuideRef && (
          <section className="pt-4 border-t border-[#DFDBD2] space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A]">
              <BookOpen className="w-3.5 h-3.5" />
              Van Richten&apos;s Guide · Hospitality &amp; Curse Law
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'prastona-bloodline', label: 'Prastona Law' },
                { id: 'five-curses', label: 'Five Vistani Curses' },
                { id: 'evil-eye', label: 'The Evil Eye' },
                { id: 'paatern', label: 'Warning Paaterns' },
              ].map((ref) => (
                <button
                  key={ref.id}
                  type="button"
                  onClick={() => onOpenGuideRef(ref.id)}
                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
                >
                  {ref.label}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  // Desktop Pinned Persistent Side Rail Mode
  if (isPinned) {
    return (
      <>
        <aside
          aria-label="Standing Signal Legend"
          className="hidden lg:block w-[408px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-l border-[#D6D2C7]"
        >
          {legendBody}
        </aside>

        {/* Mobile / tablet slide-over drawer fallback when pinned */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Standing Signal Legend"
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
        >
          <button
            type="button"
            aria-label="Close legend backdrop"
            onClick={onClose}
            className="flex-1 bg-[#363945]/45"
          />
          <div className="w-full max-w-md h-full border-l border-[#D6D2C7] shadow-xl">
            {legendBody}
          </div>
        </div>
      </>
    );
  }

  // Standard Centered Modal Mode
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Standing Signal Legend"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close legend backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-[#363945]/45"
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[86vh] rounded-xl overflow-hidden border border-[#CFCAC0] shadow-xl flex flex-col">
        {legendBody}
      </div>
    </div>
  );
}
