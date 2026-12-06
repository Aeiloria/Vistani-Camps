import { useState } from 'react';
import { Hammer, ShieldAlert, FlaskConical, Eye, RotateCcw, Plus, Trash2 } from 'lucide-react';
import type { EncounterMode } from '../../types/vistani';

interface KamiiToolsProps {
  onSuggestStaged: (mode: EncounterMode) => void;
  perspective: 'player' | 'dm';
}

interface AppraisedItem {
  id: string;
  name: string;
  originPlane: string;
  curseStatus: 'Clean' | 'Faint Taint' | 'Cursed Steel';
  service: 'Hone & Repair' | 'Silver Coating' | 'Reforge Break';
  baseCostGp: number;
}

const INITIAL_KAMII_ITEMS: AppraisedItem[] = [
  {
    id: 'bh-blade',
    name: 'Blood Hunter’s Crimson Blade',
    originPlane: 'Toril (Waterdeep / Sword Coast ore)',
    curseStatus: 'Faint Taint',
    service: 'Silver Coating',
    baseCostGp: 85,
  },
  {
    id: 'barovian-dagger',
    name: 'Scavenged Crypt Dagger',
    originPlane: 'Barovia (Pre-Mist Strahd Conquest Era)',
    curseStatus: 'Cursed Steel',
    service: 'Hone & Repair',
    baseCostGp: 20,
  },
];

const PLANE_OPTIONS = [
  'Toril (Forgotten Realms)',
  'Oerth (Greyhawk)',
  'Barovia (Pre-Mist Conquest Era)',
  'Feywild Fringe (Cold Iron)',
  'Mordent (Coastal Foundry)',
  'Unknown Off-World Ore',
];

export function KamiiTools({ onSuggestStaged, perspective }: KamiiToolsProps) {
  const [items, setItems] = useState<AppraisedItem[]>(INITIAL_KAMII_ITEMS);
  const [itemName, setItemName] = useState('');
  const [originPlane, setOriginPlane] = useState(PLANE_OPTIONS[0]);
  const [curseStatus, setCurseStatus] = useState<AppraisedItem['curseStatus']>('Clean');
  const [service, setService] = useState<AppraisedItem['service']>('Silver Coating');
  const [copperInsulted, setCopperInsulted] = useState(false);
  const [brokenWeaponTrigger, setBrokenWeaponTrigger] = useState(false);

  const serviceCosts: Record<AppraisedItem['service'], number> = {
    'Hone & Repair': 15,
    'Silver Coating': 85,
    'Reforge Break': 45,
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    setItems((prev) => [
      {
        id: `${Date.now()}`,
        name: itemName.trim(),
        originPlane,
        curseStatus,
        service,
        baseCostGp: serviceCosts[service],
      },
      ...prev,
    ]);
    setItemName('');
  };

  const handleToggleUncannyTiming = () => {
    const next = !brokenWeaponTrigger;
    setBrokenWeaponTrigger(next);
    if (next) {
      onSuggestStaged('staged');
    }
  };

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">Planar Metal & Curse Appraiser</h3>
          <p className="text-sm text-[#5A5D66]">
            Kamii elders touch any metal item to sense hidden curses and name the world where its ore was forged.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleUncannyTiming}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              brokenWeaponTrigger
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851] hover:border-[#9B9890]'
            }`}
          >
            {brokenWeaponTrigger ? 'Uncanny Timing Active (Staged)' : 'Trigger Broken Weapon Staging'}
          </button>
          <button
            type="button"
            onClick={() => setCopperInsulted((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              copperInsulted
                ? 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851] hover:border-[#9B9890]'
            }`}
          >
            {copperInsulted ? 'Insult Active: 2x Prices' : 'Toggle Copper-Coin Insult'}
          </button>
        </div>
      </div>

      <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="block text-xs text-[#646770] mb-1.5">Party Weapon or Relic</label>
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="e.g., Silvered Rapier, Sunblade Hilt..."
            className="w-full rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-3 py-2 text-sm text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs text-[#646770] mb-1.5">Origin Plane</label>
          <select
            value={originPlane}
            onChange={(e) => setOriginPlane(e.target.value)}
            className="w-full rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-3 py-2 text-sm text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
          >
            {PLANE_OPTIONS.map((plane) => (
              <option key={plane} value={plane}>
                {plane}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#646770] mb-1.5">Curse Ping</label>
          <select
            value={curseStatus}
            onChange={(e) => setCurseStatus(e.target.value as AppraisedItem['curseStatus'])}
            className="w-full rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-3 py-2 text-sm text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
          >
            <option value="Clean">Clean</option>
            <option value="Faint Taint">Faint Taint</option>
            <option value="Cursed Steel">Cursed Steel</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#646770] mb-1.5">Forge Service</label>
          <select
            value={service}
            onChange={(e) => setService(e.target.value as AppraisedItem['service'])}
            className="w-full rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-3 py-2 text-sm text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
          >
            <option value="Hone & Repair">Hone & Repair</option>
            <option value="Silver Coating">Silver Coating</option>
            <option value="Reforge Break">Reforge Break</option>
          </select>
        </div>
        <div className="md:col-span-1">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#6E2B3A] px-3 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </form>

      <div className="overflow-x-auto border-y border-[#DCD8CE] bg-[#FFFFFF]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD8CE] text-xs text-[#646770] bg-[#FAF9F6]">
              <th className="py-2.5 pl-4 pr-4 font-medium">Item</th>
              <th className="py-2.5 pr-4 font-medium">Kamii Steel Reading</th>
              <th className="py-2.5 pr-4 font-medium">Curse Status</th>
              <th className="py-2.5 pr-4 font-medium">Service</th>
              <th className="py-2.5 pr-4 text-right font-medium">Toll</th>
              <th className="py-2.5 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE9E1] text-sm">
            {items.map((item) => {
              const cost = copperInsulted ? item.baseCostGp * 2 : item.baseCostGp;
              return (
                <tr key={item.id} className="hover:bg-[#F4F3EF] transition-colors">
                  <td className="py-3 pl-4 pr-4 font-medium text-[#2D3038]">{item.name}</td>
                  <td className="py-3 pr-4 text-[#4F525B]">
                    {perspective === 'dm'
                      ? item.originPlane
                      : 'The smith runs a thumb down the flat and falls silent.'}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={
                        item.curseStatus === 'Cursed Steel'
                          ? 'text-[#8E1F2E] font-medium'
                          : item.curseStatus === 'Faint Taint'
                            ? 'text-[#8C520C] font-medium'
                            : 'text-[#1E5E3A] font-medium'
                      }
                    >
                      {copperInsulted && perspective === 'player'
                        ? 'Withheld (Insulted)'
                        : item.curseStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[#5A5D66]">{item.service}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#2D3038]">
                    {cost} gp
                  </td>
                  <td className="py-3 pr-3 text-right">
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                      className="p-1.5 text-[#7E8088] hover:text-[#8E1F2E] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {perspective === 'dm' && copperInsulted && (
        <p className="text-xs text-[#8E1F2E] flex items-center gap-2">
          <Hammer className="w-4 h-4 shrink-0" />
          Level 1 Slight active: Smiths double all forge tolls and deliberately withhold warnings on any cursed steel.
        </p>
      )}
    </section>
  );
}

interface EquaarToolsProps {
  perspective: 'player' | 'dm';
}

const SCENT_EXPOSURES = [
  {
    id: 'wolves',
    label: 'Barovian Dire Wolves',
    horseReaction: 'Ears pinned flat, foaming bit, refusing to step toward the pine treeline.',
    equaarDeduction: 'Routine road pack — they tell the party which hollow stays upwind tonight.',
  },
  {
    id: 'werewolves',
    label: 'Werewolf Pack / Den',
    horseReaction: 'Cold sweat on the left shoulder, sudden rearing when any iron smells of wet fur.',
    equaarDeduction: 'Elder immediately warns the camp hounds and asks if anyone in the party was scratched.',
  },
  {
    id: 'jander',
    label: 'Jander’s Flower Glade',
    horseReaction: 'Grave-chill tremor in the flanks — yet zero flight panic, nostrils flared toward crushed petals.',
    equaarDeduction: 'An Equaar rider frowns deeply: "Whoever walked past you was dead, yet wasn’t hunting."',
  },
  {
    id: 'strahd',
    label: 'Strahd / Castle Ravenloft Shadow',
    horseReaction: 'Horses freeze stiff-legged, eyes rolling white, refusing oats for two full hours.',
    equaarDeduction: 'Riders quietly distance their prize stallions and check whether Strahd’s carriage is tracking you.',
  },
  {
    id: 'hags',
    label: 'Swamp Hags / Old Bonegrinder',
    horseReaction: 'Nervous sneezing, tail-swishing at invisible flies, smelling faintly of burnt sugar and bog rot.',
    equaarDeduction: 'The captain exchanges a sharp look with the raunie — knowing the coven has marked your coats.',
  },
];

export function EquaarTools({ perspective }: EquaarToolsProps) {
  const [selectedScents, setSelectedScents] = useState<string[]>(['jander']);
  const [figurineSpotted, setFigurineSpotted] = useState<'hidden' | 'glimpsed' | 'offered_gold'>(
    'hidden'
  );
  const [ringBreached, setRingBreached] = useState(false);

  const toggleScent = (id: string) => {
    setSelectedScents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeExposures = SCENT_EXPOSURES.filter((s) => selectedScents.includes(s.id));

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">Mount Scent & Trauma Scanner</h3>
          <p className="text-sm text-[#5A5D66]">
            Mark what the party crossed in the last 48 hours to see what Equaar riders read straight off your mounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRingBreached((prev) => !prev)}
          className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            ringBreached
              ? 'bg-[#FCEBEE] border-[#E09BA5] text-[#8E1F2E]'
              : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851] hover:border-[#9B9890]'
          }`}
        >
          {ringBreached ? 'Stone Ring Breached — Hounds Alert' : 'Test Hound Perimeter'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENT_EXPOSURES.map((scent) => {
          const active = selectedScents.includes(scent.id);
          return (
            <button
              key={scent.id}
              type="button"
              onClick={() => toggleScent(scent.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                  : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
              }`}
            >
              {scent.label}
            </button>
          );
        })}
      </div>

      {activeExposures.length === 0 ? (
        <p className="text-sm text-[#646770] py-3">
          No recent exposures selected — mounts appear road-tired and ordinary; Equaar remain politely indifferent.
        </p>
      ) : (
        <div className="divide-y divide-[#DFDBD2] border-t border-[#DFDBD2]">
          {activeExposures.map((item) => (
            <div key={item.id} className="py-3.5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E2B3A] mb-1">{item.label} · Mount Tell</p>
                <p className="text-sm text-[#2D3038]">{item.horseReaction}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#646770] mb-1">
                  {perspective === 'dm'
                    ? 'DM Reality · Silent Equaar Deduction'
                    : 'Observed Equaar Reaction'}
                </p>
                <p className="text-sm text-[#4F525B]">
                  {perspective === 'dm'
                    ? item.equaarDeduction
                    : 'The mounted woman rests her palm quietly against your horse’s neck without explaining why.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-[#DCD8CE] grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-semibold text-[#2D3038] mb-2">
            Secret Animal Figurine Sighting
          </h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {(
              [
                ['hidden', 'Not Spotted'],
                ['glimpsed', 'Glimpsed (DC 14)'],
                ['offered_gold', 'Party Offered Gold'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFigurineSpotted(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  figurineSpotted === val
                    ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-sm text-[#4F525B]">
            {figurineSpotted === 'hidden' &&
              'Elders snap every carved bone and birch figure cleanly into vest pockets before boots clear the pines.'}
            {figurineSpotted === 'glimpsed' &&
              'A perceptive PC spots a thumb-sized three-eyed raven figure vanish into an elder’s sleeve. Saying nothing earns quiet respect.'}
            {figurineSpotted === 'offered_gold' &&
              'Immediate Level 1 Slight — Equaar NEVER sell their figurines, not even to other Vistani. Every elder turns away in silence.'}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#2D3038] mb-2">Hound Perimeter Status</h4>
          <p className="text-sm text-[#4F525B]">
            {ringBreached ? (
              <span className="text-[#8E1F2E] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                Eight wolfhounds rise in utter silence while four riders cut off the trail back to the Old Svalich Road.
              </span>
            ) : (
              'Eight lean wolfhounds sit evenly around the 12-foot stone ring. Zero barking — pure silent perimeter tracking.'
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

interface VatraskaToolsProps {
  perspective: 'player' | 'dm';
}

const TOXICOLOGY_ENTRIES = [
  {
    id: 'undead-gray',
    name: 'Undead-Gray Skin Stain',
    vector: 'Contact sap or bitter wine drop',
    effect:
      'Turns target’s flesh corpse-pale for 7 days; Barovian mobs mistake the PC for vampire spawn on sight.',
    antidote: 'Crushed silver-willow ash boiled in bog vinegar (non-magical; clears in 1 hour).',
  },
  {
    id: 'waking-nightmare',
    name: 'Waking Nightmare Tincture',
    vector: 'Inhaled smoke-vial or food drop',
    effect:
      'Target suffers vivid daylight hallucinations of drowned kin; cannot complete a long rest without DC 15 Con save.',
    antidote: 'Raw wild-garlic resin + crushed night-blooming marsh moss steeped cold.',
  },
  {
    id: 'chronic-vertigo',
    name: 'Chronic Vertigo Venom',
    vector: 'Dart lacquer or cup rim',
    effect:
      'Horizon tilts continuously for 48 hours; disadvantage on Dexterity checks and ranged attacks.',
    antidote: 'Bitter black burdock root chewed raw until tongue goes numb.',
  },
  {
    id: 'windmill-ash',
    name: 'Dream-Pastry Withdrawal Cure',
    vector: 'Hag-brewed bone-dust addiction',
    effect:
      'Counters shaking, weeping cravings from Old Bonegrinder dream pastries without alerting the coven.',
    antidote: 'Three-day Vatraska purge tea (zero magic aura — Detect Magic registers completely blank).',
  },
];

export function VatraskaTools({ perspective }: VatraskaToolsProps) {
  const [activeToxinId, setActiveToxinId] = useState(TOXICOLOGY_ENTRIES[0].id);
  const [bareEarthVigil, setBareEarthVigil] = useState(true);
  const [hagTradeOpen, setHagTradeOpen] = useState(false);

  const activeToxin =
    TOXICOLOGY_ENTRIES.find((t) => t.id === activeToxinId) ?? TOXICOLOGY_ENTRIES[0];

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">
            Non-Magical Toxicology & Cure Matrix
          </h3>
          <p className="text-sm text-[#5A5D66]">
            Zero spell slots, zero magic aura — pure botanical cures and untraceable venoms that outperform clerical medicine.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setBareEarthVigil((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              bareEarthVigil
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851]'
            }`}
          >
            {bareEarthVigil ? 'Bare-Earth Herb Vigil Active' : 'Standard Wagon Sleep'}
          </button>
          <button
            type="button"
            onClick={() => setHagTradeOpen((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              hagTradeOpen
                ? 'bg-[#FDF4E3] border-[#E0BC80] text-[#7C4A0C]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851]'
            }`}
          >
            {hagTradeOpen ? 'Berez Hag Trade Exposed' : 'Check Hag Cold-War Trade'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TOXICOLOGY_ENTRIES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setActiveToxinId(entry.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              activeToxinId === entry.id
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            {entry.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-y border-[#DFDBD2]">
        <div>
          <p className="text-xs text-[#646770] mb-1">Delivery & Detection</p>
          <p className="text-sm text-[#2D3038] font-medium mb-1">{activeToxin.vector}</p>
          <p className="text-xs text-[#5A5D66]">Detect Magic result: Completely inert (non-magical).</p>
        </div>
        <div>
          <p className="text-xs text-[#646770] mb-1">Clinical Symptom</p>
          <p className="text-sm text-[#3C3F47]">{activeToxin.effect}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#6E2B3A] mb-1 flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5" />
            Exact Vatraska Antidote
          </p>
          <p className="text-sm text-[#2D3038]">{activeToxin.antidote}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div>
          <p className="text-xs font-medium text-[#646770] mb-1">Ground Taboo Status</p>
          <p className="text-[#4F525B]">
            {bareEarthVigil
              ? 'One barefoot Vatraska woman sleeps directly on damp marsh moss beside night-blooming flora — one of only two exceptions to the Vistani ground taboo.'
              : 'All herbalists rest inside shuttered wagons; drying racks smell strongly of vinegar and wild garlic.'}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#646770] mb-1">
            Berez Swamp & 3 Coven Hags Ledger
          </p>
          <p className="text-[#4F525B]">
            {perspective === 'dm' || hagTradeOpen ? (
              <span className="flex items-start gap-2 text-[#383B43]">
                <Eye className="w-4 h-4 shrink-0 mt-0.5 text-[#6E2B3A]" />
                Neutral back-channel drop on a sunken cypress stump: swamp roots traded for rare bog venom. The Vatraska know the three Coven Hags are growing restless under one roof — and will drop a subtle hint if respected.
              </span>
            ) : (
              'Quiet apothecary racks sit neatly shuttered. Nothing outward suggests contact with the swamp hags.'
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 text-xs text-[#646770]">
        <span>
          Fatalist Cue: &ldquo;The Mists take what they choose. Hold still while I scrub the rot.&rdquo;
        </span>
        <button
          type="button"
          onClick={() => {
            setBareEarthVigil(true);
            setHagTradeOpen(false);
          }}
          className="inline-flex items-center gap-1 text-[#5A5D66] hover:text-[#2D3038] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </section>
  );
}
