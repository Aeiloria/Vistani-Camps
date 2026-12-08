import type { TribeId } from '../types/vistani';

export interface BookChapterSummary {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  vanRichtenNote: string;
  keyTopics: string[];
  dmUse: string;
}

export interface TasqueCodexEntry {
  id: 'kaldresh' | 'boem' | 'manusa';
  name: string;
  epithet: string;
  chapterRef: string;
  tribes: TribeId[];
  tribeLabels: string[];
  worldview: string;
  timePhilosophy: string;
  campSignature: string;
  giorgioStance: string;
  economicRole: string;
  intermarriageRule: string;
  vanRichtenQuote: string;
}

export interface TribeCodexEntry {
  id: TribeId | 'giomorgo';
  linkedTribeId?: TribeId;
  name: string;
  tasque: 'Kaldresh' | 'Boem' | 'Manusa' | 'Exile / Outlier';
  epithet: string;
  chapterRef: string;
  vardoStyle: string;
  dailyCraft: string;
  socialRole: string;
  salientGifts: string[];
  taboosAndQuirks: string[];
  campPresence: string;
  dmHook: string;
}

export interface DailyLifeStage {
  id: string;
  timeLabel: string;
  phaseTitle: string;
  chapterRef: string;
  sensoryCue: string;
  campActivities: string[];
  tasqueDuties: {
    kaldresh: string;
    boem: string;
    manusa: string;
  };
  giorgioRisk: string;
}

export interface CustomAndPowerEntry {
  id: string;
  title: string;
  category: 'law' | 'curse' | 'ability' | 'vulnerability';
  chapterRef: string;
  summary: string;
  mechanicsAndRules: string[];
  counterplayOrEscape: string;
}

export interface PatternaGlossaryItem {
  term: string;
  pronunciation: string;
  meaning: string;
  chapterRef: string;
}

export const BOOK_METADATA = {
  title: "Van Richten's Guide to the Vistani",
  productCode: 'TSR #9496 (RR10)',
  author: 'David Wise',
  year: '1995 (AD&D 2nd Edition · Ravenloft)',
  framing:
    'Framed as Dr. Rudolph van Richten’s deeply personal monograph—written in penance after his youthful vengeance against the Radanavich band—examining the Vistani not as monsters, but as a fiercely autonomous nomadic nation bound to the Mists.',
};

export const BOOK_CHAPTERS: BookChapterSummary[] = [
  {
    id: 'intro',
    chapterNumber: 'Introduction',
    title: 'A Confession & The First Glimmer of Hope',
    subtitle: 'Van Richten confronts his past tragedy with the Radanavich caravan',
    vanRichtenNote:
      'Van Richten opens by confessing the slaughter of the Radanavich band after his son Erasmus was abducted and sold to Baron Metus—admitting his own grief blinded him to the true nature and internal laws of the Vistani.',
    keyTopics: [
      'A Confession (Erasmus and the Radanavich Tragedy)',
      'An Old Tale Retold',
      'The First Glimmer of Hope (Why the Vistani cannot be judged as a monolith)',
    ],
    dmUse:
      'Use this tone at the table: every Vistani band carries memory of giorgio persecution, making respect and hospitality tests genuinely high-stakes.',
  },
  {
    id: 'ch1',
    chapterNumber: 'Chapter I',
    title: 'History and Legends',
    subtitle: 'Oral mythology passed down around the doroq fire',
    vanRichtenNote:
      'Because the Vistani keep no written histories, their origins survive exclusively in oral doroq cycles—blending myth, parable, and veiled warnings about outsiders and divine spite.',
    keyTopics: [
      'The Vanquished Conqueror & The Tale of Vistan',
      'The Forlorn Wanderer',
      'The Splintering (How the single people fractured into Tasques and Tribes)',
      'The Spiteful Gods & The War for All Time',
    ],
    dmUse:
      'Let Raunies recite fragments of The Tale of Vistan or The Splintering at night to telegraph why two visiting caravans refuse to share a clearing.',
  },
  {
    id: 'ch2',
    chapterNumber: 'Chapter II',
    title: 'Vistani Life',
    subtitle: 'Daily routines, vardos, governance, Patterna, and internal law',
    vanRichtenNote:
      'True Vistani life is defined by ceaseless motion, dual leadership (Raunie and Captain), kettle-hearth domesticity, strict bloodline boundaries, and the private evening communion of the doroq.',
    keyTopics: [
      'Vardo architecture, personal sanctity, and threshold taboos',
      'Dual governance: Raunie (spiritual judge/seer) & Captain (external commander) plus decoy leaders',
      'The Doroq (evening lament, council, and oral history closed to giorgios)',
      'Patterna (composite tongue) & Paaterns (secret roadside trail markers)',
      'Hospitality codes, open-flame cuisine, barter customs, and bloodline purity (Giorgio, Giomorgo, Mortu)',
    ],
    dmUse:
      'Ground every camp encounter in routine: what time of day the party arrives determines whether the camp is packing, trading, cooking stew, or sealed for doroq.',
  },
  {
    id: 'ch3',
    chapterNumber: 'Chapter III',
    title: 'The Tribes',
    subtitle: 'The three Tasques and the seven canonical bloodlines',
    vanRichtenNote:
      'While giorgios see only "gypsies in painted wagons," the Vistani divide strictly into three Tasques—Kaldresh, Boem, and Manusa—and seven Tribes that seldom intermarry and hold distinct philosophies of time and survival.',
    keyTopics: [
      'Kaldresh Tasque: Kamii (smiths), Equaar (horse-masters), Vatraska (healers/herbalists)',
      'Boem Tasque: Naiat (entertainers/showfolk), Corvara (tricksters/thieves/spies)',
      'Manusa Tasque: Canjar (arcane workers), Zarovan (chronomancers/prophets)',
      'Outliers: Mortu (exiles / "undead") and Giomorgo (half-Vistani)',
    ],
    dmUse:
      'Differentiate camps immediately by vardo paint, craft sounds, and bargaining posture so observant players can identify a tribe before speaking a word.',
  },
  {
    id: 'ch4',
    chapterNumber: 'Chapter IV',
    title: 'Curses and the Evil Eye',
    subtitle: 'Emotional vengeance, curse taxonomy, focus items, and escape clauses',
    vanRichtenNote:
      'A Vistani curse is never cast lightly—it requires righteous grievance, intense emotion, and cosmic balance. Every true curse carries an escape clause, and the speaker risks recoil if the target was innocent.',
    keyTopics: [
      'Five Curse Archetypes: The Scar, The Poisonous Carrot, Doombringer, Alienation, Torture and Terror',
      'Focus Items & symbolic anchors used to bind a doom',
      'Breaking a Curse (atonement, fulfilling the poetic escape clause, never simple Remove Curse alone)',
      'The Evil Eye (known acute effects from charm and fear to hexed clumsiness and dread)',
    ],
    dmUse:
      'Treat Vistani curses as story arcs rather than flat debuffs: always pair the affliction with a haunting rhymed escape clause and a concrete moral reckoning.',
  },
  {
    id: 'ch5',
    chapterNumber: 'Chapter V',
    title: 'Salient Abilities and Vulnerabilities',
    subtitle: 'Prescient Sight, Mist Navigation, Lunacy, the Dukkar, and Static Burn',
    vanRichtenNote:
      'The Mists favor the Vistani above all other mortals, granting them unerring navigation, uncanny rapport with beasts, and the Prescient Sight—yet bind them to two terrible frailties: Lunacy under the full moon and Static Burn if forced to settle.',
    keyTopics: [
      'Prescient Sight, the Tribal Seer, and the dreaded Legend of the Dukkar (male seer / Hyskosa’s Hexad)',
      'Mist Navigation (unerringly guiding wagons across closed domain borders)',
      'Tracking Magic, Slowing the Prey, Vista-chiri & Powers Over Monsters',
      'Lunacy (full-moon insomnia and restless compulsion) & Static Burn (7-day stillness fever leading to Mortu exile)',
    ],
    dmUse:
      'Exploit Static Burn and Lunacy as dramatic plot engines: a caravan trapped by a collapsed bridge or snowbound pass faces existential peril within a single week.',
  },
  {
    id: 'appendix',
    chapterNumber: 'Appendix & Glossary',
    title: 'Vistani Traits, Tribal Kits & Patterna Lexicon',
    subtitle: 'Universal strengths, bloodline drawbacks, and spoken vocabulary',
    vanRichtenNote:
      'Summarizes the universal Vistani traits (Mist immunity, Sight potential, Lunacy, Static Burn) alongside each tribe’s unique craft and supernatural specialization.',
    keyTopics: [
      'Universal Abilities & Drawbacks (No clerical turning, immunity to Mist-madness, Static Burn)',
      'Tribal Abilities across all seven bloodlines',
      'Patterna Glossary for table dialogue and atmospheric flavor',
    ],
    dmUse:
      'Sprinkle authentic Patterna terms (giorgio, raunie, doroq, vardo, prastona, mortu) into NPC speech to immediately elevate Ravenloft immersion.',
  },
];

export const TASQUE_CODEX: TasqueCodexEntry[] = [
  {
    id: 'kaldresh',
    name: 'Kaldresh Tasque',
    epithet: 'The Artisans & Providers',
    chapterRef: 'Ch. III: The Tribes — The Kaldresh',
    tribes: ['kamii', 'equaar', 'vatraska'],
    tribeLabels: ['Kamii', 'Equaar', 'Vatraska'],
    worldview:
      'Grounded, pragmatic, and fiercely self-reliant. The Kaldresh form the material backbone of the wandering nation—forging ironwork, breeding horses, and compounding medicines that other caravans and Barovian villages alike cannot survive without.',
    timePhilosophy:
      'Unlike settled folk who see time as a straight line, the Kaldresh perceive themselves as existing outside ordinary time, sensing past, present, and future as a single expanding tapestry. This grants them an eerie instinct for arriving near brewing wars, plagues, or migrations right before their services become indispensable.',
    campSignature:
      'Sturdy, heavily built vardos painted in deep earth tones, burnished brass, and forest greens. The air smells of coal smoke, saddle leather, horseflesh, and drying bitterroot.',
    giorgioStance:
      'Businesslike and guarded. They respect honest coin, skilled hands, and fair barter, but despise swaggering nobles or anyone who disrespects tools, mounts, or patients.',
    economicRole:
      'Metalworking, wagonwrighting, horse-breeding, veterinary craft, herbal medicine, surgery, and discreet apothecary work.',
    intermarriageRule:
      'Strictly endogamous within the Kaldresh tasque; marriage across tasques is virtually unheard of so trade secrets and bloodline gifts stay pure.',
    vanRichtenQuote:
      '“Where steel rings before a battle begins, or a healer’s lamp burns on the eve of fever, look to the Kaldresh—they hear tomorrow’s storm before the clouds gather.”',
  },
  {
    id: 'boem',
    name: 'Boem Tasque',
    epithet: 'The Entertainers & Tricksters',
    chapterRef: 'Ch. III: The Tribes — The Boem',
    tribes: ['naiat', 'corvara'],
    tribeLabels: ['Naiat', 'Corvara'],
    worldview:
      'Flamboyant, theatrical, and razor-sharp in reading human vanity. The Boem are the public face most giorgios imagine when they hear "Vistani"—turning suspicion into applause by dusk, while quietly harvesting secrets, coin, and contraband by midnight.',
    timePhilosophy:
      'Living fiercely in the heightened present. To the Boem, the world is a stage whose curtains may close at any heartbeat; joy, music, and audacity are defiance against the Dread Realm’s gloom.',
    campSignature:
      'Vividly gilded, scarlet-and-indigo vardos festooned with ribbon streamers, brass bells, trained birds or bears, fiddles, tambourines, and theatrical backdrops.',
    giorgioStance:
      'Warm, flattering, and disarmingly hospitable on the surface—yet relentlessly unsentimental toward arrogant marks. Treat them as equals and you gain dazzling allies; condescend and you leave lighter in purse and pride.',
    economicRole:
      'Music, dance, theater, fortune-telling performances, exotic beast shows, smuggling, espionage, fencing, and covert infiltration.',
    intermarriageRule:
      'Naiat and Corvara remain strictly within the Boem bloodlines, occasionally traveling in temporary tandem camps while maintaining separate Raunies.',
    vanRichtenQuote:
      '“Watch the dancer’s ribbons and you will never see the Corvara youth lifting the burgomaster’s signet from his belt.”',
  },
  {
    id: 'manusa',
    name: 'Manusa Tasque',
    epithet: 'The Mystics & Keepers of Fate',
    chapterRef: 'Ch. III: The Tribes — The Manusa',
    tribes: ['canjar', 'zarovan'],
    tribeLabels: ['Canjar', 'Zarovan'],
    worldview:
      'Reclusive, austere, and feared even by fellow Vistani. The Manusa rarely travel in large caravans—often only one to three vardos—dedicating themselves to arcane lore, prophetic Tarokka, talismanic magic, and the hidden architecture of the Mists.',
    timePhilosophy:
      'The Manusa—especially the Zarovan—view time not as a river to drift along, but as a landscape they can walk across. They behave with chilling calm, speaking as though events have already unfolded and mortals merely catch up.',
    campSignature:
      'Weathered, star-etched or unadorned dark-wood vardos parked far off main roads near standing stones, black pools, or deep Mist banks. Uncanny quiet broken only by whispering incantations or shuffling Tarokka cards.',
    giorgioStance:
      'Aloof, cryptic, and intimidating. They seldom barter for ordinary silver; they deal in secrets, favors owed, rare spell components, or pivotal interventions in destiny.',
    economicRole:
      'Arcane tutoring, ward-crafting, potion brewing, genuine prophetic Tarokka readings, Mist-guiding across sealed borders, and cosmic mediation.',
    intermarriageRule:
      'Fiercely insular; Canjar and Zarovan guard their bloodlines more jealously than any other Vistani, fearing dilution of the Sight or the birth of a Dukkar.',
    vanRichtenQuote:
      '“One does not find a Manusa camp by searching the road; one arrives only because the Zarovan Raunie already laid the card that placed you there.”',
  },
];

export const TRIBE_CODEX: TribeCodexEntry[] = [
  {
    id: 'kamii',
    linkedTribeId: 'kamii',
    name: 'Kamii',
    tasque: 'Kaldresh',
    epithet: 'Masters of the Traveling Forge',
    chapterRef: 'Ch. III: The Tribes (Kaldresh) & Appendix',
    vardoStyle:
      'Iron-banded oak vardos with reinforced axles, hinged shuttered tool-racks, soot-darkened chimneys, and hammered copper trim.',
    dailyCraft:
      'Blacksmithing, lockmaking, fine silversmithing, knife-grinding, wagon-wheel repair, and forging silvered blades prized by Barovian hunters.',
    socialRole:
      'Keep every tasque rolling. Even rival tribes pause hostilities to let a Kamii smith mend a broken wheel hub or shoe a lame draft horse.',
    salientGifts: [
      'Uncanny intuition for metal flaws, hidden seams, and enchanted alloys',
      'Rapid field-forging of superior masterwork tools and weapons over portable bellows',
      'Keen sensitivity to approaching wars or uprisings where steel will be in demand',
    ],
    taboosAndQuirks: [
      'Never forge a shackle or cage meant to hold a Vistana',
      'Treat borrowed tools with near-religious reverence; damaging a Kamii hammer invites immediate Red standing',
    ],
    campPresence: 'Rhythmic hammer-on-anvil cadence, glowing charcoal braziers, racks of cooling horseshoes and gleaming daggers.',
    dmHook:
      'A Kamii smith has just finished silvering three wolf-spears for an anonymous buyer—and recognizes the secret foundry mark on the party’s weapon.',
  },
  {
    id: 'equaar',
    linkedTribeId: 'equaar',
    name: 'Equaar',
    tasque: 'Kaldresh',
    epithet: 'Whisperers of Horse and Hound',
    chapterRef: 'Ch. III: The Tribes (Kaldresh) & Appendix',
    vardoStyle:
      'Long, low-slung timber vardos with braided horsehair talismans, brass bridle-hooks, and attached canvas awning stalls for foals and injured mounts.',
    dailyCraft:
      'Horse breeding, breaking wild chargers, scent-masking livestock from Barovian wolves, hawk-training, and veterinary surgery.',
    socialRole:
      'Suppliers of mounts and beasts of burden for all Vistani caravans; respected as the quietest, most watchful outriders on Mist-shrouded trails.',
    salientGifts: [
      'Supernatural animal empathy allowing silent calming or command of horses, hounds, and even dread-touched beasts',
      'Ability to read an animal’s past trauma, hidden ailments, or lingering magical compulsion at a touch',
      'Instinctive trail-finding through trackless woods without disturbing wildlife',
    ],
    taboosAndQuirks: [
      'Cruelty to a horse or dog is treated as a blood-offense equal to striking a child',
      'Equaar frequently refuse to sell a prime mare to a giorgio whose temperament the horse dislikes',
    ],
    campPresence: 'Picket lines of sleek dappled steeds, quiet whistling signals, woven hay-nets, and watchdog packs that never bark without cause.',
    dmHook:
      'The Equaar herd grew restless an hour before sunset—their lead stallion refuses to cross the northern ford where an unseen shadow-predator lurks.',
  },
  {
    id: 'vatraska',
    linkedTribeId: 'vatraska',
    name: 'Vatraska',
    tasque: 'Kaldresh',
    epithet: 'Apothecaries of Balm and Bane',
    chapterRef: 'Ch. III: The Tribes (Kaldresh) & Appendix',
    vardoStyle:
      'Herb-scented cedar vardos hung with dried bundles of wolfsbane, nightshade, and silverleaf, with glass-fronted apothecary cabinets bolted inside.',
    dailyCraft:
      'Gathering rare Mist-grown botanicals, compounding salves, midwifery, setting shattered bones, curing dread fevers, and distilling subtle venoms.',
    socialRole:
      'The healers and quiet judges of the wandering people; called upon when mortal medicine fails or when a caravan suffers from cursed wounds or early Static Burn.',
    salientGifts: [
      'Instinctive diagnosis of poisons, diseases, lycanthropic taint, and magical afflictions',
      'Brewing potent herbal draughts and antidotes whose efficacy rivals minor priestly magic',
      'Deep knowledge of both curative tonics and slow, untraceable botanical poisons',
    ],
    taboosAndQuirks: [
      'Never administer poison to a guest who has broken bread under camp hospitality—unless they first violate the salt-oath',
      'Demand truthful confession of how a wound was earned before treating a giorgio',
    ],
    campPresence: 'Copper alembics steaming over low peat fires, mortar-and-pestle grinding, rows of wax-sealed amber vials.',
    dmHook:
      'A Vatraska matron possesses the sole tincture that slows a hag’s wasting rot, but demands the party harvest moon-blooms from a sunken Barovian barrow before dawn.',
  },
  {
    id: 'naiat',
    linkedTribeId: 'naiat',
    name: 'Naiat',
    tasque: 'Boem',
    epithet: 'Lords of the Lantern Stage',
    chapterRef: 'Ch. III: The Tribes (Boem) & Appendix',
    vardoStyle:
      'Dazzlingly painted crimson, saffron, and cobalt vardos inlaid with tin mirrors, carved sunbursts, velvet curtains, and brass lantern brackets.',
    dailyCraft:
      'Fiddle and accordion virtuosity, hypnotic fire-dancing, dramatic pantomime, acrobatics, theatrical fortune-telling, and exotic animal shows.',
    socialRole:
      'Cultural diplomats and emotional alchemists—melting the dread of Barovian townsfolk with wine and song while subtly taking the pulse of local politics.',
    salientGifts: [
      'Mesmerizing musical and dance performances capable of soothing hostility, inducing trance, or swaying an entire tavern',
      'Uncanny intuition for a crowd’s hidden fears, guilty secrets, and unspoken desires',
      'Natural mastery of voice, mimicry, and theatrical misdirection',
    ],
    taboosAndQuirks: [
      'Mocking a performer mid-ballad or silencing a Naiat fiddle breaks hospitality instantly',
      'Even their darkest tragedies are performed with fierce pride; they refuse to beg',
    ],
    campPresence: 'Lantern garlands strung between wagons, exuberant violin melodies, spiced wine kettles, swirling shawls, and laughter that cuts through the fog.',
    dmHook:
      'Tonight’s Naiat pantomime satirizes a noble’s "forgotten murder"—a thinly veiled clue meant specifically for the party sitting in the audience.',
  },
  {
    id: 'corvara',
    linkedTribeId: 'corvara',
    name: 'Corvara',
    tasque: 'Boem',
    epithet: 'Tinkers of the Velvet Shadow',
    chapterRef: 'Ch. III: The Tribes (Boem) & Appendix',
    vardoStyle:
      'Deceptively modest, agile vardos with hidden under-floor smuggling compartments, quick-release wheel pins, and dark plum-and-slate paint that vanishes in twilight.',
    dailyCraft:
      'Tinkering, juggling, shell games, lock-picking, covert scouting, smuggling banned goods across domain borders, and trading whispered intelligence.',
    socialRole:
      'The eyes, ears, and nimble fingers of the Vistani—able to acquire objects or secrets from guarded keeps without spilling a drop of blood.',
    salientGifts: [
      'Extraordinary manual dexterity, sleight of hand, contortion, and silent urban movement',
      'Sharp appraisal of forged seals, false bottoms, traps, and concealed valuables',
      'Unmatched talent for vanishing into crowds or slipping restraints',
    ],
    taboosAndQuirks: [
      'Never steal from another Vistana—internal theft results in brutal Prastona judgment or exile as Mortu',
      'Consider outwitting a pompous giorgio without violence the highest form of art',
    ],
    campPresence: 'Quiet dice games on overturned crates, knives spinning into pine trunks, hooded couriers slipping out of camp after dusk.',
    dmHook:
      'A Corvara fence offers to trade the exact blueprint of a Barovian manor’s cellar—provided the party takes the heat as decoy buyers at dawn.',
  },
  {
    id: 'canjar',
    linkedTribeId: 'canjar',
    name: 'Canjar',
    tasque: 'Manusa',
    epithet: 'Weavers of Forbidden Sigils',
    chapterRef: 'Ch. III: The Tribes (Manusa) & Appendix',
    vardoStyle:
      'Tall, narrow ebony-stained and silver-inlaid vardos with shuttered oculus windows, arcane warding charms beneath the floorboards, and rune-carved roof ribs.',
    dailyCraft:
      'Wizardry, charm-carving, scroll transcription in cipher, alchemical transmutation, spirit-warding, and crafting curse focus items.',
    socialRole:
      'Arcane guardians and esoteric advisors of the Vistani nation; respected and avoided in equal measure for their terrifying command of hexes and eldritch lore.',
    salientGifts: [
      'Rare innate aptitude for arcane wizardry and ritual spellcraft among Vistani bloodlines',
      'Ability to bind protective wards, talismans, and potent curse focus objects',
      'Piercing awareness of magical auras, undead presences, and planar thin-spots',
    ],
    taboosAndQuirks: [
      'Never teach true Patterna spellcraft to a giorgio under pain of tribal death',
      'Refuse to remain in the presence of clumsy or arrogant mortal mages who treat magic as mere spectacle',
    ],
    campPresence: 'Single or paired vardos parked apart from other bands, faint smell of ozone and myrrh, silver wind-chimes that stir when magic is cast nearby.',
    dmHook:
      'A Canjar arcanist’s warding chime shattered at midnight—meaning a relic stolen from their wagon has just crossed into Barovia’s eastern woods.',
  },
  {
    id: 'zarovan',
    linkedTribeId: 'zarovan',
    name: 'Zarovan',
    tasque: 'Manusa',
    epithet: 'Walkers Beyond the Hourglass',
    chapterRef: 'Ch. III: The Tribes (Manusa) & Ch. V: Prescient Sight',
    vardoStyle:
      'Ancient, timelessly maintained indigo-and-bone vardos draped in heavy embroidered tapestries; interiors often feel strangely larger and older than their exterior planks.',
    dailyCraft:
      'True prophetic Tarokka divination, Mist-walking across impossible distances, tracking destiny’s threads, and advising—or quietly steering—domain lords and heroes.',
    socialRole:
      'The mystic pinnacle of Vistani culture (lineage of Madame Eva). Even Kaldresh Captains and Boem Raunies bow their heads when a Zarovan vardo rolls silently out of the fog.',
    salientGifts: [
      'Unrivaled Prescient Sight—glimpsing tangled futures and hidden pasts with chilling precision',
      'Subtle temporal mastery (chronomancy and Mist-roads that compress days of travel into hours)',
      'Immunity to mundane surprise when fate has already shown them a visitor’s arrival',
    ],
    taboosAndQuirks: [
      'Never force a prophecy upon an unwilling listener unless destiny itself compels the reading',
      'Terrified above all else of the Dukkar—a male seer born with the Sight who heralds cosmic catastrophe',
    ],
    campPresence: 'Mist clinging unnaturally low around a solitary hearth, heavy silence, a lone elderly Raunie already pouring tea for the exact number of guests approaching.',
    dmHook:
      'Before the party introduces themselves, the Zarovan Raunie lays three Tarokka cards face-down—and names a mistake one adventurer has not yet committed.',
  },
  {
    id: 'mortu',
    linkedTribeId: 'mortu',
    name: 'Mortu (The Exiled)',
    tasque: 'Exile / Outlier',
    epithet: 'The Walking Dead of the Road',
    chapterRef: 'Ch. II: Vistani Life & Ch. V: Static Burn',
    vardoStyle:
      'Broken-down wagons converted into permanent huts, dilapidated cabins, or grim unmarked carts stripped of all tribal heraldry.',
    dailyCraft:
      'Mercenary work, tavern-keeping, grim scavenging, or bitter banditry; stripped of the wandering life, they must survive by giorgio trades.',
    socialRole:
      'Utter outcasts. A Vistana becomes Mortu either by committing an unforgivable crime against Vistani law (Prastona) or by surviving Static Burn and staying rooted in one spot—permanently forfeiting Sight, Evil Eye, and Mist-navigation.',
    salientGifts: [
      'Retain intimate insider knowledge of Vistani trail paaterns, camp security, and decoy-leader tactics',
      'Immune to Static Burn once the break is complete—at the cost of losing every supernatural Vistani gift forever',
      'Some embittered exiles degenerate into predatory Darklings (twisted, spiteful outcasts)',
    ],
    taboosAndQuirks: [
      'True Vistani refuse to speak a Mortu’s name, look them in the eye, or share fire with them—treating them literally as corpses',
      'Mortu often harbor burning resentment toward both settled Barovians and the tribes that cast them out',
    ],
    campPresence: 'Stagnant smoke, unpainted wood, suspicious stares, bitter silence when the sound of distant fiddle music carries on the wind.',
    dmHook:
      'A Mortu innkeeper offers to decode a secret Corvara paatern carved on a milestone—for a price that will deliberately lead the party into an old tribal vendetta.',
  },
  {
    id: 'giomorgo',
    name: 'Giomorgo (Half-Vistani)',
    tasque: 'Exile / Outlier',
    epithet: 'Children of Two Worlds',
    chapterRef: 'Ch. II: Vistani Life (Bloodlines) & Glossary',
    vardoStyle:
      'Travel light on horseback or sleep in modest single carts on the periphery of camps or settled towns.',
    dailyCraft:
      'Scouts, interpreters, guides, tavern musicians, or wandering monster-hunters who bridge the gulf between Barovian villagers and the caravans.',
    socialRole:
      'Born to one Vistani parent and one giorgio, Giomorgo occupy a poignant limbo—rarely trusted fully by superstitious townsfolk, yet barred from full bloodline rites or Raunie leadership within strict camps.',
    salientGifts: [
      'Occasionally inherit weakened echoes of the Sight, keen intuition, or partial Mist-resistance',
      'Fluent in both local Barovian tongues and conversational Patterna (though denied sacred idioms)',
      'Less severely afflicted by Static Burn than full-blooded Vistani, allowing longer stays in towns',
    ],
    taboosAndQuirks: [
      'Many hide their heritage inside walled towns while fiercely defending Vistani innocence against mob rumors',
      'Still experience subtle Lunacy restlessness on nights of the full moon',
    ],
    campPresence: 'Hovering near the edge of campfires, translating tense bargains, or watching the road with restless eyes.',
    dmHook:
      'A Giomorgo guide hired by the party secretly carries a sealed message from a Vatraska mother who cannot enter Vallaki’s walls herself.',
  },
];

export const DAILY_LIFE_ROUTINE: DailyLifeStage[] = [
  {
    id: 'dawn',
    timeLabel: 'Dawn · First Light',
    phaseTitle: 'Cleansing the Clearing & Leaving Paaterns',
    chapterRef: 'Ch. II: Vistani Life — Nomadism & Trail Signs',
    sensoryCue: 'Cold wood-ash dampened with dew, harness brass clinking, low whistles calling horses from tether.',
    campActivities: [
      'Hearth fires are drowned thoroughly and turf is kicked back over ash pits so hostile trackers find no warm trail.',
      'Families break down awnings, latch interior vardo cabinets, and eat cold flatbread with reheated stew from the night before.',
      'Before the last wagon rolls, a scout leaves a subtle paatern—arranged twigs, knotted ribbon, or chalked chevron—telling later caravans whether the local village is friendly, suspicious, or cursed.',
    ],
    tasqueDuties: {
      kaldresh: 'Inspect axles, grease wheel hubs, check horse hooves, and stow cooled forge coals.',
      boem: 'Pack costumes, instruments, and hidden compartments; send young Corvara scouts ahead to check road tolls.',
      manusa: 'Fold Tarokka cloths carefully into cedar boxes; the Raunie reads morning Mist drift to choose the day’s bearing.',
    },
    giorgioRisk:
      'Arriving while a caravan breaks camp puts everyone on edge; interfering with harness or touching a vardo step uninvited triggers immediate suspicion.',
  },
  {
    id: 'midday',
    timeLabel: 'Morning – Midday',
    phaseTitle: 'The Rolling Caravan & Mist-Road Navigation',
    chapterRef: 'Ch. II: Vistani Life & Ch. V: Mist Navigation',
    sensoryCue: 'Rhythmic creak of painted spoked wheels, hoofbeats on damp Svalich mud, soft Patterna travel songs.',
    campActivities: [
      'Caravans roll in disciplined column: mounted outriders ahead, the Captain (or decoy Captain) near the front, the Raunie’s vardo shielded in the heart of the train.',
      'Elders mend leather, carve bone charms, and instruct children orally in Patterna vocabulary and ancestral geography while riding.',
      'If crossing domain borders, the caravan drives straight into the choking grey Mists—relying on innate Mist Navigation to emerge miles or domains away without losing a single wagon.',
    ],
    tasqueDuties: {
      kaldresh: 'Forage roadside herbs along slow climbs (Vatraska) and keep spare draft horses paced smoothly (Equaar).',
      boem: 'Scout roadside inns and taverns ahead, gathering rumor and assessing the mood of local guards.',
      manusa: 'Travel in near-silence; Zarovan wagons often take fog-choked shortcuts that ordinary travelers cannot even see.',
    },
    giorgioRisk:
      'Attempting to shadow a Vistani caravan into the Mists without explicit invitation almost always ends with outsiders lost in the Dread Realm’s fog.',
  },
  {
    id: 'afternoon',
    timeLabel: 'Late Afternoon',
    phaseTitle: 'Encampment Beyond the Walls & Barter',
    chapterRef: 'Ch. II: Vistani Life — Trade & Giorgio Relations',
    sensoryCue: 'Smell of woodsmoke and roasting garlic drifting toward town, hammer clangs, tuning fiddles, lively haggling.',
    campActivities: [
      'Vistani deliberately pitch camp half a league outside villages—close enough for trade, far enough to slip away if a frightened mob or burgomaster turns violent.',
      'A decoy Captain often greets approaching officials and strangers while the true Raunie observes silently from the shadow of her awning.',
      'Trade is conducted with theatrical flair and fierce pride: Vistani value barter, silver, fine cloth, and favors over bureaucratic contracts.',
    ],
    tasqueDuties: {
      kaldresh: 'Set up portable anvil and bellows (Kamii), display groomed horses (Equaar), and tend discreetly to sick villagers (Vatraska).',
      boem: 'Draw townsfolk with music, acrobatics, and dramatic readings (Naiat) while Corvara brokers quiet side-deals.',
      manusa: 'Rarely open camp to casual trade; only seekers bearing rare components, genuine omens, or desperate need are invited near the fire.',
    },
    giorgioRisk:
      'Trying to enter a closed vardo uninvited is the gravest social violation short of violence—every wagon is an inviolable sanctuary.',
  },
  {
    id: 'twilight',
    timeLabel: 'Dusk · Twilight',
    phaseTitle: 'Pitching the Circle & Kettle Hearth',
    chapterRef: 'Ch. II: Vistani Life — Cuisine & Hospitality',
    sensoryCue: 'Golden lantern light flaring inside painted windows, crackling birch logs, rich aroma of spiced stew simmering in iron kettles.',
    campActivities: [
      'Wagons are drawn into a defensive horseshoe or ring facing inward toward a single communal fire, with horses picketed in the shelter of the arc.',
      'All Vistani cooking happens over open flames: hearty perpetual kettle stews of hunted venison, river trout, wild mushrooms, garlic, and sharp herbs.',
      'Guests granted formal Hospitality (bread, salt, and wine at the fire) are protected by ironclad honor—and bound equally to bring no harm to the camp.',
    ],
    tasqueDuties: {
      kaldresh: 'Sharpen tools, water and rub down the teams, and brew restorative evening teas.',
      boem: 'Light camp lanterns, strike up lively evening melodies, and host invited giorgio guests before the private hour.',
      manusa: 'Set quiet perimeter wards and watch the dusk sky for omens in bird-flight and fog-curl.',
    },
    giorgioRisk:
      'Refusing offered bread and wine without courteous explanation—or abusing hospitality once accepted—invites the dreaded Evil Eye or a formal curse.',
  },
  {
    id: 'night',
    timeLabel: 'Night · After Guests Depart',
    phaseTitle: 'The Doroq Council & Oral Chronicles',
    chapterRef: 'Ch. I: History & Ch. II: Vistani Life — The Doroq',
    sensoryCue: 'Low embers glowing scarlet, voices rising in impassioned Patterna cadence, hushed silence as the Raunie speaks.',
    campActivities: [
      'Once outsiders depart (or are escorted to guest tents), the caravan holds doroq—a sacred evening council strictly closed to giorgios.',
      'During doroq, members vent grief over homelessness, denounce slights suffered from settled folk, settle internal disputes under Prastona law, and share grim cautionary tales.',
      'Elders recite oral history—The Tale of Vistan, The Splintering, The War for All Time—ensuring the youngest children inherit an unbroken memory without a single written page.',
    ],
    tasqueDuties: {
      kaldresh: 'Discuss road hazards, coming wars, and where neighboring Kaldresh bands will winter.',
      boem: 'Share intelligence gleaned from taverns and noble courts, mocking arrogant giorgios in razor-sharp satire.',
      manusa: 'Perform true Tarokka readings for the caravan’s path and whisper warnings about dark powers stirring in the Core.',
    },
    giorgioRisk:
      'Eavesdropping on a private doroq is regarded as spiritual trespass; caught spies face expulsion, memory-clouding hexes, or lasting enmity.',
  },
  {
    id: 'midnight',
    timeLabel: 'Midnight & Full Moon',
    phaseTitle: 'Lunacy (Moon Madness) & The Mist-Watch',
    chapterRef: 'Ch. V: Salient Abilities & Vulnerabilities — Lunacy',
    sensoryCue: 'Silver moonlight pooling through Svalich pines, frantic breathless fiddle rhythm, bare feet spinning across damp grass.',
    campActivities: [
      'On ordinary nights, double sentries patrol the timberline while families sleep inside bolted vardos warmed by banked braziers.',
      'Under the full moon, however, Vistani blood answers Lunacy: sleep refuses to come, natural healing halts, and a fierce restless fever drives them to run, dance, and howl defiance at the sky.',
      'Caravans never stay still for more than six days; by the seventh morning, the threat of Static Burn compels every Raunie to order the horses harnessed and the wheels rolling once more.',
    ],
    tasqueDuties: {
      kaldresh: 'Channel full-moon restlessness into long night rides or keeping watch over skittish horses.',
      boem: 'Yield wholly to wild midnight dances and feverish music around blazing bonfires until dawn breaks.',
      manusa: 'Keep solitary vigil beneath the silver disc, when Prescient Sight burns sharpest—and darkest.',
    },
    giorgioRisk:
      'Outsiders stumbling into a camp during full-moon Lunacy encounter hyper-emotional, sleepless Vistani whose Evil Eye triggers far more swiftly.',
  },
];

export const CUSTOMS_AND_POWERS: CustomAndPowerEntry[] = [
  {
    id: 'raunie-captain',
    title: 'Dual Leadership: The Raunie & The Captain (and Decoys)',
    category: 'law',
    chapterRef: 'Ch. II: Vistani Life — Leadership',
    summary:
      'Every caravan balances two distinct authorities: the Raunie (almost always an older, gifted female seer) who holds ultimate spiritual, judicial, and strategic rule, and the Captain (often male) who leads travel logistics, camp defense, and external bargaining.',
    mechanicsAndRules: [
      'Because giorgios routinely assume the loudest armed man is in charge, caravans frequently present a theatrical decoy Captain—or even a decoy fortune-teller—to shield the real Raunie from assassins and darklords.',
      'The Raunie alone pronounces binding Prastona verdicts, approves exile into Mortu status, and decides when a caravan enters the Mists.',
    ],
    counterplayOrEscape:
      'Watch who every Vistana glances toward before answering a serious question: the quiet grandmother mending a shawl beside the stewpot is almost always the true Raunie.',
  },
  {
    id: 'prastona-bloodline',
    title: 'Bloodline Purity, Prastona Law & Hospitality',
    category: 'law',
    chapterRef: 'Ch. II: Vistani Life — Laws & Outsiders',
    summary:
      'One is Vistana strictly by birth; an outsider can never be adopted into true bloodline status. Internal justice (Prastona) punishes theft between Vistani, betrayal to giorgios, or murder with brutal shunning or permanent Mortu exile.',
    mechanicsAndRules: [
      'Different tasques almost never intermarry, preserving distinct cultural disciplines and ancestral gifts.',
      'Formal Hospitality (sharing salt, bread, and fire) creates a sacred truce: neither host nor guest may strike or poison the other while under the camp’s roof of stars.',
    ],
    counterplayOrEscape:
      'Honor hospitality scrupulously, never ask to buy a family heirloom or enter a vardo uninvited, and address elders with unhurried courtesy.',
  },
  {
    id: 'five-curses',
    title: 'The Five Canonical Vistani Curse Archetypes',
    category: 'curse',
    chapterRef: 'Ch. IV: Curses and the Evil Eye',
    summary:
      'Van Richten catalogs Vistani curses into five dreaded forms—powered by righteous passion and cosmic weight, often anchored to a physical Focus Item and bound to a poetic escape clause.',
    mechanicsAndRules: [
      'The Scar: Marks the victim physically or socially (a weeping brand, rotting breath, silvered hair, or a telltale mark animals recoil from).',
      'The Poisonous Carrot: Grants a twisted version of what the victim coveted (gold that turns to ash, strength that shatters everything touched).',
      'Doombringer: Draws escalating catastrophe, accidents, or relentless supernatural predators toward the cursed target.',
      'Alienation: Severs trust and warmth—allies grow paranoid, dogs snarl, and innkeepers bolt doors at the victim’s approach.',
      'Torture and Terror: Relentless nightmares, phantom pains, or haunting visions replaying the victim’s crime until madness or repentance.',
    ],
    counterplayOrEscape:
      'Standard Remove Curse rarely suffices alone in classic Ravenloft. Breaking a true Vistani curse requires discovering and fulfilling its rhymed escape clause, destroying or returning the Focus Item, or earning genuine forgiveness from the wronged band.',
  },
  {
    id: 'evil-eye',
    title: 'The Evil Eye',
    category: 'curse',
    chapterRef: 'Ch. IV: Curses and the Evil Eye — Known Effects',
    summary:
      'An acute, instantaneous hex delivered through locked eye contact when a Vistana is gripped by sharp anger, spite, or protective fury.',
    mechanicsAndRules: [
      'Known effects include sudden paralysis of fear, unnatural clumsiness, blinding migraines, charm/confusion, or sapped resolve during combat or negotiation.',
      'Strongest among Manusa and Raunies; targets who meet the Vistana’s gaze directly suffer the harshest penalty.',
    ],
    counterplayOrEscape:
      'Averting direct gaze, sincere de-escalation, or breaking line of sight prevents repeated strikes; unlike major curses, most Evil Eye hexes fade with distance, dawn, or sincere amends.',
  },
  {
    id: 'sight-dukkar',
    title: 'Prescient Sight & The Legend of the Dukkar',
    category: 'ability',
    chapterRef: 'Ch. V: Salient Abilities — Prescient Sight & The Dukkar',
    summary:
      'Certain Vistani women (especially Zarovan Raunies) awaken to Prescient Sight—reading threads of destiny in Tarokka spreads, tea leaves, smoke, and faces. Male seers, however, are feared as an abomination called the Dukkar.',
    mechanicsAndRules: [
      'True Sight cannot be forced on trivial wagers; it speaks in symbolic archetypes (the High Deck and Common Deck of the Tarokka) that crystallize moments of mortal choice.',
      'Legend warns that a male Vistana born with the Sight (a Dukkar, linked to Hyskosa’s Hexad and the Grand Conjunction) brings ruin to all Vistani—many bands still dread or hunt rumored male seers.',
    ],
    counterplayOrEscape:
      'Never mock a genuine Tarokka spread or treat it as a carnival trick; pay with a meaningful secret, genuine respect, or fair silver.',
  },
  {
    id: 'mist-navigation',
    title: 'Mist Navigation, Tracking Magic & Powers Over Monsters',
    category: 'ability',
    chapterRef: 'Ch. V: Salient Abilities — Mist Navigation & Minions',
    summary:
      'The Vistani are the sole mortals whom the Mists of Ravenloft reliably obey, allowing caravans to traverse even sealed domain borders while evading predators of the night.',
    mechanicsAndRules: [
      'Mist Navigation: Guides wagons safely across borders that trap armies, provided the caravan’s Raunie knows the destination’s essence.',
      'Tracking Magic & Slowing the Prey: Certain bands can sense magical pursuit or subtly snarl a pursuer’s path with fog and dead-ends.',
      'Vista-chiri & Monster Rapport: Many Vistani maintain uncanny calm around wolves, bats, and dread beasts—and legend whispers of dark pacts protecting them from Strahd’s minions in Barovia.',
    ],
    counterplayOrEscape:
      'Hiring Vistani guides is often the only safe way across closed borders—but they will abandon passengers immediately if lied to or coerced.',
  },
  {
    id: 'static-burn',
    title: 'Static Burn (The Seven-Day Stillness Sickness)',
    category: 'vulnerability',
    chapterRef: 'Ch. V: Salient Abilities & Vulnerabilities — Static Burn',
    summary:
      'The defining physiological vulnerability of every full-blooded Vistana: remaining within roughly one mile of the same location for more than a single week triggers a violent, escalating fever called Static Burn.',
    mechanicsAndRules: [
      'Begins after 7 days in one spot with chills, delirium, nausea, and crushing spiritual dread—worsening rapidly each subsequent day.',
      'If the Vistana resumes traveling in time, the fever breaks swiftly. If forced to stay until the sickness burns itself out, they survive—but permanently lose all Vistani powers (Sight, Mist-navigation, Evil Eye) and become Mortu.',
    ],
    counterplayOrEscape:
      'A caravan trapped by flood, avalanche, siege, or imprisonment is on a literal 7-day countdown—making rescue or breaking a blockade an urgent, life-altering mission.',
  },
  {
    id: 'lunacy',
    title: 'Lunacy (Full-Moon Restlessness)',
    category: 'vulnerability',
    chapterRef: 'Ch. V: Salient Abilities & Vulnerabilities — A Key Weakness',
    summary:
      'Under the light of the full moon, the wild blood of the Vistani refuses stillness, robbing them of restorative sleep and pulling them beneath the open sky.',
    mechanicsAndRules: [
      'During the nights of the full moon, full-blooded Vistani cannot sleep normally or recover hit points through ordinary rest.',
      'They feel an irresistible urge to dance, ride, sing, or roam beneath the moonlight—heightening emotions and shortening tempers.',
    ],
    counterplayOrEscape:
      'Plan delicate diplomatic parleys for the waxing or waning moon; during the full moon, bring music, wine, and patience.',
  },
];

export const PATTERNA_GLOSSARY: PatternaGlossaryItem[] = [
  {
    term: 'Doroq',
    pronunciation: 'DOH-rok',
    meaning: 'Private nightly campfire council of lament, oral history, storytelling, and tribal judgment closed to outsiders.',
    chapterRef: 'Ch. I & Ch. II',
  },
  {
    term: 'Dukkar',
    pronunciation: 'DOO-kar',
    meaning: 'A dreaded male Vistana born with the Prescient Sight, prophesied to bring catastrophe to the Vistani people.',
    chapterRef: 'Ch. V',
  },
  {
    term: 'Giomorgo',
    pronunciation: 'jee-oh-MOR-go',
    meaning: 'A half-Vistana (child of one Vistani parent and one giorgio), walking between nomadic and settled worlds.',
    chapterRef: 'Ch. II & Glossary',
  },
  {
    term: 'Giorgio',
    pronunciation: 'JOR-jee-oh',
    meaning: 'Any non-Vistana outsider; literally settled folk who build stone walls and fear the endless road.',
    chapterRef: 'Ch. II & Glossary',
  },
  {
    term: 'Lunacy',
    pronunciation: 'LOO-nah-see',
    meaning: 'Full-moon sleeplessness and restless compulsion to dance or roam under the stars.',
    chapterRef: 'Ch. V',
  },
  {
    term: 'Mortu',
    pronunciation: 'MOR-too',
    meaning: 'Literally "undead"; an exiled or settled Vistana stripped of all tribal powers and shunned as dead by true Vistani.',
    chapterRef: 'Ch. II & Ch. V',
  },
  {
    term: 'Paatern',
    pronunciation: 'PAH-tern',
    meaning: 'Secret roadside trail markers made of twigs, stones, notches, or cloth warning fellow caravans of local danger or welcome.',
    chapterRef: 'Ch. II',
  },
  {
    term: 'Patterna',
    pronunciation: 'pah-TER-nah',
    meaning: 'The fluid, composite spoken tongue of the Vistani blending borrowed dialects with guarded ancestral idioms.',
    chapterRef: 'Ch. II & Glossary',
  },
  {
    term: 'Prastona',
    pronunciation: 'prah-STOH-nah',
    meaning: 'The unwritten code of Vistani internal justice governing honor, bloodline, hospitality, and exile.',
    chapterRef: 'Ch. II',
  },
  {
    term: 'Raunie',
    pronunciation: 'RAW-nee',
    meaning: 'The senior female seer, spiritual heart, and supreme judge of a Vistani caravan or tribe.',
    chapterRef: 'Ch. II & Ch. V',
  },
  {
    term: 'Static Burn',
    pronunciation: 'STAT-ik burn',
    meaning: 'Violent fever afflicting Vistani forced to remain in one place longer than a week, ending in loss of powers (Mortu) if unbroken.',
    chapterRef: 'Ch. V',
  },
  {
    term: 'Tarokka',
    pronunciation: 'tah-ROH-kah',
    meaning: 'The 54-card prophetic deck (14 High Deck crowns + 40 Common Deck cards across Swords, Stars, Coins, and Glyphs).',
    chapterRef: 'Ch. V & Glossary',
  },
  {
    term: 'Tasque',
    pronunciation: 'TASK',
    meaning: 'One of the three grand cultural and occupational branches of the Vistani: Kaldresh, Boem, and Manusa.',
    chapterRef: 'Ch. III',
  },
  {
    term: 'Vardo',
    pronunciation: 'VAR-doh',
    meaning: 'The iconic barrel-topped, brightly painted wooden home-wagon; sacred private sanctuary of a Vistani family.',
    chapterRef: 'Ch. II',
  },
  {
    term: 'Vista-chiri',
    pronunciation: 'VEES-tah CHEE-ree',
    meaning: 'Trained or sympathetically bonded birds, hounds, and beasts that scout and guard Vistani camps.',
    chapterRef: 'Ch. V',
  },
];
