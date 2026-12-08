import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudFog,
  Loader2,
  Moon,
  Send,
  Sparkles,
  Square,
  Sun,
  Sunset,
  Volume2,
  X,
} from 'lucide-react';
import { TRIBE_CAMPS } from '../data/vistaniData';
import type { TribeId } from '../types/vistani';
import {
  CAMP_LANDMARKS,
  mountVistaniCampScene,
  TRIBE_3D_THEMES,
  type CampCameraPreset,
  type CampLandmarkInfo,
  type CampTimeOfDay,
  type VistaniCampController,
} from '../three/vistaniCampScene';

interface VistaniCamp3DViewProps {
  initialTribeId?: TribeId;
  onSelectTribe: (tribeId: TribeId) => void;
  onOpenGuideRef: (refId: string) => void;
}

interface WovenSceneBeat {
  sceneTitle: string;
  readAloud: string;
  patternaLine: string;
  dmReality: string;
  choices: string[];
}

const CAMERA_LABELS: { id: CampCameraPreset; label: string }[] = [
  { id: 'overview', label: 'Camp Overview' },
  { id: 'raunie', label: "Raunie's Vardo" },
  { id: 'doroq', label: 'Doroq Hearth' },
  { id: 'gate', label: 'Paatern Gate' },
];

const LANDMARK_GUIDE_REFS: Record<string, string> = {
  raunie_vardo: 'raunie-captain',
  doroq_hearth: 'doroq',
  tarokka_table: 'tarokka',
  trail_paatern: 'paatern',
  caravan_vardo: 'vardo',
};

export function VistaniCamp3DView({
  initialTribeId = 'naiat',
  onSelectTribe,
  onOpenGuideRef,
}: VistaniCamp3DViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<VistaniCampController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [tribeId, setTribeId] = useState<TribeId>(initialTribeId);
  const [timeOfDay, setTimeOfDay] = useState<CampTimeOfDay>('twilight');
  const [cameraPreset, setCameraPreset] = useState<CampCameraPreset>('overview');
  const [mistLevel, setMistLevel] = useState<number>(1.0);
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [selectedLandmark, setSelectedLandmark] = useState<CampLandmarkInfo | null>(
    CAMP_LANDMARKS.raunie_vardo,
  );

  // Interactive Scene Weaver (free-tier gemini-4-hydrogen + gemini-3.8-flash-lite-tts)
  const [sceneBeat, setSceneBeat] = useState<WovenSceneBeat | null>(null);
  const [sceneLoading, setSceneLoading] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [customAction, setCustomAction] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);

  useEffect(() => {
    setTribeId(initialTribeId);
  }, [initialTribeId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = mountVistaniCampScene(
      container,
      initialTribeId,
      'twilight',
      (landmark) => {
        setSelectedLandmark(landmark);
        setSceneBeat(null);
        setSceneError(null);
      },
    );
    controllerRef.current = controller;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      controller.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setTribeTheme(tribeId);
  }, [tribeId]);

  useEffect(() => {
    controllerRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    controllerRef.current?.setMistLevel(mistLevel);
  }, [mistLevel]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
  };

  const handleSelectCamera = (preset: CampCameraPreset) => {
    setCameraPreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  const activeTheme = TRIBE_3D_THEMES[tribeId];
  const activeTribeMeta = TRIBE_CAMPS.find((t) => t.id === tribeId);

  const weaveScene = async (partyAction = '') => {
    stopAudio();
    setSceneLoading(true);
    setSceneError(null);
    try {
      const res = await fetch('/api/narrator/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tribeName: activeTribeMeta?.name ?? activeTheme.label,
          tasque: activeTheme.tasque,
          timeOfDay:
            timeOfDay === 'twilight'
              ? 'Twilight'
              : timeOfDay === 'moonrise'
                ? 'Full Moon Night (Lunacy)'
                : 'Morning Mist',
          landmark: selectedLandmark?.title ?? 'Central Campfire & Doroq Ring',
          standingSignal: 'yellow',
          partyAction,
          previousSummary: sceneBeat ? `${sceneBeat.sceneTitle}: ${sceneBeat.readAloud}` : '',
        }),
      });
      const data = (await res.json()) as Partial<WovenSceneBeat> & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Scene weaver failed (${res.status})`);
      }
      setSceneBeat({
        sceneTitle: data.sceneTitle || 'Campfire Encounter',
        readAloud: data.readAloud || '',
        patternaLine: data.patternaLine || '',
        dmReality: data.dmReality || '',
        choices: Array.isArray(data.choices) ? data.choices.slice(0, 3) : [],
      });
      setCustomAction('');
    } catch (err) {
      setSceneError(err instanceof Error ? err.message : 'Unable to weave live camp scene.');
    } finally {
      setSceneLoading(false);
    }
  };

  const handleSpeakScene = async () => {
    if (!sceneBeat) return;
    if (speaking) {
      stopAudio();
      return;
    }
    setVoiceLoading(true);
    setSceneError(null);
    try {
      const spokenText = `${sceneBeat.readAloud} ${sceneBeat.patternaLine}`.trim();
      const res = await fetch('/api/narrator/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, persona: 'raunie' }),
      });
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice playback failed.');
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => setSpeaking(false);
      await audio.play();
      setSpeaking(true);
    } catch (err) {
      setSceneError(err instanceof Error ? err.message : 'Unable to play voice audio.');
    } finally {
      setVoiceLoading(false);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] min-h-[540px] overflow-hidden bg-[#364054]">
      {/* Isolated WebGL canvas mount node — React renders zero children inside */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Title Strip (solid archival surface, no backdrop-filter over WebGL) */}
      <div className="absolute top-4 left-4 z-10 pointer-events-auto max-w-xs bg-[#F4F3EF]/95 border border-[#D6D2C7] rounded-md px-3.5 py-2.5 shadow-sm">
        <p className="text-[11px] font-mono text-[#6E2B3A]">
          {activeTheme.tasque} Tasque · Interactive 3D Diorama
        </p>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <h1 className="font-display text-base font-semibold text-[#2D3038] truncate">
            {activeTheme.label}
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenGuideRef(tribeId)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3C3F47] hover:text-[#6E2B3A] hover:underline"
            >
              <BookOpen className="w-3 h-3" />
              Guide
            </button>
            <button
              type="button"
              onClick={() => onSelectTribe(tribeId)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E2B3A] hover:underline"
            >
              Camp Sheet
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#5A5D66] mt-1">
          Drag to orbit · Scroll to zoom · Click any vardo, hearth, table, or gate post to inspect.
        </p>
      </div>

      {/* Clickable Landmark Field Note & Live Scene Weaver Card (Top-Right) */}
      {selectedLandmark && (
        <div className="absolute top-4 right-4 z-10 pointer-events-auto w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-12rem)] overflow-y-auto bg-[#F4F3EF]/95 border border-[#D6D2C7] rounded-md p-4 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <button
                type="button"
                onClick={() =>
                  onOpenGuideRef(LANDMARK_GUIDE_REFS[selectedLandmark.id] ?? tribeId)
                }
                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6E2B3A] hover:underline text-left"
              >
                <BookOpen className="w-3 h-3 shrink-0" />
                {selectedLandmark.chapterRef}
              </button>
              <h2 className="font-display text-base font-semibold text-[#2D3038]">
                {selectedLandmark.title}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close landmark card"
              onClick={() => {
                stopAudio();
                setSelectedLandmark(null);
              }}
              className="p-1 rounded text-[#5A5D66] hover:text-[#2D3038]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[#3C3F47]">{selectedLandmark.summary}</p>
          <p className="text-[11px] leading-relaxed text-[#592330] bg-[#F8ECEE] border border-[#DFC0C8] rounded px-2.5 py-1.5">
            <span className="font-semibold">Camp Law: </span>
            {selectedLandmark.vistaniRule}
          </p>

          {/* Live Interactive Scene Weaver Controls */}
          <div className="pt-2 border-t border-[#DFDBD2] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={sceneLoading}
                onClick={() => void weaveScene()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-50 transition-colors"
              >
                {sceneLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {sceneLoading
                  ? 'Weaving Scene...'
                  : sceneBeat
                    ? 'Fresh Arrival Beat'
                    : 'Weave Live Scene'}
              </button>

              {sceneBeat && (
                <button
                  type="button"
                  disabled={voiceLoading}
                  onClick={() => void handleSpeakScene()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A]"
                >
                  {voiceLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : speaking ? (
                    <Square className="w-3 h-3" />
                  ) : (
                    <Volume2 className="w-3 h-3" />
                  )}
                  {speaking ? 'Stop' : 'Read Aloud'}
                </button>
              )}
            </div>

            {sceneError && (
              <p className="text-[11px] text-[#6E2B3A] bg-[#F8ECEE] border border-[#DFC0C8] rounded px-2.5 py-1.5">
                {sceneError}
              </p>
            )}

            {sceneBeat && (
              <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded p-3 space-y-2.5 text-xs">
                <p className="font-display text-sm font-semibold text-[#2D3038]">
                  {sceneBeat.sceneTitle}
                </p>
                <p className="leading-relaxed text-[#333640]">{sceneBeat.readAloud}</p>
                {sceneBeat.patternaLine && (
                  <p className="italic text-[#6E2B3A] border-l-2 border-[#6E2B3A] pl-2.5">
                    {sceneBeat.patternaLine}
                  </p>
                )}
                {sceneBeat.dmReality && (
                  <p className="text-[11px] text-[#4B4E57] bg-[#F7F6F2] rounded px-2 py-1.5">
                    <span className="font-semibold text-[#2D3038]">DM Reality: </span>
                    {sceneBeat.dmReality}
                  </p>
                )}

                {sceneBeat.choices.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-medium text-[#646770]">Steer the Encounter:</p>
                    {sceneBeat.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={sceneLoading}
                        onClick={() => void weaveScene(choice)}
                        className="w-full text-left px-2.5 py-1.5 text-[11px] rounded border border-[#DFDBD2] bg-[#F4F3EF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors disabled:opacity-50"
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (customAction.trim()) void weaveScene(customAction.trim());
                  }}
                  className="flex items-center gap-1.5 pt-1"
                >
                  <input
                    type="text"
                    value={customAction}
                    onChange={(e) => setCustomAction(e.target.value)}
                    maxLength={240}
                    placeholder="Or type party action..."
                    className="flex-1 px-2.5 py-1 text-[11px] bg-[#F7F6F2] border border-[#D6D2C7] rounded text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                  />
                  <button
                    type="submit"
                    disabled={sceneLoading || !customAction.trim()}
                    aria-label="Send custom party action"
                    className="p-1.5 rounded bg-[#2D3038] text-[#FAF8F5] hover:bg-[#434857] disabled:opacity-40"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (<= 15% viewport height, no backdrop-filter) */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-full max-w-4xl bg-[#F4F3EF]/95 border border-[#D6D2C7] rounded-md shadow-sm overflow-hidden">
          <div className="px-3.5 py-2 flex items-center justify-between gap-3 border-b border-[#DFDBD2]">
            <div className="flex flex-wrap items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#6E2B3A] shrink-0" />
              {CAMERA_LABELS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => handleSelectCamera(cam.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors ${
                    cameraPreset === cam.id
                      ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                      : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:text-[#2D3038]'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E57] hover:text-[#2D3038] shrink-0"
            >
              <span>{dockExpanded ? 'Collapse' : 'Controls'}</span>
              {dockExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {dockExpanded && (
            <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="camp-3d-tribe-select"
                  className="text-[11px] font-medium text-[#5A5D66] whitespace-nowrap"
                >
                  Tribe Camp
                </label>
                <select
                  id="camp-3d-tribe-select"
                  value={tribeId}
                  onChange={(e) => setTribeId(e.target.value as TribeId)}
                  className="px-2.5 py-1 text-xs bg-[#FFFFFF] border border-[#D6D2C7] rounded text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
                >
                  {TRIBE_CAMPS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.tasque})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'twilight' as CampTimeOfDay, label: 'Twilight', icon: Sunset },
                    { id: 'moonrise' as CampTimeOfDay, label: 'Full Moon', icon: Moon },
                    { id: 'mist-dawn' as CampTimeOfDay, label: 'Morning Mist', icon: Sun },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = timeOfDay === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setTimeOfDay(mode.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border transition-colors ${
                        active
                          ? 'bg-[#2D3038] border-[#2D3038] text-[#FAF8F5]'
                          : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:text-[#2D3038]'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <CloudFog className="w-3.5 h-3.5 text-[#5A5D66]" />
                <label htmlFor="camp-3d-mist" className="text-[11px] font-medium text-[#5A5D66]">
                  Mist
                </label>
                <input
                  id="camp-3d-mist"
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.1}
                  value={mistLevel}
                  onChange={(e) => setMistLevel(Number(e.target.value))}
                  className="w-24 accent-[#6E2B3A]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
