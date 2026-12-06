import { useEffect, useRef, useState } from 'react';
import { BookOpen, Download, Menu, X, Compass, Users } from 'lucide-react';
import { TRIBE_CAMPS } from './data/vistaniData';
import { VISTANI_NPCS } from './data/npcData';
import type { NpcCharacter, NpcRuntimeState, SignalLevel, TasqueName, TribeId } from './types/vistani';
import { RouteAndRitualsView } from './components/RouteAndRitualsView';
import { CampWorkspace } from './components/CampWorkspace';
import { SIGNAL_META, StandingSignalLegend } from './components/StandingSignalLegend';
import { NpcDirectoryView } from './components/NpcDirectoryView';
import { buildArchivalPortraitSvgString } from './components/NpcVisuals';
import {
  deleteCustomNpcVisual,
  generateUniqueNpcPortraitDataUrl,
  loadAllCustomNpcVisuals,
  PORTRAIT_GEN_STYLES,
  processUploadedPortraitFile,
  saveCustomNpcVisual,
  type CustomNpcVisual,
  type PortraitGenStyle,
  type TokenRingStyle,
} from './utils/portraitStorage';

type ActiveView = 'overview' | 'npcs' | TribeId;

const STORAGE_KEY = 'vistani_camp_compendium_state_v1';
const LEGEND_PIN_STORAGE_KEY = 'vistani_signal_legend_pinned_v1';

interface SavedSessionState {
  spottedTells: Record<TribeId, string[]>;
  signals: Record<TribeId, SignalLevel>;
  notes: Record<TribeId, string>;
  npcStates: Record<string, NpcRuntimeState>;
}

const DEFAULT_STATE: SavedSessionState = {
  spottedTells: {
    kamii: [],
    equaar: [],
    vatraska: [],
    naiat: [],
    corvara: [],
    canjar: [],
    zarovan: [],
    mortu: [],
  },
  signals: {
    kamii: 'yellow',
    equaar: 'yellow',
    vatraska: 'yellow',
    naiat: 'green',
    corvara: 'yellow',
    canjar: 'yellow',
    zarovan: 'green',
    mortu: 'yellow',
  },
  notes: {
    kamii: '',
    equaar: '',
    vatraska: '',
    naiat: '',
    corvara: '',
    canjar: '',
    zarovan: '',
    mortu: '',
  },
  npcStates: {},
};

function loadInitialState(): SavedSessionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedSessionState>;
    return {
      spottedTells: { ...DEFAULT_STATE.spottedTells, ...(parsed.spottedTells ?? {}) },
      signals: { ...DEFAULT_STATE.signals, ...(parsed.signals ?? {}) },
      notes: { ...DEFAULT_STATE.notes, ...(parsed.notes ?? {}) },
      npcStates: { ...(parsed.npcStates ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const TASQUE_GROUPS: TasqueName[] = ['Kaldresh', 'Boem', 'Manusa', 'Outlier'];

function loadInitialLegendPinned(): boolean {
  try {
    return window.localStorage.getItem(LEGEND_PIN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('naiat');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [savedState, setSavedState] = useState<SavedSessionState>(loadInitialState);
  const [exportNotice, setExportNotice] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [legendPinned, setLegendPinned] = useState<boolean>(loadInitialLegendPinned);
  const [legendPreviewTribeId, setLegendPreviewTribeId] = useState<TribeId>('naiat');
  const [customVisuals, setCustomVisuals] = useState<Record<string, CustomNpcVisual>>({});
  const customVisualsRef = useRef<Record<string, CustomNpcVisual>>({});

  useEffect(() => {
    let cancelled = false;
    void loadAllCustomNpcVisuals().then((loaded) => {
      if (!cancelled) {
        customVisualsRef.current = loaded;
        setCustomVisuals(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [savedState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEGEND_PIN_STORAGE_KEY, String(legendPinned));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [legendPinned]);

  const activeTribe =
    activeView === 'overview' || activeView === 'npcs'
      ? null
      : TRIBE_CAMPS.find((t) => t.id === activeView) ?? TRIBE_CAMPS[0];

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'overview' && view !== 'npcs') {
      setLegendPreviewTribeId(view);
    }
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTell = (tribeId: TribeId, tellId: string) => {
    setSavedState((prev) => {
      const current = prev.spottedTells[tribeId] ?? [];
      const next = current.includes(tellId)
        ? current.filter((item) => item !== tellId)
        : [...current, tellId];
      return {
        ...prev,
        spottedTells: {
          ...prev.spottedTells,
          [tribeId]: next,
        },
      };
    });
  };

  const handleChangeSignal = (tribeId: TribeId, level: SignalLevel) => {
    setSavedState((prev) => ({
      ...prev,
      signals: {
        ...prev.signals,
        [tribeId]: level,
      },
    }));
  };

  const handleChangeNote = (tribeId: TribeId, note: string) => {
    setSavedState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [tribeId]: note,
      },
    }));
  };

  const handleUpdateNpcState = (npcId: string, next: NpcRuntimeState) => {
    setSavedState((prev) => ({
      ...prev,
      npcStates: {
        ...prev.npcStates,
        [npcId]: next,
      },
    }));
  };

  const handleUploadNpcPortrait = async (npcId: string, file: File) => {
    const dataUrl = await processUploadedPortraitFile(file);
    const existing = customVisualsRef.current[npcId];
    const updatedRecord: CustomNpcVisual = {
      ...existing,
      npcId,
      imageDataUrl: dataUrl,
      source: 'upload',
      styleLabel: 'Uploaded Art',
      updatedAt: Date.now(),
    };
    const nextMap = { ...customVisualsRef.current, [npcId]: updatedRecord };
    customVisualsRef.current = nextMap;
    setCustomVisuals(nextMap);
    await saveCustomNpcVisual(updatedRecord);
  };

  const handleGenerateNpcPortrait = async (npc: NpcCharacter, style: PortraitGenStyle) => {
    const nextSeed = Math.floor(Math.random() * 900000) + 100000;
    const dataUrl = await generateUniqueNpcPortraitDataUrl(
      npc,
      style,
      nextSeed,
      buildArchivalPortraitSvgString,
    );
    const styleLabel = PORTRAIT_GEN_STYLES.find((s) => s.id === style)?.label ?? 'Generated';
    const existing = customVisualsRef.current[npc.id];
    const updatedRecord: CustomNpcVisual = {
      ...existing,
      npcId: npc.id,
      imageDataUrl: dataUrl,
      source: 'generated',
      genStyle: style,
      styleLabel,
      seed: nextSeed,
      updatedAt: Date.now(),
    };
    const nextMap = { ...customVisualsRef.current, [npc.id]: updatedRecord };
    customVisualsRef.current = nextMap;
    setCustomVisuals(nextMap);
    await saveCustomNpcVisual(updatedRecord);
  };

  const handleResetNpcPortrait = async (npcId: string) => {
    const existing = customVisualsRef.current[npcId];
    if (!existing) return;
    const hasPrefs =
      existing.ringStyle !== undefined ||
      existing.showNameBanner !== undefined ||
      Boolean(existing.trackerTag?.trim());

    if (hasPrefs) {
      const cleaned: CustomNpcVisual = {
        npcId,
        source: 'default',
        ringStyle: existing.ringStyle,
        showNameBanner: existing.showNameBanner,
        trackerTag: existing.trackerTag,
        updatedAt: Date.now(),
      };
      const nextMap = { ...customVisualsRef.current, [npcId]: cleaned };
      customVisualsRef.current = nextMap;
      setCustomVisuals(nextMap);
      await saveCustomNpcVisual(cleaned);
    } else {
      const nextMap = { ...customVisualsRef.current };
      delete nextMap[npcId];
      customVisualsRef.current = nextMap;
      setCustomVisuals(nextMap);
      await deleteCustomNpcVisual(npcId);
    }
  };

  const handleUpdateNpcVisualPrefs = (
    npcId: string,
    prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean; trackerTag?: string },
  ) => {
    const existing = customVisualsRef.current[npcId];
    const updatedRecord: CustomNpcVisual = {
      ...existing,
      npcId,
      source: existing?.source ?? 'default',
      ...prefs,
      updatedAt: Date.now(),
    };
    const nextMap = { ...customVisualsRef.current, [npcId]: updatedRecord };
    customVisualsRef.current = nextMap;
    setCustomVisuals(nextMap);
    void saveCustomNpcVisual(updatedRecord);
  };

  const handleExportMarkdown = () => {
    const lines: string[] = [
      '# Vistani Camp Compendium — Session Export',
      `Exported: ${new Date().toLocaleDateString()}`,
      '',
    ];

    for (const tribe of TRIBE_CAMPS) {
      const spotted = savedState.spottedTells[tribe.id] ?? [];
      const note = savedState.notes[tribe.id]?.trim();
      lines.push(`## ${tribe.name} (${tribe.tasque}) — ${tribe.epithet}`);
      lines.push(`- Standing Signal: ${savedState.signals[tribe.id]}`);
      lines.push(`- Spotted Tells: ${spotted.length}/${tribe.microTells.length}`);
      if (spotted.length > 0) {
        for (const tellId of spotted) {
          const match = tribe.microTells.find((t) => t.id === tellId);
          if (match) lines.push(`  - [x] ${match.label}`);
        }
      }
      if (note) {
        lines.push(`- DM Notes: ${note}`);
      }
      const tribeNpcs = VISTANI_NPCS.filter((n) => n.tribeId === tribe.id);
      const modifiedNpcs = tribeNpcs.filter((n) => savedState.npcStates[n.id]);
      if (modifiedNpcs.length > 0) {
        lines.push('- NPC Sheet Updates:');
        for (const npc of modifiedNpcs) {
          const st = savedState.npcStates[npc.id];
          const condStr = st.conditions.length > 0 ? ` | Conditions: ${st.conditions.join(', ')}` : '';
          lines.push(
            `  - **${npc.name}**: ${st.currentHp}/${npc.maxHp} HP${st.tempHp ? ` (+${st.tempHp} temp)` : ''} | Attitude: ${st.attitude}${condStr}`,
          );
          if (st.note.trim()) {
            lines.push(`    - Note: ${st.note.trim()}`);
          }
        }
      }
      lines.push('');
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vistani-camp-session-notes.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 2200);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#ECEAE3] border-r border-[#D6D2C7]">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#D6D2C7] shrink-0">
        <button
          type="button"
          onClick={() => handleSelectView('overview')}
          className="font-display text-xl font-semibold tracking-tight text-[#2D3038] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
        >
          Vistani Camps
        </button>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-[#5A5D66] hover:text-[#2D3038]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleSelectView('overview')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              activeView === 'overview'
                ? 'bg-[#FFFFFF] text-[#6E2B3A] shadow-xs border border-[#D6D2C7]'
                : 'text-[#4B4E57] hover:bg-[#E3E0D7] hover:text-[#2D3038]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span className="truncate">Route & Rituals</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectView('npcs')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              activeView === 'npcs'
                ? 'bg-[#FFFFFF] text-[#6E2B3A] shadow-xs border border-[#D6D2C7]'
                : 'text-[#4B4E57] hover:bg-[#E3E0D7] hover:text-[#2D3038]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Users className="w-4 h-4 shrink-0" />
              <span className="truncate">NPC Directory</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-[#646770] shrink-0">
              {VISTANI_NPCS.length}
            </span>
          </button>
        </div>

        {TASQUE_GROUPS.map((tasque) => {
          const campsInGroup = TRIBE_CAMPS.filter((c) => c.tasque === tasque);
          return (
            <div key={tasque} className="space-y-1">
              <p className="px-3 text-xs font-medium text-[#666870] pb-1">
                {tasque === 'Outlier' ? 'Outliers' : `${tasque} Tasque`}
              </p>
              {campsInGroup.map((camp) => {
                const isActive = activeView === camp.id;
                const tellCount = (savedState.spottedTells[camp.id] ?? []).length;
                const campSignal = savedState.signals[camp.id] ?? 'yellow';
                const campSignalMeta = SIGNAL_META[campSignal];
                return (
                  <button
                    key={camp.id}
                    type="button"
                    onClick={() => handleSelectView(camp.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#FFFFFF] text-[#2D3038] shadow-xs border border-[#D6D2C7]'
                        : 'text-[#4B4E57] hover:bg-[#E3E0D7] hover:text-[#2D3038]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`block text-sm font-medium truncate ${
                          isActive ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                        }`}
                      >
                        {camp.name}
                      </span>
                      <span className="block text-xs text-[#646770] truncate">{camp.epithet}</span>
                    </div>
                    <div className="flex flex-col items-end shrink-0 font-mono tabular-nums text-[11px] leading-tight">
                      <span className={`font-medium ${campSignalMeta.textToneClass}`}>
                        {campSignalMeta.shortLabel}
                      </span>
                      {tellCount > 0 && (
                        <span className="text-[#646770]">
                          {tellCount}/{camp.microTells.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#D6D2C7] text-xs text-[#646770]">
        Non-Aeiloria · Classic Ravenloft DM Reference
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#2D3038] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[272px] max-w-[82vw] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-[#363945]/45"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Workspace Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#F4F3EF]/95 backdrop-blur-sm border-b border-[#DCD8CE] px-6 lg:px-10 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open camp navigation"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#52555E] hover:text-[#2D3038]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#646770] truncate">
              <button
                type="button"
                onClick={() => handleSelectView('overview')}
                className="hover:text-[#2D3038] transition-colors whitespace-nowrap"
              >
                Barovia Camps
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#2D3038] font-medium truncate">
                {activeTribe
                  ? `${activeTribe.name} (${activeTribe.tasque})`
                  : activeView === 'npcs'
                    ? 'NPC Directory'
                    : 'Route & Rituals'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLegendOpen((prev) => !prev)}
              aria-expanded={legendOpen}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                legendOpen
                  ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                  : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:text-[#2D3038] hover:border-[#A39E92]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Signal Legend
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {exportNotice ? 'Notes Downloaded' : 'Export Notes'}
            </button>
          </div>
        </header>

        <div className="flex-1 flex items-start min-w-0">
          <main className="flex-1 min-w-0">
            {activeTribe ? (
              <CampWorkspace
                key={activeTribe.id}
                tribe={activeTribe}
                spottedTells={savedState.spottedTells[activeTribe.id] ?? []}
                onToggleTell={(tellId) => handleToggleTell(activeTribe.id, tellId)}
                activeSignal={savedState.signals[activeTribe.id] ?? 'yellow'}
                onChangeSignal={(level) => handleChangeSignal(activeTribe.id, level)}
                onOpenSignalLegend={() => setLegendOpen(true)}
                sessionNote={savedState.notes[activeTribe.id] ?? ''}
                onChangeNote={(note) => handleChangeNote(activeTribe.id, note)}
                npcStates={savedState.npcStates}
                onUpdateNpcState={handleUpdateNpcState}
                customVisuals={customVisuals}
                onUploadNpcPortrait={handleUploadNpcPortrait}
                onGenerateNpcPortrait={handleGenerateNpcPortrait}
                onResetNpcPortrait={handleResetNpcPortrait}
                onUpdateNpcVisualPrefs={handleUpdateNpcVisualPrefs}
              />
            ) : activeView === 'npcs' ? (
              <NpcDirectoryView
                npcStates={savedState.npcStates}
                onUpdateNpcState={handleUpdateNpcState}
                onSelectTribe={(id) => handleSelectView(id)}
                customVisuals={customVisuals}
                onUploadNpcPortrait={handleUploadNpcPortrait}
                onGenerateNpcPortrait={handleGenerateNpcPortrait}
                onResetNpcPortrait={handleResetNpcPortrait}
                onUpdateNpcVisualPrefs={handleUpdateNpcVisualPrefs}
              />
            ) : (
              <RouteAndRitualsView onSelectTribe={(id) => handleSelectView(id)} />
            )}
          </main>

          <StandingSignalLegend
            isOpen={legendOpen}
            isPinned={legendPinned}
            onClose={() => setLegendOpen(false)}
            onTogglePin={() => setLegendPinned((prev) => !prev)}
            activeTribe={activeTribe}
            previewTribeId={legendPreviewTribeId}
            onSelectPreviewTribe={setLegendPreviewTribeId}
            signalsByTribe={savedState.signals}
            onChangeSignal={handleChangeSignal}
          />
        </div>
      </div>
    </div>
  );
}
