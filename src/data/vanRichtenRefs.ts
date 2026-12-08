import {
  CUSTOMS_AND_POWERS,
  DAILY_LIFE_ROUTINE,
  PATTERNA_GLOSSARY,
  TASQUE_CODEX,
  TRIBE_CODEX,
} from './vanRichtenCodex';
import type { RitualEntry, TribeId } from '../types/vistani';

export type CodexDeepLinkTab = 'tasques' | 'daily-life' | 'customs' | 'book' | 'live-research' | 'srd' | 'dossiers';

export interface VanRichtenDeepLink {
  tab: CodexDeepLinkTab;
  searchHint?: string;
  stageId?: string;
  tasqueFilter?: 'all' | 'Kaldresh' | 'Boem' | 'Manusa' | 'Exile / Outlier';
  powerFilter?: 'all' | 'law' | 'curse' | 'ability' | 'vulnerability';
}

export interface VanRichtenRefEntry {
  id: string;
  title: string;
  subtitle: string;
  chapterRef: string;
  badge: string;
  description: string;
  highlights: string[];
  dmNote: string;
  relatedIds: string[];
  codexTarget: VanRichtenDeepLink;
}

const RELATED_BY_TRIBE: Record<string, string[]> = {
  kamii: ['kaldresh', 'raunie-captain', 'vardo', 'static-burn'],
  equaar: ['kaldresh', 'mist-navigation', 'paatern', 'lunacy'],
  vatraska: ['kaldresh', 'prastona-bloodline', 'static-burn', 'five-curses'],
  naiat: ['boem', 'doroq', 'lunacy', 'evil-eye'],
  corvara: ['boem', 'paatern', 'prastona-bloodline', 'raunie-captain'],
  canjar: ['manusa', 'five-curses', 'evil-eye', 'vardo'],
  zarovan: ['manusa', 'sight-dukkar', 'tarokka', 'mist-navigation'],
  mortu: ['static-burn', 'prastona-bloodline', 'giomorgo', 'paatern'],
  giomorgo: ['prastona-bloodline', 'lunacy', 'mortu', 'patterna'],
};

function buildRefRegistry(): Record<string, VanRichtenRefEntry> {
  const registry: Record<string, VanRichtenRefEntry> = {};

  // 1. Tasques
  for (const tasque of TASQUE_CODEX) {
    registry[tasque.id] = {
      id: tasque.id,
      title: tasque.name,
      subtitle: tasque.epithet,
      chapterRef: tasque.chapterRef,
      badge: 'Grand Tasque',
      description: tasque.worldview,
      highlights: [
        `Philosophy of Time: ${tasque.timePhilosophy}`,
        `Camp Signature: ${tasque.campSignature}`,
        `Stance Toward Giorgios: ${tasque.giorgioStance}`,
        `Intermarriage Rule: ${tasque.intermarriageRule}`,
      ],
      dmNote: tasque.vanRichtenQuote,
      relatedIds: [...tasque.tribes, 'prastona-bloodline', 'doroq'],
      codexTarget: {
        tab: 'tasques',
        tasqueFilter:
          tasque.id === 'kaldresh' ? 'Kaldresh' : tasque.id === 'boem' ? 'Boem' : 'Manusa',
      },
    };
  }

  // 2. Tribes + Mortu & Giomorgo
  for (const tribe of TRIBE_CODEX) {
    registry[tribe.id] = {
      id: tribe.id,
      title: tribe.name,
      subtitle: `${tribe.tasque} · ${tribe.epithet}`,
      chapterRef: tribe.chapterRef,
      badge: tribe.tasque === 'Exile / Outlier' ? 'Bloodline Outlier' : 'Canonical Tribe',
      description: `${tribe.socialRole} ${tribe.dailyCraft}`,
      highlights: [
        `Vardo Style: ${tribe.vardoStyle}`,
        ...tribe.salientGifts.slice(0, 2),
        `Taboo: ${tribe.taboosAndQuirks[0] ?? ''}`,
      ].filter(Boolean),
      dmNote: tribe.dmHook,
      relatedIds: RELATED_BY_TRIBE[tribe.id] ?? ['raunie-captain', 'doroq'],
      codexTarget: {
        tab: 'tasques',
        tasqueFilter: tribe.tasque,
        searchHint: tribe.name.split(' ')[0],
      },
    };
  }

  // 3. Laws, Curses, Abilities, Vulnerabilities
  for (const item of CUSTOMS_AND_POWERS) {
    registry[item.id] = {
      id: item.id,
      title: item.title,
      subtitle:
        item.category === 'law'
          ? 'Vistani Camp Law'
          : item.category === 'curse'
            ? 'Vistani Cursecraft'
            : item.category === 'ability'
              ? 'Salient Vistani Gift'
              : 'Bloodline Vulnerability',
      chapterRef: item.chapterRef,
      badge:
        item.category === 'law'
          ? 'Law & Custom'
          : item.category === 'curse'
            ? 'Curse & Hex'
            : item.category === 'ability'
              ? 'Salient Gift'
              : 'Frailty',
      description: item.summary,
      highlights: item.mechanicsAndRules,
      dmNote: item.counterplayOrEscape,
      relatedIds:
        item.id === 'five-curses'
          ? ['evil-eye', 'prastona-bloodline', 'canjar', 'zarovan']
          : item.id === 'static-burn'
            ? ['mortu', 'lunacy', 'vardo', 'mist-navigation']
            : item.id === 'raunie-captain'
              ? ['doroq', 'prastona-bloodline', 'vardo', 'tarokka']
              : ['raunie-captain', 'doroq', 'prastona-bloodline'],
      codexTarget: {
        tab: 'customs',
        powerFilter: item.category,
      },
    };
  }

  // 4. Specific Camp Concepts (Doroq, Paatern, Vardo, Tarokka, Patterna)
  const doroqStage = DAILY_LIFE_ROUTINE.find((s) => s.id === 'night');
  registry.doroq = {
    id: 'doroq',
    title: 'The Doroq (Nightly Campfire Council)',
    subtitle: 'Private Lament, Oral History & Tribal Justice',
    chapterRef: doroqStage?.chapterRef ?? 'Ch. I & Ch. II · The Doroq',
    badge: 'Daily Camp Ritual',
    description:
      'Once giorgios depart for the night, the caravan seals the hearth ring for doroq—a sacred communion where Vistani grieve their homelessness, air slights suffered from settled folk, adjudicate Prastona disputes, and recite oral legends such as The Tale of Vistan and The Splintering.',
    highlights: doroqStage?.campActivities ?? [],
    dmNote: doroqStage?.giorgioRisk ?? 'Eavesdropping on a private doroq invites expulsion or lasting enmity.',
    relatedIds: ['raunie-captain', 'prastona-bloodline', 'lunacy', 'tarokka'],
    codexTarget: { tab: 'daily-life', stageId: 'night' },
  };

  const dawnStage = DAILY_LIFE_ROUTINE.find((s) => s.id === 'dawn');
  registry.paatern = {
    id: 'paatern',
    title: 'Paaterns (Secret Roadside Trail Signs)',
    subtitle: 'Coded Markers Left for Following Caravans',
    chapterRef: dawnStage?.chapterRef ?? 'Ch. II: Vistani Life · Trail Signs',
    badge: 'Camp Craft',
    description:
      'Before rolling out at first light, scouts arrange twigs, cairn stones, bark notches, or knotted wool ribbons along crossroads to warn later bands whether the nearest village is welcoming, treacherous, plague-stricken, or watched by dark powers.',
    highlights: [
      'Invisible to casual giorgio eyes—reads like driftwood or litter to outsiders.',
      'Communicates hospitality ratings, water sources, burgomaster hostility, or recent slights.',
      'Mortu exiles still know how to read and forge paaterns, making them dangerous double-agents.',
    ],
    dmNote: 'A party carrying a hostile red paatern tied unknowingly to their saddlebag will find every Vistani camp across Barovia turning cold.',
    relatedIds: ['corvara', 'mortu', 'prastona-bloodline', 'mist-navigation'],
    codexTarget: { tab: 'daily-life', stageId: 'dawn' },
  };

  const twilightStage = DAILY_LIFE_ROUTINE.find((s) => s.id === 'twilight');
  registry.vardo = {
    id: 'vardo',
    title: 'The Vardo (Painted Sanctuary Wagon)',
    subtitle: 'Mobile Home, Family Heraldry & Threshold Law',
    chapterRef: twilightStage?.chapterRef ?? 'Ch. II: Vistani Life · Nomadism & Vardos',
    badge: 'Camp Architecture',
    description:
      'Each barrel-topped wooden vardo is painted in its tasque’s distinctive palette and serves as home, workshop, and sacred sanctuary. At dusk, caravans draw their vardos into a protective horseshoe facing a single open-flame hearth.',
    highlights: [
      'Every tasque signals its calling through vardo build: forge-iron Kaldresh, gilded Boem, star-etched Manusa.',
      'All cooking happens over open flames outside the wagons; interiors hold heirlooms, bedding, and herbs.',
      'Crossing a vardo threshold without explicit invitation from its family violates sacred sanctuary.',
    ],
    dmNote: 'Before seven days pass in one spot, wheels must turn again or every full-blooded family member risks Static Burn.',
    relatedIds: ['static-burn', 'raunie-captain', 'kaldresh', 'boem', 'manusa'],
    codexTarget: { tab: 'daily-life', stageId: 'twilight' },
  };

  const tarokkaTerm = PATTERNA_GLOSSARY.find((g) => g.term === 'Tarokka');
  registry.tarokka = {
    id: 'tarokka',
    title: 'The Tarokka Deck & Divination',
    subtitle: '54 Cards of Fate (14 High Deck + 40 Common Deck)',
    chapterRef: tarokkaTerm?.chapterRef ?? 'Ch. V & Glossary',
    badge: 'Mystic Divination',
    description:
      'More than painted pasteboard, a true Raunie’s Tarokka deck focuses Prescient Sight into symbolic spreads—14 High Deck crowns of destiny and 40 Common Deck cards across Swords, Stars, Coins, and Glyphs.',
    highlights: [
      'Boem entertainers perform theatrical readings for silver; Manusa and Zarovan Raunies lay binding prophecies.',
      'A genuine reading surfaces turning points and choices—never cheap parlor tricks.',
      'Mocking the cards or attempting to snatch a Raunie’s deck triggers immediate Red standing.',
    ],
    dmNote: 'Use a Zarovan or Raunie reading to foreshadow upcoming Barovian hazards or curse escape clauses.',
    relatedIds: ['sight-dukkar', 'zarovan', 'raunie-captain', 'doroq'],
    codexTarget: { tab: 'book', searchHint: 'Tarokka' },
  };

  const patternaTerm = PATTERNA_GLOSSARY.find((g) => g.term === 'Patterna');
  registry.patterna = {
    id: 'patterna',
    title: 'Patterna (The Vistani Tongue)',
    subtitle: 'Composite Oral Dialect & Guarded Idioms',
    chapterRef: patternaTerm?.chapterRef ?? 'Ch. II & Glossary',
    badge: 'Language & Lore',
    description:
      'A fluid, expressive spoken language blending common Core tongues with ancient ancestral idioms. Because Vistani preserve no written chronicles, Patterna carries their entire legal code, folklore, and tribal identity.',
    highlights: [
      'Words like giorgio, raunie, doroq, prastona, and mortu carry cultural weight beyond literal translation.',
      'Giomorgo often learn everyday Patterna, yet sacred doroq cadence remains closely guarded.',
    ],
    dmNote: 'Open the full Patterna Glossary in the Codex for instant table pronunciations and definitions.',
    relatedIds: ['doroq', 'prastona-bloodline', 'paatern', 'giomorgo'],
    codexTarget: { tab: 'book' },
  };

  return registry;
}

export const VAN_RICHTEN_REFS: Record<string, VanRichtenRefEntry> = buildRefRegistry();

export function getVanRichtenRef(id: string): VanRichtenRefEntry | null {
  return VAN_RICHTEN_REFS[id] ?? null;
}

export function inferGuideRefForRitual(ritual: RitualEntry): string {
  const hay = `${ritual.name} ${ritual.category} ${ritual.description}`.toLowerCase();
  if (hay.includes('doroq') || hay.includes('story') || hay.includes('lament')) return 'doroq';
  if (hay.includes('tarokka') || hay.includes('card') || hay.includes('sight') || hay.includes('dukkar')) return 'tarokka';
  if (hay.includes('paatern') || hay.includes('trail') || hay.includes('sign')) return 'paatern';
  if (hay.includes('static burn') || hay.includes('seven day') || hay.includes('stillness')) return 'static-burn';
  if (hay.includes('mortu') || hay.includes('exile') || hay.includes('shun')) return 'mortu';
  if (hay.includes('lunacy') || hay.includes('full moon') || hay.includes('moon')) return 'lunacy';
  if (hay.includes('evil eye')) return 'evil-eye';
  if (hay.includes('curse')) return 'five-curses';
  if (hay.includes('mist') || hay.includes('border') || hay.includes('fog')) return 'mist-navigation';
  if (hay.includes('raunie') || hay.includes('captain') || hay.includes('leader')) return 'raunie-captain';
  if (hay.includes('vardo') || hay.includes('wagon') || hay.includes('pyre')) return 'vardo';
  return 'prastona-bloodline';
}

export function getContextualGuideRefs(activeTribeId: TribeId | null, activeView: string): string[] {
  if (activeTribeId) {
    const tribe = TRIBE_CODEX.find((t) => t.id === activeTribeId);
    const tasqueId =
      tribe?.tasque === 'Kaldresh'
        ? 'kaldresh'
        : tribe?.tasque === 'Boem'
          ? 'boem'
          : tribe?.tasque === 'Manusa'
            ? 'manusa'
            : 'mortu';
    const related = RELATED_BY_TRIBE[activeTribeId] ?? ['raunie-captain', 'doroq', 'static-burn'];
    return Array.from(new Set([activeTribeId, tasqueId, ...related])).slice(0, 6);
  }
  if (activeView === 'camp3d') {
    return ['vardo', 'raunie-captain', 'doroq', 'tarokka', 'paatern', 'mist-navigation'];
  }
  if (activeView === 'npcs') {
    return ['raunie-captain', 'prastona-bloodline', 'giomorgo', 'mortu', 'evil-eye', 'sight-dukkar'];
  }
  return ['kaldresh', 'boem', 'manusa', 'doroq', 'five-curses', 'static-burn', 'mist-navigation'];
}
