import { ArrowUpRight, BookOpen, Library } from 'lucide-react';
import {
  getContextualGuideRefs,
  getVanRichtenRef,
  type VanRichtenDeepLink,
} from '../data/vanRichtenRefs';
import type { TribeId } from '../types/vistani';

interface VanRichtenBottomBarProps {
  activeTribeId: TribeId | null;
  activeView: string;
  onOpenGuideRef: (refId: string) => void;
  onOpenCodex: (target?: VanRichtenDeepLink) => void;
}

export function VanRichtenBottomBar({
  activeTribeId,
  activeView,
  onOpenGuideRef,
  onOpenCodex,
}: VanRichtenBottomBarProps) {
  const refIds = getContextualGuideRefs(activeTribeId, activeView);
  const refs = refIds
    .map((id) => getVanRichtenRef(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <section
      aria-label="Van Richten's Guide to the Vistani linked reference"
      className="border-t border-[#D6D2C7] bg-[#ECEAE3] px-6 lg:px-10 py-6"
    >
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#6E2B3A] shrink-0" />
            <h2 className="font-display text-base font-semibold text-[#2D3038]">
              Van Richten&apos;s Guide to the Vistani · Linked References
            </h2>
          </div>
          <p className="text-xs text-[#5A5D66]">
            Select any related topic below—or any Van Richten badge inside the camp console—to pop up the canonical excerpt with a direct jump into the full Codex.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {refs.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpenGuideRef(entry.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#CFCAC0] bg-[#FFFFFF] text-[#333640] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
              >
                <span>{entry.title.split('(')[0].trim()}</span>
                <span className="text-[10px] font-mono text-[#767880]">{entry.badge}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenCodex({ tab: 'tasques' })}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          <Library className="w-3.5 h-3.5" />
          Open Full Codex
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
