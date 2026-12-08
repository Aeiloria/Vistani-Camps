import { useEffect } from 'react';
import { ArrowUpRight, BookOpen, Library, X } from 'lucide-react';
import {
  getVanRichtenRef,
  type VanRichtenDeepLink,
  type VanRichtenRefEntry,
} from '../data/vanRichtenRefs';

interface VanRichtenGuidePopupProps {
  refId: string | null;
  onClose: () => void;
  onSelectRelated: (nextRefId: string) => void;
  onOpenCodex: (target: VanRichtenDeepLink) => void;
}

export function VanRichtenGuidePopup({
  refId,
  onClose,
  onSelectRelated,
  onOpenCodex,
}: VanRichtenGuidePopupProps) {
  useEffect(() => {
    if (!refId) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [refId, onClose]);

  if (!refId) return null;
  const entry: VanRichtenRefEntry | null = getVanRichtenRef(refId);
  if (!entry) return null;

  const relatedEntries = entry.relatedIds
    .map((id) => getVanRichtenRef(id))
    .filter((item): item is VanRichtenRefEntry => item !== null && item.id !== entry.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#313744]/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vr-guide-popup-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[86vh] overflow-y-auto bg-[#FAF9F6] border border-[#C9C4B8] rounded-xl shadow-lg flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#ECEAE3] border-b border-[#D6D2C7] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6E2B3A]">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                Van Richten&apos;s Guide to the Vistani
              </span>
              <span>·</span>
              <span className="text-[#5A5D66]">{entry.chapterRef}</span>
            </div>
            <h2
              id="vr-guide-popup-title"
              className="font-display text-2xl font-semibold text-[#2D3038] leading-tight"
            >
              {entry.title}
            </h2>
            <p className="text-xs text-[#5A5D66]">{entry.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Van Richten's Guide reference"
            className="p-1.5 rounded-md text-[#5A5D66] hover:text-[#2D3038] hover:bg-[#DFDBD2] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-sm text-[#333640]">
          <p className="leading-relaxed">{entry.description}</p>

          {entry.highlights.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-lg p-4 space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wide text-[#6E2B3A]">
                Key Lore &amp; Table Rules
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#3C3F47] list-disc pl-4">
                {entry.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {entry.dmNote && (
            <div className="bg-[#F8ECEE] border border-[#DFC0C8] rounded-lg p-3.5 text-xs leading-relaxed text-[#592330]">
              <span className="font-semibold">Van Richten&apos;s Field Note: </span>
              {entry.dmNote}
            </div>
          )}

          {relatedEntries.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-medium text-[#646770]">
                Linked Entries in Van Richten&apos;s Guide
              </p>
              <div className="flex flex-wrap gap-1.5">
                {relatedEntries.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel.id)}
                    className="px-2.5 py-1 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
                  >
                    {rel.title.split('(')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#ECEAE3] border-t border-[#D6D2C7] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium rounded-md border border-[#C9C4B8] bg-[#FFFFFF] text-[#4B4E57] hover:text-[#2D3038] transition-colors"
          >
            Back to Workspace
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenCodex(entry.codexTarget);
              onClose();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors"
          >
            <Library className="w-3.5 h-3.5" />
            Open in Van Richten&apos;s Guide Codex
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
