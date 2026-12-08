import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpen,
  Box,
  Compass,
  Download,
  Library,
  LogIn,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { TRIBE_CAMPS } from './data/vistaniData';
import { VISTANI_NPCS } from './data/npcData';
import type { NpcCharacter, NpcRuntimeState, SignalLevel, TasqueName, TribeId } from './types/vistani';
import { RouteAndRitualsView } from './components/RouteAndRitualsView';
import { CampWorkspace } from './components/CampWorkspace';
import {
  SIGNAL_META,
  StandingSignalLegend,
  StandingSignalTooltip,
} from './components/StandingSignalLegend';
import { NpcDirectoryView } from './components/NpcDirectoryView';
import { VistaniCodexView } from './components/VistaniCodexView';
import { VistaniCamp3DView } from './components/VistaniCamp3DView';
import { VanRichtenGuidePopup } from './components/VanRichtenGuidePopup';
import { VanRichtenBottomBar } from './components/VanRichtenBottomBar';
import type { VanRichtenDeepLink } from './data/vanRichtenRefs';
import { buildArchivalPortraitSvgString } from './components/NpcVisuals';
import {
  auth,
  createUserDossier,
  deleteUserDossier,
  listUserCampRecords,
  listUserDossiers,
  saveUserCampRecord,
  signInWithGoogle,
  signOutUser,
  toggleUserDossierPin,
  type DossierCategory,
  type DossierNoteRecord,
} from './lib/firebase';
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

type ActiveView = 'codex' | 'camp3d' | 'overview' | 'npcs' | TribeId;

const STORAGE_KEY = 'vistani_camp_compendium_state_v1';
const DOSSIERS_STORAGE_KEY = 'vistani_codex_dossiers_v1';
const LEGEND_PIN_STORAGE_KEY = 'vistani_signal_legend_pinned_v1';
const LEGEND_OPEN_STORAGE_KEY = 'vistani_signal_legend_open_v1';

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

function loadInitialLegendOpen(): boolean {
  try {
    return window.localStorage.getItem(LEGEND_OPEN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialDossiers(): DossierNoteRecord[] {
  try {
    const raw = window.localStorage.getItem(DOSSIERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DossierNoteRecord[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('naiat');
  const [camp3dTribeId, setCamp3dTribeId] = useState<TribeId>('naiat');
  const [activeGuideRefId, setActiveGuideRefId] = useState<string | null>(null);
  const [codexDeepLink, setCodexDeepLink] = useState<(VanRichtenDeepLink & { nonce: number }) | null>(
    null,
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [savedState, setSavedState] = useState<SavedSessionState>(loadInitialState);
  const [dossiers, setDossiers] = useState<DossierNoteRecord[]>(loadInitialDossiers);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);
  const [legendOpen, setLegendOpen] = useState<boolean>(loadInitialLegendOpen);
  const [legendPinned, setLegendPinned] = useState<boolean>(loadInitialLegendPinned);
  const [legendPreviewTribeId, setLegendPreviewTribeId] = useState<TribeId>('naiat');
  const [customVisuals, setCustomVisuals] = useState<Record<string, CustomNpcVisual>>({});
  const customVisualsRef = useRef<Record<string, CustomNpcVisual>>({});
  const cloudCampTribesRef = useRef<Set<TribeId>>(new Set());
  const campSyncTimersRef = useRef<Partial<Record<TribeId, number>>>({});
  const savedStateRef = useRef<SavedSessionState>(savedState);
  savedStateRef.current = savedState;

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

  // Listen to Firebase Auth state & hydrate user dossiers and camp records from Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (!user) {
        cloudCampTribesRef.current = new Set();
        setDossiers(loadInitialDossiers());
        return;
      }

      void Promise.all([listUserDossiers(user.uid), listUserCampRecords(user.uid)])
        .then(([cloudDossiers, cloudCamps]) => {
          setDossiers(cloudDossiers);
          if (cloudCamps.length > 0) {
            const existingSet = new Set<TribeId>();
            setSavedState((prev) => {
              const nextSignals = { ...prev.signals };
              const nextTells = { ...prev.spottedTells };
              const nextNotes = { ...prev.notes };
              for (const rec of cloudCamps) {
                existingSet.add(rec.tribeId);
                nextSignals[rec.tribeId] = rec.signal;
                nextTells[rec.tribeId] = rec.spottedTells;
                nextNotes[rec.tribeId] = rec.notes;
              }
              return {
                ...prev,
                signals: nextSignals,
                spottedTells: nextTells,
                notes: nextNotes,
              };
            });
            cloudCampTribesRef.current = existingSet;
          }
        })
        .catch((err) => {
          console.error('Failed to load synced archive:', err);
        });
    });

    return () => {
      unsubscribe();
      for (const timer of Object.values(campSyncTimersRef.current)) {
        if (timer) window.clearTimeout(timer);
      }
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
    if (authUser) return;
    try {
      window.localStorage.setItem(DOSSIERS_STORAGE_KEY, JSON.stringify(dossiers));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [dossiers, authUser]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEGEND_PIN_STORAGE_KEY, String(legendPinned));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [legendPinned]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEGEND_OPEN_STORAGE_KEY, String(legendOpen));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [legendOpen]);

  const scheduleCampCloudSync = (tribeId: TribeId) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const prevTimer = campSyncTimersRef.current[tribeId];
    if (prevTimer) window.clearTimeout(prevTimer);
    campSyncTimersRef.current[tribeId] = window.setTimeout(() => {
      const current = savedStateRef.current;
      const alreadyExists = cloudCampTribesRef.current.has(tribeId);
      void saveUserCampRecord(
        uid,
        {
          tribeId,
          signal: current.signals[tribeId] ?? 'yellow',
          spottedTells: current.spottedTells[tribeId] ?? [],
          notes: current.notes[tribeId] ?? '',
        },
        alreadyExists,
      )
        .then(() => {
          cloudCampTribesRef.current.add(tribeId);
        })
        .catch((err) => {
          console.error('Camp sync failed:', err);
        });
    }, 1200);
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in interrupted:', err);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateDossier = async (input: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
    pinned?: boolean;
  }) => {
    if (authUser) {
      const created = await createUserDossier(authUser.uid, input);
      setDossiers((prev) => [created, ...prev]);
      return;
    }
    const localRecord: DossierNoteRecord = {
      id: `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ownerId: 'local',
      title: input.title,
      category: input.category,
      subjectTag: input.subjectTag,
      chapterRef: input.chapterRef,
      body: input.body,
      pinned: Boolean(input.pinned),
      updatedAtMs: Date.now(),
    };
    setDossiers((prev) => [localRecord, ...prev]);
  };

  const handleTogglePinDossier = async (noteId: string, nextPinned: boolean) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === noteId ? { ...d, pinned: nextPinned, updatedAtMs: Date.now() } : d)),
    );
    if (authUser) {
      await toggleUserDossierPin(authUser.uid, noteId, nextPinned);
    }
  };

  const handleDeleteDossier = async (noteId: string) => {
    setDossiers((prev) => prev.filter((d) => d.id !== noteId));
    if (authUser) {
      await deleteUserDossier(authUser.uid, noteId);
    }
  };

  const activeTribe =
    activeView === 'codex' ||
    activeView === 'camp3d' ||
    activeView === 'overview' ||
    activeView === 'npcs'
      ? null
      : TRIBE_CAMPS.find((t) => t.id === activeView) ?? TRIBE_CAMPS[0];

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'codex' && view !== 'camp3d' && view !== 'overview' && view !== 'npcs') {
      setLegendPreviewTribeId(view);
      setCamp3dTribeId(view);
    }
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCamp3D = (tribeId?: TribeId) => {
    if (tribeId) setCamp3dTribeId(tribeId);
    handleSelectView('camp3d');
  };

  const handleOpenGuideRef = (refId: string) => {
    setActiveGuideRefId(refId);
  };

  const handleOpenCodexFromRef = (target?: VanRichtenDeepLink) => {
    if (target) {
      setCodexDeepLink({ ...target, nonce: Date.now() });
    }
    setActiveGuideRefId(null);
    handleSelectView('codex');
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
    scheduleCampCloudSync(tribeId);
  };

  const handleChangeSignal = (tribeId: TribeId, level: SignalLevel) => {
    setSavedState((prev) => ({
      ...prev,
      signals: {
        ...prev.signals,
        [tribeId]: level,
      },
    }));
    scheduleCampCloudSync(tribeId);
  };

  const handleChangeNote = (tribeId: TribeId, note: string) => {
    setSavedState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [tribeId]: note,
      },
    }));
    scheduleCampCloudSync(tribeId);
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

    if (dossiers.length > 0) {
      lines.push('## Van Richten Field Research Dossiers');
      for (const d of dossiers) {
        lines.push(`### ${d.title}${d.subjectTag ? ` (${d.subjectTag})` : ''}`);
        if (d.chapterRef) lines.push(`- Reference: ${d.chapterRef}`);
        lines.push(d.body);
        lines.push('');
      }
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
            onClick={() => handleSelectView('camp3d')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              activeView === 'camp3d'
                ? 'bg-[#FFFFFF] text-[#6E2B3A] shadow-xs border border-[#D6D2C7]'
                : 'text-[#4B4E57] hover:bg-[#E3E0D7] hover:text-[#2D3038]'
            }`}
          >
            <Box className="w-4 h-4 shrink-0" />
            <span className="truncate">3D Camp Diorama</span>
          </button>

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
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${campSignalMeta.textToneClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${campSignalMeta.dotClass}`}
                        />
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

      <div className="px-3 py-3 border-t border-[#D6D2C7] bg-[#E8E5DC]/75 space-y-1.5 shrink-0">
        <p className="px-2 text-[11px] font-medium text-[#666870]">Canonical Reference</p>
        <button
          type="button"
          onClick={() => handleSelectView('codex')}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
            activeView === 'codex'
              ? 'bg-[#FFFFFF] text-[#6E2B3A] shadow-xs border border-[#D6D2C7]'
              : 'bg-[#F4F3EF] text-[#2D3038] border border-[#D6D2C7] hover:border-[#6E2B3A] hover:text-[#6E2B3A]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Library className="w-4 h-4 shrink-0 text-[#6E2B3A]" />
            <span className="truncate">Van Richten&apos;s Guide</span>
          </span>
        </button>
        <p className="px-2 pt-1 text-[11px] text-[#646770]">
          Non-Aeiloria · Classic Ravenloft DM Reference
        </p>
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
                  : activeView === 'codex'
                    ? "Van Richten's Guide Codex"
                    : activeView === 'camp3d'
                      ? '3D Camp Diorama'
                      : activeView === 'npcs'
                        ? 'NPC Directory'
                        : 'Route & Rituals'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {authUser ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignOut()}
                title={`Signed in as ${authUser.email ?? authUser.displayName ?? 'DM'}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:text-[#2D3038] hover:border-[#A39E92] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="max-w-[110px] truncate">
                  {authUser.displayName?.split(' ')[0] ?? 'DM'}
                </span>
                <LogOut className="w-3.5 h-3.5 text-[#646770]" />
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:text-[#6E2B3A] hover:border-[#B97A88] transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}

            {(() => {
              const headerTribe =
                activeTribe ??
                TRIBE_CAMPS.find((t) => t.id === legendPreviewTribeId) ??
                TRIBE_CAMPS[0];
              const headerSignal = savedState.signals[headerTribe.id] ?? 'yellow';
              const headerSignalMeta = SIGNAL_META[headerSignal];
              return (
                <StandingSignalTooltip
                  tribe={headerTribe}
                  currentLevel={headerSignal}
                  onChangeSignal={(level) => handleChangeSignal(headerTribe.id, level)}
                  onOpenLegend={(pinPanel) => {
                    if (pinPanel) setLegendPinned(true);
                    setLegendOpen(true);
                  }}
                  align="right"
                >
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
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${headerSignalMeta.dotClass}`}
                    />
                    <BookOpen className="w-3.5 h-3.5" />
                    Signal Legend
                  </button>
                </StandingSignalTooltip>
              );
            })()}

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
          <main className="flex-1 min-w-0 flex flex-col min-h-[calc(100vh-4rem)]">
            <div className="flex-1">
              {activeTribe ? (
                <CampWorkspace
                  key={activeTribe.id}
                  tribe={activeTribe}
                  spottedTells={savedState.spottedTells[activeTribe.id] ?? []}
                  onToggleTell={(tellId) => handleToggleTell(activeTribe.id, tellId)}
                  activeSignal={savedState.signals[activeTribe.id] ?? 'yellow'}
                  onChangeSignal={(level) => handleChangeSignal(activeTribe.id, level)}
                  onOpenSignalLegend={(pinPanel?: boolean) => {
                    if (pinPanel) setLegendPinned(true);
                    setLegendOpen(true);
                  }}
                  onOpenGuideRef={handleOpenGuideRef}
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
              ) : activeView === 'codex' ? (
                <VistaniCodexView
                  onSelectTribe={(id) => handleSelectView(id)}
                  onOpenCamp3D={handleOpenCamp3D}
                  deepLink={codexDeepLink}
                  dossiers={dossiers}
                  isSignedIn={Boolean(authUser)}
                  onSignIn={() => void handleSignIn()}
                  onCreateDossier={handleCreateDossier}
                  onTogglePinDossier={handleTogglePinDossier}
                  onDeleteDossier={handleDeleteDossier}
                />
              ) : activeView === 'camp3d' ? (
                <VistaniCamp3DView
                  initialTribeId={camp3dTribeId}
                  onSelectTribe={(id) => handleSelectView(id)}
                  onOpenGuideRef={handleOpenGuideRef}
                />
              ) : activeView === 'npcs' ? (
                <NpcDirectoryView
                  npcStates={savedState.npcStates}
                  onUpdateNpcState={handleUpdateNpcState}
                  onSelectTribe={(id) => handleSelectView(id)}
                  onOpenGuideRef={handleOpenGuideRef}
                  customVisuals={customVisuals}
                  onUploadNpcPortrait={handleUploadNpcPortrait}
                  onGenerateNpcPortrait={handleGenerateNpcPortrait}
                  onResetNpcPortrait={handleResetNpcPortrait}
                  onUpdateNpcVisualPrefs={handleUpdateNpcVisualPrefs}
                />
              ) : (
                <RouteAndRitualsView
                  onSelectTribe={(id) => handleSelectView(id)}
                  onOpenGuideRef={handleOpenGuideRef}
                />
              )}
            </div>

            {activeView !== 'codex' && (
              <VanRichtenBottomBar
                activeTribeId={activeTribe?.id ?? null}
                activeView={activeView}
                onOpenGuideRef={handleOpenGuideRef}
                onOpenCodex={handleOpenCodexFromRef}
              />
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
            onOpenGuideRef={handleOpenGuideRef}
          />
        </div>
      </div>

      <VanRichtenGuidePopup
        refId={activeGuideRefId}
        onClose={() => setActiveGuideRefId(null)}
        onSelectRelated={setActiveGuideRefId}
        onOpenCodex={handleOpenCodexFromRef}
      />
    </div>
  );
}
