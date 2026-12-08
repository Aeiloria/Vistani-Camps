import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search } from 'lucide-react';
import { MASTER_RITUALS, TRIBE_CAMPS } from '../data/vistaniData';
import { inferGuideRefForRitual } from '../data/vanRichtenRefs';
import type { RitualEntry, TribeId } from '../types/vistani';
import { RitualCountdownTimer, type TimerSourceKind } from './RitualCountdownTimer';

interface RouteAndRitualsViewProps {
  onSelectTribe: (id: TribeId) => void;
  onOpenGuideRef: (refId: string) => void;
}

const RITUAL_CATEGORIES: Array<'All' | RitualEntry['category']> = [
  'All',
  'Daily & Nightly',
  'Life Cycle',
  'Law & Exile',
  'Fate & Mists',
];

function getDefaultDurationForRitual(ritual: RitualEntry): {
  seconds: number;
  kind: TimerSourceKind;
} {
  const lower = `${ritual.name} ${ritual.category}`.toLowerCase();
  if (lower.includes('curse') || lower.includes('mortu') || lower.includes('exile')) {
    return { seconds: 86400, kind: 'vistani-curse' };
  }
  if (lower.includes('hag') || lower.includes('nightmare')) {
    return { seconds: 3600, kind: 'hag-coven' };
  }
  if (lower.includes('doroq') || lower.includes('funeral') || lower.includes('pyre')) {
    return { seconds: 3600, kind: 'camp-ritual' };
  }
  return { seconds: 600, kind: 'camp-ritual' };
}

export function RouteAndRitualsView({
  onSelectTribe,
  onOpenGuideRef,
}: RouteAndRitualsViewProps) {
  const [ritualFilter, setRitualFilter] = useState<'All' | RitualEntry['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [timerLaunchRequest, setTimerLaunchRequest] = useState<{
    nonce: number;
    name: string;
    kind: TimerSourceKind;
    durationSeconds: number;
    escapeClause: string;
  } | null>(null);

  const orderedRoute = [...TRIBE_CAMPS].sort((a, b) => a.routeOrder - b.routeOrder);

  const handleTrackRitual = (ritual: RitualEntry) => {
    const { seconds, kind } = getDefaultDurationForRitual(ritual);
    setTimerLaunchRequest({
      nonce: Date.now(),
      name: ritual.name,
      kind,
      durationSeconds: seconds,
      escapeClause: ritual.dmTableHook,
    });
    const el = document.getElementById('ritual-countdown-timers');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredRituals = MASTER_RITUALS.filter((ritual) => {
    const matchesCategory = ritualFilter === 'All' || ritual.category === ritualFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ritual.name.toLowerCase().includes(q) ||
      ritual.description.toLowerCase().includes(q) ||
      ritual.practitioners.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 space-y-12">
      {/* Editorial Intro Header */}
      <section className="space-y-3 border-b border-[#DCD8CE] pb-8">
        <p className="text-xs font-medium text-[#6E2B3A] tracking-wide">
          Barovia & The Mists · Pre-5e Canon Field Reference · Non-Aeiloria
        </p>
        <h1 className="text-4xl lg:text-5xl font-semibold text-[#2D3038] tracking-tight">
          Seven Tribes, Seven Realities
        </h1>
        <p className="text-base text-[#52555E] max-w-3xl leading-relaxed">
          Maybe the players think they just shared a cozy campfire with friendly wanderers. Behind the screen, every tasque runs on different wagons, outfits, bloodline powers, and camp laws. Select any caravan along the Post-Tser Pool route to run its full interactive camp app.
        </p>
      </section>

      {/* Active Curse & Ritual Countdown Timer */}
      <RitualCountdownTimer externalAddRequest={timerLaunchRequest} />

      {/* Post-Tser Pool Barovia Route */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold text-[#2D3038]">01. Post-Tser Pool Route Across Barovia</h2>
          <span className="text-xs text-[#646770]">Click any camp to open its dedicated DM console</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orderedRoute.map((tribe, index) => (
            <div
              key={tribe.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectTribe(tribe.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTribe(tribe.id);
                }
              }}
              className="group cursor-pointer text-left p-5 rounded-lg bg-[#FFFFFF] border border-[#DBD7CD] hover:border-[#6E2B3A]/70 transition-colors flex flex-col justify-between gap-3 focus:outline-none focus:border-[#6E2B3A]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs text-[#646770]">
                  <span className="font-mono tabular-nums">
                    {index === 0 ? 'Anchor' : `Stop 0${index}`} · {tribe.tasque}
                  </span>
                  <span className="truncate">{tribe.routeLocation}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-semibold text-[#2D3038] group-hover:text-[#6E2B3A] transition-colors">
                    {tribe.name}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[#7E8088] group-hover:text-[#6E2B3A] transition-colors shrink-0" />
                </div>
                <p className="text-xs font-medium text-[#6E2B3A]">{tribe.epithet}</p>
                <p className="text-sm text-[#4F525B] leading-relaxed pt-1">{tribe.routeRole}</p>
              </div>
              <div className="pt-3 border-t border-[#ECE9E1] text-xs text-[#646770] flex flex-wrap items-center justify-between gap-2">
                <span className="truncate">
                  {tribe.caravan.wagonCount} ·{' '}
                  <span className="font-mono tabular-nums">{tribe.caravan.population}</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGuideRef(tribe.id);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#F7F6F2] text-[#6E2B3A] hover:border-[#6E2B3A] hover:bg-[#F8ECEE] transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3 h-3" />
                  Guide Ref
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Caravan Fleet Comparison Table */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#2D3038]">02. Caravan Fleet & Visual Tells Matrix</h2>
          <p className="text-sm text-[#5A5D66]">
            Spot which tasque walked into view from fifty yards away by wagon paint, horse count, and presence of children.
          </p>
        </div>

        <div className="overflow-x-auto border-y border-[#DCD8CE] bg-[#FFFFFF]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD8CE] text-xs text-[#646770] bg-[#FAF9F6]">
                <th className="py-3 pl-4 pr-4 font-medium">Tribe / Tasque</th>
                <th className="py-3 pr-4 font-medium">Population</th>
                <th className="py-3 pr-4 font-medium">Wagons</th>
                <th className="py-3 pr-4 font-medium">Horses & Beasts</th>
                <th className="py-3 pr-4 font-medium">Instant Tell</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9E1] text-sm">
              {TRIBE_CAMPS.map((tribe) => (
                <tr
                  key={tribe.id}
                  onClick={() => onSelectTribe(tribe.id)}
                  className="hover:bg-[#F4F3EF] cursor-pointer transition-colors"
                >
                  <td className="py-3.5 pl-4 pr-4 whitespace-nowrap">
                    <span className="font-semibold text-[#2D3038]">{tribe.name}</span>
                    <span className="text-xs text-[#646770] ml-2">{tribe.tasque}</span>
                  </td>
                  <td className="py-3.5 pr-4 font-mono tabular-nums text-xs text-[#454851] whitespace-nowrap">
                    {tribe.caravan.population}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#454851]">{tribe.caravan.wagonCount}</td>
                  <td className="py-3.5 pr-4 text-xs text-[#5A5D66]">{tribe.caravan.horsesAndBeasts}</td>
                  <td className="py-3.5 pr-4 text-xs text-[#3C3F47]">{tribe.outfits.instantTell}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Master Ritual Compendium */}
      <section className="space-y-5 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-[#2D3038]">03. Complete Vistani Rituals & Camp Laws</h2>
            <p className="text-sm text-[#5A5D66]">
              Daily routines, life-cycle ceremonies, exile punishments, and the mysteries even Van Richten could not answer.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#73767E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter rituals..."
              aria-label="Filter rituals"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#DCD8CE] pb-3">
          {RITUAL_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setRitualFilter(category)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                ritualFilter === category
                  ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                  : 'text-[#5A5D66] hover:text-[#2D3038] hover:bg-[#E7E4DC]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredRituals.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#646770]">
            No rituals match &ldquo;{searchQuery}&rdquo;. Clear the search box to view all twelve canonical entries.
          </div>
        ) : (
          <div className="divide-y divide-[#DFDBD2]">
            {filteredRituals.map((ritual) => (
              <article key={ritual.id} className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 space-y-1">
                  <p className="text-xs font-medium text-[#6E2B3A]">{ritual.category}</p>
                  <h3 className="text-xl font-semibold text-[#2D3038]">{ritual.name}</h3>
                  <p className="text-xs text-[#646770]">
                    Practiced by: <span className="text-[#3C3F47]">{ritual.practitioners}</span>
                  </p>
                  <p className="text-xs text-[#646770]">
                    Exceptions: <span className="text-[#3C3F47]">{ritual.exceptions}</span>
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTrackRitual(ritual)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#6E2B3A] hover:border-[#6E2B3A] hover:bg-[#F8ECEE] transition-colors whitespace-nowrap"
                    >
                      <Clock className="w-3 h-3" />
                      Track Timer
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenGuideRef(inferGuideRefForRitual(ritual))}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F7F6F2] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-3 h-3" />
                      Van Richten Ref
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-8 space-y-2.5">
                  <p className="text-sm text-[#383B43] leading-relaxed">{ritual.description}</p>
                  <p className="text-xs text-[#5A5D66]">
                    <span className="text-[#6E2B3A] font-medium">Table Hook:</span> {ritual.dmTableHook}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
