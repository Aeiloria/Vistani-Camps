import type { NpcAttitude, NpcCharacter, TribeCamp, TribeId } from '../types/vistani';

export interface DialogueChoice {
  id: string;
  label: string;
  tone: 'respectful' | 'trade' | 'probe' | 'tense' | 'reset';
  nextNodeId: string;
  skillCheck?: {
    skill: 'Persuasion' | 'Insight' | 'Deception' | 'Intimidation';
    dc: number;
    failNodeId: string;
  };
}

export interface DialogueNode {
  id: string;
  speakerLine: string;
  stageDirection: string;
  dmSubtext: string;
  suggestedAttitude?: NpcAttitude;
  noteSnippet?: string;
  choices: DialogueChoice[];
}

interface TribeDialogueFlavor {
  tradeLabel: string;
  tradePrompt: string;
  tradeReply: string;
  tradeSubtext: string;
  mistReply: string;
  lawWarning: string;
  offerGiftLabel: string;
  offerGiftReply: string;
}

const TRIBE_FLAVOR: Record<TribeId, TribeDialogueFlavor> = {
  kamii: {
    tradeLabel: 'Ask About Forge & Silverwork',
    tradePrompt: 'Inspect their metalwork or ask to repair weapons and armor.',
    tradeReply:
      '"Good iron does not care who carries it, giorgio—only whether you pay honest weight and keep your hands off my anvil without leave."',
    tradeSubtext:
      'Kamii craftspeople respect competence and fair barter, but every repair lets them study the party’s gear for weaknesses or Strahd’s silver.',
    mistReply:
      '"The Mists part for wheels kept true and axles greased. Ask a Zarovan for poetry; ask a Kamii which spokes will snap before Vallaki."',
    lawWarning:
      '"Touch a smith’s tools uninvited or haggle like a Vallakian taxman, and you’ll walk out with cold iron and a closed camp."',
    offerGiftLabel: 'Offer Honest Coin or Whetstone',
    offerGiftReply:
      '"Hmph. Fair weight, clean edges. Sit near the coals—I will tell you which road nails are fresh and which wagons passed before dusk."',
  },
  equaar: {
    tradeLabel: 'Ask About Horses & Trail Routes',
    tradePrompt: 'Compliment their mounts or ask about safe paths through the Svalich Woods.',
    tradeReply:
      '"Your horses tell me more in three breaths than you will in an hour. Feed them first, loosen their girths, and then we speak of roads."',
    tradeSubtext:
      'Equaar immediately judge outsiders by how their mounts and beasts react. Any hidden scent of wolves, hags, or undead on the party is noted.',
    mistReply:
      '"A mist-bred mare smells a closed border half a league before any rider sees fog. Watch the ears, not the sky."',
    lawWarning:
      '"Strike a beast in this clearing or step into the picket line without my nod, and your saddle will throw you before midnight."',
    offerGiftLabel: 'Offer Salt Cake & Respect the Herd',
    offerGiftReply:
      '"See how the bay leans into your palm? Good. Take this trail mark—follow the notched birch east if wolves crowd the Old Svalich Road."',
  },
  vatraska: {
    tradeLabel: 'Ask for Cures, Tonics, or Poisons',
    tradePrompt: 'Inquire about botanical remedies, nightshade antidotes, or hag ailments.',
    tradeReply:
      '"Every root in Barovia heals one breath and steals another. Show me the wound or name the fever—and do not lie about what bit you."',
    tradeSubtext:
      'Vatraska apothecaries practice non-magical toxicology and fatalist medicine; they recognize hag-wrought nightmares and vampiric pallor instantly.',
    mistReply:
      '"Fog carries damp rot and lung-chill. Keep dried marsh-moss under your collar and never drink standing water where the mist pools."',
    lawWarning:
      '"Steal a single dram from an apothecary box and you will not know whether you swallowed a tonic or waking nightmare until sunset."',
    offerGiftLabel: 'Trade Rare Herbs or Clean Bandages',
    offerGiftReply:
      '"Fresh yarrow—unspoiled by bog-mold. Take this stoppered vial. Steep three drops if sleep starts tasting of ash and bone-dust."',
  },
  naiat: {
    tradeLabel: 'Join the Music & Doroq Stories',
    tradePrompt: 'Step into the lantern-light, applaud the musicians, or ask for a tale.',
    tradeReply:
      '"Come closer to the fire, travelers! Wine is warm, strings are tuned—and every brave hero deserves a song before Barovia swallows them whole."',
    tradeSubtext:
      'Naiat run a dazzling carnival facade for wanderers while watching every face for gullibility, despair, or buried secrets.',
    mistReply:
      '"Why brood on grey fog when the fiddle is playing? Still… if the lanterns turn blue and the dancers stop smiling, do not follow us into the trees."',
    lawWarning:
      '"Mock a performer mid-reel or spoil the doroq for the children, and the laughter dies faster than a snuffed candle."',
    offerGiftLabel: 'Toss Silver & Applaud the Reel',
    offerGiftReply:
      '"Now there is a traveler with manners! Here—lean in while the violin climbs, and I will whisper a rumor that costs twice this in Vallaki."',
  },
  corvara: {
    tradeLabel: 'Trade Rumors, Keys & Contraband',
    tradePrompt: 'Signal discreetly that you want information, lockpicks, or quiet passage.',
    tradeReply:
      '"Information has three prices, friend: silver for what everyone guesses, favors for what hurts, and silence for what keeps you breathing."',
    tradeSubtext:
      'Corvara treat hospitality as an intelligence ledger. While talking, they catalog every pouch, signet ring, and unguarded pack strap.',
    mistReply:
      '"Borders close on peasants and lords alike. A Corvara caravan only needs to know which toll-keeper sleeps with a loose latch."',
    lawWarning:
      '"Accuse a Corvara of theft inside their own firelight without proof, and every door you bar tonight will unlatch on its own."',
    offerGiftLabel: 'Trade a Verified Secret',
    offerGiftReply:
      '"Now we speak the same Patterna. Keep your voice low—here is who has been watching the crossroads since the last new moon."',
  },
  canjar: {
    tradeLabel: 'Ask About Arcane Lore & Foresight',
    tradePrompt: 'Inquire about curses, magical wards, or subtle omens in the camp.',
    tradeReply:
      '"Giorgio wizards memorize spells like squirrels hoarding dry nuts. We leave the mind open until the moment tells us what shape the weave demands."',
    tradeSubtext:
      'Canjar arcanists quietly measure spellcasters in the party and remain ready to slip into shadow wraithform if threatened.',
    mistReply:
      '"The Mists are not weather; they are attention. Speak carelessly about who rules this valley and the fog listens closer."',
    lawWarning:
      '"Cast an unannounced divination or draw a sigil near a Canjar vardo and you will find your spell unraveled before the final syllable."',
    offerGiftLabel: 'Offer Unmarked Scroll or Incense',
    offerGiftReply:
      '"Clean vellum and quiet hands—rare in outsiders. Listen once, for I will not repeat the omen: watch the third shadow behind your lantern."',
  },
  zarovan: {
    tradeLabel: 'Ask for a Tarokka Omen or Road Reading',
    tradePrompt: 'Request guidance from the cards or ask about time along the road.',
    tradeReply:
      '"You think we are meeting for the first time tonight. Perhaps for you it is the first. Sit—let us see which thread still bends."',
    tradeSubtext:
      'Zarovan perceive time fluidly and guard the ancient 470 BC blood pact. They never waste words and despise anyone bearing Dukkar omens.',
    mistReply:
      '"The Mists do not carry us; we remember the far side until the road agrees to meet our wheels."',
    lawWarning:
      '"Touch a Raunie’s Tarokka deck uninvited or demand fate obey you, and your hours will begin slipping out of order."',
    offerGiftLabel: 'Sit Quietly & Wait to Be Addressed',
    offerGiftReply:
      '"Patience—a rarer currency than gold in this valley. Remember this when the road forks at dusk: the lantern on the left is already out."',
  },
  mortu: {
    tradeLabel: 'Ask About Exile & Barovian Streets',
    tradePrompt: 'Ask what they have seen in the alleys, taverns, or among the outcast roads.',
    tradeReply:
      '"Do not call me Vistani where the tasques can hear, and do not pity me either. The Static Burn took the Mist-sense—it left my eyes sharp enough."',
    tradeSubtext:
      'Mortu are pruned exiles stripped of Vistani magic and Mist-walking. Desperate for survival coin, they know town gossip no caravan hears.',
    mistReply:
      '"Once I could feel the fog part like silk. Now it chokes me same as any Barovian—which means I know every back-alley door in this cursed county."',
    lawWarning:
      '"Throw the word ‘pruned’ in my face or threaten to sell me out to a caravan captain, and this conversation ends in steel or silence."',
    offerGiftLabel: 'Offer Warm Food & Plain Respect',
    offerGiftReply:
      '"Hot bread and no sermons. Alright—keep walking past the well and listen closely, because I am only saying this once."',
  },
};

function getOpeningLineByAttitude(npc: NpcCharacter, attitude: NpcAttitude): string {
  const firstName = npc.name.split(' ')[0];
  switch (attitude) {
    case 'helpful':
      return `${npc.voiceCue} "You have earned firelight and plain speech—sit, and ask what you came to ask."`;
    case 'cautious':
      return `${npc.voiceCue}`;
    case 'guarded':
      return `${npc.voiceCue} "Keep your hands where the lantern sees them, giorgio. ${firstName} does not trade words for free."`;
    case 'hostile':
      return `"You have already tested this camp’s patience. Speak quickly before the Raunie hears your boots on our dirt."`;
  }
}

export function buildNpcDialogueTree(
  npc: NpcCharacter,
  tribe: TribeCamp,
  attitude: NpcAttitude,
): Record<string, DialogueNode> {
  const flavor = TRIBE_FLAVOR[tribe.id];
  const primaryGear = npc.signatureGear[0] ?? 'well-worn keepsake';
  const secondaryGear = npc.signatureGear[1] ?? 'traveler’s knife';
  const probeDc = attitude === 'helpful' ? 11 : attitude === 'cautious' ? 13 : attitude === 'guarded' ? 15 : 17;

  return {
    start: {
      id: 'start',
      speakerLine: getOpeningLineByAttitude(npc, attitude),
      stageDirection: `${npc.mannerism} (${npc.role})`,
      dmSubtext: `Current Attitude: ${attitude.toUpperCase()}. Visual anchor: ${npc.appearance}`,
      choices: [
        {
          id: 'greet',
          label: 'Greet Respectfully & Ask About the Camp',
          tone: 'respectful',
          nextNodeId: 'camp_read',
        },
        {
          id: 'trade',
          label: flavor.tradeLabel,
          tone: 'trade',
          nextNodeId: 'tribe_craft',
        },
        {
          id: 'probe',
          label: `Press Quietly for Secrets`,
          tone: 'probe',
          nextNodeId: 'secret_success',
          skillCheck: {
            skill: 'Persuasion',
            dc: probeDc,
            failNodeId: 'secret_fail',
          },
        },
        {
          id: 'test_law',
          label: 'Push Luck / Challenge Camp Law',
          tone: 'tense',
          nextNodeId: 'law_warning',
        },
      ],
    },

    camp_read: {
      id: 'camp_read',
      speakerLine: `"You are standing in a ${tribe.name} camp—${tribe.tasque} blood. ${tribe.outfits.instantTell.split('.')[0]}."`,
      stageDirection: `${npc.name.split(' ')[0]} glances toward the center fire, fingers resting lightly near their ${primaryGear.toLowerCase()}.`,
      dmSubtext: `Camp reality: ${tribe.modes.wanderers.dmReality}`,
      choices: [
        {
          id: 'ask_mists',
          label: 'Ask About the Mists & Safe Roads',
          tone: 'respectful',
          nextNodeId: 'mists_cue',
        },
        {
          id: 'ask_gear',
          label: `Notice Their ${primaryGear}`,
          tone: 'probe',
          nextNodeId: 'gear_cue',
        },
        {
          id: 'to_trade',
          label: flavor.tradeLabel,
          tone: 'trade',
          nextNodeId: 'tribe_craft',
        },
        {
          id: 'back_start',
          label: 'Shift Topic',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    tribe_craft: {
      id: 'tribe_craft',
      speakerLine: flavor.tradeReply,
      stageDirection: `Sets down or adjusts their ${primaryGear.toLowerCase()}, gauging the party’s readiness to barter.`,
      dmSubtext: `${flavor.tradeSubtext} Earned tribe boon if they reach Green: ${tribe.signals.boon}`,
      choices: [
        {
          id: 'offer_gift',
          label: flavor.offerGiftLabel,
          tone: 'respectful',
          nextNodeId: 'gift_accepted',
        },
        {
          id: 'probe_from_trade',
          label: 'Read Their Real Motive',
          tone: 'probe',
          nextNodeId: 'secret_success',
          skillCheck: {
            skill: 'Insight',
            dc: probeDc,
            failNodeId: 'secret_fail',
          },
        },
        {
          id: 'back_start_2',
          label: 'Ask Something Else',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    gift_accepted: {
      id: 'gift_accepted',
      speakerLine: flavor.offerGiftReply,
      stageDirection: `Expression softens a fraction; ${npc.name.split(' ')[0]} tucks the offering away and leans slightly closer to the firelight.`,
      dmSubtext: `Great table beat to shift ${npc.name} toward Helpful or reward a concrete road clue.`,
      suggestedAttitude: 'helpful',
      noteSnippet: `${npc.name} accepted respectful barter/hospitality and warmed toward the party.`,
      choices: [
        {
          id: 'gift_mists',
          label: 'Ask About the Mists Before Leaving',
          tone: 'respectful',
          nextNodeId: 'mists_cue',
        },
        {
          id: 'gift_secret',
          label: 'Ask What They Are Really Watching For',
          tone: 'probe',
          nextNodeId: 'secret_success',
        },
        {
          id: 'gift_reset',
          label: 'Start a Fresh Exchange',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    gear_cue: {
      id: 'gear_cue',
      speakerLine: `"Sharp eyes, giorgio. A ${primaryGear.toLowerCase()} keeps you alive longer than speeches—and my ${secondaryGear.toLowerCase()} handles the rest."`,
      stageDirection: `Holds eye contact for a heartbeat longer than comfortable while displaying the ${primaryGear.toLowerCase()}.`,
      dmSubtext: `Signature Gear: ${npc.signatureGear.join(' · ')}. Use this prop as a tactile clue or pickpocket/barter hook.`,
      choices: [
        {
          id: 'gear_offer',
          label: flavor.offerGiftLabel,
          tone: 'trade',
          nextNodeId: 'gift_accepted',
        },
        {
          id: 'gear_reset',
          label: 'Return to Main Prompts',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    mists_cue: {
      id: 'mists_cue',
      speakerLine: flavor.mistReply,
      stageDirection: `Looks past the wagon rim into the curling Barovian mist as if listening to a distant bell.`,
      dmSubtext: `Tribe Mist Lore: ${tribe.mistRelationship}`,
      noteSnippet: `${npc.name} shared a Mist/road warning for the ${tribe.name} stretch.`,
      choices: [
        {
          id: 'mists_trade',
          label: flavor.tradeLabel,
          tone: 'trade',
          nextNodeId: 'tribe_craft',
        },
        {
          id: 'mists_reset',
          label: 'Return to Main Prompts',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    secret_success: {
      id: 'secret_success',
      speakerLine: `"Lower your voice and stop staring at the wagons. If you carry this past the fire-ring, I will swear I never spoke it…"`,
      stageDirection: `Drops into a low murmur behind their sleeve; ${npc.mannerism.toLowerCase()}`,
      dmSubtext: `DM Secret to weave into the whisper: ${npc.dmSecret}`,
      suggestedAttitude: attitude === 'hostile' ? 'guarded' : 'cautious',
      noteSnippet: `Party earned a quiet lead from ${npc.name} (tied to their secret hook).`,
      choices: [
        {
          id: 'secret_gift',
          label: 'Seal the Confidence with Respectful Trade',
          tone: 'respectful',
          nextNodeId: 'gift_accepted',
        },
        {
          id: 'secret_reset',
          label: 'Step Back to Main Prompts',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    secret_fail: {
      id: 'secret_fail',
      speakerLine: `"You ask questions like a burgomaster’s clerk, giorgio. Drink your cup, watch the embers, and stop prying into ${tribe.name} business."`,
      stageDirection: `Shutter drops over their expression; turns half-away toward the nearest vardo.`,
      dmSubtext: `Check failed—${npc.name} conceals their true motive (${npc.dmSecret.split('.')[0]}.) and grows guarded.`,
      suggestedAttitude: 'guarded',
      noteSnippet: `${npc.name} shut down prying questions and grew guarded.`,
      choices: [
        {
          id: 'fail_recover',
          label: 'Apologize & Offer Respectful Trade',
          tone: 'respectful',
          nextNodeId: 'gift_accepted',
        },
        {
          id: 'fail_push',
          label: 'Press Harder Anyway',
          tone: 'tense',
          nextNodeId: 'law_warning',
        },
        {
          id: 'fail_reset',
          label: 'Change Subject',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    law_warning: {
      id: 'law_warning',
      speakerLine: flavor.lawWarning,
      stageDirection: `Nearby camp voices dip half an octave; ${npc.name.split(' ')[0]}’s hand settles calmly near their weapon or charm.`,
      dmSubtext: `Camp Law: ${tribe.ritualNotes.specialLaw} | Small Insult Trigger: ${tribe.signals.smallHighLevelInsult}`,
      suggestedAttitude: 'hostile',
      noteSnippet: `${npc.name} issued a sharp camp-law warning to the party.`,
      choices: [
        {
          id: 'law_backdown',
          label: 'Step Back & Apologize Properly',
          tone: 'respectful',
          nextNodeId: 'law_deescalate',
        },
        {
          id: 'law_double_down',
          label: 'Double Down (Trigger Escalation Cue)',
          tone: 'tense',
          nextNodeId: 'law_escalate',
        },
      ],
    },

    law_deescalate: {
      id: 'law_deescalate',
      speakerLine: `"Better. Remember whose fire warms your boots tonight, and we will have no trouble before dawn."`,
      stageDirection: `Gives a curt nod toward the perimeter scouts; the quiet tension eases without vanishing.`,
      dmSubtext: `Tension held at Guarded/Yellow. The camp remembers the slip if the party tests them again.`,
      suggestedAttitude: 'guarded',
      noteSnippet: `Party de-escalated a tense moment with ${npc.name}.`,
      choices: [
        {
          id: 'deesc_reset',
          label: 'Return to Main Prompts',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },

    law_escalate: {
      id: 'law_escalate',
      speakerLine: `"Hospitality is ended. Take your boots past the paatern stones before the Raunie speaks a curse you cannot wash off."`,
      stageDirection: `Rises cleanly without shouting; nearby Vistani stop smiling and clear lanes around the wagons.`,
      dmSubtext: `Escalation Cue: Shift camp Standing Signal toward Red! Curse template: ${tribe.signals.curseTemplate}`,
      suggestedAttitude: 'hostile',
      noteSnippet: `Escalation with ${npc.name} — hospitality revoked / camp law breached.`,
      choices: [
        {
          id: 'esc_reset',
          label: 'Reset Dialogue Runner',
          tone: 'reset',
          nextNodeId: 'start',
        },
      ],
    },
  };
}
