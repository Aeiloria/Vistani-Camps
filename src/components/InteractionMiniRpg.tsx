import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Dices,
  RotateCcw,
  Sparkles,
  ScrollText,
  ArrowRight,
  Flag,
} from 'lucide-react';
import type {
  MiniRpgChoice,
  MiniRpgScenario,
  PerspectiveMode,
  SignalLevel,
} from '../types/vistani';
import { VISTANI_NPCS } from '../data/npcData';
import { NpcAvatar } from './NpcVisuals';
import { SIGNAL_META } from './StandingSignalLegend';
import type { CustomNpcVisual } from '../utils/portraitStorage';

interface TranscriptEntry {
  id: string;
  nodeId: string;
  narration: string;
  npcDialogue?: string;
  dmHint?: string;
  chosenLabel?: string;
  rollSummary?: {
    skill: string;
    dc: number;
    die: number;
    mod: number;
    total: number;
    passed: boolean;
    overridden?: boolean;
  };
  gainedItem?: string;
}

interface InteractionMiniRpgProps {
  scenario: MiniRpgScenario;
  perspective: PerspectiveMode;
  onApplySignal: (level: SignalLevel) => void;
  onAppendNote: (line: string) => void;
  onCompleteOutcome?: (outcome: 'boon' | 'guarded' | 'slight', title: string) => void;
  customVisual?: CustomNpcVisual;
}

export function InteractionMiniRpg({
  scenario,
  perspective,
  onApplySignal,
  onAppendNote,
  onCompleteOutcome,
  customVisual,
}: InteractionMiniRpgProps) {
  const npc = VISTANI_NPCS.find((n) => n.id === scenario.npcId);
  const startNode = scenario.nodes[scenario.startNodeId];

  const [currentNodeId, setCurrentNodeId] = useState<string>(scenario.startNodeId);
  const [trust, setTrust] = useState<number>(1);
  const [tension, setTension] = useState<number>(0);
  const [inventory, setInventory] = useState<string[]>([]);
  const [pcMod, setPcMod] = useState<number>(3);
  const [checkBehavior, setCheckBehavior] = useState<'roll' | 'pass' | 'fail'>('roll');
  const [signalApplied, setSignalApplied] = useState(false);
  const [noteLogged, setNoteLogged] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => [
    {
      id: `init-${scenario.startNodeId}`,
      nodeId: scenario.startNodeId,
      narration: startNode.narration,
      npcDialogue: startNode.npcDialogue,
      dmHint: startNode.dmHint,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const currentNode = scenario.nodes[currentNodeId];

  const handleRestart = () => {
    setCurrentNodeId(scenario.startNodeId);
    setTrust(1);
    setTension(0);
    setInventory([]);
    setSignalApplied(false);
    setNoteLogged(false);
    setTranscript([
      {
        id: `init-${Date.now()}`,
        nodeId: scenario.startNodeId,
        narration: startNode.narration,
        npcDialogue: startNode.npcDialogue,
        dmHint: startNode.dmHint,
      },
    ]);
  };

  const handleSelectChoice = (choice: MiniRpgChoice) => {
    let resolvedNodeId = choice.nextNodeId;
    let rollSummary: TranscriptEntry['rollSummary'];

    if (choice.skillCheck) {
      const die = Math.floor(Math.random() * 20) + 1;
      const total = die + pcMod;
      const overridden = perspective === 'dm' && checkBehavior !== 'roll';
      const passed =
        overridden ? checkBehavior === 'pass' : total >= choice.skillCheck.dc;

      rollSummary = {
        skill: choice.skillCheck.skill,
        dc: choice.skillCheck.dc,
        die,
        mod: pcMod,
        total,
        passed,
        overridden,
      };

      if (!passed && choice.failNodeId) {
        resolvedNodeId = choice.failNodeId;
      }
    }

    const nextNode = scenario.nodes[resolvedNodeId];
    if (!nextNode) return;

    const succeeded = !rollSummary || rollSummary.passed;
    if (succeeded && choice.trustDelta) {
      setTrust((prev) => Math.max(0, Math.min(3, prev + (choice.trustDelta ?? 0))));
    }
    if (!succeeded) {
      setTension((prev) => Math.min(3, prev + 1));
    } else if (choice.tensionDelta) {
      setTension((prev) => Math.max(0, Math.min(3, prev + (choice.tensionDelta ?? 0))));
    }

    let gainedItem: string | undefined;
    if (succeeded && choice.grantItem) {
      gainedItem = choice.grantItem;
      setInventory((prev) =>
        prev.includes(choice.grantItem!) ? prev : [...prev, choice.grantItem!],
      );
    }

    setTranscript((prev) => {
      const updated = [...prev];
      const lastIdx = updated.length - 1;
      if (lastIdx >= 0) {
        updated[lastIdx] = {
          ...updated[lastIdx],
          chosenLabel: choice.label,
          rollSummary,
          gainedItem,
        };
      }
      updated.push({
        id: `${Date.now()}-${resolvedNodeId}`,
        nodeId: resolvedNodeId,
        narration: nextNode.narration,
        npcDialogue: nextNode.npcDialogue,
        dmHint: nextNode.dmHint,
      });
      return updated;
    });

    setCurrentNodeId(resolvedNodeId);

    if (nextNode.ending && onCompleteOutcome) {
      onCompleteOutcome(nextNode.ending.outcome, nextNode.ending.title);
    }
  };

  const handleApplyEndingSignal = () => {
    if (!currentNode.ending) return;
    onApplySignal(currentNode.ending.suggestedSignal);
    setSignalApplied(true);
  };

  const handleLogEndingNote = () => {
    if (!currentNode.ending) return;
    onAppendNote(currentNode.ending.noteLogEntry);
    setNoteLogged(true);
  };

  const outcomeTone =
    currentNode.ending?.outcome === 'boon'
      ? 'bg-[#E8F5EE] border-[#96C9AB] text-[#1E5E3A]'
      : currentNode.ending?.outcome === 'slight'
        ? 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
        : 'bg-[#FDF4E3] border-[#E0BC80] text-[#7C4A0C]';

  return (
    <div className="mt-4 rounded-xl border border-[#CFCAC0] bg-[#F7F6F2] overflow-hidden">
      {/* Mini-RPG Top Strip */}
      <div className="px-4 py-3 bg-[#ECEAE3] border-b border-[#D6D2C7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {npc && <NpcAvatar npc={npc} customVisual={customVisual} size="sm" />}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#2D3038] truncate">
              {npc ? npc.name : 'Camp Encounter'} ·{' '}
              <span className="font-normal text-[#5A5D66]">{scenario.location}</span>
            </p>
            <p className="text-[11px] font-mono tabular-nums text-[#5A5D66]">
              Trust <span className="text-[#1E5E3A] font-medium">{trust}/3</span> · Tension{' '}
              <span
                className={
                  tension >= 2 ? 'text-[#8E1F2E] font-medium' : 'text-[#7C4A0C] font-medium'
                }
              >
                {tension}/3
              </span>
              {inventory.length > 0 && (
                <>
                  {' '}
                  · Clues/Items <span className="text-[#6E2B3A] font-medium">{inventory.length}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* PC Modifier & DM Check Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 text-xs text-[#52555E]">
            <span>PC Bonus:</span>
            <select
              value={pcMod}
              onChange={(e) => setPcMod(Number(e.target.value))}
              aria-label="Player character skill modifier"
              className="rounded border border-[#CCC7BB] bg-[#FFFFFF] px-2 py-1 text-xs font-mono tabular-nums text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
            >
              {[-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((val) => (
                <option key={val} value={val}>
                  {val >= 0 ? `+${val}` : val}
                </option>
              ))}
            </select>
          </label>

          {perspective === 'dm' && (
            <select
              value={checkBehavior}
              onChange={(e) => setCheckBehavior(e.target.value as 'roll' | 'pass' | 'fail')}
              aria-label="Skill check roll mode"
              className="rounded border border-[#CCC7BB] bg-[#FFFFFF] px-2 py-1 text-xs text-[#3C3F47] focus:outline-none focus:border-[#6E2B3A]"
            >
              <option value="roll">Auto-Roll d20</option>
              <option value="pass">DM Override: Pass</option>
              <option value="fail">DM Override: Fail</option>
            </select>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-[#CCC7BB] bg-[#FFFFFF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#2D3038] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            Restart
          </button>
        </div>
      </div>

      {/* Opening Objective */}
      <div className="px-4 py-2 bg-[#FFFFFF] border-b border-[#E5E1D8] text-xs text-[#5A5D66]">
        <span className="font-medium text-[#6E2B3A]">Scene Objective: </span>
        {scenario.openingGoal}
      </div>

      {/* Scrolling Narrative Chronicle */}
      <div
        ref={scrollRef}
        className="max-h-[380px] overflow-y-auto px-4 sm:px-5 py-4 space-y-5 bg-[#FAF9F6]"
      >
        {transcript.map((entry, idx) => (
          <div
            key={entry.id}
            className={`space-y-2.5 ${idx > 0 ? 'pt-4 border-t border-[#E5E1D8]' : ''}`}
          >
            <p className="text-sm text-[#383B43] leading-relaxed">{entry.narration}</p>

            {entry.npcDialogue && (
              <blockquote className="rounded-lg bg-[#FFFFFF] border border-[#DFDBD2] px-4 py-2.5 font-display text-base italic text-[#2D3038] leading-relaxed">
                {entry.npcDialogue}
              </blockquote>
            )}

            {perspective === 'dm' && entry.dmHint && (
              <p className="text-xs text-[#6E2B3A] flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>DM Note: {entry.dmHint}</span>
              </p>
            )}

            {entry.chosenLabel && (
              <div className="pt-1 space-y-1.5">
                <p className="text-xs font-medium text-[#28425C] flex items-start gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>You chose: {entry.chosenLabel}</span>
                </p>

                {entry.rollSummary && (
                  <p
                    className={`text-xs font-mono tabular-nums font-medium pl-5 ${
                      entry.rollSummary.passed ? 'text-[#1E5E3A]' : 'text-[#8E1F2E]'
                    }`}
                  >
                    {entry.rollSummary.skill} Check (DC {entry.rollSummary.dc}):{' '}
                    {entry.rollSummary.overridden
                      ? entry.rollSummary.passed
                        ? 'DM Override → Success'
                        : 'DM Override → Failure'
                      : `d20 (${entry.rollSummary.die}) ${entry.rollSummary.mod >= 0 ? '+' : ''}${entry.rollSummary.mod} = ${entry.rollSummary.total} · ${entry.rollSummary.passed ? 'Success' : 'Failure'}`}
                  </p>
                )}

                {entry.gainedItem && (
                  <p className="text-xs font-medium text-[#1E5E3A] pl-5">
                    Acquired: {entry.gainedItem}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Choice Deck OR Ending Resolution Panel */}
      <div className="px-4 sm:px-5 py-4 bg-[#FFFFFF] border-t border-[#D6D2C7]">
        {currentNode.choices && currentNode.choices.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#646770]">Choose your response:</p>
            <div className="space-y-2">
              {currentNode.choices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#D6D2C7] bg-[#F7F6F2] hover:bg-[#FFFFFF] hover:border-[#6E2B3A] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <span className="text-sm text-[#2D3038] leading-snug">
                    <span className="font-mono tabular-nums text-xs text-[#6E2B3A] mr-2">
                      {idx + 1}.
                    </span>
                    {choice.label}
                  </span>

                  {choice.skillCheck && (
                    <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums font-medium text-[#6E2B3A] whitespace-nowrap shrink-0">
                      <Dices className="w-3.5 h-3.5" />
                      {choice.skillCheck.skill} DC {choice.skillCheck.dc}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : currentNode.ending ? (
          <div className="space-y-4">
            <div className={`rounded-lg border px-4 py-3 space-y-1 ${outcomeTone}`}>
              <p className="text-xs font-semibold">
                Scene Resolved · {currentNode.ending.title}
              </p>
              <p className="text-xs leading-relaxed opacity-95">
                {currentNode.ending.rewardSummary}
              </p>
              {inventory.length > 0 && (
                <p className="text-xs pt-1 font-medium">
                  Earned Keepsakes / Clues: {inventory.join(' · ')}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleApplyEndingSignal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
              >
                {signalApplied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Standing Updated
                  </>
                ) : (
                  <>
                    <Flag className="w-3.5 h-3.5" />
                    Set Camp to {SIGNAL_META[currentNode.ending.suggestedSignal].shortLabel}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleLogEndingNote}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
              >
                {noteLogged ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1E5E3A]" />
                    Logged to DM Notes
                  </>
                ) : (
                  <>
                    <ScrollText className="w-3.5 h-3.5" />
                    Log Outcome to DM Notes
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md text-[#52555E] hover:text-[#2D3038] transition-colors whitespace-nowrap ml-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Scene
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
