import { useState } from 'react';
import {
  Clock,
  EyeOff,
  Flame,
  KeyRound,
  Moon,
  Music,
  RefreshCw,
  Sparkles,
  Plus,
  Trash2,
  Wind,
} from 'lucide-react';

interface NaiatToolsProps {
  woodsMode: boolean;
  onToggleWoodsMode: (val: boolean) => void;
  perspective: 'player' | 'dm';
}

const HOPE_KILLING_STORIES = [
  'The Bride Who Waited Three Hundred Winters — she kept lighting the lantern after the valley sank until the oil ran out and the dark walked in wearing her husband’s boots.',
  'The Boy Who Counted Footprints in the Snow — every morning there was one pair more circling his house, and none of them ever left the yard.',
  'The Violinist Who Played Until Dawn — he thought the music kept the forest back; when his strings snapped, he learned the forest had only been listening.',
  'The Town That Locked Its Gates Against Grief — by spring every door still held firm, and nobody inside remembered why they were starving.',
];

export function NaiatTools({ woodsMode, onToggleWoodsMode, perspective }: NaiatToolsProps) {
  const [storyIndex, setStoryIndex] = useState(0);
  const [charmDc, setCharmDc] = useState(14);
  const [tracksWiped, setTracksWiped] = useState(false);

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">Two-Faced Mask & Trackless Wipe</h3>
          <p className="text-sm text-[#5A5D66]">
            Flip live between the blinding town carnival illusion and the hollow, silent weeping Doroq in the woods.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md bg-[#ECEAE3] p-1 border border-[#D6D2C7]">
            <button
              type="button"
              onClick={() => onToggleWoodsMode(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                !woodsMode
                  ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                  : 'text-[#52555E] hover:text-[#2D3038]'
              }`}
            >
              Town Carnival Mode
            </button>
            <button
              type="button"
              onClick={() => onToggleWoodsMode(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                woodsMode
                  ? 'bg-[#3B4C5E] text-[#FAF8F5]'
                  : 'text-[#52555E] hover:text-[#2D3038]'
              }`}
            >
              Unwatched Woods Mode
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-b border-[#DFDBD2]">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#6E2B3A] flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5" />
            {woodsMode
              ? 'Active Atmosphere: Silent Weeping Woods'
              : 'Active Atmosphere: Fireball in the Night'}
          </p>
          <p className="text-sm text-[#2D3038] leading-relaxed">
            {woodsMode
              ? 'Zero singing. Smiles are off completely. Adults mend painted wagons in dead silence; men weep silently while sawing furious violins; women dance slowly or violently limbs-akimbo.'
              : 'Blinding lanterns, brass bells on matched draft horses, acrobats, exotic beast cages, and contagious carnival laughter melting Vallaki’s sullen crowd.'}
          </p>
          <p className="text-xs text-[#646770]">
            {perspective === 'dm'
              ? woodsMode
                ? 'DM Note: The instant a PC lantern breaks the brush, snap back to Town Carnival Mode mid-bar.'
                : 'DM Note: While locals cheer, two handlers slip a marked Vallaki target under the false stage floor.'
              : 'Observed mood shifts sharply depending on whether outsiders are present.'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5A5D66]">
              Hypnotic Violin Charm Save DC
            </span>
            <span className="font-mono tabular-nums text-sm text-[#2D3038]">DC {charmDc} Wisdom</span>
          </div>
          <input
            type="range"
            min={12}
            max={18}
            value={charmDc}
            onChange={(e) => setCharmDc(Number(e.target.value))}
            aria-label="Violin Charm DC"
            className="w-full accent-[#6E2B3A]"
          />
          <div className="flex items-center justify-between pt-2 gap-3">
            <span className="text-xs text-[#5A5D66]">
              {tracksWiped
                ? 'Dawn Wipe complete: Zero wheel ruts, zero cold ash, unbroken dew.'
                : 'Camp still pitched: Painted wagons and stage carts visible.'}
            </span>
            <button
              type="button"
              onClick={() => setTracksWiped((prev) => !prev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                tracksWiped
                  ? 'bg-[#E8F5EE] border-[#96C9AB] text-[#1E5E3A]'
                  : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A]'
              }`}
            >
              {tracksWiped ? 'Restore Camp Tracks' : 'Erase Camp Traces'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-[#2D3038]">Hope-Killing Doroq Story Roller</h4>
          <button
            type="button"
            onClick={() => setStoryIndex((prev) => (prev + 1) % HOPE_KILLING_STORIES.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Next Story
          </button>
        </div>
        <p className="text-sm italic text-[#454851] leading-relaxed">
          &ldquo;{HOPE_KILLING_STORIES[storyIndex]}&rdquo;
        </p>
      </div>
    </section>
  );
}

interface CorvaraToolsProps {
  perspective: 'player' | 'dm';
}

export function CorvaraTools({ perspective }: CorvaraToolsProps) {
  const [extractedSecrets, setExtractedSecrets] = useState<string[]>([
    'Party mentioned heading toward Vallaki before dusk',
    'Blood Hunter’s weapon hilt examined during stew',
    'Beeswax impression taken from Wizard’s chest key',
  ]);
  const [newSecret, setNewSecret] = useState('');
  const [prastonataHeat, setPrastonataHeat] = useState(60);
  const [apprenticeStage, setApprenticeStage] = useState<'scouting' | 'embedded' | 'leveled'>(
    'scouting'
  );

  const addSecret = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSecret.trim()) return;
    setExtractedSecrets((prev) => [newSecret.trim(), ...prev]);
    setNewSecret('');
  };

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">
            Weaponized Hospitality & Sleight Ledger
          </h3>
          <p className="text-sm text-[#5A5D66]">
            Log everything the party voluntarily shares over stew while the Corvara return zero genuine leverage.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums font-medium text-[#6E2B3A]">
          Party Intel Logged: {extractedSecrets.length} · Value Returned: 0
        </span>
      </div>

      <form onSubmit={addSecret} className="flex gap-2">
        <input
          type="text"
          value={newSecret}
          onChange={(e) => setNewSecret(e.target.value)}
          placeholder="Log a secret, route, lock style, or item the party let slip..."
          className="flex-1 rounded-md bg-[#FFFFFF] border border-[#D6D2C7] px-3 py-2 text-sm text-[#2D3038] placeholder:text-[#868890] focus:outline-none focus:border-[#6E2B3A]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#6E2B3A] px-4 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#5B2230] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Log Intel
        </button>
      </form>

      <ul className="divide-y divide-[#E5E2D9] border-t border-[#E5E2D9]">
        {extractedSecrets.map((entry, idx) => (
          <li
            key={`${entry}-${idx}`}
            className="py-2.5 flex items-center justify-between gap-4 text-sm"
          >
            <span className="text-[#383B43] flex items-center gap-2">
              <KeyRound className="w-3.5 h-3.5 text-[#6E2B3A] shrink-0" />
              {entry}
            </span>
            <button
              type="button"
              aria-label="Remove entry"
              onClick={() => setExtractedSecrets((prev) => prev.filter((_, i) => i !== idx))}
              className="p-1 text-[#7E8088] hover:text-[#8E1F2E] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#DCD8CE]">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#2D3038] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#6E2B3A]" />
              Prastonata Rage & Anguish Intensity
            </span>
            <span className="font-mono tabular-nums text-xs text-[#6E2B3A]">{prastonataHeat}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={prastonataHeat}
            onChange={(e) => setPrastonataHeat(Number(e.target.value))}
            aria-label="Prastonata Intensity"
            className="w-full accent-[#6E2B3A]"
          />
          <p className="text-xs text-[#5A5D66]">
            {prastonataHeat < 40
              ? 'Smooth velvet mask intact — Passive Perception DC 15 to catch beeswax or lifted coin.'
              : prastonataHeat < 75
                ? 'Private dance boiling under the surface — jagged footwork and tight-lipped fury.'
                : 'Peak Prastonata anguish — interrupting right now triggers immediate blades and smoke-sticks.'}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-[#2D3038]">Coming-of-Age Apprentice Trial</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['scouting', 'Watching from Woods'],
                ['embedded', 'Traveling w/ Party'],
                ['leveled', 'Level Gained (Loyal)'],
              ] as const
            ).map(([stage, label]) => (
              <button
                key={stage}
                type="button"
                onClick={() => setApprenticeStage(stage)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  apprenticeStage === stage
                    ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#5A5D66]">
            {perspective === 'dm'
              ? 'Canon rule: A young Corvara must survive and gain an entire experience level among outsiders before returning home.'
              : 'A sharp-tongued young traveler seems unusually eager to guide the party into real danger.'}
          </p>
        </div>
      </div>
    </section>
  );
}

interface CanjarToolsProps {
  wraithform: boolean;
  onToggleWraithform: (val: boolean) => void;
  perspective: 'player' | 'dm';
}

const THREAT_COUNTERS = [
  {
    id: 'arcane',
    label: 'Wizard / Sorcerer',
    openSlotSpell: 'Counterspell + Globe of Invulnerability',
    foresightNote:
      'Canjar already left a 3rd-level slot open yesterday specifically for your evoker’s opening burst.',
  },
  {
    id: 'divine',
    label: 'Cleric / Paladin',
    openSlotSpell: 'Dispel Magic + Protection from Energy',
    foresightNote: 'Calmly steps outside aura range before the paladin raises their holy symbol.',
  },
  {
    id: 'bloodhunter',
    label: 'Blood Hunter / Melee',
    openSlotSpell: 'Hold Person + Misty Step / Mirror Image',
    foresightNote: 'Names your rite damage type before your blade ignites.',
  },
  {
    id: 'stealth',
    label: 'Rogue / Invisible Scout',
    openSlotSpell: 'See Invisibility + Faerie Fire',
    foresightNote: 'Looks straight at the hidden scout’s pine tree and speaks to them directly.',
  },
];

const BUTTERFLY_NUDGES = [
  'Drop this cold brass key down the fourth dry well past Vallaki — do not look inside.',
  'Speak Jander’s full elven name once inside Castle Ravenloft’s chapel, never twice.',
  'Leave an unlit tallow candle on the eastern bridge stone before tomorrow’s fog rises.',
  'Refuse the second cup of wine offered by any nobleman wearing silver cuffs this week.',
];

export function CanjarTools({ wraithform, onToggleWraithform, perspective }: CanjarToolsProps) {
  const [selectedThreats, setSelectedThreats] = useState<string[]>(['arcane', 'bloodhunter']);
  const [nudgeIndex, setNudgeIndex] = useState(0);

  const toggleThreat = (id: string) => {
    setSelectedThreats((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeCounters = THREAT_COUNTERS.filter((t) => selectedThreats.includes(t.id));

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">
            Open-Slot Foresight Spell Swapper
          </h3>
          <p className="text-sm text-[#5A5D66]">
            Select your party’s threats — the Canjar wizard already left exact spell slots open yesterday to counter them.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleWraithform(!wraithform)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            wraithform
              ? 'bg-[#E8EFF6] border-[#9BB5CE] text-[#28425C]'
              : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851] hover:border-[#9B9890]'
          }`}
        >
          <Wind className="w-3.5 h-3.5" />
          {wraithform ? 'Camp in Shadow Wraithform' : 'Shift Camp to Wraithform'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {THREAT_COUNTERS.map((threat) => (
          <button
            key={threat.id}
            type="button"
            onClick={() => toggleThreat(threat.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              selectedThreats.includes(threat.id)
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            {threat.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
        {activeCounters.map((item) => (
          <div key={item.id} className="py-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline">
            <span className="md:col-span-3 text-sm font-medium text-[#2D3038]">{item.label}</span>
            <span className="md:col-span-4 text-xs font-mono text-[#6E2B3A]">
              {perspective === 'dm' ? item.openSlotSpell : 'Slot already prepared'}
            </span>
            <span className="md:col-span-5 text-sm text-[#4F525B]">{item.foresightNote}</span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-[#2D3038] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#6E2B3A]" />
            300-Year Minimum-Nudge Butterfly Goal
          </h4>
          <button
            type="button"
            onClick={() => setNudgeIndex((prev) => (prev + 1) % BUTTERFLY_NUDGES.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Next Nudge
          </button>
        </div>
        <p className="text-sm italic text-[#3C3F47]">&ldquo;{BUTTERFLY_NUDGES[nudgeIndex]}&rdquo;</p>
      </div>
    </section>
  );
}

interface ZarovanToolsProps {
  wraithform: boolean;
  onToggleWraithform: (val: boolean) => void;
  perspective: 'player' | 'dm';
}

const HINDSIGHT_CLUES = [
  { id: 'kid-coat', label: 'Quiet kid on the milestone wearing an oversized, dirt-caked wool coat' },
  { id: 'kid-eyes', label: 'Half-squinted eyes with faint pale light behind the lids' },
  { id: 'kid-tracks', label: 'Milestone empty after rounding the curve — zero footprints in mud' },
  {
    id: 'camp-zero-kids',
    label: 'PAYOFF: Party reaches unpainted Manusa camp and realizes ZERO children exist here',
  },
];

const HOT_TEA_DESTINATIONS = [
  'Mordentshire kitchen table — hundreds of miles away, cup still full and steaming (0 seconds elapsed).',
  'Two miles back down the Old Svalich Road — mist curls inward, yet sunrise jumped three hours forward.',
  'Outside Castle Ravenloft’s outer ridge, within scent of Jander Sunstar’s lone flower glade.',
  'A three-second flash of Sigil ("city streets built on the inside of a colossal ring") before snapping back to Tser Pool.',
];

export function ZarovanTools({ wraithform, onToggleWraithform, perspective }: ZarovanToolsProps) {
  const [partyHour, setPartyHour] = useState(21);
  const [zarovanHour, setZarovanHour] = useState(4);
  const [ageGuise, setAgeGuise] = useState<'kid' | 'adult' | 'crone'>('crone');
  const [initRoll, setInitRoll] = useState<number>(17);
  const [unlockedClues, setUnlockedClues] = useState<string[]>(['kid-coat']);
  const [teaDestIdx, setTeaDestIdx] = useState(0);

  const formatHour = (h: number) => `${String(h).padStart(2, '0')}:00`;

  const toggleClue = (id: string) => {
    setUnlockedClues((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">
            Fluid Time Clock Toy & Hindsight Locker
          </h3>
          <p className="text-sm text-[#5A5D66]">
            Unhook the camp clock from Barovia’s sky, shift apparent age at will, and track the childless-camp reveal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleWraithform(!wraithform)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            wraithform
              ? 'bg-[#E8EFF6] border-[#9BB5CE] text-[#28425C]'
              : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851] hover:border-[#9B9890]'
          }`}
        >
          <EyeOff className="w-3.5 h-3.5" />
          {wraithform ? 'Camp Veiled in Wraithform' : 'Veil Camp in Wraithform'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-b border-[#DFDBD2]">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5A5D66] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#6E2B3A]" />
              Party Lantern / Sky Time
            </span>
            <span className="font-mono tabular-nums text-sm text-[#2D3038]">
              {formatHour(partyHour)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={23}
            value={partyHour}
            onChange={(e) => setPartyHour(Number(e.target.value))}
            aria-label="Party Time"
            className="w-full accent-[#6E2B3A]"
          />
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#5A5D66]">Zarovan Camp Clock</span>
            <span className="font-mono tabular-nums text-sm font-medium text-[#6E2B3A]">
              {formatHour(zarovanHour)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={23}
            value={zarovanHour}
            onChange={(e) => setZarovanHour(Number(e.target.value))}
            aria-label="Zarovan Clock"
            className="w-full accent-[#6E2B3A]"
          />
          <p className="text-xs font-mono tabular-nums text-[#646770]">
            Temporal Drift: {Math.abs(partyHour - zarovanHour)}h out of sync
          </p>
        </div>

        <div className="space-y-2.5">
          <span className="text-xs font-medium text-[#2D3038] block">Fluid Time Apparent Age</span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['kid', '8-Yr-Old Kid'],
                ['adult', 'Ageless Adult'],
                ['crone', 'Ancient Crone'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAgeGuise(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  ageGuise === mode
                    ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#52555E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#4F525B] leading-relaxed">
            {ageGuise === 'kid' &&
              'Players instantly drop their guard around a lone quiet child in an oversized wool coat — forgetting Manusa bear zero children.'}
            {ageGuise === 'adult' &&
              'Glossy jet-black hair, embroidered deep purple silk, sharp timeless presence unchanged since 470 BC.'}
            {ageGuise === 'crone' &&
              'Classic "harmless Level 0 oracle" tent front — yet zero gray hair beneath her scarf and pale squinting eyes.'}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#2D3038]">Fluid Initiative Re-Roll</span>
            <span className="font-mono tabular-nums text-lg font-semibold text-[#6E2B3A]">
              {initRoll}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setInitRoll(Math.floor(Math.random() * 20) + 1 + 4)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#2D3038] hover:border-[#6E2B3A] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-Roll Round Initiative (d20 + 4)
          </button>
          <p className="text-xs text-[#646770]">
            Zarovans re-roll initiative every single round because they are not synced to linear combat flow.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <h4 className="text-sm font-semibold text-[#2D3038]">
            Hindsight Reveal Locker (&ldquo;The Kid at the Curve&rdquo;)
          </h4>
          <div className="space-y-2">
            {HINDSIGHT_CLUES.map((clue) => {
              const checked = unlockedClues.includes(clue.id);
              return (
                <label
                  key={clue.id}
                  className="flex items-start gap-2.5 text-sm cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleClue(clue.id)}
                    className="mt-1 accent-[#6E2B3A]"
                  />
                  <span className={checked ? 'text-[#2D3038] font-medium' : 'text-[#646770]'}>
                    {clue.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-[#2D3038]">Hot-Tea Zero-Second Shunt</h4>
            <button
              type="button"
              onClick={() => setTeaDestIdx((prev) => (prev + 1) % HOT_TEA_DESTINATIONS.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FFFFFF] border border-[#D6D2C7] text-[#3C3F47] hover:border-[#6E2B3A] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Cycle Shunt
            </button>
          </div>
          <p className="text-sm text-[#383B43] leading-relaxed">
            {HOT_TEA_DESTINATIONS[teaDestIdx]}
          </p>
          {perspective === 'dm' && (
            <p className="text-xs text-[#5A5D66]">
              470 BC Pact Reminder: Strahd divulged domain secrets to Eva (letting her bend curves in his own roads), while Eva cannot foresee her own 495 BC murder still waiting in her future.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

interface MortuToolsProps {
  perspective: 'player' | 'dm';
}

export function MortuTools({ perspective }: MortuToolsProps) {
  const [daysStill, setDaysStill] = useState(14);
  const [pacingActive, setPacingActive] = useState(true);
  const [zarovanOrigin, setZarovanOrigin] = useState(false);

  const feverLevel = Math.max(0, Math.min(100, daysStill * 6 - (pacingActive ? 25 : 0)));

  return (
    <section className="space-y-6 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DCD8CE] pb-3">
        <div>
          <h3 className="text-2xl font-semibold text-[#2D3038]">
            Static Burn & Moon-Loss Tracker
          </h3>
          <p className="text-sm text-[#5A5D66]">
            Track how long the pruned exile has remained land-bound, pacing relief, and their lingering grief for the moon.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPacingActive((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              pacingActive
                ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851]'
            }`}
          >
            {pacingActive ? 'Pacing Active (Fever Eased)' : 'Sitting Still (Fever Spiking)'}
          </button>
          <button
            type="button"
            onClick={() => setZarovanOrigin((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              zarovanOrigin
                ? 'bg-[#E8EFF6] border-[#9BB5CE] text-[#28425C]'
                : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#454851]'
            }`}
          >
            {zarovanOrigin ? 'Former Zarovan (Time Glitch)' : 'Standard Mortu'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-b border-[#DFDBD2]">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#5A5D66]">Days Trapped Stationary Since Pruning</span>
            <span className="font-mono tabular-nums text-[#2D3038]">{daysStill} days</span>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            value={daysStill}
            onChange={(e) => setDaysStill(Number(e.target.value))}
            aria-label="Days Land-Bound"
            className="w-full accent-[#6E2B3A]"
          />
          <p className="text-xs text-[#5A5D66]">
            {daysStill < 7
              ? 'Early Static Burn: Spreading red rash at the collar and dull bone ache.'
              : daysStill < 18
                ? 'Active Burn: Must pace alleys constantly to keep fever down; Mist sense fading.'
                : 'Completed Burn (Mortu): Lunar affinity gone — must "think like a giorgio or go mad."'}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#5A5D66] flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-[#6E2B3A]" />
              Current Static Burn Fever Intensity
            </span>
            <span className="font-mono tabular-nums text-sm text-[#2D3038]">{feverLevel}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#DFDBD2] overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                feverLevel > 70
                  ? 'bg-[#A62839]'
                  : feverLevel > 40
                    ? 'bg-[#B86E1D]'
                    : 'bg-[#6E2B3A]'
              }`}
              style={{ width: `${feverLevel}%` }}
            />
          </div>
          <p className="text-xs text-[#4F525B]">
            {zarovanOrigin
              ? 'Anomalous Tell: Even burned out, a pruned Zarovan stays faintly unstuck from time — their reflection in rainwater lags half a heartbeat behind.'
              : perspective === 'dm'
                ? 'Desperate Hook: One of your three Coven Hags offered to restore their lunar spark in exchange for a secret about Madam Eva.'
                : 'Visibly flinches whenever clouds part to reveal the pale silver moon.'}
          </p>
        </div>
      </div>
    </section>
  );
}
