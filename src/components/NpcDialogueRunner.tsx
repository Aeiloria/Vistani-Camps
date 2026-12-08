import { useMemo, useState, type FormEvent } from 'react';
import {
  BookmarkPlus,
  Check,
  Dices,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type {
  NpcAttitude,
  NpcCharacter,
  PerspectiveMode,
  TribeCamp,
} from '../types/vistani';
import { buildNpcDialogueTree, type DialogueChoice } from '../data/npcDialogueCues';

interface TranscriptEntry {
  id: string;
  playerPrompt?: string;
  rollSummary?: {
    skill: string;
    total: number;
    dc: number;
    passed: boolean;
  };
  speakerLine: string;
  stageDirection: string;
  dmSubtext: string;
}

interface NpcDialogueRunnerProps {
  npc: NpcCharacter;
  tribe: TribeCamp;
  attitude: NpcAttitude;
  perspective: PerspectiveMode;
  onUpdateAttitude: (next: NpcAttitude) => void;
  onAppendNote: (line: string) => void;
  compact?: boolean;
}

const ATTITUDE_LABELS: Record<NpcAttitude, string> = {
  helpful: 'Helpful',
  cautious: 'Cautious',
  guarded: 'Guarded',
  hostile: 'Hostile',
};

const TONE_CLASSES: Record<DialogueChoice['tone'], string> = {
  respectful:
    'border-[#96C9AB] bg-[#F5FBF7] text-[#216640] hover:bg-[#E8F5EE] hover:border-[#216640]',
  trade:
    'border-[#DFC69B] bg-[#FDF9F0] text-[#7C4A0C] hover:bg-[#FDF4E3] hover:border-[#B87A14]',
  probe:
    'border-[#C8B0B7] bg-[#FCF7F8] text-[#6E2B3A] hover:bg-[#F8ECEE] hover:border-[#6E2B3A]',
  tense:
    'border-[#E09BA5] bg-[#FEF6F7] text-[#8E1F2E] hover:bg-[#FCEBEE] hover:border-[#8E1F2E]',
  reset:
    'border-[#D6D2C7] bg-[#F7F6F2] text-[#4B4E57] hover:bg-[#ECEAE3] hover:text-[#2D3038]',
};

function buildCustomCueReply(
  input: string,
  npc: NpcCharacter,
  tribe: TribeCamp,
  attitude: NpcAttitude,
): { speakerLine: string; stageDirection: string; dmSubtext: string; nextNodeId?: string } {
  const q = input.toLowerCase();
  const firstName = npc.name.split(' ')[0];
  const gear = npc.signatureGear[0] ?? 'keepsake';

  if (/(strahd|devil|count|castle|ravenloft|vampire|blood)/i.test(q)) {
    return {
      speakerLine:
        attitude === 'helpful'
          ? `"Do not say his name louder than the fire crackles, friend. The ${tribe.name} remember the old pact—keep your silver close and never enter his road after midnight."`
          : `"We do not speak the landlord’s name to strangers passing through our smoke. Drink, warm your boots, and choose a safer question."`,
      stageDirection: `${firstName} glances quickly past the wagon eaves, fingers brushing their ${gear.toLowerCase()}.`,
      dmSubtext: `Mentioning Strahd tests camp trust immediately. Hidden hook for ${npc.name}: ${npc.dmSecret}`,
    };
  }

  if (/(hag|pie|mill|bonegrinder|coven|nightmare|dream|morgantha)/i.test(q)) {
    return {
      speakerLine:
        attitude === 'hostile'
          ? `"If the windmill hags have your scent, do not drag it into our circle."`
          : `"Sweet pastry on the Barovian road always costs more than copper. Watch who stops dreaming—and burn any crust you did not bake yourself."`,
      stageDirection: `${firstName} spits once into the ash rim—a quiet Patterna ward against hag-craft.`,
      dmSubtext: `Vistani recognize coven-taint quickly. Tie this cue into ${npc.name}'s secret: ${npc.dmSecret}`,
    };
  }

  if (/(mist|fog|border|leave|escape|road|path|vallaki|tser|barovia)/i.test(q)) {
    return {
      speakerLine: `"The road only obeys wheels that know its turns. ${tribe.mistRelationship.split('.')[0]}."`,
      stageDirection: `Nods toward the edge of the clearing where the mist curls around the wheels.`,
      dmSubtext: `Tribe Mist Lore: ${tribe.mistRelationship}`,
      nextNodeId: 'mists_cue',
    };
  }

  if (/(gold|coin|silver|buy|sell|trade|barter|pay|gift|item)/i.test(q)) {
    return {
      speakerLine:
        attitude === 'hostile'
          ? `"Keep your purse shut, giorgio. Coin does not buy back broken hospitality."`
          : `"Coin spends well enough in Vallaki, though a fair trade or a useful truth weighs heavier by a ${tribe.name} fire. Show me what you offer."`,
      stageDirection: `Tilts their head and weighs the offer calmly, resting one hand on their ${gear.toLowerCase()}.`,
      dmSubtext: `Tribe boon if they earn Green standing: ${tribe.signals.boon}`,
      nextNodeId: 'tribe_craft',
    };
  }

  if (/(curse|evil eye|hex|vardo|raunie|law|prastona|exile|mortu)/i.test(q)) {
    return {
      speakerLine: `"A Vistani word is not spoken lightly, and no outsider steps inside a vardo uninvited. Mind ${tribe.name} custom and you will leave with only the curses you brought."`,
      stageDirection: `${npc.mannerism}`,
      dmSubtext: `Camp Law: ${tribe.ritualNotes.specialLaw} | Curse Template: ${tribe.signals.curseTemplate}`,
      nextNodeId: 'law_warning',
    };
  }

  if (/(threat|weapon|sword|kill|attack|steal|fight|draw)/i.test(q)) {
    return {
      speakerLine: `"Draw steel in our firelight and you will not fight one Vistani—you will carry a mark every caravan in Barovia reads from fifty yards."`,
      stageDirection: `${firstName} shifts weight onto the balls of their feet; nearby laughter drops to dead quiet.`,
      dmSubtext: `Escalation warning! Trigger Red standing if the party presses violence. Small insult trigger: ${tribe.signals.smallHighLevelInsult}`,
      nextNodeId: 'law_warning',
    };
  }

  return {
    speakerLine:
      attitude === 'helpful'
        ? `"You speak plainly—I like that. Listen closely: ${npc.voiceCue.replace(/^["“]|["”]$/g, '')}"`
        : attitude === 'hostile'
          ? `"Save your breath, giorgio. Say what you want plainly and step back from the wagons."`
          : `${npc.voiceCue} "Tell me why that matters to you before I spend another breath on it."`,
    stageDirection: `${npc.mannerism}`,
    dmSubtext: `Improvised cue for "${input}". Weave in ${npc.name}'s secret if players press well: ${npc.dmSecret}`,
  };
}

export function NpcDialogueRunner({
  npc,
  tribe,
  attitude,
  perspective,
  onUpdateAttitude,
  onAppendNote,
  compact = false,
}: NpcDialogueRunnerProps) {
  const nodes = useMemo(
    () => buildNpcDialogueTree(npc, tribe, attitude),
    [npc, tribe, attitude],
  );

  const [currentNodeId, setCurrentNodeId] = useState<string>('start');
  const [customCue, setCustomCue] = useState<string>('');
  const [history, setHistory] = useState<TranscriptEntry[]>(() => {
    const startNode = nodes.start;
    return [
      {
        id: 'init',
        speakerLine: startNode.speakerLine,
        stageDirection: startNode.stageDirection,
        dmSubtext: startNode.dmSubtext,
      },
    ];
  });
  const [loggedNoteKey, setLoggedNoteKey] = useState<string | null>(null);

  const currentNode = nodes[currentNodeId] ?? nodes.start;
  const latestEntry = history[history.length - 1];

  const handleSelectChoice = (choice: DialogueChoice) => {
    let targetId = choice.nextNodeId;
    let rollSummary: TranscriptEntry['rollSummary'];

    if (choice.skillCheck) {
      const die = Math.floor(Math.random() * 20) + 1;
      const bonus = 2;
      const total = die + bonus;
      const passed = total >= choice.skillCheck.dc;
      targetId = passed ? choice.nextNodeId : choice.skillCheck.failNodeId;
      rollSummary = {
        skill: choice.skillCheck.skill,
        total,
        dc: choice.skillCheck.dc,
        passed,
      };
    }

    const nextNode = nodes[targetId] ?? nodes.start;
    setCurrentNodeId(nextNode.id);
    setLoggedNoteKey(null);

    if (choice.tone === 'reset' && targetId === 'start') {
      setHistory([
        {
          id: `reset-${Date.now()}`,
          playerPrompt: choice.label,
          speakerLine: nextNode.speakerLine,
          stageDirection: nextNode.stageDirection,
          dmSubtext: nextNode.dmSubtext,
        },
      ]);
      return;
    }

    setHistory((prev) => [
      ...prev.slice(-4),
      {
        id: `${Date.now()}-${Math.random()}`,
        playerPrompt: choice.label,
        rollSummary,
        speakerLine: nextNode.speakerLine,
        stageDirection: nextNode.stageDirection,
        dmSubtext: nextNode.dmSubtext,
      },
    ]);
  };

  const handleSubmitCustomCue = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customCue.trim();
    if (!trimmed) return;

    const reply = buildCustomCueReply(trimmed, npc, tribe, attitude);
    if (reply.nextNodeId && nodes[reply.nextNodeId]) {
      setCurrentNodeId(reply.nextNodeId);
    }
    setLoggedNoteKey(null);
    setHistory((prev) => [
      ...prev.slice(-4),
      {
        id: `custom-${Date.now()}-${Math.random()}`,
        playerPrompt: trimmed,
        speakerLine: reply.speakerLine,
        stageDirection: reply.stageDirection,
        dmSubtext: reply.dmSubtext,
      },
    ]);
    setCustomCue('');
  };

  const handleReset = () => {
    const freshStart = nodes.start;
    setCurrentNodeId('start');
    setLoggedNoteKey(null);
    setCustomCue('');
    setHistory([
      {
        id: `fresh-${Date.now()}`,
        speakerLine: freshStart.speakerLine,
        stageDirection: freshStart.stageDirection,
        dmSubtext: freshStart.dmSubtext,
      },
    ]);
  };

  const handleLogCueToNotes = () => {
    const snippet =
      latestEntry?.playerPrompt
        ? `Dialogue with ${npc.name} ("${latestEntry.playerPrompt}"): ${latestEntry.speakerLine.slice(0, 110)}`
        : currentNode.noteSnippet ??
          `Roleplay cue with ${npc.name}: ${currentNode.speakerLine.slice(0, 110)}`;
    onAppendNote(snippet);
    setLoggedNoteKey(latestEntry?.id ?? currentNode.id);
  };

  return (
    <div className="rounded-lg border border-[#D6D2C7] bg-[#FAF9F6] overflow-hidden text-xs">
      {/* Runner Header */}
      <div className="px-3.5 py-2 bg-[#ECEAE3] border-b border-[#D6D2C7] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <MessageSquare className="w-3.5 h-3.5 text-[#6E2B3A] shrink-0" />
          <span className="font-semibold text-[#2D3038] truncate">
            Quick Roleplay Dialogue · {npc.name.split(' ')[0]}
          </span>
          <span className="text-[11px] text-[#646770] font-mono hidden sm:inline">
            ({ATTITUDE_LABELS[attitude]})
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5A5D66] hover:text-[#2D3038] transition-colors whitespace-nowrap"
          title="Restart quick dialogue scene"
        >
          <RotateCcw className="w-3 h-3" />
          Restart
        </button>
      </div>

      {/* Scrollable Miniature Dialogue Log */}
      <div className={`p-3.5 space-y-3 overflow-y-auto ${compact ? 'max-h-52' : 'max-h-64'}`}>
        {history.map((entry, idx) => {
          const isLatest = idx === history.length - 1;
          return (
            <div
              key={entry.id}
              className={`space-y-1.5 ${
                !isLatest ? 'opacity-70 pb-2.5 border-b border-[#E6E2D9]' : ''
              }`}
            >
              {entry.playerPrompt && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5A5D66]">
                  <span className="font-semibold text-[#2D3038]">Party:</span>
                  <span>{entry.playerPrompt}</span>
                  {entry.rollSummary && (
                    <span
                      className={`font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded border ${
                        entry.rollSummary.passed
                          ? 'bg-[#E8F5EE] border-[#96C9AB] text-[#216640]'
                          : 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                      }`}
                    >
                      {entry.rollSummary.skill} {entry.rollSummary.total} vs DC{' '}
                      {entry.rollSummary.dc} ({entry.rollSummary.passed ? 'Pass' : 'Fail'})
                    </span>
                  )}
                </div>
              )}

              <blockquote className="rounded-md bg-[#FFFFFF] border border-[#DFDBD2] px-3 py-2 font-display text-sm italic text-[#2D3038] leading-relaxed">
                {entry.speakerLine}
              </blockquote>

              <p className="text-[11px] text-[#5A5D66] leading-snug">
                <span className="font-medium text-[#454851]">Cue: </span>
                {entry.stageDirection}
              </p>

              {isLatest && perspective === 'dm' && (
                <p className="text-[11px] text-[#592330] bg-[#F8ECEE] border border-[#DFC0C8] rounded px-2.5 py-1.5 leading-snug flex items-start gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#6E2B3A] shrink-0 mt-0.5" />
                  <span>
                    <span className="font-semibold">DM Cue: </span>
                    {entry.dmSubtext}
                  </span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Branching Choices, Custom Cue Input & Quick Table Actions */}
      <div className="px-3.5 py-3 bg-[#F4F3EF] border-t border-[#DFDBD2] space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {currentNode.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => handleSelectChoice(choice)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors text-left ${TONE_CLASSES[choice.tone]}`}
            >
              {choice.skillCheck && <Dices className="w-3 h-3 shrink-0" />}
              <span>{choice.label}</span>
              {choice.skillCheck && (
                <span className="font-mono tabular-nums opacity-85">
                  ({choice.skillCheck.skill} DC {choice.skillCheck.dc})
                </span>
              )}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmitCustomCue} className="flex items-center gap-1.5">
          <input
            type="text"
            value={customCue}
            onChange={(e) => setCustomCue(e.target.value)}
            maxLength={140}
            placeholder={`Ask ${npc.name.split(' ')[0]} about Strahd, hags, Mists, trade, or camp law...`}
            aria-label={`Type custom party dialogue prompt for ${npc.name}`}
            className="flex-1 rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-2.5 py-1.5 text-[11px] text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
          />
          <button
            type="submit"
            disabled={!customCue.trim()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3 h-3" />
            Prompt
          </button>
        </form>

        <div className="pt-2 border-t border-[#E3DFD6] flex flex-wrap items-center justify-between gap-2">
          {currentNode.suggestedAttitude && currentNode.suggestedAttitude !== attitude ? (
            <button
              type="button"
              onClick={() => onUpdateAttitude(currentNode.suggestedAttitude!)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E2B3A] hover:underline"
            >
              <UserCheck className="w-3 h-3" />
              Shift Attitude → {ATTITUDE_LABELS[currentNode.suggestedAttitude]}
            </button>
          ) : (
            <span className="text-[11px] text-[#646770]">
              Adapts to {npc.name.split(' ')[0]}’s attitude &amp; {tribe.name} canon
            </span>
          )}

          <button
            type="button"
            onClick={handleLogCueToNotes}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
          >
            {loggedNoteKey === (latestEntry?.id ?? currentNode.id) ? (
              <>
                <Check className="w-3 h-3 text-[#216640]" />
                Logged to Notes
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3 h-3" />
                Log Cue to Notes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
