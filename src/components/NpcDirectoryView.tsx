import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  LayoutGrid,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import { TRIBE_CAMPS } from '../data/vistaniData';
import { VISTANI_NPCS } from '../data/npcData';
import type { NpcCharacter, NpcRuntimeState, PerspectiveMode, TribeId } from '../types/vistani';
import { getDefaultNpcRuntimeState, NpcSheetPanel } from './NpcSheetPanel';
import {
  downloadNpcAssetPng,
  getDefaultRingForTribe,
  NpcAvatar,
  NpcPortraitArt,
  NpcTokenPreview,
  TOKEN_RING_STYLES,
} from './NpcVisuals';
import {
  PORTRAIT_GEN_STYLES,
  type CustomNpcVisual,
  type PortraitGenStyle,
  type TokenRingStyle,
} from '../utils/portraitStorage';

interface NpcDirectoryViewProps {
  npcStates: Record<string, NpcRuntimeState>;
  onUpdateNpcState: (npcId: string, next: NpcRuntimeState) => void;
  onSelectTribe: (tribeId: TribeId) => void;
  customVisuals: Record<string, CustomNpcVisual>;
  onUploadNpcPortrait: (npcId: string, file: File) => Promise<void>;
  onGenerateNpcPortrait: (npc: NpcCharacter, style: PortraitGenStyle) => Promise<void>;
  onResetNpcPortrait: (npcId: string) => Promise<void>;
  onUpdateNpcVisualPrefs: (
    npcId: string,
    prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean; trackerTag?: string },
  ) => void;
  onOpenGuideRef?: (refId: string) => void;
}

const RING_KEYS = Object.keys(TOKEN_RING_STYLES) as TokenRingStyle[];

export function NpcDirectoryView({
  npcStates,
  onUpdateNpcState,
  onSelectTribe,
  customVisuals,
  onUploadNpcPortrait,
  onGenerateNpcPortrait,
  onResetNpcPortrait,
  onUpdateNpcVisualPrefs,
  onOpenGuideRef,
}: NpcDirectoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [tribeFilter, setTribeFilter] = useState<'all' | TribeId>('all');
  const [visualFilter, setVisualFilter] = useState<'all' | 'custom' | 'default'>('all');
  const [selectedNpcId, setSelectedNpcId] = useState<string>(VISTANI_NPCS[0].id);
  const [perspective, setPerspective] = useState<PerspectiveMode>('dm');
  const [displayMode, setDisplayMode] = useState<'gallery' | 'sheets'>('gallery');
  const [activeGenStyle, setActiveGenStyle] = useState<PortraitGenStyle>('candlelit-oil');
  const [busyNpcIds, setBusyNpcIds] = useState<Record<string, boolean>>({});
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [dragOverNpcId, setDragOverNpcId] = useState<string | null>(null);
  const [downloadedNpcId, setDownloadedNpcId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const customCount = useMemo(
    () => VISTANI_NPCS.filter((n) => Boolean(customVisuals[n.id]?.imageDataUrl)).length,
    [customVisuals],
  );

  const filteredNpcs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VISTANI_NPCS.filter((npc) => {
      if (tribeFilter !== 'all' && npc.tribeId !== tribeFilter) return false;
      const hasCustom = Boolean(customVisuals[npc.id]?.imageDataUrl);
      if (visualFilter === 'custom' && !hasCustom) return false;
      if (visualFilter === 'default' && hasCustom) return false;
      if (!q) return true;
      const tribeName = TRIBE_CAMPS.find((t) => t.id === npc.tribeId)?.name.toLowerCase() ?? '';
      const trackerTag = customVisuals[npc.id]?.trackerTag?.toLowerCase() ?? '';
      return (
        npc.name.toLowerCase().includes(q) ||
        npc.role.toLowerCase().includes(q) ||
        npc.archetype.toLowerCase().includes(q) ||
        tribeName.includes(q) ||
        trackerTag.includes(q)
      );
    });
  }, [searchQuery, tribeFilter, visualFilter, customVisuals]);

  const activeNpc =
    filteredNpcs.find((n) => n.id === selectedNpcId) ?? filteredNpcs[0] ?? VISTANI_NPCS[0];
  const activeRuntime = npcStates[activeNpc.id] ?? getDefaultNpcRuntimeState(activeNpc);

  const openSheetForNpc = (npcId: string) => {
    setSelectedNpcId(npcId);
    setDisplayMode('sheets');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadForNpc = async (npcId: string, file: File | undefined) => {
    if (!file) return;
    setCardErrors((prev) => {
      const next = { ...prev };
      delete next[npcId];
      return next;
    });
    setBusyNpcIds((prev) => ({ ...prev, [npcId]: true }));
    try {
      await onUploadNpcPortrait(npcId, file);
    } catch (err) {
      setCardErrors((prev) => ({
        ...prev,
        [npcId]: err instanceof Error ? err.message : 'Upload failed.',
      }));
    } finally {
      setBusyNpcIds((prev) => ({ ...prev, [npcId]: false }));
      const input = fileInputRefs.current[npcId];
      if (input) input.value = '';
    }
  };

  const handleGenerateForNpc = async (npc: NpcCharacter) => {
    setCardErrors((prev) => {
      const next = { ...prev };
      delete next[npc.id];
      return next;
    });
    setBusyNpcIds((prev) => ({ ...prev, [npc.id]: true }));
    try {
      await onGenerateNpcPortrait(npc, activeGenStyle);
    } catch (err) {
      setCardErrors((prev) => ({
        ...prev,
        [npc.id]: err instanceof Error ? err.message : 'Could not generate portrait.',
      }));
    } finally {
      setBusyNpcIds((prev) => ({ ...prev, [npc.id]: false }));
    }
  };

  const handleBatchGenerateVisible = async () => {
    const targets = filteredNpcs.filter((npc) => !customVisuals[npc.id]?.imageDataUrl);
    if (targets.length === 0) return;
    setBatchBusy(true);
    try {
      for (const npc of targets) {
        await onGenerateNpcPortrait(npc, activeGenStyle);
      }
    } finally {
      setBatchBusy(false);
    }
  };

  const handleDownloadToken = async (npc: NpcCharacter) => {
    const visual = customVisuals[npc.id];
    const ringStyle = visual?.ringStyle ?? getDefaultRingForTribe(npc.tribeId);
    const showBanner = visual?.showNameBanner ?? true;
    await downloadNpcAssetPng(npc, 'token', ringStyle, showBanner, visual);
    setDownloadedNpcId(npc.id);
    window.setTimeout(() => {
      setDownloadedNpcId((curr) => (curr === npc.id ? null : curr));
    }, 1800);
  };

  const remainingUnstyledInFilter = filteredNpcs.filter(
    (npc) => !customVisuals[npc.id]?.imageDataUrl,
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 space-y-7 pb-16">
      {/* Header & View Switch */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCD8CE] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#6E2B3A] font-mono tabular-nums">
            {VISTANI_NPCS.length} Vistani NPCs · {customCount} Custom Portrait Tokens Saved Locally
          </p>
          <h1 className="text-4xl lg:text-5xl font-semibold text-[#2D3038] tracking-tight">
            Vistani NPC Directory
          </h1>
          <p className="text-sm text-[#5A5D66] max-w-2xl leading-relaxed">
            Upload your own artwork or generate unique gothic tabletop tokens for every Vistani NPC across all eight camps. Custom portraits sync live to character sheets, camp rosters, and interactive scenes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg bg-[#ECEAE3] p-1 border border-[#D6D2C7]">
            <button
              type="button"
              onClick={() => setDisplayMode('gallery')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                displayMode === 'gallery'
                  ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                  : 'text-[#52555E] hover:text-[#2D3038]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Token Directory
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('sheets')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                displayMode === 'sheets'
                  ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                  : 'text-[#52555E] hover:text-[#2D3038]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Character Sheets
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPerspective((prev) => (prev === 'dm' ? 'player' : 'dm'))}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              perspective === 'dm'
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:border-[#9B9890]'
            }`}
          >
            {perspective === 'dm' ? (
              <>
                <Eye className="w-4 h-4" />
                DM Reality Active
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" />
                Player View Active
              </>
            )}
          </button>
        </div>
      </section>

      {/* Token Generator Controls + Search & Tribe Filters */}
      <section className="space-y-4">
        {displayMode === 'gallery' && (
          <div className="rounded-xl border border-[#D6D2C7] bg-[#ECEAE3] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#2D3038] flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-[#6E2B3A]" />
                Unique Portrait Token Forge
              </p>
              <p className="text-xs text-[#5A5D66]">
                Pick a gothic finish and click <strong className="font-medium text-[#2D3038]">Generate</strong> on any NPC card (click again for a new seeded variant), or drag &amp; drop any image directly onto an NPC portrait.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex rounded-md bg-[#FFFFFF] p-0.5 border border-[#D6D2C7]">
                {PORTRAIT_GEN_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    title={st.description}
                    onClick={() => setActiveGenStyle(st.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      activeGenStyle === st.id
                        ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                        : 'text-[#52555E] hover:text-[#2D3038]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {remainingUnstyledInFilter > 0 && (
                <button
                  type="button"
                  disabled={batchBusy}
                  onClick={handleBatchGenerateVisible}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {batchBusy
                    ? 'Generating...'
                    : `Generate ${remainingUnstyledInFilter} Remaining`}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#747780] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, role, tribe, or tracking note..."
              className="w-full rounded-lg bg-[#FFFFFF] border border-[#D6D2C7] pl-9 pr-3 py-2 text-sm text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
            />
          </div>

          <div className="inline-flex rounded-md bg-[#ECEAE3] p-0.5 border border-[#D6D2C7] self-start">
            {(
              [
                ['all', `All (${VISTANI_NPCS.length})`],
                ['custom', `Custom (${customCount})`],
                ['default', `Default (${VISTANI_NPCS.length - customCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setVisualFilter(key)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap font-mono tabular-nums ${
                  visualFilter === key
                    ? 'bg-[#FFFFFF] text-[#6E2B3A] shadow-xs'
                    : 'text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTribeFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              tribeFilter === 'all'
                ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            All Tribes ({VISTANI_NPCS.length})
          </button>
          {TRIBE_CAMPS.map((camp) => {
            const count = VISTANI_NPCS.filter((n) => n.tribeId === camp.id).length;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => setTribeFilter(camp.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  tribeFilter === camp.id
                    ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                {camp.name} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {filteredNpcs.length === 0 ? (
        <div className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-8 text-center space-y-2">
          <p className="text-sm font-medium text-[#2D3038]">No Vistani NPCs match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTribeFilter('all');
              setVisualFilter('all');
            }}
            className="text-xs font-medium text-[#6E2B3A] hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : displayMode === 'gallery' ? (
        /* INTERACTIVE NPC DIRECTORY: UPLOAD, GENERATE & TRACK TOKENS */
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredNpcs.map((npc) => {
            const state = npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);
            const tribe = TRIBE_CAMPS.find((t) => t.id === npc.tribeId);
            const visual = customVisuals[npc.id];
            const ringStyle = visual?.ringStyle ?? getDefaultRingForTribe(npc.tribeId);
            const showBanner = visual?.showNameBanner ?? true;
            const hasCustomImage = Boolean(visual?.imageDataUrl);
            const hpPct = Math.max(0, Math.min(100, Math.round((state.currentHp / npc.maxHp) * 100)));
            const isBusy = Boolean(busyNpcIds[npc.id]);
            const isDragOver = dragOverNpcId === npc.id;
            const errorMsg = cardErrors[npc.id];

            const sourceCaption = visual?.imageDataUrl
              ? visual.source === 'upload'
                ? 'Uploaded Art'
                : visual.styleLabel ?? 'Generated'
              : npc.portraitImage
                ? 'Flagship Oil'
                : 'Archival Plate';

            return (
              <article
                key={npc.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverNpcId !== npc.id) setDragOverNpcId(npc.id);
                }}
                onDragLeave={() => {
                  if (dragOverNpcId === npc.id) setDragOverNpcId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverNpcId(null);
                  const droppedFile = e.dataTransfer.files?.[0];
                  if (droppedFile) {
                    void handleUploadForNpc(npc.id, droppedFile);
                  }
                }}
                className={`rounded-xl border bg-[#FFFFFF] p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isDragOver
                    ? 'border-[#6E2B3A] bg-[#FAF4F5] ring-2 ring-[#6E2B3A]/20'
                    : 'border-[#D6D2C7]'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Top Identity & Live HP Tracking */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <NpcAvatar
                        npc={npc}
                        customVisual={visual}
                        size="md"
                        hpRatio={state.currentHp / npc.maxHp}
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#2D3038] truncate">
                          {npc.name}
                        </h3>
                        <p className="text-xs text-[#646770] truncate">
                          {onOpenGuideRef && tribe ? (
                            <button
                              type="button"
                              onClick={() => onOpenGuideRef(npc.tribeId)}
                              className="text-[#6E2B3A] hover:underline font-medium"
                              title={`Open Van Richten's Guide reference for ${tribe.name}`}
                            >
                              {tribe.name}
                            </button>
                          ) : (
                            tribe?.name
                          )}{' '}
                          · {npc.archetype} · CR{' '}
                          <span className="font-mono tabular-nums">{npc.cr}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <span
                        className={`block text-xs font-semibold ${
                          state.currentHp === 0
                            ? 'text-[#8E1F2E]'
                            : hpPct <= 50
                              ? 'text-[#7C4A0C]'
                              : 'text-[#1E5E3A]'
                        }`}
                      >
                        {state.currentHp}/{npc.maxHp} HP
                      </span>
                      <span className="block text-[11px] text-[#646770] capitalize">
                        {state.attitude}
                      </span>
                    </div>
                  </div>

                  {/* Side-by-Side Portrait + VTT Token Preview (Drag-and-Drop Target) */}
                  <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#ECE9E1] items-center">
                    <div className="space-y-1 text-center">
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[npc.id]?.click()}
                        title="Click or drag & drop an image to replace portrait"
                        className="group relative w-full aspect-square rounded-lg overflow-hidden border border-[#CFCAC0] bg-[#ECEAE3] block focus:outline-none focus:border-[#6E2B3A]"
                      >
                        <NpcPortraitArt npc={npc} customVisual={visual} />
                        <span className="absolute inset-x-0 bottom-0 py-1 bg-[#363945]/75 text-[#FAF8F5] text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          Drop or Click to Upload
                        </span>
                      </button>
                      <p className="text-[11px] text-[#646770] truncate">{sourceCaption}</p>
                    </div>

                    <div className="space-y-1 flex flex-col items-center">
                      <NpcTokenPreview
                        npc={npc}
                        customVisual={visual}
                        ringStyle={ringStyle}
                        showNameBanner={showBanner}
                        hpPercent={hpPct}
                        size={130}
                      />
                      <p className="text-[11px] text-[#646770]">
                        {TOKEN_RING_STYLES[ringStyle].label} Ring
                      </p>
                    </div>
                  </div>

                  {/* Ring Finish Swatches & Nameplate Toggle */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5" role="group" aria-label={`Token ring color for ${npc.name}`}>
                      {RING_KEYS.map((key) => {
                        const swatch = TOKEN_RING_STYLES[key];
                        const active = ringStyle === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => onUpdateNpcVisualPrefs(npc.id, { ringStyle: key })}
                            title={`${swatch.label} ring finish`}
                            aria-label={`${swatch.label} ring finish`}
                            aria-pressed={active}
                            className={`w-5 h-5 rounded-full border-2 transition-transform ${
                              active
                                ? 'scale-110 border-[#2D3038] ring-2 ring-[#6E2B3A]/25'
                                : 'border-[#FAF8F5] hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch.outer }}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNpcVisualPrefs(npc.id, { showNameBanner: !showBanner })
                      }
                      className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                        showBanner
                          ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                          : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#646770]'
                      }`}
                    >
                      {showBanner ? 'Nameplate On' : 'Nameplate Off'}
                    </button>
                  </div>

                  {/* Play-Tracking Location / Status Tag */}
                  <div>
                    <input
                      type="text"
                      value={visual?.trackerTag ?? ''}
                      onChange={(e) =>
                        onUpdateNpcVisualPrefs(npc.id, { trackerTag: e.target.value })
                      }
                      placeholder="Track play status (e.g., At forge, Met at dusk, Watching party)..."
                      aria-label={`Play tracking note for ${npc.name}`}
                      className="w-full rounded-md bg-[#F7F6F2] border border-[#DDD9CF] px-2.5 py-1.5 text-xs text-[#2D3038] placeholder:text-[#8A8C94] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#6E2B3A]"
                    />
                  </div>

                  {errorMsg && <p className="text-xs text-[#8E1F2E]">{errorMsg}</p>}
                </div>

                {/* Upload, Generate, Reset, Download & Open Sheet Actions */}
                <div className="pt-3 border-t border-[#ECE9E1] space-y-2">
                  <input
                    ref={(el) => {
                      fileInputRefs.current[npc.id] = el;
                    }}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleUploadForNpc(npc.id, e.target.files?.[0])}
                  />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => fileInputRefs.current[npc.id]?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] disabled:opacity-60 transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleGenerateForNpc(npc)}
                      title={`Generate a unique ${PORTRAIT_GEN_STYLES.find((s) => s.id === activeGenStyle)?.label} portrait token`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-60 transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isBusy ? 'Working...' : 'Generate'}
                    </button>

                    {hasCustomImage && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void onResetNpcPortrait(npc.id)}
                        title="Reset to default portrait"
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md text-[#646770] hover:text-[#8E1F2E] transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleDownloadToken(npc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap ml-auto"
                    >
                      {downloadedNpcId === npc.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#1E5E3A]" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          PNG
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openSheetForNpc(npc.id)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#B97A88] bg-[#F8ECEE] text-[#6E2B3A] hover:bg-[#6E2B3A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
                    >
                      Sheet
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        /* INTERACTABLE CHARACTER SHEETS MASTER-DETAIL */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredNpcs.map((npc) => {
              const state = npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);
              const tribe = TRIBE_CAMPS.find((t) => t.id === npc.tribeId);
              const visual = customVisuals[npc.id];
              const isSelected = activeNpc.id === npc.id;
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => setSelectedNpcId(npc.id)}
                  className={`text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#FFFFFF] border-[#6E2B3A] shadow-xs'
                      : 'bg-[#ECEAE3]/70 border-[#D6D2C7] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <NpcAvatar
                      npc={npc}
                      customVisual={visual}
                      size="sm"
                      hpRatio={state.currentHp / npc.maxHp}
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isSelected ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                        }`}
                      >
                        {npc.name}
                      </p>
                      <p className="text-xs text-[#5A5D66] truncate">
                        {tribe?.name} · {visual?.trackerTag?.trim() || npc.archetype}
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
            key={activeNpc.id}
            npc={activeNpc}
            runtime={activeRuntime}
            onUpdateRuntime={(next) => onUpdateNpcState(activeNpc.id, next)}
            perspective={perspective}
            onJumpToCamp={onSelectTribe}
            customVisual={customVisuals[activeNpc.id]}
            onUploadPortrait={(file) => onUploadNpcPortrait(activeNpc.id, file)}
            onGeneratePortrait={(style) => onGenerateNpcPortrait(activeNpc, style)}
            onResetPortrait={() => onResetNpcPortrait(activeNpc.id)}
            onUpdateVisualPrefs={(prefs) => onUpdateNpcVisualPrefs(activeNpc.id, prefs)}
          />
        </div>
      )}
    </div>
  );
}
