import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookMarked,
  BookOpen,
  Clock,
  Compass,
  FileText,
  Flame,
  Globe,
  Pin,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BOOK_CHAPTERS,
  BOOK_METADATA,
  CUSTOMS_AND_POWERS,
  DAILY_LIFE_ROUTINE,
  PATTERNA_GLOSSARY,
  TASQUE_CODEX,
  TRIBE_CODEX,
} from '../data/vanRichtenCodex';
import type { DossierCategory, DossierNoteRecord } from '../lib/firebase';
import { DOSSIER_LIMITS } from '../lib/firebase';
import type { TribeId } from '../types/vistani';
import type { VanRichtenDeepLink } from '../data/vanRichtenRefs';
import { LiveLoreResearchPanel } from './LiveLoreResearchPanel';
import { SrdQuickLookupPanel } from './SrdQuickLookupPanel';

type CodexTab = 'tasques' | 'daily-life' | 'customs' | 'book' | 'live-research' | 'srd' | 'dossiers';

interface VistaniCodexViewProps {
  onSelectTribe: (tribeId: TribeId) => void;
  onOpenCamp3D: (tribeId?: TribeId) => void;
  deepLink?: (VanRichtenDeepLink & { nonce: number }) | null;
  dossiers: DossierNoteRecord[];
  isSignedIn: boolean;
  onSignIn: () => void;
  onCreateDossier: (input: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
    pinned?: boolean;
  }) => Promise<void>;
  onTogglePinDossier: (noteId: string, nextPinned: boolean) => Promise<void>;
  onDeleteDossier: (noteId: string) => Promise<void>;
}

const CATEGORY_LABELS: Record<DossierCategory, string> = {
  tasque: 'Tasque Study',
  tribe: 'Tribe Profile',
  'daily-life': 'Daily Life',
  customs: 'Customs & Law',
  curses: 'Curses & Sight',
  general: 'Campaign Note',
};

const POWER_CATEGORY_STYLES: Record<
  'law' | 'curse' | 'ability' | 'vulnerability',
  { label: string; border: string; bg: string; text: string }
> = {
  law: {
    label: 'Law & Social Order',
    border: 'border-[#C8BFA8]',
    bg: 'bg-[#F6F3EB]',
    text: 'text-[#5A4B2E]',
  },
  curse: {
    label: 'Curses & Evil Eye',
    border: 'border-[#D5B4BC]',
    bg: 'bg-[#F8ECEE]',
    text: 'text-[#6E2B3A]',
  },
  ability: {
    label: 'Salient Gift',
    border: 'border-[#B9C9C0]',
    bg: 'bg-[#EDF4F0]',
    text: 'text-[#2D5A43]',
  },
  vulnerability: {
    label: 'Bloodline Frailty',
    border: 'border-[#D8C2A8]',
    bg: 'bg-[#FAF2E8]',
    text: 'text-[#7A4A1D]',
  },
};

export function VistaniCodexView({
  onSelectTribe,
  onOpenCamp3D,
  deepLink,
  dossiers,
  isSignedIn,
  onSignIn,
  onCreateDossier,
  onTogglePinDossier,
  onDeleteDossier,
}: VistaniCodexViewProps) {
  const [activeTab, setActiveTab] = useState<CodexTab>('tasques');
  const [tasqueFilter, setTasqueFilter] = useState<'all' | 'Kaldresh' | 'Boem' | 'Manusa' | 'Exile / Outlier'>('all');
  const [powerFilter, setPowerFilter] = useState<'all' | 'law' | 'curse' | 'ability' | 'vulnerability'>('all');
  const [selectedStageId, setSelectedStageId] = useState<string>(DAILY_LIFE_ROUTINE[3].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkToast, setBookmarkToast] = useState<string | null>(null);

  useEffect(() => {
    if (!deepLink) return;
    setActiveTab(deepLink.tab);
    setTasqueFilter(deepLink.tasqueFilter ?? 'all');
    setPowerFilter(deepLink.powerFilter ?? 'all');
    if (deepLink.stageId) {
      setSelectedStageId(deepLink.stageId);
    }
    setSearchQuery(deepLink.searchHint ?? '');
  }, [deepLink]);

  // Dossier Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<DossierCategory>('tribe');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftChapter, setDraftChapter] = useState('Ch. III: The Tribes');
  const [draftBody, setDraftBody] = useState('');
  const [savingDossier, setSavingDossier] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTribes = useMemo(() => {
    return TRIBE_CODEX.filter((t) => {
      if (tasqueFilter !== 'all' && t.tasque !== tasqueFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = `${t.name} ${t.tasque} ${t.epithet} ${t.dailyCraft} ${t.socialRole} ${t.vardoStyle} ${t.salientGifts.join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [tasqueFilter, normalizedQuery]);

  const filteredPowers = useMemo(() => {
    return CUSTOMS_AND_POWERS.filter((item) => {
      if (powerFilter !== 'all' && item.category !== powerFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = `${item.title} ${item.chapterRef} ${item.summary} ${item.mechanicsAndRules.join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [powerFilter, normalizedQuery]);

  const filteredGlossary = useMemo(() => {
    if (!normalizedQuery) return PATTERNA_GLOSSARY;
    return PATTERNA_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(normalizedQuery) ||
        g.meaning.toLowerCase().includes(normalizedQuery) ||
        g.chapterRef.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const sortedDossiers = useMemo(() => {
    const filtered = normalizedQuery
      ? dossiers.filter((d) =>
          `${d.title} ${d.subjectTag} ${d.chapterRef} ${d.body}`.toLowerCase().includes(normalizedQuery),
        )
      : dossiers;
    return [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAtMs - a.updatedAtMs;
    });
  }, [dossiers, normalizedQuery]);

  const activeDailyStage =
    DAILY_LIFE_ROUTINE.find((s) => s.id === selectedStageId) ?? DAILY_LIFE_ROUTINE[0];

  const handleQuickBookmark = async (payload: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
  }) => {
    setSavingDossier(true);
    try {
      await onCreateDossier({ ...payload, pinned: false });
      setBookmarkToast(`Saved "${payload.title}" to Field Dossiers`);
      window.setTimeout(() => setBookmarkToast(null), 2600);
    } finally {
      setSavingDossier(false);
    }
  };

  const handleSubmitDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    setSavingDossier(true);
    try {
      await onCreateDossier({
        title: draftTitle.trim(),
        category: draftCategory,
        subjectTag: draftSubject.trim() || 'Vistani Study',
        chapterRef: draftChapter.trim() || "Van Richten's Guide to the Vistani",
        body: draftBody.trim(),
        pinned: false,
      });
      setDraftTitle('');
      setDraftSubject('');
      setDraftBody('');
      setComposerOpen(false);
    } finally {
      setSavingDossier(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 space-y-8">
      {/* Editorial Monograph Header */}
      <section className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 lg:p-8 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <p className="text-xs font-mono tracking-wide uppercase text-[#6E2B3A]">
              {BOOK_METADATA.productCode} · {BOOK_METADATA.year} · {BOOK_METADATA.author}
            </p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#2D3038]">
              {BOOK_METADATA.title}
            </h1>
            <p className="text-sm leading-relaxed text-[#4B4E57]">
              {BOOK_METADATA.framing}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenCamp3D()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#2D3038] text-[#FAF8F5] hover:bg-[#3F434F] transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              Inspect 3D Camp
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('dossiers');
                setComposerOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New Field Dossier
            </button>
          </div>
        </div>

        {/* Navigation Tabs & Search */}
        <div className="pt-4 border-t border-[#E6E2D8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Van Richten Codex sections">
            {[
              { id: 'tasques' as CodexTab, label: 'Tasques & Tribes', icon: Users },
              { id: 'daily-life' as CodexTab, label: 'Daily Life & Routine', icon: Clock },
              { id: 'customs' as CodexTab, label: 'Laws, Curses & Sight', icon: ShieldAlert },
              { id: 'book' as CodexTab, label: 'Chapters & Patterna', icon: BookOpen },
              { id: 'live-research' as CodexTab, label: 'Live Lore Search', icon: Globe },
              { id: 'srd' as CodexTab, label: '5e SRD Lookup', icon: BookMarked },
              { id: 'dossiers' as CodexTab, label: `Field Dossiers (${dossiers.length})`, icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-colors border ${
                    active
                      ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                      : 'bg-[#F4F3EF] border-[#DFDBD2] text-[#4B4E57] hover:bg-[#ECEAE3] hover:text-[#2D3038]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-[#666870] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tribes, terms, rituals..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F3EF] border border-[#D6D2C7] rounded-md text-[#2D3038] placeholder:text-[#767880] focus:outline-none focus:border-[#6E2B3A]"
            />
          </div>
        </div>

        {bookmarkToast && (
          <div className="px-4 py-2.5 rounded-md bg-[#EDF4F0] border border-[#B9C9C0] text-xs font-medium text-[#2D5A43] flex items-center justify-between">
            <span>{bookmarkToast}</span>
            <button
              type="button"
              onClick={() => setActiveTab('dossiers')}
              className="underline hover:text-[#2D3038]"
            >
              View Dossiers
            </button>
          </div>
        )}
      </section>

      {/* TAB 1: TASQUES & TRIBES */}
      {activeTab === 'tasques' && (
        <div className="space-y-8">
          {/* The Three Grand Tasques */}
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                  The Three Grand Tasques
                </h2>
                <p className="text-xs text-[#646770]">
                  Endogamous cultural and occupational branches defined in Chapter III of Van Richten&apos;s Guide to the Vistani.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {TASQUE_CODEX.map((tasque) => (
                <article
                  key={tasque.id}
                  className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono text-[#6E2B3A]">{tasque.chapterRef}</p>
                        <h3 className="font-display text-xl font-semibold text-[#2D3038] mt-0.5">
                          {tasque.name}
                        </h3>
                        <p className="text-xs font-medium text-[#5A5D66]">{tasque.epithet}</p>
                      </div>
                      <button
                        type="button"
                        disabled={savingDossier}
                        onClick={() =>
                          void handleQuickBookmark({
                            title: `${tasque.name} — ${tasque.epithet}`,
                            category: 'tasque',
                            subjectTag: tasque.name,
                            chapterRef: tasque.chapterRef,
                            body: `${tasque.worldview}\n\nPhilosophy of Time: ${tasque.timePhilosophy}\n\nCamp Signature: ${tasque.campSignature}\n\nGiorgio Stance: ${tasque.giorgioStance}`,
                          })
                        }
                        title="Save to Field Dossiers"
                        className="p-1.5 rounded-md border border-[#DFDBD2] text-[#5A5D66] hover:text-[#6E2B3A] hover:border-[#B97A88] transition-colors shrink-0"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed text-[#3C3F47]">{tasque.worldview}</p>

                    <div className="space-y-2 pt-2 border-t border-[#ECEAE3] text-xs">
                      <div>
                        <span className="font-semibold text-[#2D3038]">View of Time: </span>
                        <span className="text-[#4B4E57]">{tasque.timePhilosophy}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#2D3038]">Camp Signature: </span>
                        <span className="text-[#4B4E57]">{tasque.campSignature}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#2D3038]">Toward Giorgios: </span>
                        <span className="text-[#4B4E57]">{tasque.giorgioStance}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#2D3038]">Bloodline Rule: </span>
                        <span className="text-[#4B4E57]">{tasque.intermarriageRule}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#ECEAE3]">
                    <blockquote className="text-xs italic text-[#5A5D66] border-l-2 border-[#6E2B3A] pl-3">
                      {tasque.vanRichtenQuote}
                    </blockquote>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {tasque.tribes.map((tid, idx) => (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => onSelectTribe(tid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#F4F3EF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
                        >
                          {tasque.tribeLabels[idx]}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* All 7 Tribes + Mortu & Giomorgo */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                  Tribes, Exiles & Bloodline Groups
                </h2>
                <p className="text-xs text-[#646770]">
                  All seven canonical tribes alongside Mortu outcasts and Giomorgo half-Vistani.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'Kaldresh', 'Boem', 'Manusa', 'Exile / Outlier'] as const).map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setTasqueFilter(group)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                      tasqueFilter === group
                        ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                        : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#4B4E57] hover:text-[#2D3038]'
                    }`}
                  >
                    {group === 'all' ? 'All Groups (9)' : group}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTribes.map((tribe) => (
                <article
                  key={tribe.id}
                  className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#6E2B3A]">
                        <span>{tribe.tasque}</span>
                        <span>·</span>
                        <span className="text-[#646770]">{tribe.chapterRef}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#2D3038] mt-0.5">
                        {tribe.name}
                      </h3>
                      <p className="text-xs text-[#5A5D66]">{tribe.epithet}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={savingDossier}
                        onClick={() =>
                          void handleQuickBookmark({
                            title: `${tribe.name} (${tribe.tasque})`,
                            category: 'tribe',
                            subjectTag: tribe.name,
                            chapterRef: tribe.chapterRef,
                            body: `Daily Craft: ${tribe.dailyCraft}\n\nVardo Style: ${tribe.vardoStyle}\n\nSocial Role: ${tribe.socialRole}\n\nSalient Gifts:\n- ${tribe.salientGifts.join('\n- ')}\n\nDM Hook: ${tribe.dmHook}`,
                          })
                        }
                        title="Bookmark to Field Dossiers"
                        className="p-1.5 rounded-md border border-[#DFDBD2] text-[#5A5D66] hover:text-[#6E2B3A] hover:border-[#B97A88]"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      {tribe.linkedTribeId && (
                        <button
                          type="button"
                          onClick={() => onSelectTribe(tribe.linkedTribeId!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#F4F3EF] border border-[#D6D2C7] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
                        >
                          Camp
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 text-xs">
                    <div className="bg-[#F7F6F2] border border-[#E6E2D8] rounded-md p-3 space-y-1">
                      <p className="font-semibold text-[#2D3038]">Daily Craft & Livelihood</p>
                      <p className="text-[#4B4E57] leading-relaxed">{tribe.dailyCraft}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[#2D3038]">Vardo Architecture & Camp Sightlines</p>
                      <p className="text-[#4B4E57] leading-relaxed">{tribe.vardoStyle} {tribe.campPresence}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[#2D3038]">Role Among the Vistani</p>
                      <p className="text-[#4B4E57] leading-relaxed">{tribe.socialRole}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#ECEAE3] text-xs">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-[#2D5A43]">Salient Gifts</p>
                      <ul className="space-y-1 text-[#4B4E57] list-disc pl-4">
                        {tribe.salientGifts.map((gift) => (
                          <li key={gift}>{gift}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-[#6E2B3A]">Taboos & Quirks</p>
                      <ul className="space-y-1 text-[#4B4E57] list-disc pl-4">
                        {tribe.taboosAndQuirks.map((taboo) => (
                          <li key={taboo}>{taboo}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#ECEAE3] flex items-start justify-between gap-3 text-xs">
                    <p className="text-[#4B4E57]">
                      <span className="font-semibold text-[#2D3038]">Table Hook: </span>
                      {tribe.dmHook}
                    </p>
                    {tribe.linkedTribeId && (
                      <button
                        type="button"
                        onClick={() => onOpenCamp3D(tribe.linkedTribeId)}
                        className="text-[11px] font-medium text-[#6E2B3A] hover:underline shrink-0"
                      >
                        3D Camp
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: DAILY LIFE & CAMP ROUTINE */}
      {activeTab === 'daily-life' && (
        <section className="space-y-6">
          <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                A Day Along the Endless Road
              </h2>
              <p className="text-xs text-[#646770] mt-1">
                From Chapter II (Vistani Life) and Chapter V (Lunacy & Static Burn): select an hour to inspect camp rhythm, open-flame cooking, trail paaterns, and tasque duties.
              </p>
            </div>

            {/* Interactive Hour Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {DAILY_LIFE_ROUTINE.map((stage) => {
                const active = stage.id === activeDailyStage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSelectedStageId(stage.id)}
                    className={`text-left p-3 rounded-md border transition-colors ${
                      active
                        ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                        : 'bg-[#F4F3EF] border-[#DFDBD2] text-[#4B4E57] hover:bg-[#ECEAE3]'
                    }`}
                  >
                    <span className="block text-[11px] font-mono opacity-80">{stage.timeLabel}</span>
                    <span className="block text-xs font-semibold mt-1 leading-snug">
                      {stage.phaseTitle.split('&')[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Deep Dive */}
            <div className="bg-[#F7F6F2] border border-[#DFDBD2] rounded-lg p-5 lg:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[#6E2B3A]">
                    {activeDailyStage.timeLabel} · {activeDailyStage.chapterRef}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#2D3038] mt-0.5">
                    {activeDailyStage.phaseTitle}
                  </h3>
                  <p className="text-xs italic text-[#5A5D66] mt-1.5">
                    Sensory Cue: {activeDailyStage.sensoryCue}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingDossier}
                  onClick={() =>
                    void handleQuickBookmark({
                      title: `Daily Routine: ${activeDailyStage.phaseTitle}`,
                      category: 'daily-life',
                      subjectTag: activeDailyStage.timeLabel,
                      chapterRef: activeDailyStage.chapterRef,
                      body: `Sensory Cue: ${activeDailyStage.sensoryCue}\n\nCamp Activities:\n- ${activeDailyStage.campActivities.join('\n- ')}\n\nGiorgio Risk: ${activeDailyStage.giorgioRisk}`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Save Note
                </button>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#2D3038]">
                  Camp Activities & Customs
                </h4>
                <ul className="space-y-2 text-sm text-[#3C3F47] list-disc pl-5">
                  {activeDailyStage.campActivities.map((act) => (
                    <li key={act} className="leading-relaxed">
                      {act}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-md p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[#2D5A43]">Kaldresh Duties</p>
                  <p className="text-xs text-[#4B4E57] leading-relaxed">
                    {activeDailyStage.tasqueDuties.kaldresh}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-md p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[#6E2B3A]">Boem Duties</p>
                  <p className="text-xs text-[#4B4E57] leading-relaxed">
                    {activeDailyStage.tasqueDuties.boem}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-md p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[#3C4668]">Manusa Duties</p>
                  <p className="text-xs text-[#4B4E57] leading-relaxed">
                    {activeDailyStage.tasqueDuties.manusa}
                  </p>
                </div>
              </div>

              <div className="bg-[#F8ECEE] border border-[#D9B6BF] rounded-md p-3.5 text-xs text-[#592330] flex items-start gap-2.5">
                <Flame className="w-4 h-4 shrink-0 mt-0.5 text-[#6E2B3A]" />
                <div>
                  <span className="font-semibold">Giorgio Arrival Risk: </span>
                  {activeDailyStage.giorgioRisk}
                </div>
              </div>
            </div>
          </div>

          {/* Complete 6-Phase Quick Comparison Table */}
          <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b border-[#E6E2D8] bg-[#F7F6F2]">
              <h3 className="font-display text-lg font-semibold text-[#2D3038]">
                DM Quick-Reference Camp Clock
              </h3>
            </div>
            <div className="divide-y divide-[#ECEAE3]">
              {DAILY_LIFE_ROUTINE.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className="w-full text-left px-5 py-3.5 hover:bg-[#FAF9F6] transition-colors grid grid-cols-1 md:grid-cols-12 gap-2 items-start"
                >
                  <span className="md:col-span-2 text-xs font-mono font-medium text-[#6E2B3A]">
                    {stage.timeLabel}
                  </span>
                  <span className="md:col-span-3 text-xs font-semibold text-[#2D3038]">
                    {stage.phaseTitle}
                  </span>
                  <span className="md:col-span-7 text-xs text-[#4B4E57]">
                    {stage.sensoryCue}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: LAWS, CURSES & SALIENT POWERS */}
      {activeTab === 'customs' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                Vistani Law, Curses & Salient Traits
              </h2>
              <p className="text-xs text-[#646770]">
                Chapters II, IV & V: dual leadership, Prastona justice, five curse archetypes, the Evil Eye, Prescient Sight, Lunacy, and Static Burn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Topics' },
                  { id: 'law', label: 'Laws' },
                  { id: 'curse', label: 'Curses' },
                  { id: 'ability', label: 'Gifts' },
                  { id: 'vulnerability', label: 'Frailties' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPowerFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    powerFilter === f.id
                      ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                      : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#4B4E57] hover:text-[#2D3038]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPowers.map((item) => {
              const tone = POWER_CATEGORY_STYLES[item.category];
              return (
                <article
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-5 space-y-3.5 shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span
                          className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${tone.bg} ${tone.border} ${tone.text}`}
                        >
                          {tone.label}
                        </span>
                        <h3 className="font-display text-xl font-semibold text-[#2D3038]">
                          {item.title}
                        </h3>
                        <p className="text-[11px] font-mono text-[#646770]">{item.chapterRef}</p>
                      </div>
                      <button
                        type="button"
                        disabled={savingDossier}
                        onClick={() =>
                          void handleQuickBookmark({
                            title: item.title,
                            category: item.category === 'curse' ? 'curses' : 'customs',
                            subjectTag: tone.label,
                            chapterRef: item.chapterRef,
                            body: `${item.summary}\n\nKey Rules:\n- ${item.mechanicsAndRules.join('\n- ')}\n\nCounterplay / Escape: ${item.counterplayOrEscape}`,
                          })
                        }
                        title="Save to Field Dossiers"
                        className="p-1.5 rounded-md border border-[#DFDBD2] text-[#5A5D66] hover:text-[#6E2B3A] hover:border-[#B97A88] shrink-0"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed text-[#3C3F47]">{item.summary}</p>

                    <ul className="space-y-1.5 text-xs text-[#4B4E57] list-disc pl-4">
                      {item.mechanicsAndRules.map((rule) => (
                        <li key={rule} className="leading-relaxed">
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#ECEAE3] text-xs text-[#4B4E57]">
                    <span className="font-semibold text-[#2D3038]">DM Resolution / Counterplay: </span>
                    {item.counterplayOrEscape}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: BOOK CHAPTERS & PATTERNA GLOSSARY */}
      {activeTab === 'book' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                Complete Chapter Index
              </h2>
              <p className="text-xs text-[#646770]">
                Structural map of Van Richten&apos;s Guide to the Vistani (TSR #9496, 1995).
              </p>
            </div>
            <div className="space-y-3.5">
              {BOOK_CHAPTERS.map((chap) => (
                <article
                  key={chap.id}
                  className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-5 space-y-2.5 shadow-xs"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs font-mono font-semibold text-[#6E2B3A]">
                      {chap.chapterNumber}
                    </span>
                    <span className="text-[11px] text-[#646770]">{chap.subtitle}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#2D3038]">{chap.title}</h3>
                  <p className="text-xs leading-relaxed text-[#4B4E57]">{chap.vanRichtenNote}</p>
                  <ul className="space-y-1 text-xs text-[#3C3F47] list-disc pl-4 pt-1">
                    {chap.keyTopics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                  <p className="text-xs pt-2 border-t border-[#ECEAE3] text-[#4B4E57]">
                    <span className="font-semibold text-[#2D3038]">At the Table: </span>
                    {chap.dmUse}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                Patterna Glossary
              </h2>
              <p className="text-xs text-[#646770]">
                Essential Vistani terms for dialogue, trail notes, and lore lookup.
              </p>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg divide-y divide-[#ECEAE3] shadow-xs">
              {filteredGlossary.map((entry) => (
                <div key={entry.term} className="p-4 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-base font-semibold text-[#2D3038]">
                        {entry.term}
                      </span>
                      <span className="text-[11px] font-mono text-[#6E2B3A]">
                        ({entry.pronunciation})
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#646770] shrink-0">
                      {entry.chapterRef}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4B4E57]">{entry.meaning}</p>
                </div>
              ))}
              {filteredGlossary.length === 0 && (
                <p className="p-5 text-xs text-[#646770]">
                  No Patterna glossary terms match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: LIVE SEARCH-GROUNDED LORE RESEARCH */}
      {activeTab === 'live-research' && (
        <LiveLoreResearchPanel onSaveToDossier={handleQuickBookmark} />
      )}

      {/* TAB 6: LIVE OPEN 5e SRD LOOKUP */}
      {activeTab === 'srd' && (
        <SrdQuickLookupPanel onSaveToDossier={handleQuickBookmark} />
      )}

      {/* TAB 7: FIELD RESEARCH DOSSIERS (CLOUD-SYNCED) */}
      {activeTab === 'dossiers' && (
        <section className="space-y-5">
          <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
                DM Field Research Dossiers
              </h2>
              <p className="text-xs text-[#5A5D66]">
                {isSignedIn
                  ? 'Your field dossiers and bookmarked Van Richten excerpts are saved to your personal archive.'
                  : 'Sign in with Google to keep your field dossiers and camp notes synced across sessions and devices.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F4F3EF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Sign In to Sync
                </button>
              )}
              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {composerOpen ? 'Close Composer' : 'Add Dossier'}
              </button>
            </div>
          </div>

          {composerOpen && (
            <form
              onSubmit={(e) => void handleSubmitDossier(e)}
              className="bg-[#FFFFFF] border border-[#B97A88] rounded-lg p-5 space-y-4 shadow-xs"
            >
              <h3 className="font-display text-lg font-semibold text-[#2D3038]">
                Record New Van Richten Research Note
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs font-medium text-[#3C3F47]">Title</label>
                  <input
                    type="text"
                    required
                    maxLength={DOSSIER_LIMITS.titleMax}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g., Zarovan Tarokka Reading at Tser Pool"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#3C3F47]">Category</label>
                  <select
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value as DossierCategory)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#3C3F47]">
                    Subject (Tasque / Tribe / Custom)
                  </label>
                  <input
                    type="text"
                    maxLength={DOSSIER_LIMITS.subjectTagMax}
                    value={draftSubject}
                    onChange={(e) => setDraftSubject(e.target.value)}
                    placeholder="e.g., Kaldresh · Kamii"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs font-medium text-[#3C3F47]">
                    Book Citation / Chapter Reference
                  </label>
                  <input
                    type="text"
                    maxLength={DOSSIER_LIMITS.chapterRefMax}
                    value={draftChapter}
                    onChange={(e) => setDraftChapter(e.target.value)}
                    placeholder="e.g., Ch. IV: Curses and the Evil Eye"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#3C3F47]">
                  Field Notes & Campaign Findings
                </label>
                <textarea
                  required
                  rows={5}
                  maxLength={DOSSIER_LIMITS.bodyMax}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="Document camp observations, curse escape clauses, paatern sightings, or Barovia plot links..."
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A] leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] text-[#4B4E57] hover:text-[#2D3038]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDossier}
                  className="px-4 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-50"
                >
                  {savingDossier ? 'Saving...' : 'Save Dossier'}
                </button>
              </div>
            </form>
          )}

          {sortedDossiers.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-[#2D3038]">
                No Field Dossiers Recorded Yet
              </p>
              <p className="text-xs text-[#646770] max-w-md mx-auto">
                Click the bookmark icon on any Tasque, Tribe, Daily Routine, or Curse entry to archive it here—or compose your own Barovian campaign dossier above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedDossiers.map((dossier) => (
                <article
                  key={dossier.id}
                  className={`bg-[#FFFFFF] border rounded-lg p-5 space-y-3 shadow-xs ${
                    dossier.pinned ? 'border-[#B97A88]' : 'border-[#D6D2C7]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#6E2B3A]">
                        <span>{CATEGORY_LABELS[dossier.category] ?? 'Note'}</span>
                        {dossier.subjectTag && (
                          <>
                            <span>·</span>
                            <span className="text-[#4B4E57]">{dossier.subjectTag}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#2D3038] mt-0.5 break-words">
                        {dossier.title}
                      </h3>
                      {dossier.chapterRef && (
                        <p className="text-[11px] text-[#646770]">{dossier.chapterRef}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onTogglePinDossier(dossier.id, !dossier.pinned)}
                        title={dossier.pinned ? 'Unpin dossier' : 'Pin dossier'}
                        className={`p-1.5 rounded-md border transition-colors ${
                          dossier.pinned
                            ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                            : 'border-[#DFDBD2] text-[#646770] hover:text-[#2D3038]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteDossier(dossier.id)}
                        title="Delete dossier"
                        className="p-1.5 rounded-md border border-[#DFDBD2] text-[#646770] hover:text-[#962D3E] hover:border-[#D5B4BC]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#3C3F47] whitespace-pre-line">
                    {dossier.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
