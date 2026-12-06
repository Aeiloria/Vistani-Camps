export type TribeId =
  | 'kamii'
  | 'equaar'
  | 'vatraska'
  | 'naiat'
  | 'corvara'
  | 'canjar'
  | 'zarovan'
  | 'mortu';

export type TasqueName = 'Kaldresh' | 'Boem' | 'Manusa' | 'Outlier';

export type EncounterMode = 'natural' | 'wanderers' | 'staged';

export type PerspectiveMode = 'player' | 'dm';

export type CampTab =
  | 'overview'
  | 'npcs'
  | 'caravan'
  | 'timeline'
  | 'interactions'
  | 'signals';

export type SignalLevel = 'green' | 'yellow' | 'red1' | 'red2' | 'red3';

export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type NpcAttitude = 'helpful' | 'cautious' | 'guarded' | 'hostile';

export interface NpcSkill {
  name: string;
  bonus: number;
  ability: AbilityKey;
}

export interface NpcResource {
  id: string;
  name: string;
  max: number;
  recharge: 'Short Rest' | 'Long Rest' | 'Consumable' | 'Special';
}

export interface NpcAction {
  id: string;
  name: string;
  kind: 'Action' | 'Bonus Action' | 'Reaction' | 'Trait';
  attackBonus?: number;
  damageDice?: string;
  damageType?: string;
  saveDc?: number;
  saveAbility?: string;
  description: string;
}

export interface NpcCharacter {
  id: string;
  tribeId: TribeId;
  name: string;
  role: string;
  archetype: string;
  portraitImage?: string;
  portraitCropScale?: number;
  cr: string;
  ac: number;
  armorNote: string;
  maxHp: number;
  speed: string;
  alignment: string;
  senses: string;
  languages: string;
  fluidInitiative?: boolean;
  abilities: Record<AbilityKey, number>;
  savingThrows: Partial<Record<AbilityKey, number>>;
  skills: NpcSkill[];
  appearance: string;
  mannerism: string;
  voiceCue: string;
  dmSecret: string;
  signatureGear: string[];
  resources: NpcResource[];
  actions: NpcAction[];
}

export interface NpcRuntimeState {
  currentHp: number;
  tempHp: number;
  conditions: string[];
  usedResources: Record<string, number>;
  attitude: NpcAttitude;
  note: string;
}

export interface ModeDetail {
  summary: string;
  playerView: string;
  dmReality: string;
  readAloud: string;
}

export interface TimelineBeat {
  id: string;
  time: string;
  phase: string;
  playerView: string;
  dmReality: string;
}

export interface IntimateInteraction {
  id: string;
  title: string;
  hookTarget: string;
  setup: string;
  playerTakeaway: string;
  dmTruth: string;
}

export interface MicroTell {
  id: string;
  label: string;
  detail: string;
  perceptionDc: number;
}

export interface SignalResponse {
  title: string;
  trigger: string;
  campReaction: string;
  mechanicalEffect: string;
}

export interface TribeCamp {
  id: TribeId;
  name: string;
  tasque: TasqueName;
  epithet: string;
  bannerImage: string;
  bannerAlt: string;
  routeOrder: number;
  routeLocation: string;
  routeRole: string;
  eraAesthetic: string;
  mistRelationship: string;
  bloodlinePower: string;
  caravan: {
    population: string;
    children: string;
    wagonCount: string;
    vehicles: string;
    horsesAndBeasts: string;
    paintAndRig: string;
    hiddenCompartments: string;
    campSignature: string;
  };
  outfits: {
    palette: string;
    men: string;
    women: string;
    hairAndGrooming: string;
    footwear: string;
    jewelryAndKids: string;
    instantTell: string;
  };
  modes: Record<EncounterMode, ModeDetail>;
  timeline: TimelineBeat[];
  ritualNotes: {
    doroq: string;
    midnightRite: string;
    funeralAndDeath: string;
    specialLaw: string;
  };
  intimateInteractions: IntimateInteraction[];
  microTells: MicroTell[];
  signals: {
    green: SignalResponse;
    yellow: SignalResponse;
    red1: SignalResponse;
    red2: SignalResponse;
    red3: SignalResponse;
    smallHighLevelInsult: string;
    curseTemplate: string;
    boon: string;
  };
}

export interface RitualEntry {
  id: string;
  category: 'Daily & Nightly' | 'Life Cycle' | 'Law & Exile' | 'Fate & Mists';
  name: string;
  practitioners: string;
  exceptions: string;
  description: string;
  dmTableHook: string;
}

export interface MiniRpgChoice {
  id: string;
  label: string;
  skillCheck?: {
    skill: string;
    dc: number;
  };
  nextNodeId: string;
  failNodeId?: string;
  trustDelta?: number;
  tensionDelta?: number;
  grantItem?: string;
}

export interface MiniRpgNode {
  id: string;
  narration: string;
  npcDialogue?: string;
  dmHint?: string;
  choices?: MiniRpgChoice[];
  ending?: {
    outcome: 'boon' | 'guarded' | 'slight';
    title: string;
    rewardSummary: string;
    suggestedSignal: SignalLevel;
    noteLogEntry: string;
  };
}

export interface MiniRpgScenario {
  interactionId: string;
  npcId: string;
  location: string;
  openingGoal: string;
  startNodeId: string;
  nodes: Record<string, MiniRpgNode>;
}
