import { useEffect, useState } from 'react';
import { Bookmark, BookMarked, Loader2, Search } from 'lucide-react';
import type { DossierCategory } from '../lib/firebase';

type SrdCategory = 'spells' | 'monsters' | 'conditions' | 'equipment';

interface SrdListItem {
  index: string;
  name: string;
  url: string;
}

interface SrdDetailRecord {
  index: string;
  name: string;
  level?: number;
  school?: { name: string };
  casting_time?: string;
  range?: string;
  duration?: string;
  components?: string[];
  desc?: string[];
  higher_level?: string[];
  size?: string;
  type?: string;
  alignment?: string;
  armor_class?: { value: number }[];
  hit_points?: number;
  hit_dice?: string;
  challenge_rating?: number;
  strength?: number;
  dexterity?: number;
  constitution?: number;
  intelligence?: number;
  wisdom?: number;
  charisma?: number;
  special_abilities?: { name: string; desc: string }[];
  actions?: { name: string; desc: string }[];
  cost?: { quantity: number; unit: string };
  weight?: number;
}

interface SrdQuickLookupPanelProps {
  onSaveToDossier: (payload: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
  }) => Promise<void>;
}

const VISTANI_SRD_PICKS: { label: string; category: SrdCategory; slug: string }[] = [
  { label: 'Bestow Curse', category: 'spells', slug: 'bestow-curse' },
  { label: 'Remove Curse', category: 'spells', slug: 'remove-curse' },
  { label: 'Augury', category: 'spells', slug: 'augury' },
  { label: 'Divination', category: 'spells', slug: 'divination' },
  { label: 'Charmed', category: 'conditions', slug: 'charmed' },
  { label: 'Frightened', category: 'conditions', slug: 'frightened' },
  { label: 'Exhaustion', category: 'conditions', slug: 'exhaustion' },
  { label: 'Dire Wolf', category: 'monsters', slug: 'dire-wolf' },
  { label: 'Riding Horse', category: 'monsters', slug: 'riding-horse' },
  { label: 'Spy', category: 'monsters', slug: 'spy' },
  { label: 'Swarm of Ravens', category: 'monsters', slug: 'swarm-of-ravens' },
];

export function SrdQuickLookupPanel({ onSaveToDossier }: SrdQuickLookupPanelProps) {
  const [category, setCategory] = useState<SrdCategory>('spells');
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SrdListItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<SrdDetailRecord | null>(null);
  const [loadingEntry, setLoadingEntry] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const loadList = async (cat: SrdCategory, q: string) => {
    setLoadingList(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/srd/${cat}?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { results?: SrdListItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to reach public 5e SRD API.');
      setResults(Array.isArray(data.results) ? data.results : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load SRD directory.');
    } finally {
      setLoadingList(false);
    }
  };

  const loadEntry = async (cat: SrdCategory, slug: string) => {
    setLoadingEntry(true);
    setErrorMsg(null);
    setSavedNotice(false);
    try {
      const res = await fetch(`/api/srd/${cat}/${slug}`);
      const data = (await res.json()) as SrdDetailRecord & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to load SRD record.');
      setSelectedEntry(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch SRD details.');
    } finally {
      setLoadingEntry(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadList(category, searchTerm);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [category, searchTerm]);

  useEffect(() => {
    void loadEntry('spells', 'bestow-curse');
  }, []);

  const handleBookmarkEntry = async () => {
    if (!selectedEntry) return;
    const summaryParts: string[] = [];
    if (selectedEntry.casting_time) {
      summaryParts.push(
        `Level ${selectedEntry.level ?? 0} ${selectedEntry.school?.name ?? ''} | Cast: ${selectedEntry.casting_time} | Range: ${selectedEntry.range ?? '—'} | Duration: ${selectedEntry.duration ?? '—'}`,
      );
    }
    if (selectedEntry.hit_points !== undefined) {
      summaryParts.push(
        `${selectedEntry.size ?? ''} ${selectedEntry.type ?? ''} (${selectedEntry.alignment ?? ''}) | AC ${selectedEntry.armor_class?.[0]?.value ?? '—'} | HP ${selectedEntry.hit_points} | CR ${selectedEntry.challenge_rating ?? '—'}`,
      );
    }
    if (Array.isArray(selectedEntry.desc)) {
      summaryParts.push(selectedEntry.desc.join('\n\n'));
    }
    if (Array.isArray(selectedEntry.actions)) {
      summaryParts.push(
        'Actions:\n' + selectedEntry.actions.map((a) => `- ${a.name}: ${a.desc}`).join('\n'),
      );
    }
    await onSaveToDossier({
      title: `5e SRD: ${selectedEntry.name}`,
      category: category === 'spells' ? 'curses' : 'general',
      subjectTag: `SRD ${category}`,
      chapterRef: 'Open D&D 5e SRD Reference',
      body: summaryParts.join('\n\n') || selectedEntry.name,
    });
    setSavedNotice(true);
  };

  return (
    <section className="space-y-5">
      <div className="bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#6E2B3A]">
            <BookMarked className="w-3.5 h-3.5" />
            <span>Open Public D&amp;D 5e SRD API · Zero API Key Required</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#2D3038]">
            Live Encounter Rules &amp; Statblock Lookup
          </h2>
          <p className="text-xs text-[#5A5D66]">
            Pull official 5e SRD curse spells, conditions, Barovian beasts, and gear live from the public Open 5e SRD while running Vistani camp encounters.
          </p>
        </div>

        {/* Curated Vistani Encounter Quick-Picks */}
        <div className="flex flex-wrap gap-1.5">
          {VISTANI_SRD_PICKS.map((pick) => (
            <button
              key={`${pick.category}-${pick.slug}`}
              type="button"
              onClick={() => {
                setCategory(pick.category);
                void loadEntry(pick.category, pick.slug);
              }}
              className="px-2.5 py-1 text-[11px] font-medium rounded border border-[#D6D2C7] bg-[#F4F3EF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors"
            >
              {pick.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#ECEAE3]">
          <div className="flex flex-wrap gap-1.5">
            {(['spells', 'monsters', 'conditions', 'equipment'] as SrdCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border capitalize transition-colors ${
                  category === cat
                    ? 'bg-[#6E2B3A] border-[#6E2B3A] text-[#FAF8F5]'
                    : 'bg-[#FFFFFF] border-[#D6D2C7] text-[#4B4E57] hover:text-[#2D3038]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#666870] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Filter ${category}...`}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#D6D2C7] rounded-md text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-md bg-[#F8ECEE] border border-[#D9B6BF] text-xs text-[#6E2B3A]">
            {errorMsg}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Results List */}
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 bg-[#F7F6F2] border-b border-[#E6E2D8] flex items-center justify-between text-xs font-medium text-[#4B4E57]">
            <span className="capitalize">{category} Index</span>
            {loadingList && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6E2B3A]" />}
          </div>
          <div className="max-h-[460px] overflow-y-auto divide-y divide-[#ECEAE3]">
            {results.map((item) => {
              const active = selectedEntry?.index === item.index;
              return (
                <button
                  key={item.index}
                  type="button"
                  onClick={() => void loadEntry(category, item.index)}
                  className={`w-full text-left px-4 py-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-[#F8ECEE] text-[#6E2B3A] font-semibold'
                      : 'text-[#3C3F47] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
            {!loadingList && results.length === 0 && (
              <p className="p-4 text-xs text-[#646770]">No SRD entries match &ldquo;{searchTerm}&rdquo;.</p>
            )}
          </div>
        </div>

        {/* Detail Sheet */}
        <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#D6D2C7] rounded-lg p-6 shadow-xs">
          {loadingEntry ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#5A5D66]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6E2B3A]" />
              Loading SRD reference...
            </div>
          ) : selectedEntry ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ECEAE3]">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#2D3038]">
                    {selectedEntry.name}
                  </h3>
                  {selectedEntry.school && (
                    <p className="text-xs text-[#6E2B3A] mt-0.5">
                      {selectedEntry.level === 0
                        ? `${selectedEntry.school.name} Cantrip`
                        : `Level ${selectedEntry.level} ${selectedEntry.school.name}`}
                    </p>
                  )}
                  {selectedEntry.type && (
                    <p className="text-xs text-[#6E2B3A] mt-0.5 capitalize">
                      {selectedEntry.size} {selectedEntry.type}, {selectedEntry.alignment}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={savedNotice}
                  onClick={() => void handleBookmarkEntry()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#F4F3EF] text-[#3C3F47] hover:border-[#6E2B3A] hover:text-[#6E2B3A] shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {savedNotice ? 'Saved' : 'Save to Dossiers'}
                </button>
              </div>

              {/* Spell Metadata */}
              {selectedEntry.casting_time && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs bg-[#F7F6F2] border border-[#E6E2D8] rounded-md p-3">
                  <div>
                    <span className="block text-[11px] text-[#646770]">Casting Time</span>
                    <span className="font-semibold text-[#2D3038]">{selectedEntry.casting_time}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#646770]">Range</span>
                    <span className="font-semibold text-[#2D3038]">{selectedEntry.range}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#646770]">Duration</span>
                    <span className="font-semibold text-[#2D3038]">{selectedEntry.duration}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#646770]">Components</span>
                    <span className="font-semibold text-[#2D3038]">
                      {selectedEntry.components?.join(', ') || '—'}
                    </span>
                  </div>
                </div>
              )}

              {/* Monster Metadata */}
              {selectedEntry.hit_points !== undefined && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2.5 text-xs bg-[#F7F6F2] border border-[#E6E2D8] rounded-md p-3">
                    <div>
                      <span className="block text-[11px] text-[#646770]">Armor Class</span>
                      <span className="font-semibold text-[#2D3038]">
                        {selectedEntry.armor_class?.[0]?.value ?? '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#646770]">Hit Points</span>
                      <span className="font-semibold text-[#2D3038]">
                        {selectedEntry.hit_points} ({selectedEntry.hit_dice})
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#646770]">Challenge</span>
                      <span className="font-semibold text-[#2D3038]">
                        CR {selectedEntry.challenge_rating}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-2 text-center text-xs">
                    {(
                      [
                        ['STR', selectedEntry.strength],
                        ['DEX', selectedEntry.dexterity],
                        ['CON', selectedEntry.constitution],
                        ['INT', selectedEntry.intelligence],
                        ['WIS', selectedEntry.wisdom],
                        ['CHA', selectedEntry.charisma],
                      ] as const
                    ).map(([label, val]) => (
                      <div key={label} className="bg-[#F4F3EF] border border-[#DFDBD2] rounded p-2">
                        <span className="block text-[10px] font-mono text-[#646770]">{label}</span>
                        <span className="font-semibold text-[#2D3038]">{val ?? '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Equipment Cost */}
              {selectedEntry.cost && (
                <p className="text-xs text-[#4B4E57]">
                  <span className="font-semibold text-[#2D3038]">Cost: </span>
                  {selectedEntry.cost.quantity} {selectedEntry.cost.unit}
                  {selectedEntry.weight !== undefined ? ` · Weight: ${selectedEntry.weight} lb.` : ''}
                </p>
              )}

              {/* Description Paragraphs */}
              {Array.isArray(selectedEntry.desc) && selectedEntry.desc.length > 0 && (
                <div className="space-y-2 text-xs leading-relaxed text-[#333640]">
                  {selectedEntry.desc.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}

              {Array.isArray(selectedEntry.higher_level) && selectedEntry.higher_level.length > 0 && (
                <div className="text-xs leading-relaxed text-[#4B4E57] bg-[#F7F6F2] border border-[#E6E2D8] rounded p-3">
                  <span className="font-semibold text-[#2D3038]">At Higher Levels: </span>
                  {selectedEntry.higher_level.join(' ')}
                </div>
              )}

              {Array.isArray(selectedEntry.special_abilities) && selectedEntry.special_abilities.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#ECEAE3]">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[#2D3038]">Traits</h4>
                  {selectedEntry.special_abilities.map((ab) => (
                    <p key={ab.name} className="text-xs leading-relaxed text-[#3C3F47]">
                      <span className="font-semibold text-[#2D3038]">{ab.name}. </span>
                      {ab.desc}
                    </p>
                  ))}
                </div>
              )}

              {Array.isArray(selectedEntry.actions) && selectedEntry.actions.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#ECEAE3]">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[#2D3038]">Actions</h4>
                  {selectedEntry.actions.map((act) => (
                    <p key={act.name} className="text-xs leading-relaxed text-[#3C3F47]">
                      <span className="font-semibold text-[#2D3038]">{act.name}. </span>
                      {act.desc}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#646770]">Select an SRD entry on the left to inspect its rules.</p>
          )}
        </div>
      </div>
    </section>
  );
}
