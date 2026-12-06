import type { MiniRpgScenario } from '../types/vistani';

export const MINI_RPG_SCENARIOS: Record<string, MiniRpgScenario> = {
  // 1. KAMII — BLOOD HUNTER'S BLADE
  'kamii-blood-hunter': {
    interactionId: 'kamii-blood-hunter',
    npcId: 'kamii-draga',
    location: 'Portable Anvil beside the Kamii Forge-Wagon',
    openingGoal: 'Decide how much truth to share when Raunie Draga reads the planar ore and blood-curse in your blade.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Rain hisses softly against glowing coals. Raunie Draga wipes her thumb clean on her crimson wool apron and lifts your primary blade without asking for coin first. Her dark eyes narrow as her bare skin brushes the fuller.',
        npcDialogue:
          '"Cold northern veins from beyond the Mists—Toril iron, hammered far from this valley. Yet the steel hums like a wound that refuses to scab. Whose blood first tempered this edge, traveler?"',
        dmHint: 'Kamii elders feel both planar origin and hemocraft resonance. Honesty earns respect; tossing cheap coin triggers an insult.',
        choices: [
          {
            id: 'honest-blood',
            label: 'Admit plainly that you bleed your own curse into the steel to hunt monsters.',
            nextNodeId: 'respect-test',
            trustDelta: 1,
          },
          {
            id: 'deflect-coin',
            label: 'Drop three Barovian copper coins on the anvil and ask her just to sharpen it.',
            nextNodeId: 'copper-slight',
            tensionDelta: 2,
          },
          {
            id: 'probe-jander',
            label: 'Study her expression closely—she paused at the ore’s scent as if she knows another blade like it.',
            skillCheck: { skill: 'Insight', dc: 13 },
            nextNodeId: 'jander-echo',
            failNodeId: 'guarded-smith',
            trustDelta: 1,
          },
        ],
      },
      'respect-test': {
        id: 'respect-test',
        narration:
          'Draga does not flinch. She taps the spine twice with her cold-iron stylus, listening to the dull, bitter ring before resting the blade across oiled leather.',
        npcDialogue:
          '"Good. No priest’s vanity—just a tool that bites back. Tell me one thing honestly: have you crossed a golden-haired dead man tending white blossoms near the high castle ridge?"',
        choices: [
          {
            id: 'share-jander',
            label: 'Acknowledge the strange vampire who was not hunting and ask what her metal-sense remembers.',
            nextNodeId: 'boon-end',
            trustDelta: 1,
            grantItem: 'Silvered Edge Dressing & Jander Steel Lore',
          },
          {
            id: 'keep-silent',
            label: 'Keep your own counsel and offer a fair silver trade for her honing work.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'jander-echo': {
        id: 'jander-echo',
        narration:
          'Your eyes catch the exact flicker of memory behind her soot-gray brows. Her thumb lingers over the crossguard where your rite scar burns faintly.',
        npcDialogue:
          '"Sharp eyes, giorgio. Years ago—before the road sank deeper—an elf with dead hands brought us Toril silver from that same cold coast. He didn’t smell like the Devil in the castle. Keep your edge wet with silver if you walk his glade."',
        choices: [
          {
            id: 'accept-blessing',
            label: 'Thank her by name without touching her wagon stair and offer honest barter.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Kamii Silvering Vial (1 Weapon)',
          },
        ],
      },
      'guarded-smith': {
        id: 'guarded-smith',
        narration:
          'Her face shutters like an iron firebox. She draws the whetstone briskly across the edge—clean, workmanlike, and utterly devoid of warmth.',
        npcDialogue:
          '"Keep your guesses to yourself, traveler. Your edge is true enough for wolves. Ten silver—no copper."',
        choices: [
          {
            id: 'pay-fair',
            label: 'Pay the ten silver cleanly and nod in quiet respect.',
            nextNodeId: 'guarded-end',
          },
          {
            id: 'haggle-hard',
            label: 'Argue that Barovian smiths charge half as much.',
            nextNodeId: 'copper-slight',
            tensionDelta: 1,
          },
        ],
      },
      'copper-slight': {
        id: 'copper-slight',
        narration:
          'Draga sets your blade down with deliberate slowness and sweeps the coins off the anvil into the wet grass. Two apprentices stop pumping the bellows at once.',
        npcDialogue:
          '"Take your store-bought Barovian manners back to the mud road. Our forge is closed to you tonight."',
        ending: {
          outcome: 'slight',
          title: 'Forge Shuttered (Level 1 Slight)',
          rewardSummary: 'Kamii smiths double all prices and withhold curse readings until amends are offered.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Blood Hunter Blade): Insulted Raunie Draga at the anvil; Kamii prices doubled.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'She hands the freshly honed blade back hilt-first. The edge catches the coal-light cleanly, though her deeper secrets stay locked inside her vardo.',
        npcDialogue: '"Walk clear of the wolves east of the bend. Keep your steel dry."',
        ending: {
          outcome: 'guarded',
          title: 'Clean Trade, Guarded Silence',
          rewardSummary: 'Weapon sharpened to pristine edge; Kamii remain politely neutral.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Blood Hunter Blade): Fair trade with Draga; she sensed Toril ore but kept deeper Jander lore quiet.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Draga dusts a pinch of bog-silver powder onto a folded oilcloth and tucks it beside your hilt. Around the stone ring, the smiths resume their steady, approving hammer-rhythm.',
        npcDialogue:
          '"Your steel remembers another sky, just like that golden elf’s did. If the Devil’s wolves come calling, this coat won’t flake off in the rain."',
        ending: {
          outcome: 'boon',
          title: 'Planar Kinship Earned',
          rewardSummary: 'Gained Kamii Silvering Dressing (non-magical wear immunity) and confirmation tying Toril steel to Jander Sunstar.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Blood Hunter Blade): Earned Draga’s trust; received Kamii silvering dressing & Jander Toril-ore clue.',
        },
      },
    },
  },

  // 2. KAMII — QUIET CURSE WARNING
  'kamii-cursed-relic': {
    interactionId: 'kamii-cursed-relic',
    npcId: 'kamii-mirela',
    location: 'Tailgate of the Kamii Parts Cart',
    openingGoal: 'Respond wisely when Mirela’s bare fingers recoil from a looted Barovian relic in your trade pack.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'While counting out silvered crossbow bolts, Mirela reaches for the scavenged Barovian dagger you offered in partial trade—and jerks her knuckles back as if the hilt were white-hot.',
        npcDialogue:
          '"Wrap that back in oilcloth. Do not let that iron drink again inside the valley."',
        dmHint: 'Her bloodline instinct immediately flagged a Barovian curse. Pressing her calmly can uncover how to purge it.',
        choices: [
          {
            id: 'wrap-calm',
            label: 'Wrap the dagger immediately in oilcloth and ask quietly what her hands felt.',
            nextNodeId: 'oilcloth-clue',
            trustDelta: 1,
          },
          {
            id: 'inspect-marks',
            label: 'Examine the tiny forge-stamp near the tang together with her.',
            skillCheck: { skill: 'Investigation', dc: 13 },
            nextNodeId: 'stamp-found',
            failNodeId: 'guarded-mirela',
            trustDelta: 1,
          },
          {
            id: 'dismiss-superstition',
            label: 'Laugh it off as camp superstition and try to press the blade into her palm.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'oilcloth-clue': {
        id: 'oilcloth-clue',
        narration:
          'Mirela exhales, wiping her palm on dry wool—never rinsing inside camp bounds—and glances down the misty lane.',
        npcDialogue:
          '"It was quenched in grave-water from the castle crypts. Every cut it deals feeds a shadow behind the wielder’s eyes. Bury it in cold running creek-salt for three dawns—or melt it before you reach Vallaki."',
        choices: [
          {
            id: 'thank-mirela',
            label: 'Thank her and trade an extra ration of clean lantern oil for her warning.',
            nextNodeId: 'boon-end',
            trustDelta: 1,
            grantItem: 'Creek-Salt Cleansing Method',
          },
        ],
      },
      'stamp-found': {
        id: 'stamp-found',
        narration:
          'Beneath crusted tarnish, you both spot a hairline wolf-tooth punch mark from Strahd’s conquest era. Mirela taps it gently with a wooden dowel.',
        npcDialogue:
          '"Pre-Mist iron. My grandmother knows the old quench-curse tied to that mark. Take a pinch of cold-iron filings—dust the scabbard so it stays asleep until you can break it."',
        choices: [
          {
            id: 'accept-filings',
            label: 'Accept the cold-iron filings and honor the camp’s stone boundary.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Cold-Iron Scabbard Filings (Suppresses Curse 7 Days)',
          },
        ],
      },
      'guarded-mirela': {
        id: 'guarded-mirela',
        narration:
          'You squint at the dark patina, seeing only rust and dried mud. Mirela steps back from the tailgate and folds her arms.',
        npcDialogue:
          '"Believe me or don’t, traveler. Keep it wrapped while you’re inside our stones."',
        choices: [
          {
            id: 'apologize-pack',
            label: 'Stow the dagger deep in your pack and finish the bolt trade politely.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Mirela slaps the tailgate shut and draws a balanced smithing knife half an inch from her belt. Captain Radu’s hammer stops ringing ten paces away.',
        npcDialogue:
          '"Shove cursed valley iron at a Kamii again and we leave a warning paatern on every crossroads to Krezk."',
        ending: {
          outcome: 'slight',
          title: 'Trade Revoked (Level 1 Slight)',
          rewardSummary: 'Mirela breaks off barter; camp shifts wary and refuses to inspect further loot.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Quiet Curse Warning): Dismissed Mirela’s curse instinct; Kamii trade halted.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'She completes the silvered bolt trade briskly, never letting her fingers stray near your pack again.',
        ending: {
          outcome: 'guarded',
          title: 'Warning Heeded at Arm’s Length',
          rewardSummary: 'Confirmed the looted steel carries a Barovian taint; no deeper ritual revealed.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Quiet Curse Warning): Confirmed scavenged dagger is cursed; trade ended neutrally.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Mirela ties the oilcloth tight with waxed red twine and slips two extra silvered bolts into your quiver with a faint, approving nod.',
        ending: {
          outcome: 'boon',
          title: 'Curse Identified & Contained',
          rewardSummary: 'Learned the exact cleansing method and gained cold-iron filings to suppress the relic’s curse.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Quiet Curse Warning): Honored Mirela’s warning; gained curse-cleansing method & filings.',
        },
      },
    },
  },

  // 3. EQUAAR — THE FLOWER GLADE SCENT
  'equaar-jander': {
    interactionId: 'equaar-jander',
    npcId: 'equaar-zorka',
    location: 'Mist-Hung Meadow Rim off the Old Svalich Road',
    openingGoal: 'Interpret what Zorka reads off your horses’ flanks after passing near Jander Sunstar’s glade.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Before greeting you, Zorka glides barefoot across wet meadow grass and presses her calloused palm against your mount’s cold-sweating shoulder. Forty Equaar horses turn their heads in unison.',
        npcDialogue:
          '"Old grave-cold in the coat—yet the ears aren’t pinned flat and the bit isn’t foamed. Smells of crushed white petals underneath. Whoever walked past you in the pines wasn’t hunting."',
        dmHint: 'Equaar read supernatural trauma off mounts. Speaking candidly reveals their quiet knowledge of Barovia’s anomalous undead.',
        choices: [
          {
            id: 'ask-calmly',
            label: 'Ask Zorka quietly if her herd has ever crossed that same pale floral chill before.',
            nextNodeId: 'herd-memory',
            trustDelta: 1,
          },
          {
            id: 'calm-mount',
            label: 'Soothe your horse beside her and share oats from your saddlebag.',
            skillCheck: { skill: 'Animal Handling', dc: 12 },
            nextNodeId: 'kindred-riders',
            failNodeId: 'guarded-zorka',
            trustDelta: 1,
          },
          {
            id: 'lie-wolves',
            label: 'Claim it was just ordinary Barovian wolves and step past the stone ring.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'herd-memory': {
        id: 'herd-memory',
        narration:
          'Zorka’s gaze drifts toward the jagged mountain ridge where Castle Ravenloft lurks behind gray clouds.',
        npcDialogue:
          '"Twice in ten winters. Our prize mares freeze stiff when Strahd’s black carriage rolls past—yet near that eastern hollow, a foal walked right up to a golden-haired stranger tending a single bud in the frost. Don’t confuse the hunter with the mourner."',
        choices: [
          {
            id: 'honor-boundary',
            label: 'Thank her from outside the stone ring and ask which trail avoids the werewolf packs.',
            nextNodeId: 'boon-end',
            trustDelta: 1,
            grantItem: 'Jander’s Eastern Hollow Trail Marker',
          },
        ],
      },
      'kindred-riders': {
        id: 'kindred-riders',
        narration:
          'Your mount lowers its muzzle calmly into your palm. Zorka’s taut posture loosens as one of the silent wolfhounds trots over and sits peacefully at your heel.',
        npcDialogue:
          '"You treat your beasts like kin, not luggage. Listen well: the golden elf outside the castle walls keeps his own peace, but Strahd’s wolves know when outlanders carry his scent. Rub this sweet-tallow on your saddles before dusk."',
        choices: [
          {
            id: 'accept-tallow',
            label: 'Accept the sweet-tallow tin gratefully.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Equaar Scent-Masking Saddle Tallow',
          },
        ],
      },
      'guarded-zorka': {
        id: 'guarded-zorka',
        narration:
          'Your mount sidesteps nervously, clanking its stirrups. Zorka pulls her hand back cleanly and vaults bareback onto her dappled mare.',
        npcDialogue:
          '"Keep a lighter hand on the reins, rider. Whatever watches you from the ridge will hear you coming half a mile off."',
        choices: [
          {
            id: 'nod-retreat',
            label: 'Step back respectfully to the road shoulder.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Zorka gives a microscopic flick of her fingers. Four lean wolfhounds rise in absolute silence across the grass while mounted outriders close the lane.',
        npcDialogue:
          '"Horses don’t lie, giorgio—and neither do we when we tell you to stay outside the stones. Move on."',
        ending: {
          outcome: 'slight',
          title: 'Hound Perimeter Closed (Level 1 Slight)',
          rewardSummary: 'Equaar riders escort the party back to the Old Svalich Road without sharing trail intelligence.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Flower Glade Scent): Lied about mount scent & pushed past stone ring; Equaar turned cold.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Zorka trots quietly back into the mist-wrapped herd, leaving you with the unsettling certainty that Barovia’s horses know more about its undead than any villager.',
        ending: {
          outcome: 'guarded',
          title: 'Watchful Distance Kept',
          rewardSummary: 'Confirmed Jander’s non-predatory scent on your mounts; herd remains aloof.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Flower Glade Scent): Zorka clocked Jander’s non-predatory scent but kept her distance.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Zorka tosses you a small tin smelling of crushed cedar and tallow, then points a muddy boot toward a wind-sheltered ridge path invisible from the road.',
        ending: {
          outcome: 'boon',
          title: 'Rider’s Respect & Safe Hollow',
          rewardSummary: 'Gained Scent-Masking Saddle Tallow (masks mount scent from wolves) and a canon clue to Jander’s eastern glade.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Flower Glade Scent): Earned Zorka’s respect; gained wolf-masking tallow & Jander glade trail.',
        },
      },
    },
  },

  // 4. EQUAAR — THE UNSOLD RAVEN CARVING
  'equaar-figurine': {
    interactionId: 'equaar-figurine',
    npcId: 'equaar-sorenza',
    location: 'Beside Raunie Sorenza’s White Vardo Wheel',
    openingGoal: 'Handle the secret bone figurine Raunie Sorenza accidentally dropped—remembering Equaar NEVER sell them.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'As Raunie Sorenza rises to inspect a limping mare, a thumb-sized birch-and-bone carving slips from her vest pocket into the clover at your feet. It is a tiny three-eyed raven, polished smooth by decades of thumbs.',
        npcDialogue:
          'Sorenza freezes mid-step. Every elder within earshot goes dead silent, watching your hand.',
        dmHint: 'Canon Equaar taboo: offering gold or asking what the figurines do is an instant insult. Returning it wordlessly unlocks deep trust.',
        choices: [
          {
            id: 'return-silent',
            label: 'Pick it up gently by the rim, place it palm-up into her hand, and ask zero questions.',
            nextNodeId: 'quiet-grace',
            trustDelta: 2,
          },
          {
            id: 'read-room',
            label: 'Pause to read the sudden tension across the watching elders before acting.',
            skillCheck: { skill: 'Insight', dc: 12 },
            nextNodeId: 'noticed-taboo',
            failNodeId: 'awkward-question',
            trustDelta: 1,
          },
          {
            id: 'offer-gold',
            label: 'Admire the carving aloud and offer twenty gold pieces to buy it as a lucky charm.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'noticed-taboo': {
        id: 'noticed-taboo',
        narration:
          'You catch Captain Branko’s knuckles tightening on his whip handle. This is no trinket for trade—it is a sacred tribal secret hidden even from other Vistani.',
        choices: [
          {
            id: 'return-silent-2',
            label: 'Offer it back quietly without commenting on the third eye.',
            nextNodeId: 'quiet-grace',
            trustDelta: 2,
          },
          {
            id: 'ask-softly',
            label: 'Return it, then whisper softly whether it wards off Baba Lysaga’s scarecrows.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'awkward-question': {
        id: 'awkward-question',
        narration:
          'You hand the carving back, but curiosity slips out: "A three-eyed raven—is that a charm for the Mists?" Sorenza’s weathered fingers close over it like a trap.',
        npcDialogue:
          '"An old woman’s whittling, nothing more. Thank you for your eyes, traveler—keep them on the road ahead."',
        choices: [
          {
            id: 'drop-subject',
            label: 'Bow your head and drop the subject immediately.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'quiet-grace': {
        id: 'quiet-grace',
        narration:
          'Sorenza’s shoulders visibly drop. She slips the tiny raven safely inside her linen vest, then beckons you one pace closer to the wagon stair.',
        npcDialogue:
          '"Rare manners in a hungry valley. You did not ask, so I will pay you in truth: six scarecrows stitched with wet marsh twine wait along the southern approach to Berez—and a werewolf scout watches the fork past Tser Falls tonight."',
        choices: [
          {
            id: 'accept-warning',
            label: 'Accept her warning gratefully and leave the meadow in peace.',
            nextNodeId: 'boon-end',
            grantItem: 'Equaar Ambush Warning (Werewolf Fork & Berez Scarecrows)',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Sorenza plucks the raven straight from your fingers without touching your gold. Every rider in the meadow turns their back simultaneously.',
        npcDialogue:
          '"Not for your gold. Not for Strahd’s crown. Not even for kin. Take your coins and walk out of our grass."',
        ending: {
          outcome: 'slight',
          title: 'Sacred Taboo Violated (Level 1 Slight)',
          rewardSummary: 'Equaar refuse all horse trade and guide aid after the bid on their secret figurine.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Unsold Raven Carving): Offered gold for Sorenza’s figurine; Equaar shut the party out.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Sorenza nods once with cool politeness. No harm was done, though the herd’s deeper secrets remain locked behind silence.',
        ending: {
          outcome: 'guarded',
          title: 'Polite Return, Secret Kept',
          rewardSummary: 'Avoided offending the tribe; camp remains cautiously neutral.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Unsold Raven Carving): Returned figurine but asked about it; Sorenza stayed guarded.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'As you turn back toward the road, Sorenza’s silent wolfhounds part cleanly to give you passage, and a fresh colt trots beside your stirrup to the treeline.',
        ending: {
          outcome: 'boon',
          title: 'Unspoken Honor Rewarded',
          rewardSummary: 'Earned exact advance warning of the werewolf scout at Tser Falls and Berez’s scarecrow ambush.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Unsold Raven Carving): Returned figurine wordlessly; Sorenza revealed werewolf & Berez ambush.',
        },
      },
    },
  },

  // 5. VATRASKA — DREAM-PASTRY WITHDRAWAL TELL
  'vatraska-hags': {
    interactionId: 'vatraska-hags',
    npcId: 'vatraska-ksenia',
    location: 'Shuttered Vatraska Apothecary Wagon',
    openingGoal: 'Leverage Raunie Ksenia’s cold-war knowledge of the three Coven Hags after she catches windmill ash in your pulse.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Raunie Ksenia grips your wrist with olive-stained fingers to check a trail bruise—and freezes for half a heartbeat. Her dry eyes flick up to your pupils.',
        npcDialogue:
          '"That isn’t marsh fever. You’ve got windmill ash in your blood. Three sisters don’t share one kitchen forever, giorgio—tell me straight, did you swallow their pastry or step inside their mill?"',
        dmHint: 'Vatraska trade mundane marsh roots on the fringes of hag territory and despise clerical vanity. Direct honesty earns a non-magical purge.',
        choices: [
          {
            id: 'be-blunt',
            label: 'Admit the truth plainly and ask which of the three sisters wants out of the coven first.',
            nextNodeId: 'coven-fracture',
            trustDelta: 1,
          },
          {
            id: 'check-herbs',
            label: 'Examine the drying swamp roots hanging under her eaves—they grow only near Berez.',
            skillCheck: { skill: 'Nature', dc: 14 },
            nextNodeId: 'berez-trade',
            failNodeId: 'guarded-ksenia',
            trustDelta: 1,
          },
          {
            id: 'boast-magic',
            label: 'Claim a cleric’s Lesser Restoration can fix anything better than mud-roots.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'coven-fracture': {
        id: 'coven-fracture',
        narration:
          'Ksenia crushes dried silver-willow ash into bog vinegar with zero incantation. Detect Magic would register the cup as completely inert.',
        npcDialogue:
          '"Drink it all—it tastes like drowned moss, and it works. Listen: the eldest hoards the hearth-keys, the middle sister trades behind her back for rare venom, and the youngest hates sharing a roof. Pry that seam open instead of charging up their stairs blind."',
        choices: [
          {
            id: 'drink-and-pay',
            label: 'Swallow the bitter purge without wincing and offer honest coin or rare herbs.',
            nextNodeId: 'boon-end',
            trustDelta: 1,
            grantItem: 'Vatraska Dream-Pastry Purge & Coven Fracture Intel',
          },
        ],
      },
      'berez-trade': {
        id: 'berez-trade',
        narration:
          'You name the sunken-cypress marsh weed drying above her shoulder. Ksenia pauses mid-grind and lets out a single dry bark of approval.',
        npcDialogue:
          '"So you actually look where you step. Yes—we leave root bundles on a hollow stump at Berez’s edge, and we watch who comes to collect. Take this three-day purge packet; zero spell aura, so the sisters won’t feel it break their leash."',
        choices: [
          {
            id: 'accept-packet',
            label: 'Accept the wax-sealed purge tea and promise never to mention her dead-drop to the hags.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Zero-Aura Hag Purge Tea (3 Doses)',
          },
        ],
      },
      'guarded-ksenia': {
        id: 'guarded-ksenia',
        narration:
          'The dried roots look like tangled ordinary marsh grass to you. Ksenia caps her stoneware jar cleanly.',
        npcDialogue:
          '"The Mists take what they choose. If the shaking starts tonight, bring twenty silver and leave your pride outside."',
        choices: [
          {
            id: 'buy-dose',
            label: 'Pay twenty silver quietly for a single cup of purge tea.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Ksenia drops your wrist and slides the shutter over her apothecary rack with a flat snap.',
        npcDialogue:
          '"Then go pray to the gray clouds while your dreams rot your teeth out. We don’t waste good burdock on fools."',
        ending: {
          outcome: 'slight',
          title: 'Apothecary Shuttered (Level 1 Slight)',
          rewardSummary: 'Vatraska refuse medical cures and withhold all intelligence on the three Coven Hags.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Dream-Pastry Tell): Mocked Vatraska botany; Ksenia shuttered her apothecary.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'The sour vinegar tea steadies your pulse within minutes, though Ksenia reveals nothing of her quiet back-channel near Berez.',
        ending: {
          outcome: 'guarded',
          title: 'Clinical Relief Only',
          rewardSummary: 'Cleared immediate pastry craving for 20 sp; deeper coven politics remain unspoken.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Dream-Pastry Tell): Purchased single purge dose from Ksenia; no coven intel gained.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Your pulse steadies completely—no magical shimmer, no flare to alert Old Bonegrinder. Ksenia folds two extra packets into oiled linen and taps your forearm.',
        ending: {
          outcome: 'boon',
          title: 'Untraceable Cure & Coven Leverage',
          rewardSummary: 'Cleared dream-pastry taint with zero magical trace and uncovered actionable fractures among the three Coven Hags.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Dream-Pastry Tell): Earned Ksenia’s trust; received zero-aura purge tea & Coven Hag fracture clue.',
        },
      },
    },
  },

  // 6. VATRASKA — TESTING HEMOCRAFT BLOOD
  'vatraska-blood-hunter': {
    interactionId: 'vatraska-blood-hunter',
    npcId: 'vatraska-ljubica',
    location: 'Damp Marsh-Moss Clearing at Twilight',
    openingGoal: 'Earn Ljubica’s quiet respect during her bare-earth herb vigil when she tests a drop of hemocraft blood.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Kneeling barefoot on damp gray moss—breaking the normal Vistani taboo against sleeping on bare earth so night-blooming flora stay open—Ljubica dips a dry willow sliver into a bead of your blood. A thin curl of acrid smoke rises into the fog.',
        npcDialogue:
          '"You poisoned yourself on purpose to make your blade sharper. Not madness—discipline. Still, the rot remembers who invited it in."',
        dmHint: 'Speak softly and respect the night-blooming moss to receive her non-magical soothing root extract.',
        choices: [
          {
            id: 'whisper-respect',
            label: 'Lower your voice to a whisper and step carefully around the pale gray moss.',
            nextNodeId: 'moss-kinship',
            trustDelta: 1,
          },
          {
            id: 'discuss-alchemy',
            label: 'Compare notes on how hemocraft toxins react to bitter burdock and marsh-willow.',
            skillCheck: { skill: 'Medicine', dc: 13 },
            nextNodeId: 'alchemical-bond',
            failNodeId: 'guarded-ljubica',
            trustDelta: 1,
          },
          {
            id: 'trample-brush',
            label: 'Stride closer in muddy boots and demand she explain why she sleeps on bare ground.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'moss-kinship': {
        id: 'moss-kinship',
        narration:
          'Ljubica’s shoulders relax as the delicate pale petals beside her ankles remain open in the twilight hush.',
        npcDialogue:
          '"You know how to stay quiet around living things that bite. Take this stoppered black-root drop. Two drops under the tongue when your own maledict starts cutting deeper than the monsters."',
        choices: [
          {
            id: 'accept-vial',
            label: 'Accept the stoppered vial and leave her vigil undisturbed.',
            nextNodeId: 'boon-end',
            grantItem: 'Bitter Black-Root Extract (Reduces Self-Inflicted Rite Strain Once)',
          },
        ],
      },
      'alchemical-bond': {
        id: 'alchemical-bond',
        narration:
          'You identify the exact astringent sap she uses to numb necrotic feedback. Ljubica looks up with genuine, understated professional respect.',
        npcDialogue:
          '"Finally, an outsider who understands dosage instead of screaming for miracles. Take two vials—and if a hag offers you a sweet remedy, spit it into the dirt."',
        choices: [
          {
            id: 'seal-trade',
            label: 'Trade a clean whetstone sliver for her extra pouch of dried willow ash.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: '2x Bitter Black-Root Extract & Silver-Willow Ash',
          },
        ],
      },
      'guarded-ljubica': {
        id: 'guarded-ljubica',
        narration:
          'You misname the bog-root sap. Ljubica shakes her head softly and pulls her damp wool shawl tighter around her knees.',
        npcDialogue:
          '"Close enough to stay alive, not close enough to brew it yourself. Keep your bandages clean."',
        choices: [
          {
            id: 'step-back',
            label: 'Thank her for dressing your cut and step quietly back toward camp.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Your boot crushes a cluster of night-blooming marsh petals. Every blossom snaps shut instantly. Ljubica rises without a word and pours the smoking willow sliver into the mud.',
        npcDialogue:
          '"Ten nights of vigil ruined in one careless stride. Get out of the moss before Toma brings his reed darts."',
        ending: {
          outcome: 'slight',
          title: 'Vigil Ruined (Level 1 Slight)',
          rewardSummary: 'Ljubica withdraws completely; Vatraska herbalists refuse custom tonics.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Testing Hemocraft Blood): Crushed night-blooming flora during Ljubica’s vigil; slight triggered.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Your wound stops stinging cleanly beneath her non-magical marsh poultice, though she keeps her rarer root vials tucked inside her sling.',
        ending: {
          outcome: 'guarded',
          title: 'Quiet Dressing, No Extra Tincture',
          rewardSummary: 'Wound cleanly bound with zero magical aura; Vatraska remain neutral.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Testing Hemocraft Blood): Ljubica dressed the Blood Hunter’s wound neutrally.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'The tiny glass vial feels cool and completely inert to arcane senses, smelling faintly of rain-wet bark and sharp burdock.',
        ending: {
          outcome: 'boon',
          title: 'Alchemist’s Quiet Respect',
          rewardSummary: 'Received Bitter Black-Root Extract (non-magical relief for Blood Hunter hemocraft strain).',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Testing Hemocraft Blood): Earned Ljubica’s respect; received Bitter Black-Root Extract.',
        },
      },
    },
  },

  // 7. NAIAT — THE WEEPING VIOLINIST CAUGHT MID-NOTE
  'naiat-violinist': {
    interactionId: 'naiat-violinist',
    npcId: 'naiat-dorian',
    location: 'Pine Edge Beyond the Naiat Firelight',
    openingGoal: 'Catch Captain Dorian dropping the Boem carnival mask—and decide whether to honor his real grief.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Approaching ahead of the lantern light, you catch Captain Dorian sawing furiously on his dark violin in dead silence—zero singing, zero smiles, salt tears tracking cleanly across his waxed moustache. The instant your twig snaps, a blinding grin snaps onto his face.',
        npcDialogue:
          '"Ah! Travelers! Step into the firelight—what cheerful Vallaki tune shall I play to warm your boots?"',
        dmHint: 'Boem put on a dazzling mask for outsiders while grieving privately in the woods. Acknowledging his real sorrow unlocks rare honesty.',
        choices: [
          {
            id: 'acknowledge-grief',
            label: 'Speak quietly: "You don’t have to put the carnival grin back on for me. Play the real song."',
            nextNodeId: 'real-lament',
            trustDelta: 2,
          },
          {
            id: 'match-rhythm',
            label: 'Listen closely to the fading chords and hum the minor interval he broke off mid-bar.',
            skillCheck: { skill: 'Performance', dc: 13 },
            nextNodeId: 'shared-bar',
            failNodeId: 'carnival-deflect',
            trustDelta: 1,
          },
          {
            id: 'demand-jig',
            label: 'Toss a silver piece and demand a loud drinking song so the whole camp dances.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'real-lament': {
        id: 'real-lament',
        narration:
          'Dorian’s theatrical grin dissolves like fog. He lowers his chin back onto the scarred spruce and draws eight slow, devastating bars that make the pines themselves seem to hold their breath.',
        npcDialogue:
          '"You saw past the lanterns. Then hear one true thing: inside Vallaki, look twice at Watcherhaus’s cellar and Blinsky’s commissions—and never mistake Corvara smiles for Naiat music. We sell distraction; they sell your throat."',
        choices: [
          {
            id: 'keep-secret',
            label: 'Promise not to mention the quiet woods Doroq when you step into the firelight.',
            nextNodeId: 'boon-end',
            grantItem: 'Dorian’s Vallaki Warning & Corvara Distinction',
          },
        ],
      },
      'shared-bar': {
        id: 'shared-bar',
        narration:
          'Dorian freezes mid-bow, eyes widening a fraction as your hum lands cleanly on the unspoken minor seventh. Slowly, he dips his bow in genuine salute.',
        npcDialogue:
          '"A real ear in this dead valley. Keep your cloak buttoned when you pass Baron Vallakovich’s square—and if you hear my reel turn three beats faster in town, step out of the crowd before the guards notice what walked out beneath our stage."',
        choices: [
          {
            id: 'nod-signal',
            label: 'Memorize his musical cue and step beside him into the lantern glow.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Naiat Musical Cue (Safe Passage During Carnival)',
          },
        ],
      },
      'carnival-deflect': {
        id: 'carnival-deflect',
        narration:
          'The note slips flat. Dorian laughs smoothly—too brightly, too loud—and spins straight into a dazzling, toe-tapping Vallaki jig that drowns out any chance of private talk.',
        npcDialogue:
          '"Save your breath for the spiced wine, friend! Tonight we forget the fog!"',
        choices: [
          {
            id: 'play-along',
            label: 'Clap along politely and follow him back to the fire.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Dorian catches your coin effortlessly without looking down, flicks it straight back into your breast pocket, and cranks his violin into a piercing, mocking reel that leaves your ears ringing.',
        npcDialogue:
          '"Dance then, giorgio—since you paid for puppets!"',
        ending: {
          outcome: 'slight',
          title: 'Mocked Behind the Mask (Level 1 Slight)',
          rewardSummary: 'Naiat keep the blinding carnival illusion pinned tight and subtly misdirect the party in Vallaki.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Weeping Violinist): Treated Dorian like a hired jester; Naiat kept full mask up.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'The firelight roars back to life as acrobats leap over painted chests. For the rest of the night, the Naiat are dazzling, warm, and utterly unreadable.',
        ending: {
          outcome: 'guarded',
          title: 'The Fireball Mask Holds',
          rewardSummary: 'Enjoyed genuine Naiat carnival hospitality without piercing their private sorrow.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Weeping Violinist): Dorian kept the carnival mask intact; pleasant evening, zero secrets.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'When you step together into the glowing circle, Dorian’s public grin returns seamlessly—yet he plays one private grace note toward your seat as a mark of genuine kinship.',
        ending: {
          outcome: 'boon',
          title: 'Eight Bars of Truth',
          rewardSummary: 'Learned true Vallaki intelligence (Watcherhaus / Blinsky) and a warning separating Naiat performers from Corvara spies.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Weeping Violinist): Honored Dorian’s grief; gained Vallaki secrets & Naiat musical signal.',
        },
      },
    },
  },

  // 8. NAIAT — THE VOICE INSIDE THE STAGE CRATE
  'naiat-extraction': {
    interactionId: 'naiat-extraction',
    npcId: 'naiat-ilona',
    location: 'Behind the Painted Naiat Stage Cart in Vallaki',
    openingGoal: 'Decide what to do when you hear steady breathing beneath the false stage floorboards while Ilona watches.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Cheers erupt across Vallaki’s square as jugglers toss burning pins. Stepping beside the painted prop cart, you hear quiet, rhythmic breathing coming from directly underneath the stage floorboards. Ilona catches your eye mid-spin and touches a silver-ringed finger to her lips.',
        npcDialogue:
          '"Eyes on my scarves, traveler—never look down at the boards. Baron Vallakovich’s guards have sharp ears tonight."',
        dmHint: 'They are smuggling a Vallakian informant who saw Vasili von Holtz out of town. Helping earns a huge favor.',
        choices: [
          {
            id: 'cover-distraction',
            label: 'Step casually in front of the wheel seam to block a passing town guard’s view.',
            nextNodeId: 'silent-ally',
            trustDelta: 2,
          },
          {
            id: 'listen-whisper',
            label: 'Pretend to retie your boot while catching who is hidden beneath the boards.',
            skillCheck: { skill: 'Perception', dc: 14 },
            nextNodeId: 'vasili-witness',
            failNodeId: 'ilona-feint',
            trustDelta: 1,
          },
          {
            id: 'shout-guard',
            label: 'Tap the stage floor loudly and demand Ilona open the hidden compartment.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'silent-ally': {
        id: 'silent-ally',
        narration:
          'Two Vallaki pikemen glance past your cloak, distracted by Ilona’s swirling turquoise silk, and move on. As she pivots past your shoulder, she slips a folded wax slip into your cuff.',
        npcDialogue:
          '"Smooth feet, friend. The man underneath saw a polite nobleman named Vasili von Holtz speaking to wolves outside the east gate. Meet our wagons at the crossroads past dusk if you want to ask him yourself."',
        choices: [
          {
            id: 'pocket-slip',
            label: 'Pocket the rendezvous mark without breaking stride.',
            nextNodeId: 'boon-end',
            grantItem: 'Naiat Crossroads Rendezvous & Vasili Witness Lead',
          },
        ],
      },
      'vasili-witness': {
        id: 'vasili-witness',
        narration:
          'Through the hairline crack, you hear a trembling Vallakian clerk whisper: "Tell them Vasili’s letters have no heartbeat..." Ilona lands lightly beside you, smiling like a knife.',
        npcDialogue:
          '"Sharp ears—good thing you kept them down. Walk beside the cart past the north gate and I’ll let you speak with him for five minutes before we vanish at dawn."',
        choices: [
          {
            id: 'escort-cart',
            label: 'Stroll innocently along the cart’s flank until it clears the town gate.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: '5-Minute Interview with Vallakian Vasili Witness',
          },
        ],
      },
      'ilona-feint': {
        id: 'ilona-feint',
        narration:
          'Ilona snaps a bright saffron scarf directly across your sightline with effortless grace, tapping her heel twice to lock the floor latch tight.',
        npcDialogue:
          '"Nothing down there but rosin and old wigs, handsome. Go enjoy the show before you spoil the trick."',
        choices: [
          {
            id: 'back-off',
            label: 'Take the hint gracefully and rejoin the festival crowd.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Dorian’s violin snaps into a jarring double-time cadence. Within ten seconds, stagehands collapse the canopy, Ilona vanishes behind a flare of scarf silk, and two town guards eye YOU with sudden suspicion.',
        npcDialogue:
          '"Spoil a Boem stage, giorgio, and you dance alone with the Burgomaster."',
        ending: {
          outcome: 'slight',
          title: 'Stage Blown (Level 1 Slight)',
          rewardSummary: 'Naiat abort the show and leave town trackless by dawn; party loses the Vallakian witness.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Voice in Stage Crate): Confronted Ilona publicly; Naiat vanished with the informant.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'The festival rolls on in golden lantern light. By morning, the meadow outside Vallaki shows zero wheel ruts—and zero trace of whoever rode under the stage.',
        ending: {
          outcome: 'guarded',
          title: 'Trick Unspoiled, Cargo Gone',
          rewardSummary: 'Kept the peace with the Naiat; learned they run covert extractions out of Vallaki.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Voice in Stage Crate): Backed off respectfully; Naiat smuggled their passenger cleanly.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Ilona winks once over her shoulder as the stage wagon rolls cleanly out through the misty Vallaki gates.',
        ending: {
          outcome: 'boon',
          title: 'Smuggler’s Favor & Witness Access',
          rewardSummary: 'Secured access to the Vallakian informant who caught Vasili von Holtz speaking to wolves.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Voice in Stage Crate): Covered for Ilona; earned private access to Vasili witness.',
        },
      },
    },
  },

  // 9. CORVARA — THE COMING-OF-AGE STOWAWAY
  'corvara-apprentice': {
    interactionId: 'corvara-apprentice',
    npcId: 'corvara-nicu',
    location: 'Pine Shadow Outside the Corvara Campfire',
    openingGoal: 'Test Nicu Corvara’s suspiciously cheap offer to guide you—discovering his canonical Coming-of-Age Trial.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'A wiry 17-year-old Corvara drops silently off a wagon yoke and trots beside your pack, eyes bright and restless.',
        npcDialogue:
          '"Heading past Vallaki patrols? Take me along for a week—no coin up front, just let me share watch and handle the locks when things turn ugly."',
        dmHint: 'Canon Corvara Initiation: Nicu must survive and gain an entire experience level among outsiders before returning home.',
        choices: [
          {
            id: 'read-motive',
            label: 'Look past the street-swagger—he wants real danger, not an easy pickpocket score.',
            skillCheck: { skill: 'Insight', dc: 13 },
            nextNodeId: 'trial-spotted',
            failNodeId: 'street-bluff',
            trustDelta: 1,
          },
          {
            id: 'set-terms',
            label: 'Agree to bring him on strict fair terms: equal risk, zero lifting from party pouches.',
            nextNodeId: 'fair-compact',
            trustDelta: 1,
          },
          {
            id: 'accuse-spy',
            label: 'Grab his wrist and accuse him of being Captain Petre’s pickpocket spy.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'trial-spotted': {
        id: 'trial-spotted',
        narration:
          'You catch the clipped raven-feather token stitched inside his collar—the mark of a Corvara youth sent out on their coming-of-age trial. Nicu stiffens, then grins sheepishly.',
        npcDialogue:
          '"Alright, sharp eyes—my clan won’t take me back until I survive real teeth outside the wagons and earn my own salt. Treat me square and I’ll crack any Vallaki latch you need—and warn you if my uncle sells your route."',
        choices: [
          {
            id: 'accept-trial',
            label: 'Shake hands squarely and welcome him as a temporary scout.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Loyal Corvara Apprentice Scout (Nicu)',
          },
        ],
      },
      'fair-compact': {
        id: 'fair-compact',
        narration:
          'Nicu spits on his palm, wipes it clean, and rattles his lockpick roll with genuine excitement.',
        npcDialogue:
          '"Deal. Keep your pockets buttoned anyway—old habits—but I won’t bolt when wolves hit the road. First tip free: Captain Petre’s watching the north bend."',
        choices: [
          {
            id: 'seal-deal',
            label: 'Clap his shoulder and let him walk point.',
            nextNodeId: 'boon-end',
            grantItem: 'Nicu’s Patrol-Bypass Route around Vallaki',
          },
        ],
      },
      'street-bluff': {
        id: 'street-bluff',
        narration:
          'Nicu’s grin never cracks, masking his eagerness behind breezy Corvara bravado.',
        npcDialogue:
          '"Suit yourself—just a bored kid looking for coin. Offer’s still open until our wagons roll at dawn."',
        choices: [
          {
            id: 'decline-politely',
            label: 'Decline politely and keep an eye on your pack buckles.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Nicu twists effortlessly out of your grip like oiled wire and darts back behind the stone ring, hand resting on his belt knife.',
        npcDialogue:
          '"Touch a Corvara kid again and see how fast my uncle’s spring-blades answer!"',
        ending: {
          outcome: 'slight',
          title: 'Apprentice Antagonized (Level 1 Slight)',
          rewardSummary: 'Camp mood sharpens immediately; Corvara scouts mark the party as aggressive.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Coming-of-Age Stowaway): Grabbed Nicu roughly; Corvara scouts turned hostile.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Nicu shrugs and slips back into the shadows of the painted wagons, still hunting for another party willing to carry him into real danger.',
        ending: {
          outcome: 'guarded',
          title: 'Offer Left on the Table',
          rewardSummary: 'No pouches lifted, no ally gained; Nicu remains watching from the woods.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Coming-of-Age Stowaway): Declined Nicu’s offer politely; camp stayed guarded.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Nicu falls smoothly into step at your flank—proud to be treated like a real adventurer rather than a camp cutpurse.',
        ending: {
          outcome: 'boon',
          title: 'Fiercely Loyal Underground Contact',
          rewardSummary: 'Recruited Nicu on his Corvara Initiation Trial—gaining Vallaki patrol bypasses and insider Corvara warnings.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Coming-of-Age Stowaway): Took Nicu on fair trial terms; gained loyal Corvara contact.',
        },
      },
    },
  },

  // 10. CORVARA — THE WAX SEAL OF VASILI VON HOLTZ
  'corvara-strahd-ledger': {
    interactionId: 'corvara-strahd-ledger',
    npcId: 'corvara-petre',
    location: 'Spiced-Stew Bench Beside Captain Petre’s Vardo',
    openingGoal: 'Catch the red wax seal of Vasili von Holtz beneath the bench—and out-negotiate Corvara professionalism.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'While pouring hot spiced wine with a velvet smile, Captain Petre casually nudges a leather courier tube beneath the bench with his soot-rubbed boot—just a fraction too late. You glimpse a crisp red wax crest belonging to a polite Barovian nobleman: Vasili von Holtz.',
        npcDialogue:
          '"More stew, friends? Tell me—which inn in Vallaki did you plan to sleep in tomorrow?"',
        dmHint: 'Calling out the trick calmly without drawing steel drops the fake warmth into crisp, honest black-market dealing.',
        choices: [
          {
            id: 'cool-counterbid',
            label: 'Smile calmly without reaching for a weapon: "Drop the stew act, Captain. Whatever Vasili paid, we’ll beat it for his delivery route."',
            nextNodeId: 'pro-pivot',
            trustDelta: 2,
          },
          {
            id: 'check-beeswax',
            label: 'Watch Petre’s left hand while he pours—check if he is palming a beeswax key impression too.',
            skillCheck: { skill: 'Perception', dc: 14 },
            nextNodeId: 'caught-wax',
            failNodeId: 'smooth-steal',
            trustDelta: 1,
          },
          {
            id: 'draw-steel',
            label: 'Kick the bench aside and draw steel to seize the courier tube by force.',
            nextNodeId: 'slight-end',
            tensionDelta: 3,
          },
        ],
      },
      'pro-pivot': {
        id: 'pro-pivot',
        narration:
          'Petre’s folksy campfire warmth vanishes in a single blink, replaced by razor-sharp black-market respect. He slides the tube cleanly back out with his toe.',
        npcDialogue:
          '"Now we’re talking business instead of theater. Vasili paid forty gold for sightings of a red-haired noblewoman and fresh outlanders. Eighty gold—or one secret worth more—buys you the exact dead-drop cellar where his courier collects."',
        choices: [
          {
            id: 'buy-route',
            label: 'Strike a clean business bargain for Vasili’s dead-drop cellar location.',
            nextNodeId: 'boon-end',
            grantItem: 'Vasili von Holtz Dead-Drop Location',
          },
        ],
      },
      'caught-wax': {
        id: 'caught-wax',
        narration:
          'You smoothly intercept his palm before his warm beeswax touches your pack’s chest key, holding his gaze evenly. Raunie Magda chuckles softly from the wagon stair.',
        npcDialogue:
          '"Fair catch, traveler. Since you’re not easy marks, let’s skip the charity wine: Vasili von Holtz’s rider collects mail behind Vallaki’s stockyard at midnight. Worth fifty silver to you?"',
        choices: [
          {
            id: 'accept-info',
            label: 'Pay fifty silver cleanly and keep your own keys uncopied.',
            nextNodeId: 'boon-end',
            trustDelta: 1,
            grantItem: 'Vasili Courier Schedule (Stockyard, Midnight)',
          },
        ],
      },
      'smooth-steal': {
        id: 'smooth-steal',
        narration:
          'You see only a charming host topping off your cup—never noticing the faint warm beeswax sheen left on your pack’s padlock while the tube vanishes cleanly under a saddle blanket.',
        npcDialogue:
          '"Safe roads to Vallaki, friends. May every door open easily for you."',
        choices: [
          {
            id: 'leave-wary',
            label: 'Finish the wine and depart knowing only Vasili’s name.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Two alchemical smoke-sticks crack simultaneously under the bench, flooding the clearing in slate haze as spring-blades snap open in the dark.',
        npcDialogue:
          '"Steel inside hospitality? Amateur mistake!"',
        ending: {
          outcome: 'slight',
          title: 'Smoke-Sticks & Blades (Level 2 Breach)',
          rewardSummary: 'Corvara vanish into smoke with the tube and leave a clipped black-feather warning for neighboring camps.',
          suggestedSignal: 'red2',
          noteLogEntry: 'Mini-RPG (Wax Seal of Vasili): Drew steel over the courier tube; Petre escaped in smoke (Red Lv 2).',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'You leave with Vasili von Holtz’s name echoing in your head—and a nagging sense that Captain Petre learned twice as much from you over stew.',
        ending: {
          outcome: 'guarded',
          title: 'Name Spotted, Keys Possibly Copied',
          rewardSummary: 'Spotted Vasili von Holtz’s wax seal, though Petre retained the upper hand.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Wax Seal of Vasili): Glimpsed Vasili’s seal; Petre may have lifted a beeswax key impression.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Petre taps two fingers to his brow in crisp professional salute—no false smiles, just clean broker-to-broker respect.',
        ending: {
          outcome: 'boon',
          title: 'Black-Market Leverage Acquired',
          rewardSummary: 'Secured Vasili von Holtz’s Vallaki dead-drop route and earned professional Corvara standing.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Wax Seal of Vasili): Dropped the theater with Petre; bought Vasili’s Vallaki courier dead-drop.',
        },
      },
    },
  },

  // 11. CANJAR — FINISHING THE WIZARD'S SENTENCE
  'canjar-caster': {
    interactionId: 'canjar-caster',
    npcId: 'canjar-tibor',
    location: 'Unpainted Silver-Gray Canjar Clearing',
    openingGoal: 'Respond to Tibor Canjar correcting a spell gesture you have not even cast yet today.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Without turning his head from the fog, Tibor Canjar raises two fingers and gently tilts your left wrist half an inch downward—correcting the exact somatic flourish of a spell you have not even prepared yet.',
        npcDialogue:
          '"Drop your left wrist half an inch when the vampire’s mirror shatters—otherwise the backlash takes your eye. You don’t need to ask how I know."',
        dmHint: 'Pure Manusa open-slot precognition. Humble curiosity earns a genuine tactical edge for Castle Ravenloft.',
        choices: [
          {
            id: 'practice-tilt',
            label: 'Mirror his subtle wrist adjustment silently and ask what else the reflection shows.',
            nextNodeId: 'mirror-edge',
            trustDelta: 1,
          },
          {
            id: 'analyze-weave',
            label: 'Trace the arcane geometry of his adjustment to see why it deflects reflective backlash.',
            skillCheck: { skill: 'Arcana', dc: 14 },
            nextNodeId: 'arcane-insight',
            failNodeId: 'guarded-tibor',
            trustDelta: 1,
          },
          {
            id: 'cast-detect',
            label: 'Snap off Detect Magic or a defensive cantrip right in his face to test him.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'mirror-edge': {
        id: 'mirror-edge',
        narration:
          'Pale light glimmers faintly behind Tibor’s half-squinted eyelids. He nods once—barely perceptible.',
        npcDialogue:
          '"Keeping you alive keeps a brass door wedged open three winters from now. Remember this too: inside the high hall, never open with fire. Wait until the shadow steps off the carpet."',
        choices: [
          {
            id: 'remember-lesson',
            label: 'Bow quietly and commit both tactical warnings to memory.',
            nextNodeId: 'boon-end',
            grantItem: 'Canjar Foresight Edge (Advantage on 1 Save vs Spell Backlash/Illusion)',
          },
        ],
      },
      'arcane-insight': {
        id: 'arcane-insight',
        narration:
          'The geometry clicks instantaneously—redirecting reflected force off-axis saves both your focus and your slot. Tibor’s lips curve in a razor-thin nod.',
        npcDialogue:
          '"Quick mind. Keep one slot unshaped before you climb the castle bridge—sometimes the best spell is the one you waited until yesterday to choose."',
        choices: [
          {
            id: 'accept-tip',
            label: 'Thank him without prying into the unpainted wagons.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Canjar Open-Slot Discipline (1x Tactical Reroll on Counterspell/Dispel)',
          },
        ],
      },
      'guarded-tibor': {
        id: 'guarded-tibor',
        narration:
          'The somatic math slips past you like mist through fingers. Tibor folds his hands back inside his twilight sleeves.',
        npcDialogue:
          '"You will understand when the glass breaks. Until then, practice the tilt."',
        choices: [
          {
            id: 'nod-exit',
            label: 'Thank him for the cryptic tip and step back.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Before your final syllable leaves your throat, Tibor exhales one quiet word—snuffing your spell dead with a Counterspell he left open yesterday. His silhouette blurs toward translucent Wraithform.',
        npcDialogue:
          '"I told you it wastes both our evenings. Keep your hands open around Manusa wagons."',
        ending: {
          outcome: 'slight',
          title: 'Countered Before Casting (Level 1 Slight)',
          rewardSummary: 'Canjar phase partially into Wraithform and end all arcane counsel immediately.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Finishing Wizard’s Sentence): Cast a spell at Tibor; effortlessly countered.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Tibor turns calmly back toward the silent, childless wagons, leaving you staring at your own left wrist.',
        ending: {
          outcome: 'guarded',
          title: 'Cryptic Warning Noted',
          rewardSummary: 'Received the basic wrist-tilt warning for Castle Ravenloft without deeper insight.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Finishing Wizard’s Sentence): Tibor warned about mirror backlash but stayed aloof.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Tibor steps back into a drift of silver mist—already finished with a conversation he remembers from tomorrow.',
        ending: {
          outcome: 'boon',
          title: 'Precognitive Tactical Edge',
          rewardSummary: 'Gained a one-use Castle Ravenloft arcane foresight edge (advantage on a backlash save or Counterspell check).',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Finishing Wizard’s Sentence): Earned Tibor’s respect; gained Canjar foresight tactical edge.',
        },
      },
    },
  },

  // 12. CANJAR — THE ECHO OF MORDENT'S MACHINE
  'canjar-azalin': {
    interactionId: 'canjar-azalin',
    npcId: 'canjar-olena',
    location: 'Twilight Rim of the Canjar Encampment',
    openingGoal: 'Follow Raunie Olena’s deep-lore breadcrumb linking Barovia’s Mists to 579 BC Mordent and the Apparatus.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Raunie Olena draws a warm thumb-sized shard of smoked glass from her indigo silk sleeve. Faint blue static hums across its bevel, making the hairs on your wrist lift.',
        npcDialogue:
          '"Did the lich’s student ever tell you why the walls of this valley hiss when machines try to break them? Five seventy-nine in Mordent—two stubborn men pulled the sky apart and only stitched the cage tighter."',
        dmHint: 'Points back to Azalin Rex, Strahd, and the Apparatus. Asking wisely reveals a 300-year butterfly nudge.',
        choices: [
          {
            id: 'recall-lore',
            label: 'Piece together the reference to Azalin Rex, Mordent, and Strahd’s bitter alliance.',
            skillCheck: { skill: 'History', dc: 14 },
            nextNodeId: 'apparatus-truth',
            failNodeId: 'listen-humble',
            trustDelta: 1,
          },
          {
            id: 'ask-nudge',
            label: 'Ask quietly why she is showing this shard to you tonight—what tiny errand does she want?',
            nextNodeId: 'butterfly-nudge',
            trustDelta: 1,
          },
          {
            id: 'snatch-shard',
            label: 'Reach straight for the humming glass shard to inspect its enchantment yourself.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'apparatus-truth': {
        id: 'apparatus-truth',
        narration:
          'As you name the Apparatus and the wizard-king who tried to escape Strahd’s grasp, Olena’s glossy jet-black hair stirs in windless air.',
        npcDialogue:
          '"You know more than fresh blood usually carries. Remember the lesson: brute machines only split a soul in half. If you seek to slip Barovia’s leash, break the pact—not the glass."',
        choices: [
          {
            id: 'accept-nudge-1',
            label: 'Accept her small cold brass key to drop down the fourth dry well past Vallaki.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Olena’s Cold Brass Butterfly-Nudge Key & 579 BC Apparatus Lore',
          },
        ],
      },
      'butterfly-nudge': {
        id: 'butterfly-nudge',
        narration:
          'Olena tucks the glass shard away and places a cold, unremarkable brass key in your palm.',
        npcDialogue:
          '"Drop this down the fourth dry well past Vallaki—do not look inside. It will not save you tomorrow. It will save someone’s grandchild three hundred winters hence, and in return the Mists will step aside for you once."',
        choices: [
          {
            id: 'promise-key',
            label: 'Agree to drop the brass key without looking down the well.',
            nextNodeId: 'boon-end',
            grantItem: 'Cold Brass Key & 1x Safe Mist-Clearing',
          },
        ],
      },
      'listen-humble': {
        id: 'listen-humble',
        narration:
          'The name Mordent rings faintly, though the century escapes you. Olena closes her weathered hand cleanly around the humming shard.',
        npcDialogue:
          '"Then keep your eyes off clockwork miracles in this land. Everything built to cheat the Mists bites its maker."',
        choices: [
          {
            id: 'nod-quiet',
            label: 'Thank her for the warning and step away from the twilight mist.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Your fingers pass straight through translucent slate shadow—Olena shifted cleanly into Wraithform a split-second before you moved.',
        npcDialogue:
          '"Greedy hands break glass, traveler. We are done speaking."',
        ending: {
          outcome: 'slight',
          title: 'Phased Into Shadow (Level 1 Slight)',
          rewardSummary: 'Olena withdraws into Wraithform; Canjar close their camp to the party.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Mordent’s Machine): Reached uninvited for Olena’s Apparatus shard; camp veiled.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'The static hush fades back into ordinary Barovian drizzle, leaving you with a deep-lore breadcrumb pointing straight toward Azalin Rex.',
        ending: {
          outcome: 'guarded',
          title: 'Breadcrumb Planted',
          rewardSummary: 'Learned that Barovia’s Mists resist magical escape machines (579 BC Mordent echo).',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Mordent’s Machine): Heard Olena’s Apparatus breadcrumb; left on neutral terms.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'The cold brass key feels strangely weighty in your pocket—a tiny ripple dropped intentionally into three centuries of fate.',
        ending: {
          outcome: 'boon',
          title: '300-Year Nudge Accepted',
          rewardSummary: 'Unlocked deep 579 BC Mordent/Apparatus lore and earned one promised safe Mist passage from the Canjar.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Mordent’s Machine): Accepted Olena’s brass-key butterfly nudge; gained Apparatus lore & Mist favor.',
        },
      },
    },
  },

  // 13. ZAROVAN — THE CHILDLESS CAMP GUT-PUNCH
  'zarovan-kid-hindsight': {
    interactionId: 'zarovan-kid-hindsight',
    npcId: 'zarovan-vasile',
    location: 'Silent Unpainted Zarovan Clearing',
    openingGoal: 'Survive the chilling realization that Manusa bear zero children—and recognize the "8-year-old kid" from the bend.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Standing among the unpainted silver-gray wagons, a cold hush settles over your chest. There are no rope swings, no cradles, no scuffed child-sized boots anywhere in camp. Across the fire, a gap-toothed ageless elder wearing a familiar oversized wool coat watches you with faintly glowing, half-squinted eyes.',
        npcDialogue:
          '"Looking for little footsteps? Manusa bear no children, traveler. Who did you share your bread with at the bend in the road?"',
        dmHint: 'Hindsight Vault payoff: the "lost 8-year-old" was 400-year-old Vasile Zarovan wearing a Fluid Time age-guise.',
        choices: [
          {
            id: 'recognize-coat',
            label: 'Keep your nerve steady, look at the dirt-caked wool hem, and greet Vasile as an elder.',
            nextNodeId: 'elder-salute',
            trustDelta: 2,
          },
          {
            id: 'check-clock',
            label: 'Glance at the sky and your lantern oil—check how much time actually slipped since the bend.',
            skillCheck: { skill: 'Perception', dc: 14 },
            nextNodeId: 'time-drift',
            failNodeId: 'chilled-silence',
            trustDelta: 1,
          },
          {
            id: 'panic-accuse',
            label: 'Step backward accusingly and demand to know what illusion trick they pulled on the road.',
            nextNodeId: 'slight-end',
            tensionDelta: 2,
          },
        ],
      },
      'elder-salute': {
        id: 'elder-salute',
        narration:
          'Vasile laughs softly—a dry, ageless sound—and for half a blink his silhouette flickers between a barefoot child, a keen-eyed scout, and a bent elder.',
        npcDialogue:
          '"Good spine. You shared dry bread with a stranger in the mud without asking a price. Take bare truth in return: white face, silver flower, red iron, east ridge. Do not wait until dawn slips backward."',
        choices: [
          {
            id: 'accept-bare-nouns',
            label: 'Bow to the 400-year-old scout and commit his four bare nouns to memory.',
            nextNodeId: 'boon-end',
            grantItem: 'Vasile’s Four Bare Nouns & Fluid Time Respect',
          },
        ],
      },
      'time-drift': {
        id: 'time-drift',
        narration:
          'Your stomach drops: the moon has swung to the opposite horizon—yet the steaming tea cup in your hand has not cooled a single degree.',
        npcDialogue:
          '"Sharp eyes. You stepped off Barovia’s clock for ten breaths. When Madam Eva lays her cards, remember that even she cannot see past her own blind bend."',
        choices: [
          {
            id: 'remember-blind-bend',
            label: 'Lock that chilling hint about Madam Eva’s own blind spot away cleanly.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Insight: Zarovan Blind Spot (Eva Cannot Foresee Her Own Future)',
          },
        ],
      },
      'chilled-silence': {
        id: 'chilled-silence',
        narration:
          'The pines look ordinary, yet your shadow seems to point two feet wrong against the firelight. Vasile pulls the oversized coat tighter and offers no further explanation.',
        npcDialogue:
          '"Cold road. Wrong clock. Step toward the raunie’s tent before the tea cools."',
        choices: [
          {
            id: 'move-on',
            label: 'Swallow hard and walk quietly toward the main tent.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'No one argues. Vasile simply blinks—and when you blink back, the fire is cold wet ash, the unpainted wagons are gone, and you are standing two miles back down the Old Svalich Road.',
        npcDialogue:
          '"Loud tongue. Long walk."',
        ending: {
          outcome: 'slight',
          title: 'Shunted Back Down the Road (Level 1 Slight)',
          rewardSummary: 'Vasile unhooks you sharply from the clearing; camp vanishes until you earn calmer footing.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Childless Camp Gut-Punch): Panicked at Vasile’s age-guise; party shunted 2 miles back.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'The uncanny truth hangs over your party all night—never again will you take an innocent face at a Barovian bend for granted.',
        ending: {
          outcome: 'guarded',
          title: 'Uncanny Realization',
          rewardSummary: 'Unlocked the childless Manusa camp reveal; Zarovan remain inscrutable.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Childless Camp Gut-Punch): Realized the milestone kid was a 400-yr-old Zarovan scout.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'Vasile taps a silver coin once against the rim of your hot clay cup, smiling faintly across four unseen centuries.',
        ending: {
          outcome: 'boon',
          title: 'Accepted Across Fluid Time',
          rewardSummary: 'Kept composure through the Fluid Time reveal, earning Vasile’s cryptic bare-noun prophecy and Zarovan blind-spot lore.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Childless Camp Gut-Punch): Greeted Vasile as an elder; learned bare-noun clue & Zarovan blind spot.',
        },
      },
    },
  },

  // 14. ZAROVAN — "SWEET WATER AND LIGHT LAUGHTER"
  'zarovan-jander-elven': {
    interactionId: 'zarovan-jander-elven',
    npcId: 'zarovan-eva',
    location: 'Candlelit Tarokka Table Inside Madam Eva’s Tent',
    openingGoal: 'Respond when Madam Eva bids you farewell with an ancient Elven blessing tied directly to Jander Sunstar.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'As you rise from the Tarokka table, Madam Eva’s hands look suddenly smooth—then deeply gnarled again as she rests them on the deck. Her glossy jet-black hair catches the candlelight beneath her purple silk scarf as she fixes on your Blood Hunter.',
        npcDialogue:
          '"Sweet water and light laughter, traveler. When you find the golden elf tending his flower outside the stone walls, do not ask him what century it is. Ask him who taught him to let go."',
        dmHint: 'Direct Vampire of the Mists nod to Jander Sunstar and Eva’s 470 BC Blood Pact with Strahd.',
        choices: [
          {
            id: 'answer-elven',
            label: 'Answer quietly with the traditional Elven return blessing and ask why Strahd lets her bend his roads.',
            nextNodeId: 'pact-whisper',
            trustDelta: 1,
          },
          {
            id: 'inspect-palm',
            label: 'Glance down at the pale diagonal scar across Madam Eva’s left palm as she gathers the cards.',
            skillCheck: { skill: 'Insight', dc: 15 },
            nextNodeId: 'blood-pact-glimpse',
            failNodeId: 'oracle-mask',
            trustDelta: 1,
          },
          {
            id: 'touch-vardo',
            label: 'Step forward toward her inner curtain to inspect what else sits inside her wagon.',
            nextNodeId: 'slight-end',
            tensionDelta: 3,
          },
        ],
      },
      'pact-whisper': {
        id: 'pact-whisper',
        narration:
          'For one electric instant, the "harmless bent crone" front drops completely. Eva looks at you with the fierce clarity of someone who stood eye-to-eye with Strahd on New Year 470 BC.',
        npcDialogue:
          '"He told me the secrets of his valley, traveler—I told him nothing back. Remember that when the golden elf speaks of old sins: mercy is sharp, and fate hates an unfinished track."',
        choices: [
          {
            id: 'accept-card',
            label: 'Leave the tent carrying her farewell and the single turned Tarokka edge.',
            nextNodeId: 'boon-end',
            grantItem: 'Jander Dialogue Key ("Who Taught Him to Let Go")',
          },
        ],
      },
      'blood-pact-glimpse': {
        id: 'blood-pact-glimpse',
        narration:
          'You catch the old New Year blade-scar across her palm—matching no battle wound, only a deliberate blood oath. Eva smiles faintly without hiding her hand.',
        npcDialogue:
          '"Four seventy. Two palms sliced in winter snow. Tell Jander the road curves still bend for an old friend—and tell yourself to watch every blind corner, even when you think you see the end."',
        choices: [
          {
            id: 'bow-respect',
            label: 'Bow deeply and step out into the mist while your teacup still steams.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: '470 BC Blood Pact Clue & Jander Safe-Word',
          },
        ],
      },
      'oracle-mask': {
        id: 'oracle-mask',
        narration:
          'Her sleeves fall neatly over her wrists, and the frail crone persona settles back into place like an old shawl.',
        npcDialogue:
          '"The cards have spoken enough for one evening, child. Walk out before your lantern gutters."',
        choices: [
          {
            id: 'exit-tent',
            label: 'Thank Madam Eva and step back into the pines.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Sava Zarovan’s silvered sabre whispers half an inch from its scabbard outside, and the candlelight snaps blue-cold. The Tarokka deck flips face-down on its own.',
        npcDialogue:
          '"Not even my own blood crosses the raunie’s curtain uninvited. Leave my tent."',
        ending: {
          outcome: 'slight',
          title: 'Raunie’s Boundary Breached (Level 2 Breach)',
          rewardSummary: 'Reading terminated instantly; Eva withholds deeper aid and Zarovan sentinels escort you out.',
          suggestedSignal: 'red2',
          noteLogEntry: 'Mini-RPG (Sweet Water & Light Laughter): Tried to peek past Eva’s inner curtain (Red Lv 2).',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'You step outside with the ancient Elven blessing lingering in your ears—knowing it will unlock something huge when you meet Jander outside Castle Ravenloft.',
        ending: {
          outcome: 'guarded',
          title: 'Elven Blessing Carried Forward',
          rewardSummary: 'Received Madam Eva’s Jander greeting cue; her 470 BC pact remains veiled.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Sweet Water & Light Laughter): Received Eva’s Elven cue for Jander Sunstar.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'When you lift the tent flap, the night air smells faintly of crushed white blossoms—and your fate-threads hum cleanly on the track.',
        ending: {
          outcome: 'boon',
          title: 'Bound to the Deeper Track',
          rewardSummary: 'Unlocked both Jander’s key dialogue prompt and direct canon insight into Madam Eva’s 470 BC Blood Pact with Strahd.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Sweet Water & Light Laughter): Uncovered Eva’s 470 BC Blood Pact hint & Jander dialogue key.',
        },
      },
    },
  },

  // 15. MORTU — THE COST OF BEING CURED
  'mortu-cyrilla-story': {
    interactionId: 'mortu-cyrilla-story',
    npcId: 'mortu-anica',
    location: 'Rain-Slicked Cobblestone Alley Outside the Tavern',
    openingGoal: 'Walk alongside Anica as she paces off her Static Burn fever and hear the brutal truth of tribal pruning.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Ten steps to the damp stone wall, ten steps back. Anica tugs her faded dove-gray wool collar aside just long enough to show faint fading red fever scars along her collarbone.',
        npcDialogue:
          '"I killed the werewolf. The priest cured my blood clean. My tribe still pruned my name off the tree—and then the stillness burned the moon right out of my head. Keep walking beside me while we talk."',
        dmHint: 'Walking alongside her eases her Static Burn panic. Confusing Mortu with cursed Darklings shuts her down instantly.',
        choices: [
          {
            id: 'pace-with-her',
            label: 'Match her ten-step alley pace calmly and ask how you can help without shaming her.',
            nextNodeId: 'ally-trust',
            trustDelta: 2,
          },
          {
            id: 'tend-fever',
            label: 'Check the fading collar rash—confirm it is mundane Static Burn exhaustion, not a curse.',
            skillCheck: { skill: 'Medicine', dc: 12 },
            nextNodeId: 'burn-insight',
            failNodeId: 'defensive-anica',
            trustDelta: 1,
          },
          {
            id: 'call-darkling',
            label: 'Step back warily and ask if she was branded a Darkling for murdering kin.',
            nextNodeId: 'slight-end',
            tensionDelta: 3,
          },
        ],
      },
      'ally-trust': {
        id: 'ally-trust',
        narration:
          'Her breathing eases as you walk shoulder-to-shoulder through the drizzle instead of making her sit still. She pulls a crumpled twine-and-feather bundle from her sleeve.',
        npcDialogue:
          '"First giorgio who actually listened. Here—this is a Corvara road paatern. Three knots means they think your party carries castle gold. Flip the bottom feather west and they’ll hunt the wrong road."',
        choices: [
          {
            id: 'take-paatern',
            label: 'Take the decoded road paatern and promise to keep her whereabouts hidden from Barovian mobs.',
            nextNodeId: 'boon-end',
            grantItem: 'Decoded Corvara Ambush Paatern',
          },
        ],
      },
      'burn-insight': {
        id: 'burn-insight',
        narration:
          'Zero necrotic rot, zero lycanthropy—just the terrifying physiological wreckage of a creature torn from nomadic Mist-blood and forced to think like a settled human.',
        npcDialogue:
          '"See? No monster—just hollowed out. Since you’ve got healer’s eyes instead of pitchforks, listen: never let a Corvara take your boots off near the fire, and never offer gold for an Equaar bone carving."',
        choices: [
          {
            id: 'thank-anica',
            label: 'Offer her a dry cloak-clasp and thank her for the Vistani road rules.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Insider Vistani Road-Law Cheat Sheet (Advantage on Etiquette)',
          },
        ],
      },
      'defensive-anica': {
        id: 'defensive-anica',
        narration:
          'Anica jerks her collar back up, fever sweat beading along her temple as she stops pacing for too long.',
        npcDialogue:
          '"Don’t stare at it like a tavern curiosity. Either walk or leave me alone."',
        choices: [
          {
            id: 'apologize-walk',
            label: 'Step back respectfully and wish her safer roads.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Anica’s eyes blaze with raw, wounded fury. She snaps her collar shut and vanishes rapidly down the fog-choked side lane.',
        npcDialogue:
          '"I am Mortu, not a blackened Darkling! Keep your boots moving before I leave you to the Corvara!"',
        ending: {
          outcome: 'slight',
          title: 'Bitter Severance (Level 1 Slight)',
          rewardSummary: 'Anica cuts off all contact and withholds her decoded Corvara ambush warning.',
          suggestedSignal: 'red1',
          noteLogEntry: 'Mini-RPG (Cost of Being Cured): Confused Anica with a Darkling; she bolted into the fog.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'She resumes her restless ten-step patrol against the wet stones, leaving you with a chilling realization of what Static Burn really costs.',
        ending: {
          outcome: 'guarded',
          title: 'Haunted Understanding',
          rewardSummary: 'Learned the horror of Static Burn and tribal pruning; Anica remains wary.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Cost of Being Cured): Learned about Static Burn from Anica; parted warily.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'For the first time in weeks, Anica pauses without flinching at the silver edge of the clouds—knowing she has at least one honest ally in town.',
        ending: {
          outcome: 'boon',
          title: 'Bitter Ally Won',
          rewardSummary: 'Earned Anica’s trust, a decoded Corvara ambush paatern, and insider Vistani camp etiquette warnings.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Cost of Being Cured): Walked alongside Anica; gained decoded Corvara paatern & ally.',
        },
      },
    },
  },

  // 16. MORTU — THE SWAMP BARGAIN
  'mortu-hag-temptation': {
    interactionId: 'mortu-hag-temptation',
    npcId: 'mortu-gavril',
    location: 'Rainwater-Puddled Back Lane at Midnight',
    openingGoal: 'Intervene before the desperate Mortu exile accepts a monkey’s-paw bargain from one of the three Coven Hags.',
    startNodeId: 'start',
    nodes: {
      start: {
        id: 'start',
        narration:
          'Gavril’s reflection in the rainwater puddle lags half a heartbeat behind his trembling hand as he holds up a knotted marsh-twine token smelling of burnt sugar and bog rot.',
        npcDialogue:
          '"Yes—no, wait, you haven’t asked yet. One of the three swamp sisters promised to stitch my moon-sense back clean. All she wants is one jet-black hair from Madam Eva’s shawl—or a hearth-secret from Old Bonegrinder. I know it’s a trap. Tell me why I shouldn’t take it anyway."',
        dmHint: 'Bridges the Mortu exile straight into the three Coven Hags’ larger scheme. Persuading Gavril earns both an ally and hag intel.',
        choices: [
          {
            id: 'persuade-honest',
            label: 'Speak plainly: "Handing a hag a strand of Madam Eva’s hair won’t give you the moon back—it will put you on a leash worse than Static Burn."',
            skillCheck: { skill: 'Persuasion', dc: 13 },
            nextNodeId: 'broken-token',
            failNodeId: 'hesitant-exile',
            trustDelta: 2,
          },
          {
            id: 'offer-alternative',
            label: 'Offer to confront the hags yourselves—if he tells you which sister sent the marsh-twine token.',
            nextNodeId: 'hag-scheme',
            trustDelta: 1,
          },
          {
            id: 'threaten-expose',
            label: 'Threaten to report his hag bargain straight to the Zarovan sentinels if he doesn’t hand over the token.',
            nextNodeId: 'slight-end',
            tensionDelta: 3,
          },
        ],
      },
      'broken-token': {
        id: 'broken-token',
        narration:
          'Gavril stares down at his lagging reflection in the puddle, then slowly snaps the sticky marsh-twine token in half and drops it into the gutter.',
        npcDialogue:
          '"You’re right. Better hollowed out than owned. Take what I learned watching her drop-tree: the sister who sent this is bargaining behind the other two hags’ backs. She fears Madam Eva’s road-bends more than she fears Strahd."',
        choices: [
          {
            id: 'seal-alliance',
            label: 'Promise to remember his name when you break the coven’s hold.',
            nextNodeId: 'boon-end',
            grantItem: 'Coven Hag Secret-Bargain Proof & Zarovan Road-Bend Shortcut',
          },
        ],
      },
      'hag-scheme': {
        id: 'hag-scheme',
        narration:
          'Gavril winces from a sudden temporal headache, then exhales with fierce relief.',
        npcDialogue:
          '"You’re actually crazy enough to hunt all three? Then listen—the middle sister meets informants by the forked dead willow south of the mill when the moon thins. Use that to split them apart, and I’ll guide you past Madam Eva’s blind bend."',
        choices: [
          {
            id: 'accept-intel',
            label: 'Take his cracked backward-spinning compass as a sign of truce.',
            nextNodeId: 'boon-end',
            trustDelta: 2,
            grantItem: 'Hag Meeting Spot (Forked Willow) & Gavril’s Road-Bend Guide',
          },
        ],
      },
      'hesitant-exile': {
        id: 'hesitant-exile',
        narration:
          'Gavril’s fingers clench white around the burnt-sugar twine, torn between terror and unbearable grief for the moon.',
        npcDialogue:
          '"Easy for someone who never felt the silver sky go deaf. Give me until tomorrow’s fog to decide."',
        choices: [
          {
            id: 'leave-open',
            label: 'Leave him with your word that you will return before he meets the hag.',
            nextNodeId: 'guarded-end',
          },
        ],
      },
      'slight-end': {
        id: 'slight-end',
        narration:
          'Gavril’s silhouette stutters half a pace sideways out of phase with your reach. His eyes go ice-hollow.',
        npcDialogue:
          '"Threaten a dead man with his own cousins? Then I’ll trade YOUR names to the sisters first!"',
        ending: {
          outcome: 'slight',
          title: 'Driven Straight to the Hags (Level 2 Breach)',
          rewardSummary: 'Gavril flees in desperation and warns the Coven Hags that the party is hunting them.',
          suggestedSignal: 'red2',
          noteLogEntry: 'Mini-RPG (Swamp Bargain): Threatened to expose Gavril; he bolted toward the Coven Hags.',
        },
      },
      'guarded-end': {
        id: 'guarded-end',
        narration:
          'Gavril slips back into the alley mist, still clutching the swamp-twine token—the clock is ticking before the coven claims another desperate soul.',
        ending: {
          outcome: 'guarded',
          title: 'Decision Delayed Until Dusk',
          rewardSummary: 'Confirmed the Coven Hags are trying to harvest Madam Eva’s hair; Gavril remains undecided.',
          suggestedSignal: 'yellow',
          noteLogEntry: 'Mini-RPG (Swamp Bargain): Gavril hesitated on the hag bargain; party has until dusk to intervene.',
        },
      },
      'boon-end': {
        id: 'boon-end',
        narration:
          'For once, Gavril’s reflection in the rainwater catches up to his real hand—steady, unbroken, and firmly on your side.',
        ending: {
          outcome: 'boon',
          title: 'Hag Trap Broken & Secret Leveraged',
          rewardSummary: 'Stopped the Mortu from serving the Coven Hags, uncovering a secret sister’s meeting spot and a Zarovan road-bend clue.',
          suggestedSignal: 'green',
          noteLogEntry: 'Mini-RPG (Swamp Bargain): Talked Gavril out of the hag bargain; learned rogue sister’s willow drop-spot.',
        },
      },
    },
  },
};
