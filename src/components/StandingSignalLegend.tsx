import { useEffect } from 'react';
import { Check, PanelRight, Maximize2, X } from 'lucide-react';
import type { SignalLevel, TribeCamp, TribeId } from '../types/vistani';
import { TRIBE_CAMPS } from '../data/vistaniData';

export interface SignalMeta {
  id: SignalLevel;
  group: 'green' | 'yellow' | 'red';
  label: string;
  shortLabel: string;
  buttonToneClass: string;
  headerToneClass: string;
  textToneClass: string;
}

export const SIGNAL_META: Record<SignalLevel, SignalMeta> = {
  green: {
    id: 'green',
    group: 'green',
    label: 'Green · Welcomed',
    shortLabel: 'Green',
    buttonToneClass: 'text-[#1E5E3A] border-[#96C9AB] bg-[#E8F5EE]',
    headerToneClass: 'text-[#1E5E3A] border-[#96C9AB] bg-[#E8F5EE]',
    textToneClass: 'text-[#1E5E3A]',
  },
  yellow: {
    id: 'yellow',
    group: 'yellow',
    label: 'Yellow · Guarded Hold',
    shortLabel: 'Yellow',
    buttonToneClass: 'text-[#7C4A0C] border-[#E0BC80] bg-[#FDF4E3]',
    headerToneClass: 'text-[#7C4A0C] border-[#E0BC80] bg-[#FDF4E3]',
    textToneClass: 'text-[#7C4A0C]',
  },
  red1: {
    id: 'red1',
    group: 'red',
    label: 'Red Lv 1 · Small Insult',
    shortLabel: 'Red 1',
    buttonToneClass: 'text-[#8C3B14] border-[#E5B091] bg-[#FCEEE6]',
    headerToneClass: 'text-[#8C3B14] border-[#E5B091] bg-[#FCEEE6]',
    textToneClass: 'text-[#8C3B14]',
  },
  red2: {
    id: 'red2',
    group: 'red',
    label: 'Red Lv 2 · Law Breach',
    shortLabel: 'Red 2',
    buttonToneClass: 'text-[#8E1F2E] border-[#E09BA5] bg-[#FCEBEE]',
    headerToneClass: 'text-[#8E1F2E] border-[#E09BA5] bg-[#FCEBEE]',
    textToneClass: 'text-[#8E1F2E]',
  },
  red3: {
    id: 'red3',
    group: 'red',
    label: 'Red Lv 3 · Hostile / Curse',
    shortLabel: 'Red 3',
    buttonToneClass: 'text-[#FAF8F5] border-[#7D1D2B] bg-[#7D1D2B]',
    headerToneClass: 'text-[#FAF8F5] border-[#7D1D2B] bg-[#7D1D2B]',
    textToneClass: 'text-[#7D1D2B]',
  },
};

export const SIGNAL_ORDER: SignalLevel[] = ['green', 'yellow', 'red1', 'red2', 'red3'];

const UNIVERSAL_MEANINGS = {
  green:
    'Hospitality extended. Outsiders are admitted inside the firelight, granted fair trade or truthful warnings, and sheltered from Barovian hazards while they uphold camp law.',
  yellow:
    'Default wary posture toward strangers. The caravan keeps polite distance, conceals true cargo and intentions, and quietly evaluates the party before committing.',
  red:
    'Hospitality revoked. Vistani rarely waste lives in sloppy brawls — they escalate cleanly from pointed humiliation and road bans to expulsion, warning paaterns, and bloodline curses.',
};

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
}: StandingSignalLegendProps) {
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
            ? 'border-[#6E2B3A] bg-[#FFFFFF]'
            : 'border-[#DCD8CE] bg-[#FFFFFF]'
        }`}
      >
        <div
          className={`px-4 py-2.5 rounded-t-[7px] border-b flex items-center justify-between gap-3 ${meta.headerToneClass}`}
        >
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
          <div>
            <span className="font-medium text-[#646770]">Trigger: </span>
            <span className="text-[#3C3F47]">{data.trigger}</span>
          </div>
          <div>
            <span className="font-medium text-[#646770]">Behavioral Shift: </span>
            <span className="text-[#2D3038]">{data.campReaction}</span>
          </div>
          <div>
            <span className="font-medium text-[#6E2B3A]">Table Effect: </span>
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
              ? `Active Tribe: ${targetTribe.name} · ${targetTribe.tasque} Tasque`
              : `Viewing Tribe: ${targetTribe.name} · ${targetTribe.tasque} Tasque`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePin}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#CCC7BB] bg-[#FFFFFF] text-[#3C3F47] hover:text-[#2D3038] hover:border-[#9E998E] transition-colors whitespace-nowrap"
            title={
              isPinned
                ? 'Switch to centered modal view'
                : 'Pin legend beside workspace while switching camps'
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

      {/* Active Tribe Standing Summary & Selector (when on overview) */}
      <div className="px-5 py-3 border-b border-[#DCD8CE] bg-[#FFFFFF] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="text-xs">
          <span className="text-[#646770]">Current Standing ({targetTribe.name}): </span>
          <span className={`font-semibold ${currentMeta.textToneClass}`}>
            {currentMeta.label}
          </span>
        </div>

        {!activeTribe && (
          <label className="flex items-center gap-2 text-xs text-[#5A5D66]">
            <span>Inspect tribe:</span>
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

      {/* Scrollable Legend Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* GREEN SECTION */}
        <section className="space-y-2.5">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#1E5E3A]">
              Green — Welcomed Hospitality
            </h3>
            <p className="text-xs text-[#52555E] leading-relaxed">
              {UNIVERSAL_MEANINGS.green}
            </p>
          </div>
          {renderTierDetails('green', 'Earned Boon', targetTribe.signals.boon)}
        </section>

        {/* YELLOW SECTION */}
        <section className="space-y-2.5 pt-4 border-t border-[#DFDBD2]">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#7C4A0C]">
              Yellow — Guarded Hold
            </h3>
            <p className="text-xs text-[#52555E] leading-relaxed">
              {UNIVERSAL_MEANINGS.yellow}
            </p>
          </div>
          {renderTierDetails('yellow')}
        </section>

        {/* RED SECTION (Levels 1–3) */}
        <section className="space-y-3 pt-4 border-t border-[#DFDBD2]">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#8E1F2E]">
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
      </div>
    </div>
  );

  // Desktop Pinned Side Rail Mode
  if (isPinned) {
    return (
      <>
        {/* Desktop docked persistent panel */}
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
