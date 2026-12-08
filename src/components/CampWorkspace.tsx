import { useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  RotateCcw,
  Info,
  Play,
  ChevronUp,
  Swords,
} from 'lucide-react';
import type {
  CampTab,
  EncounterMode,
  NpcRuntimeState,
  PerspectiveMode,
  SignalLevel,
  TribeCamp,
} from '../types/vistani';
import { EquaarTools, KamiiTools, VatraskaTools } from './tools/KaldreshTools';
import {
  CanjarTools,
  CorvaraTools,
  MortuTools,
  NaiatTools,
  ZarovanTools,
} from './tools/BoemManusaTools';
import {
  SIGNAL_META,
  SIGNAL_ORDER,
  StandingSignalTooltip,
} from './StandingSignalLegend';
import { getNpcsByTribe } from '../data/npcData';
import { getDefaultNpcRuntimeState } from './NpcSheetPanel';
import { MINI_RPG_SCENARIOS } from '../data/miniRpgData';
import { InteractionMiniRpg } from './InteractionMiniRpg';
import { TribeEncounterSheets } from './TribeEncounterSheets';
import { TribeNpcRoleplayStrip } from './TribeNpcRoleplayStrip';
import { FloatingDiceRoller } from './FloatingDiceRoller';
import type { NpcCharacter } from '../types/vistani';
import type { CustomNpcVisual, PortraitGenStyle, TokenRingStyle } from '../utils/portraitStorage';

interface CampWorkspaceProps {
  tribe: TribeCamp;
  spottedTells: string[];
  onToggleTell: (tellId: string) => void;
  activeSignal: SignalLevel;
  onChangeSignal: (level: SignalLevel) => void;
  onOpenSignalLegend: (pinPanel?: boolean) => void;
  onOpenGuideRef: (refId: string) => void;
  sessionNote: string;
  onChangeNote: (note: string) => void;
  npcStates: Record<string, NpcRuntimeState>;
  onUpdateNpcState: (npcId: string, next: NpcRuntimeState) => void;
  customVisuals: Record<string, CustomNpcVisual>;
  onUploadNpcPortrait: (npcId: string, file: File) => Promise<void>;
  onGenerateNpcPortrait: (npc: NpcCharacter, style: PortraitGenStyle) => Promise<void>;
  onResetNpcPortrait: (npcId: string) => Promise<void>;
  onUpdateNpcVisualPrefs: (
    npcId: string,
    prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean; trackerTag?: string },
  ) => void;
}

const CAMP_TABS: Array<{ id: CampTab; label: string }> = [
  { id: 'overview', label: 'Overview & Tools' },
  { id: 'npcs', label: 'NPC Sheets' },
  { id: 'caravan', label: 'Caravan & Outfits' },
  { id: 'timeline', label: 'Timeline & Rituals' },
  { id: 'interactions', label: 'Interactions & Tells' },
  { id: 'signals', label: 'Signals & Notes' },
];

const ENCOUNTER_MODES: Array<{ id: EncounterMode; label: string }> = [
  { id: 'natural', label: '1. Natural / Unwatched' },
  { id: 'wanderers', label: '2. For Wanderers' },
  { id: 'staged', label: '3. Staged' },
];

export function CampWorkspace({
  tribe,
  spottedTells,
  onToggleTell,
  activeSignal,
  onChangeSignal,
  onOpenSignalLegend,
  onOpenGuideRef,
  sessionNote,
  onChangeNote,
  npcStates,
  onUpdateNpcState,
  customVisuals,
  onUploadNpcPortrait,
  onGenerateNpcPortrait,
  onResetNpcPortrait,
  onUpdateNpcVisualPrefs,
}: CampWorkspaceProps) {
  const campNpcs = getNpcsByTribe(tribe.id);
  const tasqueRefId =
    tribe.tasque === 'Kaldresh'
      ? 'kaldresh'
      : tribe.tasque === 'Boem'
        ? 'boem'
        : tribe.tasque === 'Manusa'
          ? 'manusa'
          : 'mortu';
  const [activeTab, setActiveTab] = useState<CampTab>('overview');
  const [encounterTrayOpen, setEncounterTrayOpen] = useState<boolean>(false);
  const [encounterMode, setEncounterMode] = useState<EncounterMode>('wanderers');
  const [perspective, setPerspective] = useState<PerspectiveMode>('dm');
  const [selectedBeatId, setSelectedBeatId] = useState<string>(tribe.timeline[0]?.id ?? 'dusk');
  const [naiatWoodsMode, setNaiatWoodsMode] = useState(false);
  const [manusaWraithform, setManusaWraithform] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [openMiniRpgIds, setOpenMiniRpgIds] = useState<string[]>([]);
  const [completedRpgResults, setCompletedRpgResults] = useState<
    Record<string, { outcome: 'boon' | 'guarded' | 'slight'; title: string }>
  >({});

  const toggleMiniRpg = (sceneId: string) => {
    setOpenMiniRpgIds((prev) =>
      prev.includes(sceneId) ? prev.filter((id) => id !== sceneId) : [...prev, sceneId],
    );
  };

  const handleAppendNoteLine = (line: string) => {
    const trimmed = sessionNote.trim();
    const next = trimmed ? `${trimmed}\n- ${line}` : `- ${line}`;
    onChangeNote(next);
  };

  const currentMode = tribe.modes[encounterMode];
  const currentBeat =
    tribe.timeline.find((beat) => beat.id === selectedBeatId) ?? tribe.timeline[0];
  const currentSignalData = tribe.signals[activeSignal];
  const activeSignalMeta = SIGNAL_META[activeSignal];

  const woundedOrConditionCount = campNpcs.filter((npc) => {
    const st = npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);
    return st.currentHp < npc.maxHp || st.conditions.length > 0;
  }).length;

  const isDimmedAtmosphere =
    (tribe.id === 'naiat' && (naiatWoodsMode || encounterMode === 'natural')) ||
    ((tribe.id === 'canjar' || tribe.id === 'zarovan') && manusaWraithform);

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-6 space-y-8 pb-16">
      {/* Atmospheric Camp Hero Banner (cool slate-mist scrim — zero black) */}
      <section className="relative rounded-xl overflow-hidden border border-[#D6D2C7] bg-[#E5E2D9]">
        <div className="relative h-56 sm:h-64 lg:h-72 w-full">
          {!imgFailed ? (
            <img
              src={tribe.bannerImage}
              alt={tribe.bannerAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover transition-all duration-300 ${
                isDimmedAtmosphere
                  ? 'grayscale-[55%] brightness-[0.82] saturate-75'
                  : 'brightness-[0.95]'
              }`}
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#D7D4CB] via-[#C6C9D2] to-[#B7BCC7]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#313744]/92 via-[#313744]/42 to-transparent" />

          <div className="absolute bottom-0 inset-x-0 p-6 lg:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs text-[#E8D5B7]">
                <button
                  type="button"
                  onClick={() => onOpenGuideRef(tasqueRefId)}
                  className="underline decoration-[#E8D5B7]/60 underline-offset-2 hover:text-[#FAF8F4] transition-colors"
                >
                  {tribe.tasque} Tasque
                </button>{' '}
                · {tribe.routeLocation} · {tribe.eraAesthetic}
              </p>
              <h1 className="text-4xl lg:text-5xl font-semibold text-[#FAF8F4] tracking-tight">
                {tribe.name}{' '}
                <span className="font-normal italic text-[#E2DFD7] text-2xl lg:text-3xl">
                  — {tribe.epithet}
                </span>
              </h1>
            </div>
            <div className="flex flex-col md:items-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenGuideRef(tribe.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FAF8F4]/95 text-[#6E2B3A] border border-[#E6D6C7] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap self-start md:self-end"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Van Richten&apos;s Guide: {tribe.name}
              </button>
              <div className="text-xs text-[#ECE9E1] font-mono tabular-nums space-y-0.5 md:text-right">
                <p>{tribe.caravan.wagonCount}</p>
                <p className="text-[#D2CFC7]">{tribe.caravan.population}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Camp Control Toolbar (Mode Switch + Player/DM Perspective Flip) */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#DCD8CE]">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#ECEAE3] p-1 rounded-lg border border-[#D6D2C7]">
          {ENCOUNTER_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setEncounterMode(mode.id);
                if (tribe.id === 'naiat') {
                  setNaiatWoodsMode(mode.id === 'natural');
                }
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                encounterMode === mode.id
                  ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                  : 'text-[#4F525B] hover:text-[#2D3038]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeTab !== 'npcs' && (
            <button
              type="button"
              onClick={() => setEncounterTrayOpen((prev) => !prev)}
              aria-expanded={encounterTrayOpen}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                encounterTrayOpen
                  ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                  : woundedOrConditionCount > 0
                    ? 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A]'
              }`}
            >
              <Swords className="w-3.5 h-3.5 shrink-0" />
              {encounterTrayOpen
                ? 'Hide Encounter Sheets'
                : woundedOrConditionCount > 0
                  ? `Encounter Sheets (${woundedOrConditionCount} Active)`
                  : `Encounter Sheets (${campNpcs.length})`}
            </button>
          )}

          <StandingSignalTooltip
            tribe={tribe}
            currentLevel={activeSignal}
            onChangeSignal={onChangeSignal}
            onOpenLegend={onOpenSignalLegend}
            align="right"
          >
            <button
              type="button"
              onClick={() => onOpenSignalLegend(false)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${activeSignalMeta.buttonToneClass}`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  activeSignal === 'red3' ? 'bg-[#FAF8F5]' : activeSignalMeta.dotClass
                }`}
              />
              Standing: {activeSignalMeta.label}
              <Info className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </button>
          </StandingSignalTooltip>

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

      {/* 6 Core Camp Tabs */}
      <nav
        aria-label="Camp sections"
        className="flex items-center gap-6 overflow-x-auto border-b border-[#DCD8CE]"
      >
        {CAMP_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#6E2B3A] text-[#2D3038]'
                  : 'border-transparent text-[#646770] hover:text-[#2D3038]'
              }`}
            >
              {tab.id === 'npcs' ? `${tab.label} (${campNpcs.length})` : tab.label}
            </button>
          );
        })}
      </nav>

      {/* Optional Persistent Live Encounter Quick-Tray on Any Camp Tab */}
      {activeTab !== 'npcs' && encounterTrayOpen && (
        <TribeEncounterSheets
          tribe={tribe}
          campNpcs={campNpcs}
          npcStates={npcStates}
          onUpdateNpcState={onUpdateNpcState}
          perspective={perspective}
          customVisuals={customVisuals}
          onUploadNpcPortrait={onUploadNpcPortrait}
          onGenerateNpcPortrait={onGenerateNpcPortrait}
          onResetNpcPortrait={onResetNpcPortrait}
          onUpdateNpcVisualPrefs={onUpdateNpcVisualPrefs}
          compactTray
          onOpenFullTab={() => {
            setEncounterTrayOpen(false);
            setActiveTab('npcs');
          }}
        />
      )}

      {/* TAB 1: OVERVIEW & SPECIALIZED INTERACTIVE TOOLS */}
      {activeTab === 'overview' && (
        <div className="space-y-10">
          {/* Read-Aloud & Player vs DM Split */}
          <section className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#6E2B3A]">
                Active Mode: {ENCOUNTER_MODES.find((m) => m.id === encounterMode)?.label} ·{' '}
                {currentMode.summary}
              </p>
              <blockquote className="text-lg font-display italic text-[#2D3038] leading-relaxed py-3.5 px-5 rounded-lg bg-[#FFFFFF] border border-[#DBD7CD]">
                &ldquo;{currentMode.readAloud}&rdquo;
              </blockquote>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-[#2D3038]">What the Players See</h2>
                <p className="text-sm text-[#454851] leading-relaxed">{currentMode.playerView}</p>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-[#6E2B3A]">
                  {perspective === 'dm'
                    ? 'DM Reality (Behind the Screen)'
                    : 'DM Reality (Hidden in Player View)'}
                </h2>
                {perspective === 'dm' ? (
                  <p className="text-sm text-[#383B43] leading-relaxed">{currentMode.dmReality}</p>
                ) : (
                  <p className="text-sm text-[#747780] italic">
                    Switch back to DM Reality above to reveal hidden motives, covert recon, and supernatural mechanics.
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#DFDBD2] text-sm">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-xs text-[#646770]">Inherent Bloodline Power</p>
                  <button
                    type="button"
                    onClick={() => onOpenGuideRef(tribe.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E2B3A] hover:underline"
                  >
                    <BookOpen className="w-3 h-3" />
                    Guide Ref
                  </button>
                </div>
                <p className="text-[#383B43] leading-relaxed">{tribe.bloodlinePower}</p>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-xs text-[#646770]">Relationship to the Mists</p>
                  <button
                    type="button"
                    onClick={() => onOpenGuideRef('mist-navigation')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E2B3A] hover:underline"
                  >
                    <BookOpen className="w-3 h-3" />
                    Guide Ref
                  </button>
                </div>
                <p className="text-[#383B43] leading-relaxed">{tribe.mistRelationship}</p>
              </div>
            </div>
          </section>

          {/* Interactive Camp NPCs & Miniature Text-Based Dialogue Runner */}
          <TribeNpcRoleplayStrip
            key={`roleplay-strip-${tribe.id}`}
            tribe={tribe}
            campNpcs={campNpcs}
            npcStates={npcStates}
            onUpdateNpcState={onUpdateNpcState}
            perspective={perspective}
            customVisuals={customVisuals}
            onOpenNpcSheetsTab={() => setActiveTab('npcs')}
          />

          {/* Specialized Interactive Tribe Module */}
          <div className="pt-6 border-t border-[#DCD8CE]">
            {tribe.id === 'kamii' && (
              <KamiiTools onSuggestStaged={setEncounterMode} perspective={perspective} />
            )}
            {tribe.id === 'equaar' && <EquaarTools perspective={perspective} />}
            {tribe.id === 'vatraska' && <VatraskaTools perspective={perspective} />}
            {tribe.id === 'naiat' && (
              <NaiatTools
                woodsMode={naiatWoodsMode}
                onToggleWoodsMode={setNaiatWoodsMode}
                perspective={perspective}
              />
            )}
            {tribe.id === 'corvara' && <CorvaraTools perspective={perspective} />}
            {tribe.id === 'canjar' && (
              <CanjarTools
                wraithform={manusaWraithform}
                onToggleWraithform={setManusaWraithform}
                perspective={perspective}
              />
            )}
            {tribe.id === 'zarovan' && (
              <ZarovanTools
                wraithform={manusaWraithform}
                onToggleWraithform={setManusaWraithform}
                perspective={perspective}
              />
            )}
            {tribe.id === 'mortu' && <MortuTools perspective={perspective} />}
          </div>
        </div>
      )}

      {/* TAB 2: ALL INTERACTABLE CAMP NPC CHARACTER SHEETS */}
      {activeTab === 'npcs' && (
        <TribeEncounterSheets
          tribe={tribe}
          campNpcs={campNpcs}
          npcStates={npcStates}
          onUpdateNpcState={onUpdateNpcState}
          perspective={perspective}
          customVisuals={customVisuals}
          onUploadNpcPortrait={onUploadNpcPortrait}
          onGenerateNpcPortrait={onGenerateNpcPortrait}
          onResetNpcPortrait={onResetNpcPortrait}
          onUpdateNpcVisualPrefs={onUpdateNpcVisualPrefs}
        />
      )}

      {/* TAB 3: CARAVAN & CANON OUTFITS */}
      {activeTab === 'caravan' && (
        <div className="space-y-10">
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-semibold text-[#2D3038]">Caravan Physical Footprint</h2>
              <button
                type="button"
                onClick={() => onOpenGuideRef('vardo')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Van Richten&apos;s Guide: Vardo Architecture
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 border-t border-[#DCD8CE] pt-5 text-sm">
              <div>
                <p className="text-xs text-[#646770] mb-1">Population & Composition</p>
                <p className="text-[#2D3038] font-medium font-mono tabular-nums">
                  {tribe.caravan.population}
                </p>
                <p className="text-[#52555E] mt-1">{tribe.caravan.children}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Wagon & Vehicle Count</p>
                <p className="text-[#2D3038] font-medium">{tribe.caravan.wagonCount}</p>
                <p className="text-[#52555E] mt-1">{tribe.caravan.vehicles}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Horses & Livestock</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.caravan.horsesAndBeasts}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Paint Scheme & Rigging</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.caravan.paintAndRig}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Camp Signature & Center Pole</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.caravan.campSignature}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E2B3A] mb-1">
                  {perspective === 'dm' ? 'Hidden Compartments (DM Only)' : 'Interior Access'}
                </p>
                <p className="text-[#3C3F47] leading-relaxed">
                  {perspective === 'dm'
                    ? tribe.caravan.hiddenCompartments
                    : 'No outsider is permitted inside any vardo — and not even fellow Vistani step inside the raunie’s wagon.'}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4 pt-6 border-t border-[#DCD8CE]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-semibold text-[#2D3038]">
                Canonical Outfits & Physical Tells
              </h2>
              <span className="text-xs font-medium text-[#6E2B3A]">{tribe.outfits.palette}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
              <div>
                <p className="text-xs text-[#646770] mb-1">Men’s Attire</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.outfits.men}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Women’s Attire</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.outfits.women}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Hair, Facial Hair & Features</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.outfits.hairAndGrooming}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Footwear</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.outfits.footwear}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Jewelry & Children</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.outfits.jewelryAndKids}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E2B3A] mb-1">
                  Instant Visual Tell at the Table
                </p>
                <p className="text-[#2D3038] leading-relaxed font-medium">
                  {tribe.outfits.instantTell}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: HOUR-BY-HOUR TIMELINE & RITUALS */}
      {activeTab === 'timeline' && (
        <div className="space-y-10">
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-semibold text-[#2D3038]">Hour-by-Hour Camp Rhythm</h2>
              <p className="text-sm text-[#5A5D66]">
                Select any phase of the camp cycle to inspect both Player View and DM Reality.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {tribe.timeline.map((beat) => {
                const selected = beat.id === currentBeat.id;
                return (
                  <button
                    key={beat.id}
                    type="button"
                    onClick={() => setSelectedBeatId(beat.id)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      selected
                        ? 'bg-[#FFFFFF] border-[#6E2B3A] text-[#2D3038] shadow-xs'
                        : 'bg-[#ECEAE3] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                    }`}
                  >
                    <span className="block font-mono tabular-nums text-xs text-[#6E2B3A] mb-1">
                      {beat.time}
                    </span>
                    <span className="block text-xs font-medium leading-snug">{beat.phase}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-y border-[#DCD8CE]">
              <div className="space-y-2">
                <p className="text-xs font-mono tabular-nums text-[#646770]">
                  {currentBeat.time} · Player View
                </p>
                <h3 className="text-xl font-semibold text-[#2D3038]">{currentBeat.phase}</h3>
                <p className="text-sm text-[#454851] leading-relaxed">{currentBeat.playerView}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono tabular-nums text-[#6E2B3A]">
                  {currentBeat.time} · DM Reality
                </p>
                <h3 className="text-xl font-semibold text-[#6E2B3A]">What Actually Happens</h3>
                <p className="text-sm text-[#383B43] leading-relaxed">
                  {perspective === 'dm'
                    ? currentBeat.dmReality
                    : 'Switch to DM Reality in the top toolbar to reveal hidden midnight movements and camp mechanics.'}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#2D3038]">Tribe-Specific Rituals & Laws</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onOpenGuideRef('doroq')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline"
                >
                  <BookOpen className="w-3 h-3" />
                  Evening Doroq
                </button>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.ritualNotes.doroq}</p>
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onOpenGuideRef('lunacy')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline"
                >
                  <BookOpen className="w-3 h-3" />
                  Midnight Blue-Moon Rite
                </button>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.ritualNotes.midnightRite}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6E2B3A]">Funeral Pyre & Death</p>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.ritualNotes.funeralAndDeath}</p>
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onOpenGuideRef('prastona-bloodline')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline"
                >
                  <BookOpen className="w-3 h-3" />
                  Unbreakable Law / Exception
                </button>
                <p className="text-[#3C3F47] leading-relaxed">{tribe.ritualNotes.specialLaw}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: INTIMATE INTERACTIONS & MICRO-TELLS */}
      {activeTab === 'interactions' && (
        <div className="space-y-10">
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-semibold text-[#2D3038]">Intimate 1-on-1 Scenes</h2>
              <p className="text-sm text-[#5A5D66]">
                Deep character hooks tying into your Blood Hunter, Jander tending his flower, the three Coven Hags, and Barovia’s deeper canon.
              </p>
            </div>

            <div className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
              {tribe.intimateInteractions.map((scene) => {
                const scenario = MINI_RPG_SCENARIOS[scene.id];
                const isRpgOpen = openMiniRpgIds.includes(scene.id);
                const result = completedRpgResults[scene.id];

                return (
                  <article key={scene.id} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="text-xl font-semibold text-[#2D3038]">{scene.title}</h3>
                        <p className="text-xs text-[#646770]">
                          <span className="font-medium text-[#6E2B3A]">Target: {scene.hookTarget}</span>
                          {result && (
                            <>
                              {' '}
                              ·{' '}
                              <span
                                className={
                                  result.outcome === 'boon'
                                    ? 'text-[#1E5E3A] font-medium'
                                    : result.outcome === 'slight'
                                      ? 'text-[#8E1F2E] font-medium'
                                      : 'text-[#7C4A0C] font-medium'
                                }
                              >
                                Last Run: {result.title}
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      {scenario && (
                        <button
                          type="button"
                          onClick={() => toggleMiniRpg(scene.id)}
                          aria-expanded={isRpgOpen}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                            isRpgOpen
                              ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230]'
                              : 'bg-[#FFFFFF] border-[#B97A88] text-[#6E2B3A] hover:bg-[#F8ECEE]'
                          }`}
                        >
                          {isRpgOpen ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              Hide Text RPG
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              Play Text RPG
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-[#454851] leading-relaxed">{scene.setup}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-sm">
                      <div>
                        <p className="text-xs text-[#646770] mb-1">Player Takeaway</p>
                        <p className="text-[#383B43]">{scene.playerTakeaway}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#6E2B3A] mb-1">DM Truth</p>
                        <p className="text-[#383B43]">
                          {perspective === 'dm'
                            ? scene.dmTruth
                            : 'Switch to DM Reality to inspect the hidden consequence of this scene.'}
                        </p>
                      </div>
                    </div>

                    {scenario && isRpgOpen && (
                      <InteractionMiniRpg
                        scenario={scenario}
                        perspective={perspective}
                        customVisual={customVisuals[scenario.npcId]}
                        onApplySignal={onChangeSignal}
                        onAppendNote={handleAppendNoteLine}
                        onCompleteOutcome={(outcome, title) =>
                          setCompletedRpgResults((prev) => ({
                            ...prev,
                            [scene.id]: { outcome, title },
                          }))
                        }
                      />
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-2xl font-semibold text-[#2D3038]">
                  Small Micro-Interactions & Background Tells
                </h2>
                <p className="text-sm text-[#5A5D66]">
                  Check off subtle camp clues as your players catch them (saved automatically in your browser).
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-medium text-[#6E2B3A]">
                Spotted: {tribe.microTells.filter((t) => spottedTells.includes(t.id)).length} /{' '}
                {tribe.microTells.length}
              </span>
            </div>

            <div className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
              {tribe.microTells.map((tell) => {
                const checked = spottedTells.includes(tell.id);
                return (
                  <button
                    key={tell.id}
                    type="button"
                    onClick={() => onToggleTell(tell.id)}
                    className="w-full py-4 text-left flex items-start justify-between gap-4 hover:bg-[#ECEAE3]/70 px-2 -mx-2 rounded transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#6E2B3A] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#8A8C94] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            checked ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                          }`}
                        >
                          {tell.label}
                        </p>
                        <p className="text-sm text-[#52555E] mt-0.5">{tell.detail}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#646770] whitespace-nowrap shrink-0">
                      DC {tell.perceptionDc}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: SIGNAL & FAILURE TREE + SESSION NOTES */}
      {activeTab === 'signals' && (
        <div className="space-y-10">
          <section className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-2xl font-semibold text-[#2D3038]">
                  Signal State & Escalation Tree
                </h2>
                <p className="text-sm text-[#5A5D66]">
                  Track active hospitality standing from Welcomed down through Red Level 1–3 curses.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenSignalLegend(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline transition-colors whitespace-nowrap"
                >
                  <Info className="w-3.5 h-3.5" />
                  Open Signal Legend
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSignal('green')}
                  className="inline-flex items-center gap-1.5 text-xs text-[#5A5D66] hover:text-[#2D3038] transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset to Green
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SIGNAL_ORDER.map((level) => {
                const opt = SIGNAL_META[level];
                const signalInfo = tribe.signals[level];
                const isSelected = activeSignal === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeSignal(opt.id)}
                    title={`${signalInfo.title} — ${signalInfo.campReaction}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      isSelected
                        ? opt.buttonToneClass
                        : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isSelected && opt.id === 'red3' ? 'bg-[#FAF8F5]' : opt.dotClass
                      }`}
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="py-5 border-y border-[#DCD8CE] grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-xs text-[#646770] mb-1">Active State & Trigger</p>
                <p className="font-semibold text-[#2D3038] mb-1">{currentSignalData.title}</p>
                <p className="text-[#4F525B]">{currentSignalData.trigger}</p>
              </div>
              <div>
                <p className="text-xs text-[#646770] mb-1">Immediate Camp Reaction</p>
                <p className="text-[#3C3F47] leading-relaxed">{currentSignalData.campReaction}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E2B3A] mb-1">
                  Table / Mechanical Consequence
                </p>
                <p className="text-[#2D3038] leading-relaxed">
                  {currentSignalData.mechanicalEffect}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-xs font-medium text-[#8C520C] mb-1">
                  Small High-Level Insult Trigger
                </p>
                <p className="text-[#3C3F47]">{tribe.signals.smallHighLevelInsult}</p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenGuideRef('five-curses')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E1F2E] hover:underline mb-1"
                >
                  <BookOpen className="w-3 h-3" />
                  Escape-Clause Curse Template
                </button>
                <p className="italic text-[#3C3F47]">{tribe.signals.curseTemplate}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#1E5E3A] mb-1">Earned Boon</p>
                <p className="text-[#3C3F47]">{tribe.signals.boon}</p>
              </div>
            </div>
          </section>

          <section className="space-y-3 pt-6 border-t border-[#DCD8CE]">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-semibold text-[#2D3038]">
                DM Camp Scratchpad ({tribe.name})
              </h2>
              <span className="text-xs text-[#646770]">Saved locally in browser</span>
            </div>
            <textarea
              rows={5}
              value={sessionNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder={`Record NPC names, Blood Hunter ties, stolen items, or trail paaterns for this ${tribe.name} encounter...`}
              className="w-full rounded-lg bg-[#FFFFFF] border border-[#D6D2C7] p-4 text-sm text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A] leading-relaxed"
            />
          </section>
        </div>
      )}

      {/* Floating Compact D&D Dice Roller (d20, d6, d8 & Polyhedral Set) */}
      <FloatingDiceRoller tribeName={tribe.name} />
    </div>
  );
}
