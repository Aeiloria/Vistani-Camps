import { useRef, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type { DossierCategory } from '../lib/firebase';

interface GroundingSource {
  title: string;
  uri: string;
}

interface ResearchResult {
  query: string;
  answer: string;
  sources: GroundingSource[];
}

interface LiveLoreResearchPanelProps {
  onSaveToDossier: (payload: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
  }) => Promise<void>;
}

const PRESET_BRIEFS: { label: string; focus: string; query: string }[] = [
  {
    label: 'Tasque Time Philosophies',
    focus: 'Ch. III: The Three Tasques',
    query:
      'Compare how the Kaldresh, Boem, and Manusa tasques view time, hospitality, and giorgio trade in Van Richten\'s Guide to the Vistani.',
  },
  {
    label: 'Static Burn & Mortu Exile',
    focus: 'Ch. V: Static Burn & Mortu',
    query:
      'Explain how Static Burn progresses day by day when a Vistana is trapped in one place, and how a Vistana becomes Mortu or a Darkling.',
  },
  {
    label: 'The Five Vistani Curse Types',
    focus: 'Ch. IV: Curses and the Evil Eye',
    query:
      'Detail The Scar, The Poisonous Carrot, Doombringer, Alienation, and Torture and Terror curses, including Focus Items and escape clauses.',
  },
  {
    label: 'Doroq & Full-Moon Lunacy',
    focus: 'Ch. II & Ch. V: Camp Night Life',
    query:
      'Describe what happens during a private evening doroq council and how full-moon Lunacy changes Vistani camp behavior and rest.',
  },
  {
    label: 'Raunie, Captain & Decoys',
    focus: 'Ch. II: Dual Leadership',
    query:
      'How do a caravan\'s Raunie and Captain divide authority, and how do Vistani use decoy leaders and Prastona law to protect their tribe?',
  },
  {
    label: 'Zarovan Sight vs. The Dukkar',
    focus: 'Ch. V: Prescient Sight',
    query:
      'Explain Zarovan Prescient Sight, Tarokka divination, and why all Vistani dread the birth of a male seer known as the Dukkar (Hyskosa\'s Hexad).',
  },
];

export function LiveLoreResearchPanel({ onSaveToDossier }: LiveLoreResearchPanelProps) {
  const [queryText, setQueryText] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Voice playback state
  const [speaking, setSpeaking] = useState(false);
  const [loadingVoice, setLoadingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
  };

  const runResearch = async (prompt: string, focus = '') => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    stopAudio();
    setLoading(true);
    setErrorMsg(null);
    setVoiceError(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/research/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, focusArea: focus }),
      });
      const data = (await res.json()) as {
        answer?: string;
        sources?: GroundingSource[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || `Research request failed (${res.status})`);
      }
      setResult({
        query: trimmed,
        answer: data.answer || 'No findings returned.',
        sources: Array.isArray(data.sources) ? data.sources : [],
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete research query.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runResearch(queryText, focusArea);
  };

  const handleReadAloud = async () => {
    if (!result) return;
    if (speaking) {
      stopAudio();
      return;
    }
    setLoadingVoice(true);
    setVoiceError(null);
    try {
      const plainExcerpt = result.answer.replace(/[#*_`>-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1200);
      const res = await fetch('/api/narrator/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: plainExcerpt, persona: 'van-richten' }),
      });
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice synthesis failed.');
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => {
        setSpeaking(false);
        setVoiceError('Audio playback failed in browser.');
      };
      await audio.play();
      setSpeaking(true);
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Unable to synthesize speech.');
    } finally {
      setLoadingVoice(false);
    }
  };

  const handleArchiveResult = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const citationBlock =
        result.sources.length > 0
          ? `\n\nCited Sources:\n${result.sources.map((s) => `- ${s.title}: ${s.uri}`).join('\n')}`
          : '';
      await onSaveToDossier({
        title: result.query.slice(0, 120),
        category: 'general',
        subjectTag: focusArea || 'Web-Grounded Lore',
        chapterRef: "Van Richten's Guide to the Vistani",
        body: `${result.answer}${citationBlock}`,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#6E2B3A]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Search-Grounded Ravenloft Research</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
            Ask Van Richten&apos;s Archive
          </h2>
          <p className="text-xs text-[#5A5D66]">
            Query live web-grounded Ravenloft &amp; <em>Van Richten&apos;s Guide to the Vistani</em> scholarship with clickable citations, voice read-aloud, and one-click saving to your Field Dossiers.
          </p>
        </div>

        {/* Preset Research Briefs */}
        <div className="flex flex-wrap gap-2">
          {PRESET_BRIEFS.map((brief) => (
            <button
              key={brief.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setQueryText(brief.query);
                setFocusArea(brief.focus);
                void runResearch(brief.query, brief.focus);
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F4F3EF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors disabled:opacity-50"
            >
              {brief.label}
            </button>
          ))}
        </div>

        {/* Custom Query Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#666870] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setFocusArea('');
              }}
              maxLength={580}
              placeholder="Ask about any Vistani tribe, daily ritual, Patterna term, or Ravenloft curse..."
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] placeholder:text-[#767880] focus:outline-none focus:border-[#6E2B3A]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryText.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-50 transition-colors shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                Research Lore
              </>
            )}
          </button>
        </form>

        {errorMsg && (
          <div className="p-3.5 rounded-md bg-[#F8ECEE] border border-[#D9B6BF] text-xs text-[#6E2B3A]">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Research Output Card */}
      {result && (
        <article className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#ECEAE3]">
            <div className="space-y-1 min-w-0">
              <p className="text-[11px] font-mono text-[#6E2B3A]">
                Grounded Research Brief · {result.sources.length} web citation{result.sources.length === 1 ? '' : 's'}
              </p>
              <h3 className="font-display text-xl font-semibold text-[#2D3038] break-words">
                {result.query}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={loadingVoice}
                onClick={() => void handleReadAloud()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  speaking
                    ? 'bg-[#2D3038] border-[#2D3038] text-[#FAF8F5]'
                    : 'bg-[#F4F3EF] border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A]'
                }`}
              >
                {loadingVoice ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : speaking ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                {loadingVoice ? 'Synthesizing...' : speaking ? 'Stop Audio' : 'Read Aloud'}
              </button>

              <button
                type="button"
                disabled={saving || savedNotice}
                onClick={() => void handleArchiveResult()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-60 transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                {savedNotice ? 'Saved to Dossiers' : saving ? 'Saving...' : 'Save to Dossiers'}
              </button>
            </div>
          </div>

          {voiceError && (
            <div className="p-2.5 rounded bg-[#F8ECEE] border border-[#D9B6BF] text-xs text-[#6E2B3A]">
              {voiceError}
            </div>
          )}

          <div className="text-sm leading-relaxed text-[#333640] whitespace-pre-line">
            {result.answer}
          </div>

          {result.sources.length > 0 && (
            <div className="pt-4 border-t border-[#ECEAE3] space-y-2">
              <p className="text-xs font-semibold text-[#2D3038]">Web Citations</p>
              <div className="flex flex-wrap gap-2">
                {result.sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded border border-[#DFDBD2] bg-[#F7F6F2] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors max-w-xs truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{src.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </article>
      )}
    </section>
  );
}
