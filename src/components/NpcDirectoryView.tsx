import { useMemo, useState } from 'react';
import { Download, Eye, EyeOff, LayoutGrid, Search, Users } from 'lucide-react';
import { TRIBE_CAMPS } from '../data/vistaniData';
import { VISTANI_NPCS } from '../data/npcData';
import type { NpcRuntimeState, PerspectiveMode, TribeId } from '../types/vistani';
import { getDefaultNpcRuntimeState, NpcSheetPanel } from './NpcSheetPanel';
import {
  downloadNpcAssetPng,
  getDefaultRingForTribe,
  NpcAvatar,
  NpcPortraitArt,
  NpcTokenPreview,
} from './NpcVisuals';

interface NpcDirectoryViewProps {
  npcStates: Record<string, NpcRuntimeState>;
  onUpdateNpcState: (npcId: string, next: NpcRuntimeState) => void;
  onSelectTribe: (tribeId: TribeId) => void;
}

export function NpcDirectoryView({
  npcStates,
  onUpdateNpcState,
  onSelectTribe,
}: NpcDirectoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [tribeFilter, setTribeFilter] = useState<'all' | TribeId>('all');
  const [selectedNpcId, setSelectedNpcId] = useState<string>(VISTANI_NPCS[0].id);
  const [perspective, setPerspective] = useState<PerspectiveMode>('dm');
  const [displayMode, setDisplayMode] = useState<'sheets' | 'gallery'>('sheets');

  const filteredNpcs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VISTANI_NPCS.filter((npc) => {
      if (tribeFilter !== 'all' && npc.tribeId !== tribeFilter) return false;
      if (!q) return true;
      const tribeName = TRIBE_CAMPS.find((t) => t.id === npc.tribeId)?.name.toLowerCase() ?? '';
      return (
        npc.name.toLowerCase().includes(q) ||
        npc.role.toLowerCase().includes(q) ||
        npc.archetype.toLowerCase().includes(q) ||
        tribeName.includes(q)
      );
    });
  }, [searchQuery, tribeFilter]);

  const activeNpc =
    filteredNpcs.find((n) => n.id === selectedNpcId) ?? filteredNpcs[0] ?? VISTANI_NPCS[0];
  const activeRuntime = npcStates[activeNpc.id] ?? getDefaultNpcRuntimeState(activeNpc);

  const openSheetForNpc = (npcId: string) => {
    setSelectedNpcId(npcId);
    setDisplayMode('sheets');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 space-y-8 pb-16">
      {/* Header & View Mode / Perspective Controls */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCD8CE] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#6E2B3A]">
            {VISTANI_NPCS.length} Canonical Camp NPCs · Portraits, VTT Tokens & Character Sheets
          </p>
          <h1 className="text-4xl lg:text-5xl font-semibold text-[#2D3038] tracking-tight">
            Interactable NPC Sheets & Tokens
          </h1>
          <p className="text-sm text-[#5A5D66] max-w-2xl leading-relaxed">
            Roll initiative, checks, saves, and attacks at the table, track live HP and charges, or export transparent PNG tabletop tokens, portraits, and profile pictures for every Vistani camp NPC.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg bg-[#ECEAE3] p-1 border border-[#D6D2C7]">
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
              Portraits & Tokens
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

      {/* Search & Tribe Filter Bar */}
      <section className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#747780] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, role, or tribe (e.g., Madam Eva, Kamii, violinist)..."
            className="w-full rounded-lg bg-[#FFFFFF] border border-[#D6D2C7] pl-9 pr-3 py-2 text-sm text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
          />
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
          <p className="text-sm font-medium text-[#2D3038]">No NPCs match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTribeFilter('all');
            }}
            className="text-xs font-medium text-[#6E2B3A] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : displayMode === 'gallery' ? (
        /* PORTRAITS, TOKENS & PROFILE PICTURES GALLERY */
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredNpcs.map((npc) => {
            const state = npcStates[npc.id] ?? getDefaultNpcRuntimeState(npc);
            const tribe = TRIBE_CAMPS.find((t) => t.id === npc.tribeId);
            const ringStyle = getDefaultRingForTribe(npc.tribeId);
            const hpPct = Math.round((state.currentHp / npc.maxHp) * 100);

            return (
              <article
                key={npc.id}
                className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Profile Picture + Identity */}
                  <div className="flex items-center gap-3">
                    <NpcAvatar npc={npc} size="md" hpRatio={state.currentHp / npc.maxHp} />
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#2D3038] truncate">
                        {npc.name}
                      </h3>
                      <p className="text-xs text-[#646770] truncate">
                        {tribe?.name} · {npc.archetype} · CR{' '}
                        <span className="font-mono tabular-nums">{npc.cr}</span>
                      </p>
                    </div>
                  </div>

                  {/* Side-by-Side Portrait + VTT Token Preview */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#ECE9E1] items-center">
                    <div className="space-y-1.5 text-center">
                      <div className="w-full aspect-square rounded-lg overflow-hidden border border-[#CFCAC0] bg-[#ECEAE3]">
                        <NpcPortraitArt npc={npc} />
                      </div>
                      <p className="text-[11px] text-[#646770]">
                        {npc.portraitImage ? 'Oil Portrait' : 'Archival Portrait'}
                      </p>
                    </div>

                    <div className="space-y-1.5 flex flex-col items-center">
                      <NpcTokenPreview
                        npc={npc}
                        ringStyle={ringStyle}
                        showNameBanner
                        hpPercent={hpPct}
                        size={132}
                      />
                      <p className="text-[11px] text-[#646770]">VTT Token</p>
                    </div>
                  </div>
                </div>

                {/* Download & Open Sheet Actions */}
                <div className="pt-3 border-t border-[#ECE9E1] flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => downloadNpcAssetPng(npc, 'token', ringStyle, true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    Token PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadNpcAssetPng(npc, 'portrait', ringStyle, false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    Portrait
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadNpcAssetPng(npc, 'avatar', ringStyle, false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    Avatar
                  </button>
                  <button
                    type="button"
                    onClick={() => openSheetForNpc(npc.id)}
                    className="ml-auto px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
                  >
                    Open Sheet
                  </button>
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
                    <NpcAvatar npc={npc} size="sm" hpRatio={state.currentHp / npc.maxHp} />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isSelected ? 'text-[#6E2B3A]' : 'text-[#2D3038]'
                        }`}
                      >
                        {npc.name}
                      </p>
                      <p className="text-xs text-[#5A5D66] truncate">
                        {tribe?.name} · {npc.archetype}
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
          />
        </div>
      )}
    </div>
  );
}
