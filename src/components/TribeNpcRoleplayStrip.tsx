import { useState } from 'react';
import { ArrowRight, MessageSquare, UserCheck } from 'lucide-react';
import type {
  NpcAttitude,
  NpcCharacter,
  NpcRuntimeState,
  PerspectiveMode,
  TribeCamp,
} from '../types/vistani';
import { getDefaultNpcRuntimeState } from './NpcSheetPanel';
import { NpcAvatar } from './NpcVisuals';
import { NpcDialogueRunner } from './NpcDialogueRunner';
import type { CustomNpcVisual } from '../utils/portraitStorage';

interface TribeNpcRoleplayStripProps {
  tribe: TribeCamp;
  campNpcs: NpcCharacter[];
  npcStates: Record<string, NpcRuntimeState>;
  onUpdateNpcState: (npcId: string, next: NpcRuntimeState) => void;
  perspective: PerspectiveMode;
  customVisuals: Record<string, CustomNpcVisual>;
  onOpenNpcSheetsTab: () => void;
}

const ATTITUDE_OPTIONS: Array<{
  id: NpcAttitude;
  label: string;
  activeClass: string;
}> = [
  { id: 'helpful', label: 'Helpful', activeClass: 'bg-[#E8F5EE] border-[#96C9AB] text-[#216640]' },
  { id: 'cautious', label: 'Cautious', activeClass: 'bg-[#FDF4E3] border-[#E0BC80] text-[#7C4A0C]' },
  { id: 'guarded', label: 'Guarded', activeClass: 'bg-[#FCEEE6] border-[#E5B091] text-[#8C3B14]' },
  { id: 'hostile', label: 'Hostile', activeClass: 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]' },
];

export function TribeNpcRoleplayStrip({
  tribe,
  campNpcs,
  npcStates,
  onUpdateNpcState,
  perspective,
  customVisuals,
  onOpenNpcSheetsTab,
}: TribeNpcRoleplayStripProps) {
  const [selectedNpcId, setSelectedNpcId] = useState<string>(campNpcs[0]?.id ?? '');

  if (campNpcs.length === 0) return null;

  const activeNpc = campNpcs.find((n) => n.id === selectedNpcId) ?? campNpcs[0];
  const activeRuntime = npcStates[activeNpc.id] ?? getDefaultNpcRuntimeState(activeNpc);

  const handleAppendNote = (line: string) => {
    const trimmed = activeRuntime.note.trim();
    const nextNote = trimmed ? `${trimmed}\n- ${line}` : `- ${line}`;
    onUpdateNpcState(activeNpc.id, { ...activeRuntime, note: nextNote });
  };

  return (
    <section
      aria-label={`${tribe.name} Camp NPCs and Quick Roleplay Dialogue Runner`}
      className="pt-6 border-t border-[#DCD8CE] space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-2xl font-semibold text-[#2D3038] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#6E2B3A]" />
            {tribe.name} Camp NPCs &amp; Quick Dialogue Runner
          </h2>
          <p className="text-sm text-[#5A5D66]">
            Select any NPC in this caravan to run miniature text-based roleplay cues, test Persuasion/Insight checks, or improvise a custom party prompt.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNpcSheetsTab}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2B3A] hover:underline whitespace-nowrap shrink-0"
        >
          Full NPC Sheets ({campNpcs.length})
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tribe NPC Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {campNpcs.map((npc) => {
          const runtime = npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);
          const isSelected = npc.id === activeNpc.id;
          const attitudeMeta =
            ATTITUDE_OPTIONS.find((a) => a.id === runtime.attitude) ?? ATTITUDE_OPTIONS[1];

          return (
            <button
              key={npc.id}
              type="button"
              onClick={() => setSelectedNpcId(npc.id)}
              className={`text-left rounded-lg border p-3.5 transition-colors flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-[#FFFFFF] border-[#6E2B3A] shadow-xs'
                  : 'bg-[#ECEAE3]/70 border-[#D6D2C7] hover:bg-[#FFFFFF]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <NpcAvatar
                  npc={npc}
                  customVisual={customVisuals[npc.id]}
                  size="sm"
                  hpRatio={runtime.currentHp / npc.maxHp}
                />
                <div className="min-w-0">
                  <p
                    className={`text-sm font-semibold truncate ${
                      isSelected ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                    }`}
                  >
                    {npc.name}
                  </p>
                  <p className="text-xs text-[#5A5D66] truncate">{npc.role}</p>
                </div>
              </div>

              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded border shrink-0 whitespace-nowrap ${attitudeMeta.activeClass}`}
              >
                {attitudeMeta.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active NPC Quick Profile + Miniature Text-Based Dialogue Runner */}
      <div className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-4 lg:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECE9E1]">
          <div className="flex items-center gap-3 min-w-0">
            <NpcAvatar
              npc={activeNpc}
              customVisual={customVisuals[activeNpc.id]}
              size="md"
              hpRatio={activeRuntime.currentHp / activeNpc.maxHp}
            />
            <div className="min-w-0">
              <h3 className="text-lg font-semibold text-[#2D3038] truncate">{activeNpc.name}</h3>
              <p className="text-xs text-[#5A5D66] truncate">
                {activeNpc.role} · AC {activeNpc.ac} · {activeRuntime.currentHp}/{activeNpc.maxHp} HP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#646770] mr-1">
              <UserCheck className="w-3.5 h-3.5" />
              Attitude:
            </span>
            {ATTITUDE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateNpcState(activeNpc.id, { ...activeRuntime, attitude: opt.id })
                }
                className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                  activeRuntime.attitude === opt.id
                    ? opt.activeClass
                    : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <NpcDialogueRunner
          key={`overview-dlg-${activeNpc.id}`}
          npc={activeNpc}
          tribe={tribe}
          attitude={activeRuntime.attitude}
          perspective={perspective}
          onUpdateAttitude={(next) =>
            onUpdateNpcState(activeNpc.id, { ...activeRuntime, attitude: next })
          }
          onAppendNote={handleAppendNote}
        />
      </div>
    </section>
  );
}
