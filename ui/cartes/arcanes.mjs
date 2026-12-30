/* Les 22 Arcanes majeurs : carte, pouvoir et Vibrations, extraits de fh-phb/docs/destiny/destiny-data.js.
   Écrit par outils/fabrique.py : ne pas retoucher à la main. */
export default {
 "0": {
  "n": "0",
  "name": "The Fool",
  "ability": "Dexterity",
  "impact": 2,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, you may roll 2 Destiny dice at once, take the total of both as a bonus, and pay only the price of the highest."
  },
  "theme": "The Fool sets out with a light bag and no map. It is the card of first steps, open roads and trust in luck. Everything is still possible because nothing has been decided. Its gift is freedom from fear and habit. Its danger is the cliff nobody bothered to mention.",
  "vib": [
   {
    "vp": 1,
    "name": "Fool's Step",
    "effect": "reroll one failed ability check; take the new roll",
    "c": {
     "time": "Reaction",
     "range": "Self",
     "duration": "Until used",
     "text": "Reroll one failed ability check; take the new roll."
    }
   },
   {
    "vp": 2,
    "name": "Tumbler's Grace",
    "effect": "1 min: advantage on DEX saves and you ignore falling damage from 20 ft or less",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "Advantage on DEX saves and you ignore falling damage from 20 ft or less."
    }
   },
   {
    "vp": 3,
    "name": "Vagabond's Stride",
    "effect": "1 h: +10 ft speed and spider climb",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "+10 ft speed and spider climb."
    }
   },
   {
    "vp": 4,
    "name": "Leap of Faith",
    "effect": "Blink",
    "c": {
     "spell": "Blink",
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "Roll 1d6 at the end of each of your turns for the duration. On a roll of 4–6, you vanish from your current plane of existence and appear in the Ethereal Plane (the spell ends instantly if you are already on that plane). While on the Ethereal Plane, you can perceive the plane you left, which is cast in shades of gray, but you can’t see anything there more than 60 feet away. You can affect and be affected only by other creatures on the Ethereal Plane, and creatures on the other plane can’t perceive you unless they have a special ability that lets them perceive things on the Ethereal Plane.\n\nYou return to the other plane at the start of your next turn and when the spell ends if you are on the Ethereal Plane. You return to an unoccupied space of your choice that you can see within 10 feet of the space you left. If no unoccupied space is available within that range, you appear in the nearest unoccupied space."
    }
   },
   {
    "vp": 5,
    "name": "Unbound Road",
    "effect": "Freedom of Movement",
    "c": {
     "spell": "Freedom of Movement",
     "time": "Action",
     "range": "Touch",
     "duration": "1 hour",
     "text": "You touch a willing creature. For the duration, the target’s movement is unaffected by Difficult Terrain, and spells and other magical effects can\n\nneither reduce the target’s Speed nor cause the target to have the Paralyzed or Restrained conditions. The target also has a Swim Speed equal to its Speed.\n\nIn addition, the target can spend 5 feet of movement to automatically escape from nonmagical restraints, such as manacles or a creature imposing the Grappled condition on it.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 4."
    }
   },
   {
    "vp": 6,
    "name": "Step Beyond",
    "effect": "Passwall",
    "c": {
     "spell": "Passwall",
     "time": "Action",
     "range": "30 feet",
     "duration": "1 hour",
     "text": "A passage appears at a point that you can see on a wooden, plaster, or stone surface (such as a wall, ceiling, or floor) within range and lasts for the duration. You choose the opening’s dimensions: up to 5 feet wide, 8 feet tall, and 20 feet deep. The passage creates no instability in a structure surrounding it.\n\nWhen the opening disappears, any creatures or objects still in the passage created by the spell are safely ejected to an unoccupied space nearest to the surface on which you cast the spell."
    }
   }
  ]
 },
 "I": {
  "n": "I",
  "name": "The Magician",
  "ability": "Intelligence",
  "impact": 1,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, adjust the size of a Destiny die of a willing creature (d4 into d12 or vice-versa)."
  },
  "theme": "The Magician turns an idea into a fact. Every tool is on the table, and will is what sets them moving. It is the card of skill, invention and the first deliberate act. Its gift is making much out of little. Its danger is the trick that ends up fooling its author.",
  "vib": [
   {
    "vp": 1,
    "name": "Sleight of Will",
    "effect": "one Prestidigitation effect, lasting up to 1 hour",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "One Prestidigitation effect, lasting up to 1 hour."
    }
   },
   {
    "vp": 2,
    "name": "Tool of Will",
    "effect": "1 h: a weapon you touch is a +1 weapon",
    "c": {
     "time": "Action",
     "range": "Touch",
     "duration": "1 hour",
     "text": "A weapon you touch is a +1 weapon."
    }
   },
   {
    "vp": 3,
    "name": "Threefold Hand",
    "effect": "1 min: a spectral hand manipulates at 30 ft and can strike as a bonus action, 1d6 force",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "A spectral hand manipulates at 30 ft and can strike as a bonus action, 1d6 force."
    }
   },
   {
    "vp": 4,
    "name": "Will into Form",
    "effect": "Major Image",
    "c": {
     "spell": "Major Image",
     "time": "Action",
     "range": "120 feet",
     "duration": "Concentration, up to 10 minutes",
     "text": "You create the image of an object, a creature, or some other visible phenomenon that is no larger\n\nthan a 20-foot Cube. The image appears at a spot that you can see within range and lasts for the duration. It seems real, including sounds, smells, and temperature appropriate to the thing depicted, but it can’t deal damage or cause conditions.\n\nIf you are within range of the illusion, you can take a Magic action to cause the image to move to any other spot within range. As the image changes location, you can alter its appearance so that its movements appear natural for the image. For example, if you create an image of a creature and move it, you can alter the image so that it appears to be walking. Similarly, you can cause the illusion to make different sounds at different times, even making it carry on a conversation, for example.\n\nPhysical interaction with the image reveals it to be an illusion, for things can pass through it. A creature that takes a Study action to examine the image can determine that it is an illusion with a successful Intelligence (Investigation) check against your spell save DC. If a creature discerns the illusion for what it is, the creature can see through the image, and its other sensory qualities become faint to the creature.\n\nUsing a Higher-Level Spell Slot. The spell lasts until dispelled, without requiring Concentration, if cast with a level 4+ spell slot."
    }
   },
   {
    "vp": 5,
    "name": "Master's Fabrication",
    "effect": "Fabricate",
    "c": {
     "spell": "Fabricate",
     "time": "10 minutes",
     "range": "120 feet",
     "duration": "Instantaneous",
     "text": "You convert raw materials into products of the same material. For example, you can fabricate a wooden bridge from a clump of trees, a rope from a patch of hemp, or clothes from flax or wool.\n\nChoose raw materials that you can see within range. You can fabricate a Large or smaller object (contained within a 10-foot Cube or eight connected 5-foot Cubes) given a sufficient quantity of material. If you’re working with metal, stone, or another mineral substance, however, the fabricated object can be no larger than Medium (contained within a 5-foot Cube). The quality of any fabricated objects is based on the quality of the raw materials.\n\nCreatures and magic items can’t be created by this spell. You also can’t use it to create items that require a high degree of skill—such as weapons and armor—unless you have proficiency with the type of Artisan’s Tools used to craft such objects."
    }
   },
   {
    "vp": 6,
    "name": "Reality's Apprentice",
    "effect": "Creation",
    "c": {
     "spell": "Creation",
     "time": "1 minute",
     "range": "30 feet",
     "duration": "Special",
     "text": "You pull wisps of shadow material from the Shadowfell to create an object within range. It is either an object of vegetable matter (soft goods, rope, wood, and the like) or mineral matter (stone, crystal, metal, and the like). The object must be no larger than a 5-foot Cube, and the object must be of a form and material that you have seen.\n\nThe spell’s duration depends on the object’s material, as shown in the Materials table. If the object is composed of multiple materials, use the shortest duration. Using any object created by this spell as another spell’s Material component causes the other spell to fail.\n\nMaterials\n\nMaterial Duration\n\nVegetable matter 24 hours\n\nStone or crystal 12 hours\n\nPrecious metals 1 hour\n\nGems 10 minutes\n\nAdamantine or mithral 1 minute\n\nUsing a Higher-Level Spell Slot. The Cube increases by 5 feet for each spell slot level above 5."
    }
   }
  ]
 },
 "II": {
  "n": "II",
  "name": "The High Priestess",
  "ability": "Wisdom",
  "impact": 1,
  "power": {
   "kind": "Stored roll",
   "mode": "log",
   "text": "Roll a Destiny die in secret and store it; you may use the result before the end of the next long rest."
  },
  "theme": "The High Priestess knows, and says nothing. She guards the door between what is seen and what is sensed. It is the card of secrets, dreams and patient study. Its gift is an intuition that arrives before the proof. Its danger is a silence kept too long.",
  "vib": [
   {
    "vp": 1,
    "name": "Inner Whisper",
    "effect": "advantage on one Intelligence or Wisdom check to recall or uncover lore",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Intelligence or Wisdom check to recall or uncover lore."
    }
   },
   {
    "vp": 2,
    "name": "Third Eye",
    "effect": "1 h: tremorsense 30 ft",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "Tremorsense 30 ft."
    }
   },
   {
    "vp": 3,
    "name": "Moonlit Augury",
    "effect": "Augury",
    "c": {
     "spell": "Augury",
     "time": "1 minute or Ritual",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "You receive an omen from an otherworldly entity about the results of a course of action that you plan to take within the next 30 minutes. The GM chooses the omen from the Omens table.\n\nOmens\n\nOmen For Results That Will Be …\n\nWeal Good\n\nWoe Bad\n\nWeal and woe Good and bad\n\nIndifference Neither good nor bad\n\nThe spell doesn’t account for circumstances, such as other spells, that might change the results.\n\nIf you cast the spell more than once before finishing a Long Rest, there is a cumulative 25 percent chance for each casting after the first that you get no answer."
    }
   },
   {
    "vp": 4,
    "name": "Read the Unseen",
    "effect": "10 min: blindsight 30 ft",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "10 minutes",
     "text": "Blindsight 30 ft."
    }
   },
   {
    "vp": 5,
    "name": "Pierce the Veil",
    "effect": "Divination",
    "c": {
     "spell": "Divination",
     "time": "Action or Ritual",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "This spell puts you in contact with a god or a god’s servants. You ask one question about a specific goal, event, or activity to occur within 7 days. The GM offers a truthful reply, which might be a short phrase or cryptic rhyme. The spell doesn’t account for circumstances that might change the answer, such as the casting of other spells.\n\nIf you cast the spell more than once before finishing a Long Rest, there is a cumulative 25 percent chance for each casting after the first that you get no answer."
    }
   },
   {
    "vp": 6,
    "name": "The Silent Oracle",
    "effect": "Legend Lore",
    "c": {
     "spell": "Legend Lore",
     "time": "10 minutes",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "Name or describe a famous person, place, or object. The spell brings to your mind a brief summary of the significant lore about that famous thing, as described by the GM.\n\nThe lore might consist of important details, amusing revelations, or even secret lore that has never been widely known. The more information you already know about the thing, the more precise and detailed the information you receive is. That information is accurate but might be couched in figurative language or poetry, as determined by the GM.\n\nIf the famous thing you chose isn’t actually famous, you hear sad musical notes played on a trombone, and the spell fails."
    }
   }
  ]
 },
 "III": {
  "n": "III",
  "name": "The Empress",
  "ability": "Constitution",
  "impact": 2,
  "power": {
   "kind": "Passive",
   "mode": "auto",
   "text": "Recover an additional Destiny Point after a long rest if you have 2 or less."
  },
  "theme": "The Empress makes things grow: children, crops, friendships, works of art. It is the card of abundance and of care freely given. Whatever she tends becomes stronger. Its gift is a generosity that feeds everyone around it. Its danger is a love that smothers.",
  "vib": [
   {
    "vp": 1,
    "name": "Nurturing Touch",
    "effect": "touch: a creature regains 1d4+1 HP",
    "c": {
     "time": "Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "A creature regains 1d4+1 HP."
    }
   },
   {
    "vp": 2,
    "name": "Mother's Mending",
    "effect": "Cure Wounds",
    "c": {
     "spell": "Cure Wounds",
     "time": "Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "A creature you touch regains a number of Hit Points equal to 2d8 plus your spellcasting ability modifier.\n\nUsing a Higher-Level Spell Slot. The healing increases by 2d8 for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Bountiful Aid",
    "effect": "Aid",
    "c": {
     "spell": "Aid",
     "time": "Action",
     "range": "30 feet",
     "duration": "8 hours",
     "text": "Choose up to three creatures within range. Each target’s Hit Point maximum and current Hit Points increase by 5 for the duration.\n\nUsing a Higher-Level Spell Slot. Each target’s Hit Points increase by 5 for each spell slot level above 2."
    }
   },
   {
    "vp": 4,
    "name": "Verdant Embrace",
    "effect": "1 min: allies who start their turn within 10 ft of you regain 1d4 HP",
    "c": {
     "time": "Action",
     "range": "10 feet",
     "duration": "1 minute",
     "text": "Allies who start their turn within 10 ft of you regain 1d4 HP."
    }
   },
   {
    "vp": 5,
    "name": "Blessing of the Evergrowth",
    "effect": "1 min: one creature regains 1d6 HP at the start of each of its turns",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "One creature regains 1d6 HP at the start of each of its turns."
    }
   },
   {
    "vp": 6,
    "name": "The Empress's Garden",
    "effect": "Mass Cure Wounds",
    "c": {
     "spell": "Mass Cure Wounds",
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "A wave of healing energy washes out from a point you can see within range. Choose up to six creatures in a 30-foot-radius Sphere centered on that point. Each target regains Hit Points equal to 5d8 plus your spellcasting ability modifier.\n\nUsing a Higher-Level Spell Slot. The healing increases by 1d8 for each spell slot level above 5."
    }
   }
  ]
 },
 "IV": {
  "n": "IV",
  "name": "The Emperor",
  "ability": "Charisma",
  "impact": 1,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, sacrifice a die to obtain the highest possible bonus non-critical result."
  },
  "theme": "The Emperor builds walls, writes laws and stands behind them. It is the card of authority, structure and protection. Where he rules, people sleep safely and know their place. Its gift is order in the middle of chaos. Its danger is a grip that will not loosen.",
  "vib": [
   {
    "vp": 1,
    "name": "Sovereign Bearing",
    "effect": "advantage on one saving throw",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one saving throw."
    }
   },
   {
    "vp": 2,
    "name": "Imperial Aegis",
    "effect": "Shield of Faith",
    "c": {
     "spell": "Shield of Faith",
     "time": "Bonus Action",
     "range": "60 feet",
     "duration": "Concentration, up to 10 minutes",
     "text": "A shimmering field surrounds a creature of your choice within range, granting it a +2 bonus to AC for the duration."
    }
   },
   {
    "vp": 3,
    "name": "Bond of the Crown",
    "effect": "Warding Bond",
    "c": {
     "spell": "Warding Bond",
     "time": "Action",
     "range": "Touch",
     "duration": "1 hour",
     "text": "You touch another creature that is willing and create a mystic connection between you and the target until the spell ends. While the target is within 60 feet of you, it gains a +1 bonus to AC and saving throws, and it has Resistance to all damage. Also, each time it takes damage, you take the same amount of damage.\n\nThe spell ends if you drop to 0 Hit Points or if you and the target become separated by more than 60 feet. It also ends if the spell is cast again on either of the connected creatures."
    }
   },
   {
    "vp": 4,
    "name": "Imperial Writ",
    "effect": "Dispel Magic",
    "c": {
     "spell": "Dispel Magic",
     "time": "Action",
     "range": "120 feet",
     "duration": "Instantaneous",
     "text": "Choose one creature, object, or magical effect within range. Any ongoing spell of level 3 or lower on the target ends. For each ongoing spell of level 4 or higher on the target, make an ability check using your spellcasting ability (DC 10 plus that spell’s level). On a successful check, the spell ends.\n\nUsing a Higher-Level Spell Slot. You automatically end a spell on the target if the spell’s level is equal to or less than the level of the spell slot you use."
    }
   },
   {
    "vp": 5,
    "name": "Throne's Bulwark",
    "effect": "1 h: resistance to bludgeoning, piercing and slashing",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "Resistance to bludgeoning, piercing and slashing."
    }
   },
   {
    "vp": 6,
    "name": "The Unshaken Throne",
    "effect": "when you or an ally within 30 ft fails a saving throw, it succeeds instead",
    "c": {
     "time": "Reaction",
     "range": "30 feet",
     "duration": "Instantaneous",
     "text": "When you or an ally within 30 ft fails a saving throw, it succeeds instead."
    }
   }
  ]
 },
 "V": {
  "n": "V",
  "name": "The Hierophant",
  "ability": "Wisdom",
  "impact": 2,
  "power": {
   "kind": "Once per short rest",
   "mode": "mark",
   "text": "Once per short rest, as a reaction within 30 feet, you may convert one of your Destiny dice into healing and add it to one individual's short rest dice (+ Constitution bonus), with no cost in Destiny Points."
  },
  "theme": "The Hierophant hands down what others learned long ago. It is the card of faith, rites, teachers and shared belief. He links one person to something older and larger. Its gift is guidance and a place to belong. Its danger is a rule obeyed after its meaning is lost.",
  "vib": [
   {
    "vp": 1,
    "name": "Rite of Guidance",
    "effect": "as Guidance, one use",
    "c": {
     "spell": "Guidance",
     "time": "Action",
     "range": "Touch",
     "duration": "Concentration, up to 1 minute",
     "text": "You touch a willing creature and choose a skill. Until the spell ends, the creature adds 1d4 to any ability check using the chosen skill."
    }
   },
   {
    "vp": 2,
    "name": "Anointed Ward",
    "effect": "1 h: advantage on saving throws against celestials, fiends and undead",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "Advantage on saving throws against celestials, fiends and undead."
    }
   },
   {
    "vp": 3,
    "name": "Congregation's Voice",
    "effect": "up to six creatures add 1d4 to their next d20 test within 10 minutes",
    "c": {
     "time": "Action",
     "range": "30 feet",
     "duration": "Until used",
     "text": "Up to six creatures add 1d4 to their next d20 test within 10 minutes."
    }
   },
   {
    "vp": 4,
    "name": "Choir Unseen",
    "effect": "Spirit Guardians",
    "c": {
     "spell": "Spirit Guardians",
     "time": "Action",
     "range": "Self",
     "duration": "Concentration, up to 10 minutes",
     "text": "Protective spirits flit around you in a 15-foot Emanation for the duration. If you are good or neutral, their spectral form appears angelic or fey (your choice). If you are evil, they appear fiendish.\n\nWhen you cast this spell, you can designate creatures to be unaffected by it. Any other creature’s Speed is halved in the Emanation, and whenever the Emanation enters a creature’s space and whenever a creature enters the Emanation or ends its turn there, the creature must make a Wisdom saving throw. On a failed save, the creature takes 3d8 Radiant damage (if you are good or neutral) or 3d8 Necrotic damage (if you are evil). On a successful save, the creature takes half as much damage. A creature makes this save only once per turn.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 3."
    }
   },
   {
    "vp": 5,
    "name": "Guardian Rite",
    "effect": "Guardian of Faith",
    "c": {
     "spell": "Guardian of Faith",
     "time": "Action",
     "range": "30 feet",
     "duration": "8 hours",
     "text": "A Large spectral guardian appears and hovers for the duration in an unoccupied space that you can see within range. The guardian occupies that space and is invulnerable, and it appears in a form appropriate for your deity or pantheon.\n\nAny enemy that moves to a space within 10 feet of the guardian for the first time on a turn or starts its turn there makes a Dexterity saving throw, taking 20 Radiant damage on a failed save or half as much damage on a successful one. The guardian vanishes when it has dealt a total of 60 damage."
    }
   },
   {
    "vp": 6,
    "name": "Voice of the Divine",
    "effect": "Commune",
    "c": {
     "spell": "Commune",
     "time": "1 minute or Ritual",
     "range": "Self",
     "duration": "1 minute",
     "text": "You contact a deity or a divine proxy and ask up to three questions that can be answered with yes or no. You must ask your questions before the spell ends. You receive a correct answer for each question.\n\nDivine beings aren’t necessarily omniscient, so you might receive “unclear” as an answer if a question pertains to information that lies beyond the deity’s knowledge. In a case where a one-word answer could be misleading or contrary to the deity’s interests, the GM might offer a short phrase as an answer instead.\n\nIf you cast the spell more than once before finishing a Long Rest, there is a cumulative 25 percent chance for each casting after the first that you get no answer."
    }
   }
  ]
 },
 "VI": {
  "n": "VI",
  "name": "The Lovers",
  "ability": "Charisma",
  "impact": 2,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, as a reaction, roll a Destiny die to the benefit of one party member within 30 ft of you, while another (including you) suffers the cost."
  },
  "theme": "The Lovers stand before a choice that will define them. It is the card of bonds, desire and loyalty, and of what they cost. To say yes to one path is to give up another. Its gift is a union stronger than either half. Its danger is refusing to choose at all.",
  "vib": [
   {
    "vp": 1,
    "name": "Heart's Glance",
    "effect": "advantage on one Charisma (Persuasion) check",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Charisma (Persuasion) check."
    }
   },
   {
    "vp": 2,
    "name": "Entwined Hearts",
    "effect": "Charm Person",
    "c": {
     "spell": "Charm Person",
     "time": "Action",
     "range": "30 feet",
     "duration": "1 hour",
     "text": "One Humanoid you can see within range makes a Wisdom saving throw. It does so with Advantage if you or your allies are fighting it. On a failed save, the target has the Charmed condition until the spell ends or until you or your allies damage it. The Charmed creature is Friendly to you. When the spell ends, the target knows it was Charmed by you.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Shared Burden",
    "effect": "1 h: bond two willing creatures — when one takes damage, the other may take half of it instead",
    "c": {
     "time": "Action",
     "range": "30 feet",
     "duration": "1 hour",
     "text": "Bond two willing creatures — when one takes damage, the other may take half of it instead."
    }
   },
   {
    "vp": 4,
    "name": "Whispered Vow",
    "effect": "Sending",
    "c": {
     "spell": "Sending",
     "time": "Action",
     "range": "Unlimited",
     "duration": "Instantaneous",
     "text": "You send a short message of 25 words or fewer to a creature you have met or a creature described to you by someone who has met it. The target hears the message in its mind, recognizes you as the sender if it knows you, and can answer in a like manner immediately. The spell enables targets to understand the meaning of your message.\n\nYou can send the message across any distance and even to other planes of existence, but if the target is on a different plane than you, there is a 5 percent chance that the message doesn’t arrive. You know if the delivery fails.\n\nUpon receiving your message, a creature can block your ability to reach it again with this spell for 8 hours. If you try to send another message during that time, you learn that you are blocked, and the spell fails."
    }
   },
   {
    "vp": 5,
    "name": "Union's Shield",
    "effect": "1 h: bond with one willing creature — while within 5 ft of each other, you both gain +1 AC and advantage on saving throws",
    "c": {
     "time": "Action",
     "range": "5 feet",
     "duration": "1 hour",
     "text": "Bond with one willing creature — while within 5 ft of each other, you both gain +1 AC and advantage on saving throws."
    }
   },
   {
    "vp": 6,
    "name": "Twin Souls",
    "effect": "Telepathic Bond",
    "c": {
     "spell": "Telepathic Bond",
     "time": "Action or Ritual",
     "range": "30 feet",
     "duration": "1 hour",
     "text": "You forge a telepathic link among up to eight willing creatures of your choice within range, psychically linking each creature to all the others for the duration. Creatures that can’t communicate in any languages aren’t affected by this spell.\n\nUntil the spell ends, the targets can communicate telepathically through the bond whether or not they share a language. The communication is possible over any distance, though it can’t extend to other planes of existence."
    }
   }
  ]
 },
 "VII": {
  "n": "VII",
  "name": "The Chariot",
  "ability": "Strength",
  "impact": 1,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, you have advantage on a Destiny die. Choose either the lowest or the highest."
  },
  "theme": "The Chariot wins because it does not stop. Two forces pull in different directions, and one will holds the reins. It is the card of drive, discipline and hard-earned triumph. Its gift is momentum that carries others along. Its danger is running over what mattered.",
  "vib": [
   {
    "vp": 1,
    "name": "Charge Onward",
    "effect": "+10 ft speed for 1 minute",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "+10 ft speed for 1 minute."
    }
   },
   {
    "vp": 2,
    "name": "Jaunt of the Charioteer",
    "effect": "as a bonus action, teleport up to 30 ft to a space you can see",
    "c": {
     "time": "Bonus Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "As a bonus action, teleport up to 30 ft to a space you can see."
    }
   },
   {
    "vp": 3,
    "name": "Trample",
    "effect": "move up to 30 ft in a line; each creature in your path: 3d6 bludgeoning and knocked prone (STR save)",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "Move up to 30 ft in a line; each creature in your path: 3d6 bludgeoning and knocked prone (STR save)."
    }
   },
   {
    "vp": 4,
    "name": "Unstoppable Course",
    "effect": "Haste",
    "c": {
     "spell": "Haste",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "Choose a willing creature that you can see within range. Until the spell ends, the target’s Speed is doubled, it gains a +2 bonus to Armor Class, it has Advantage on Dexterity saving throws, and it gains an additional action on each of its turns. That action can be used to take only the Attack (one attack only), Dash, Disengage, Hide, or Utilize action.\n\nWhen the spell ends, the target is Incapacitated and has a Speed of 0 until the end of its next turn, as a wave of lethargy washes over it."
    }
   },
   {
    "vp": 5,
    "name": "Triumphal Surge",
    "effect": "Dimension Door",
    "c": {
     "spell": "Dimension Door",
     "time": "Action",
     "range": "500 feet",
     "duration": "Instantaneous",
     "text": "You teleport to a location within range. You arrive at exactly the spot desired. It can be a place you can see, one you can visualize, or one you can describe by stating distance and direction, such as “200 feet straight downward” or “300 feet upward to the northwest at a 45-degree angle.”\n\nYou can also teleport one willing creature. The creature must be within 5 feet of you when you teleport, and it teleports to a space within 5 feet of your destination space. If you, the other creature, or both would arrive in a space occupied by a creature or completely filled by one or more objects, you and any creature traveling with you each take 4d6 Force damage, and the teleportation fails."
    }
   },
   {
    "vp": 6,
    "name": "Master of the Field",
    "effect": "Telekinesis",
    "c": {
     "spell": "Telekinesis",
     "time": "Action",
     "range": "60 feet",
     "duration": "Concentration, up to 10 minutes",
     "text": "You gain the ability to move or manipulate creatures or objects by thought. When you cast the spell and as a Magic action on your later turns before the spell ends, you can exert your will on one creature or object that you can see within range, causing the appropriate effect below. You can affect the same target round after round or choose a new one at any time. If you switch targets, the prior target is no longer affected by the spell.\n\nCreature. You can try to move a Huge or smaller creature. The target must succeed on a Strength saving throw, or you move it up to 30 feet in any direction within the spell’s range. Until the end of your next turn, the creature has the Restrained condition, and if you lift it into the air, it is suspended there. It falls at the end of your next turn unless you use this option on it again and it fails the save.\n\nObject. You can try to move a Huge or smaller object. If the object isn’t being worn or carried, you automatically move it up to 30 feet in any direction within the spell’s range. If the object is worn or carried by a creature, that creature must succeed on a Strength saving throw, or you pull the object away and move it up to 30 feet in any direction within the spell’s range.\n\nYou can exert fine control on objects with your telekinetic grip, such as manipulating a simple tool,"
    }
   }
  ]
 },
 "VIII": {
  "n": "VIII",
  "name": "Strength",
  "ability": "Strength",
  "impact": 0,
  "power": {
   "kind": "Passive",
   "mode": "auto",
   "text": "The critical range of your Destiny dice is doubled (3 or 4 on a d4, 5 or 6 on a d6)."
  },
  "theme": "Strength closes the lion's jaws with a gentle hand. It is the card of courage, patience and mastery over instinct. The beast is not killed; it is understood. Its gift is endurance when force would fail. Its danger is the anger held in, waiting for a crack.",
  "vib": [
   {
    "vp": 1,
    "name": "Steady Nerve",
    "effect": "advantage on one Strength check or saving throw",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Strength check or saving throw."
    }
   },
   {
    "vp": 2,
    "name": "Lion's Heart",
    "effect": "Heroism",
    "c": {
     "spell": "Heroism",
     "time": "Action",
     "range": "Touch",
     "duration": "Concentration, up to 1 minute",
     "text": "A willing creature you touch is imbued with bravery. Until the spell ends, the creature is immune to the Frightened condition and gains Temporary Hit Points equal to your spellcasting ability modifier at the start of each of its turns.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Tamer's Grip",
    "effect": "Enhance Ability (Strength)",
    "c": {
     "spell": "Enhance Ability",
     "time": "Action",
     "range": "Touch",
     "duration": "Concentration, up to 1 hour",
     "text": "You touch a creature and choose Strength, Dexterity, Intelligence, Wisdom, or Charisma. For the duration, the target has Advantage on ability checks using the chosen ability.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 2. You can choose a different ability for each target."
    }
   },
   {
    "vp": 4,
    "name": "Endurance of the Mountain",
    "effect": "1 min: when you take damage, use your reaction to reduce it by 1d12 + CON",
    "c": {
     "time": "Reaction",
     "range": "Self",
     "duration": "1 minute",
     "text": "When you take damage, use your reaction to reduce it by 1d12 + CON."
    }
   },
   {
    "vp": 5,
    "name": "The Lion Tamed",
    "effect": "Polymorph (beast form)",
    "c": {
     "spell": "Polymorph",
     "time": "Action",
     "range": "60 feet",
     "duration": "Concentration, up to 1 hour",
     "text": "You attempt to transform a creature that you can see within range into a Beast. The target must succeed on a Wisdom saving throw or shape-shift into a Beast form for the duration. That form can be any Beast you choose that has a Challenge Rating equal to or less than the target’s (or the target’s level if it doesn’t have a Challenge Rating). The target’s game statistics are replaced by the stat block of the chosen Beast, but the target retains its alignment, personality, creature type, Hit Points, and Hit Point Dice. See the “Animals” section of “Monsters” for a sample of Beast stat blocks.\n\nThe target gains a number of Temporary Hit Points equal to the Hit Points of the Beast form. These Temporary Hit Points vanish if any remain when the spell ends. The spell ends early on the target if it has no Temporary Hit Points left.\n\nThe target is limited in the actions it can perform by the anatomy of its new form, and it can’t speak or cast spells. The target’s gear melds into the new form. The creature can’t use or otherwise benefit from any of that equipment."
    }
   },
   {
    "vp": 6,
    "name": "Chains Undone",
    "effect": "1 min: immune to grappled, restrained, paralyzed and stunned; advantage on STR and CON saves",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "Immune to grappled, restrained, paralyzed and stunned; advantage on STR and CON saves."
    }
   }
  ]
 },
 "IX": {
  "n": "IX",
  "name": "The Hermit",
  "ability": "Intelligence",
  "impact": 2,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, you can store the result of your lowest available Destiny die and use it later."
  },
  "theme": "The Hermit leaves the crowd to hear himself think. It is the card of solitude, reflection and the long search for truth. His lantern lights only the next step, and that is enough. Its gift is a wisdom nobody else can hand you. Its danger is forgetting the way back.",
  "vib": [
   {
    "vp": 1,
    "name": "Quiet Mind",
    "effect": "advantage on one check made with no ally within 30 ft",
    "c": {
     "time": "Action",
     "range": "30 feet",
     "duration": "Until used",
     "text": "Advantage on one check made with no ally within 30 ft."
    }
   },
   {
    "vp": 2,
    "name": "Lantern of the Unseen",
    "effect": "1 h: you see normally in darkness, magical or not, to 120 ft",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "You see normally in darkness, magical or not, to 120 ft."
    }
   },
   {
    "vp": 3,
    "name": "See Truly",
    "effect": "See Invisibility",
    "c": {
     "spell": "See Invisibility",
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, you see creatures and objects that have the Invisible condition as if they were visible, and you can see into the Ethereal Plane. Creatures and objects there appear ghostly."
    }
   },
   {
    "vp": 4,
    "name": "Solitude's Shield",
    "effect": "Nondetection",
    "c": {
     "spell": "Nondetection",
     "time": "Action",
     "range": "Touch",
     "duration": "8 hours",
     "text": "For the duration, you hide a target that you touch from Divination spells. The target can be a willing creature, or it can be a place or an object no larger than 10 feet in any dimension. The target can’t be targeted by any Divination spell or perceived through magical scrying sensors."
    }
   },
   {
    "vp": 5,
    "name": "Hermit's Cell",
    "effect": "Resilient Sphere",
    "c": {
     "spell": "Resilient Sphere",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "A shimmering sphere encloses a Large or smaller creature or object within range. An unwilling creature must succeed on a Dexterity saving throw or be enclosed for the duration.\n\nNothing—not physical objects, energy, or other spell effects—can pass through the barrier, in or out, though a creature in the sphere can breathe there. The sphere is immune to all damage, and a creature or object inside can’t be damaged by attacks or effects originating from outside, nor can a creature inside the sphere damage anything outside it.\n\nThe sphere is weightless and just large enough to contain the creature or object inside. An enclosed creature can take an action to push against the sphere’s walls and thus roll the sphere at up to half the creature’s Speed. Similarly, the globe can be picked up and moved by other creatures.\n\nA Disintegrate spell targeting the globe destroys it without harming anything inside."
    }
   },
   {
    "vp": 6,
    "name": "Eye of the Summit",
    "effect": "truesight 120 ft for 10 minutes",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "10 minutes",
     "text": "Truesight 120 ft for 10 minutes."
    }
   }
  ]
 },
 "X": {
  "n": "X",
  "name": "Wheel of Fortune",
  "ability": "Charisma",
  "impact": 1,
  "power": {
   "kind": "Once per day",
   "mode": "mark",
   "text": "On the first Destiny roll of the day you choose either advantage or disadvantage, then a cycle is in place. During that same day, any individual (including you) within a 30-foot radius rolling a Destiny die rolls with advantage if you chose disadvantage, or the contrary."
  },
  "theme": "The Wheel turns, and nobody holds it still. It is the card of luck, reversal and moments that change everything. Those on top come down, and those below rise. Its gift is seizing the chance as it passes. Its danger is believing that the good days are owed to you.",
  "vib": [
   {
    "vp": 1,
    "name": "Spin of Fate",
    "effect": "reroll one d20 just rolled by any creature you can see",
    "c": {
     "time": "Reaction",
     "range": "Self",
     "duration": "Until used",
     "text": "Reroll one d20 just rolled by any creature you can see."
    }
   },
   {
    "vp": 2,
    "name": "Turn of the Wheel",
    "effect": "Bless *or Bane* — choose when released",
    "c": {
     "spell": "Bless",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "You bless up to three creatures within range. Whenever a target makes an attack roll or a saving throw before the spell ends, the target adds 1d4 to the attack roll or save.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Rising Spoke",
    "effect": "1 min: at the start of each of your turns roll 1d6 — even: advantage on your first d20 test; odd: the first attack against you this round has disadvantage",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "At the start of each of your turns roll 1d6 — even: advantage on your first d20 test; odd: the first attack against you this round has disadvantage."
    }
   },
   {
    "vp": 4,
    "name": "Fortune Reversed",
    "effect": "Bestow Curse *or Remove Curse* — choose when released",
    "c": {
     "spell": "Bestow Curse",
     "time": "Action",
     "range": "Touch",
     "duration": "Concentration, up to 1 minute",
     "text": "You touch a creature, which must succeed on a Wisdom saving throw or become cursed for the duration. Until the curse ends, the target suffers one of the following effects of your choice:\n\n• Choose one ability. The target has Disadvantage on ability checks and saving throws made with that ability. • The target has Disadvantage on attack rolls against you. • In combat, the target must succeed on a Wisdom saving throw at the start of each of its turns or be forced to take the Dodge action on that turn. • If you deal damage to the target with an attack roll or a spell, the target takes an extra 1d8 Necrotic damage.\n\nUsing a Higher-Level Spell Slot. If you cast this spell using a level 4 spell slot, you can maintain Concentration on it for up to 10 minutes. If you use a level 5+ spell slot, the spell doesn’t require Concentration, and the duration becomes 8 hours (level 5–6 slot) or 24 hours (level 7–8 slot). If you use a level 9 spell slot, the spell lasts until dispelled."
    }
   },
   {
    "vp": 5,
    "name": "The Great Cycle",
    "effect": "Confusion",
    "c": {
     "spell": "Confusion",
     "time": "Action",
     "range": "90 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "Each creature in a 10-foot-radius Sphere centered on a point you choose within range must succeed on a Wisdom saving throw, or that target can’t take Bonus Actions or Reactions and must roll 1d10 at the start of each of its turns to determine its behavior for that turn, consulting the table below.\n\n1d10 Behavior for the Turn\n\n1 The target doesn’t take an action, and it uses all its movement to move. Roll 1d4 for the direction: 1, north; 2, east; 3, south; or 4, west.\n\n2–6 The target doesn’t move or take actions.\n\n7–8 The target doesn’t move, and it takes the Attack action to make one melee attack against a random creature within reach. If none are within reach, the target takes no action.\n\n9–10 The target chooses its behavior.\n\nAt the end of each of its turns, an affected target repeats the save, ending the spell on itself on a success.\n\nUsing a Higher-Level Spell Slot. The Sphere’s radius increases by 5 feet for each spell slot level above 4."
    }
   },
   {
    "vp": 6,
    "name": "Fate Rewritten",
    "effect": "within the next minute, when a creature within 60 ft succeeds or fails a d20 test, you may invert the result — a success becomes a failure or the reverse (once)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "Within the next minute, when a creature within 60 ft succeeds or fails a d20 test, you may invert the result — a success becomes a failure or the reverse (once)."
    }
   }
  ]
 },
 "XI": {
  "n": "XI",
  "name": "Justice",
  "ability": "Intelligence",
  "impact": 1,
  "power": {
   "kind": "After a long rest",
   "mode": "log",
   "text": "After a long rest, you may transfer up to 2 Destiny Points and 2 Destiny dice from the strongest to the weakest. The recipients may be willing or not. You may freely rule on ties, die or points. This may concern up to 4 individuals."
  },
  "theme": "Justice weighs what was done, not what was meant. It is the card of truth, fairness and consequences. Every act has its price, and the scales remember it. Its gift is a clear judgment that restores balance. Its danger is a verdict without mercy.",
  "vib": [
   {
    "vp": 1,
    "name": "Even Hand",
    "effect": "advantage on one Wisdom (Insight) check",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Wisdom (Insight) check."
    }
   },
   {
    "vp": 2,
    "name": "Weigh the Heart",
    "effect": "Detect Evil and Good",
    "c": {
     "spell": "Detect Evil and Good",
     "time": "Action",
     "range": "Self",
     "duration": "Concentration, up to 10 minutes",
     "text": "For the duration, you sense the location of any Aberration, Celestial, Elemental, Fey, Fiend, or Undead within 30 feet of yourself. You also sense whether the Hallow spell is active there and, if so, where.\n\nThe spell is blocked by 1 foot of stone, dirt, or wood; 1 inch of metal; or a thin sheet of lead."
    }
   },
   {
    "vp": 3,
    "name": "Scales Righted",
    "effect": "Lesser Restoration",
    "c": {
     "spell": "Lesser Restoration",
     "time": "Bonus Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "You touch a creature and end one condition on it: Blinded, Deafened, Paralyzed, or Poisoned."
    }
   },
   {
    "vp": 4,
    "name": "Retribution",
    "effect": "1 min: when a creature within 30 ft damages you, your reaction deals it half that damage back as radiant",
    "c": {
     "time": "Reaction",
     "range": "30 feet",
     "duration": "1 minute",
     "text": "When a creature within 30 ft damages you, your reaction deals it half that damage back as radiant."
    }
   },
   {
    "vp": 5,
    "name": "The Blind Balance",
    "effect": "Banishment",
    "c": {
     "spell": "Banishment",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "One creature that you can see within range must succeed on a Charisma saving throw or be transported to a harmless demiplane for the duration. While there, the target has the Incapacitated condition. When the spell ends, the target reappears in the space it left or in the nearest unoccupied space if that space is occupied.\n\nIf the target is an Aberration, a Celestial, an Elemental, a Fey, or a Fiend, the target doesn’t return if the spell lasts for 1 minute. The target is instead transported to a random location on a plane (GM’s choice) associated with its creature type.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 4."
    }
   },
   {
    "vp": 6,
    "name": "Final Sentence",
    "effect": "one creature: 7d6 radiant and frightened of you for 1 minute (WIS save, save ends)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "One creature: 7d6 radiant and frightened of you for 1 minute (WIS save, save ends)."
    }
   }
  ]
 },
 "XII": {
  "n": "XII",
  "name": "The Hanged Man",
  "ability": "Dexterity",
  "impact": 1,
  "power": {
   "kind": "Triggered",
   "mode": "auto",
   "text": "When you refuse a Natural 1 and invoke Chaos, your Points do not drop to 0. Instead you immediately regain 2 Destiny Points, and you roll only 1d6 on the Chaos table of the ability you were using."
  },
  "theme": "The Hanged Man stops struggling and sees the world upside down. It is the card of surrender, waiting and willing sacrifice. Something must be given up before anything can be understood. Its gift is a view no one else has. Its danger is suffering for nothing.",
  "vib": [
   {
    "vp": 1,
    "name": "Inverted Sight",
    "effect": "swap your initiative with a willing creature's for the encounter",
    "c": {
     "time": "Action",
     "range": "30 feet",
     "duration": "Until the encounter ends",
     "text": "Choose a willing creature you can see within range. You and that creature swap initiative counts until the encounter ends."
    }
   },
   {
    "vp": 2,
    "name": "Letting Go",
    "effect": "Feather Fall",
    "c": {
     "spell": "Feather Fall",
     "time": "Reaction, which you take when you or a creature you can see within 60 feet of you falls",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "Choose up to five falling creatures within range. A falling creature’s rate of descent slows to 60 feet per round until the spell ends. If a creature lands before the spell ends, the creature takes no damage from the fall, and the spell ends for that creature."
    }
   },
   {
    "vp": 3,
    "name": "Martyr's Trade",
    "effect": "1 min: when an ally within 30 ft takes damage, your reaction lets you take it instead, reduced by 1d6",
    "c": {
     "time": "Action",
     "range": "Self (30 feet)",
     "duration": "1 minute",
     "text": "For the duration, when an ally you can see within 30 feet of you takes damage, you can take a Reaction to take that damage instead. The damage you take is reduced by 1d6."
    }
   },
   {
    "vp": 4,
    "name": "Rope Unseen",
    "effect": "one creature is restrained and suspended 5 ft off the ground for 1 minute, no damage (WIS save, save ends at turn end)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "An unseen rope seizes a creature you can see within range. It must succeed on a Wisdom saving throw against your Vibration save DC or have the Restrained condition and hang 5 feet above the ground for the duration. It takes no damage. At the end of each of its turns, it repeats the save, ending the effect on itself on a success."
    }
   },
   {
    "vp": 5,
    "name": "Eye Unbound",
    "effect": "Arcane Eye",
    "c": {
     "spell": "Arcane Eye",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 hour",
     "text": "You create an Invisible, invulnerable eye within range that hovers for the duration. You mentally receive visual information from the eye, which can see in every direction. It also has Darkvision with a range of 30 feet.\n\nAs a Bonus Action, you can move the eye up to 30 feet in any direction. A solid barrier blocks the eye’s movement, but the eye can pass through an opening as small as 1 inch in diameter."
    }
   },
   {
    "vp": 6,
    "name": "The Price of Knowing",
    "effect": "Contact Other Plane",
    "c": {
     "spell": "Contact Other Plane",
     "time": "1 minute or Ritual",
     "range": "Self",
     "duration": "1 minute",
     "text": "You mentally contact a demigod, the spirit of a longdead sage, or some other knowledgeable entity from another plane. Contacting this otherworldly intelligence can break your mind. When you cast this spell, make a DC 15 Intelligence saving throw. On a successful save, you can ask the entity up to five questions. You must ask your questions before the spell ends. The GM answers each question with one word, such as “yes,” “no,” “maybe,” “never,” “irrelevant,” or “unclear” (if the entity doesn’t know the answer to the question). If a one-word answer would be misleading, the GM might instead offer a short phrase as an answer.\n\nOn a failed save, you take 6d6 Psychic damage and have the Incapacitated condition until you finish a Long Rest. A Greater Restoration spell cast on you ends this effect."
    }
   }
  ]
 },
 "XIII": {
  "n": "XIII",
  "name": "Death",
  "ability": "Constitution",
  "impact": 0,
  "power": {
   "kind": "Passive",
   "mode": "auto",
   "text": "On a Chaos roll of 7 to 9, you suffer none of its effects, but you fall into a coma for 10 minutes. On 10 or more, you have an Arcane Awakening."
  },
  "theme": "Death closes one door so that another can open. It is the card of endings, mourning and deep change. It seldom means dying; it means that you cannot stay who you were. Its gift is a true new beginning. Its danger is clinging to what is already gone.",
  "vib": [
   {
    "vp": 1,
    "name": "Last Breath Sensed",
    "effect": "as Spare the Dying, and you learn how close to death the target is",
    "c": {
     "spell": "Spare the Dying",
     "time": "Action",
     "range": "15 feet",
     "duration": "Instantaneous",
     "text": "Choose a creature within range that has 0 Hit Points and isn’t dead. The creature becomes Stable.\n\nCantrip Upgrade. The range doubles when you reach levels 5 (30 feet), 11 (60 feet), and 17 (120 feet)."
    }
   },
   {
    "vp": 2,
    "name": "Borrowed Time",
    "effect": "False Life",
    "c": {
     "spell": "False Life",
     "time": "Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "You gain 2d4 + 4 Temporary Hit Points.\n\nUsing a Higher-Level Spell Slot. You gain 5 additional Temporary Hit Points for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Grave Chill",
    "effect": "one creature: 3d6 necrotic and its speed is halved for 1 round (CON save)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 round",
     "text": "One creature: 3d6 necrotic and its speed is halved for 1 round (CON save)."
    }
   },
   {
    "vp": 4,
    "name": "End of a Cycle",
    "effect": "Speak with Dead",
    "c": {
     "spell": "Speak with Dead",
     "time": "Action",
     "range": "10 feet",
     "duration": "10 minutes",
     "text": "You grant the semblance of life to a corpse of your choice within range, allowing it to answer questions you pose. The corpse must have a mouth, and this spell fails if the deceased creature was Undead when it died. The spell also fails if the corpse was the target of this spell within the past 10 days.\n\nUntil the spell ends, you can ask the corpse up to five questions. The corpse knows only what it knew in life, including the languages it knew. Answers are usually brief, cryptic, or repetitive, and the corpse is under no compulsion to offer a truthful answer if you are antagonistic toward it or it recognizes you as an enemy. This spell doesn’t return the creature’s soul to its body, only its animating spirit. Thus, the corpse can’t learn new information, doesn’t comprehend anything that has happened since it died, and can’t speculate about future events."
    }
   },
   {
    "vp": 5,
    "name": "Harvest of Souls",
    "effect": "one creature: 9d6 necrotic (CON save half)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "One creature: 9d6 necrotic (CON save half)."
    }
   },
   {
    "vp": 6,
    "name": "Rebirth",
    "effect": "Raise Dead",
    "c": {
     "spell": "Raise Dead",
     "time": "1 hour",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "With a touch, you revive a dead creature if it has been dead no longer than 10 days and it wasn’t Undead when it died.\n\nThe creature returns to life with 1 Hit Point. This spell also neutralizes any poisons that affected the creature at the time of death.\n\nThis spell closes all mortal wounds, but it doesn’t restore missing body parts. If the creature is lacking body parts or organs integral for its survival— its head, for instance—the spell automatically fails.\n\nComing back from the dead is an ordeal. The target takes a −4 penalty to D20 Tests. Every time the target finishes a Long Rest, the penalty is reduced by 1 until it becomes 0."
    }
   }
  ]
 },
 "XIV": {
  "n": "XIV",
  "name": "Temperance",
  "ability": "Constitution",
  "impact": 2,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, in a 30-foot radius, as a reaction you can roll a Destiny die that will act as a buffer limiting the Destiny cost."
  },
  "theme": "Temperance pours from one cup to the other and spills nothing. It is the card of balance, patience and healing. Opposites are blended until they become something new. Its gift is the right measure at the right time. Its danger is a compromise that pleases no one.",
  "vib": [
   {
    "vp": 1,
    "name": "Measured Breath",
    "effect": "advantage on one Constitution saving throw",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Constitution saving throw."
    }
   },
   {
    "vp": 2,
    "name": "Purity of the Cup",
    "effect": "Purify Food and Drink",
    "c": {
     "spell": "Purify Food and Drink",
     "time": "Action or Ritual",
     "range": "10 feet",
     "duration": "Instantaneous",
     "text": "You remove poison and rot from nonmagical food and drink in a 5-foot-radius Sphere centered on a point within range."
    }
   },
   {
    "vp": 3,
    "name": "Balanced Humors",
    "effect": "1 h: resistance to poison damage and advantage on saves against poison and disease",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "Resistance to poison damage and advantage on saves against poison and disease."
    }
   },
   {
    "vp": 4,
    "name": "Even Keel",
    "effect": "1 min: you can gain neither advantage nor disadvantage, and critical hits against you become normal hits",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 minute",
     "text": "You can gain neither advantage nor disadvantage, and critical hits against you become normal hits."
    }
   },
   {
    "vp": 5,
    "name": "Waters Commanded",
    "effect": "Control Water",
    "c": {
     "spell": "Control Water",
     "time": "Action",
     "range": "300 feet",
     "duration": "Concentration, up to 10 minutes",
     "text": "Until the spell ends, you control any water inside an area you choose that is a Cube up to 100 feet on a side, using one of the following effects. As a Magic action on your later turns, you can repeat the same effect or choose a different one.\n\nFlood. You cause the water level of all standing water in the area to rise by as much as 20 feet. If you choose an area in a large body of water, you instead create a 20-foot tall wave that travels from one side of the area to the other and then crashes. Any Huge or smaller vehicles in the wave’s path are carried with it to the other side. Any Huge or smaller vehicles struck by the wave have a 25 percent chance of capsizing.\n\nThe water level remains elevated until the spell ends or you choose a different effect. If this effect produced a wave, the wave repeats on the start of your next turn while the flood effect lasts.\n\nPart Water. You part water in the area and create a trench. The trench extends across the spell’s area, and the separated water forms a wall to either side. The trench remains until the spell ends or you choose a different effect. The water then slowly fills in the trench over the course of the next round until the normal water level is restored.\n\nRedirect Flow. You cause flowing water in the area to move in a direction you choose, even if the water has to flow over obstacles, up walls, or in other unlikely directions. The water in the area moves as you direct it, but once it moves beyond the spell’s area, it resumes its flow based on the terrain. The water continues to move in the direction you chose until the spell ends or you choose a different effect.\n\nWhirlpool. You cause a whirlpool to form in the center of the area, which must be at least 50 feet square and 25 feet deep. The whirlpool lasts until you choose a different effect or the spell ends. The whirlpool is 5 feet wide at the base, up to 50 feet wide at the top, and 25 feet tall. Any creature in the water and within 25 feet of the whirlpool is pulled 10 feet toward it. When a creature enters the whirlpool for the first time on a turn or ends its turn there, it makes a Strength saving throw. On a failed save, the creature takes 2d8 Bludgeoning damage. On a successful save, the creature takes half as much damage. A creature can swim away from the whirlpool only if it first takes an action to pull away and succeeds on a Strength (Athletics) check against your spell save DC."
    }
   },
   {
    "vp": 6,
    "name": "The Unbreached Measure",
    "effect": "Antilife Shell",
    "c": {
     "spell": "Antilife Shell",
     "time": "Action",
     "range": "Self",
     "duration": "Concentration, up to 1 hour",
     "text": "An aura extends from you in a 10-foot Emanation for the duration. The aura prevents creatures other than Constructs and Undead from passing or reaching through it. An affected creature can cast spells\n\nor make attacks with Ranged or Reach weapons through the barrier.\n\nIf you move so that an affected creature is forced to pass through the barrier, the spell ends."
    }
   }
  ]
 },
 "XV": {
  "n": "XV",
  "name": "The Devil",
  "ability": "Charisma",
  "impact": 0,
  "power": {
   "kind": "Once per short rest",
   "mode": "mark",
   "text": "Once per short rest, roll a Destiny die in advance if you have one. As a reaction or even in advance, you may give it to anyone within 30 feet. It will cost the recipient one Destiny Point to acquire it; in return you collect this benefit as a temporary Destiny Point, and your die is blocked (unusable by you) until it is used by the recipient or at the end of their next long rest. When the die is used by the recipient it acts as if it were their own; your die then resets and you may use it again.\n\nIf the recipient did not use your die by the end of their long rest, they lose it and it becomes usable by you again.\n\nAn \"infernal Awakening\" as a reaction to using your die may have strange consequences."
  },
  "theme": "The Devil offers exactly what you want. It is the card of temptation, obsession and bargains signed too quickly. The chains are loose, yet few people take them off. Its gift is power, and honesty about desire. Its danger is learning the price after paying it.",
  "vib": [
   {
    "vp": 1,
    "name": "Whispered Doubt",
    "effect": "one creature you can see takes −1d4 on its next saving throw",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "Until used",
     "text": "One creature you can see takes −1d4 on its next saving throw."
    }
   },
   {
    "vp": 2,
    "name": "Chains of Desire",
    "effect": "Bane",
    "c": {
     "spell": "Bane",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "Up to three creatures of your choice that you can see within range must each make a Charisma saving throw. Whenever a target that fails this save makes an attack roll or a saving throw before the spell ends, the target must subtract 1d4 from the attack roll or save.\n\nUsing a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Sweet Bondage",
    "effect": "Suggestion",
    "c": {
     "spell": "Suggestion",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 8 hours",
     "text": "You suggest a course of activity—described in no more than 25 words—to one creature you can see within range that can hear and understand you. The suggestion must sound achievable and not involve anything that would obviously deal damage to the target or its allies. For example, you could say, “Fetch the key to the cult’s treasure vault, and give the key to me.” Or you could say, “Stop fighting, leave this library peacefully, and don’t return.”\n\nThe target must succeed on a Wisdom saving throw or have the Charmed condition for the duration or until you or your allies deal damage to the target. The Charmed target pursues the suggestion to the best of its ability. The suggested activity can continue for the entire duration, but if the suggested activity can be completed in a shorter time, the spell ends for the target upon completing it."
    }
   },
   {
    "vp": 4,
    "name": "Contract Sealed",
    "effect": "touch: 4d6 necrotic (CON save half), you regain half the damage dealt as HP",
    "c": {
     "time": "Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "4d6 necrotic (CON save half), you regain half the damage dealt as HP."
    }
   },
   {
    "vp": 5,
    "name": "Chains Made Flesh",
    "effect": "creatures in a 20-ft radius: 3d6 fire and restrained for 1 round (DEX save)",
    "c": {
     "time": "Action",
     "range": "Self (20-foot radius)",
     "duration": "1 round",
     "text": "Creatures in a 20-ft radius: 3d6 fire and restrained for 1 round (DEX save)."
    }
   },
   {
    "vp": 6,
    "name": "Soul in Thrall",
    "effect": "Dominate Person",
    "c": {
     "spell": "Dominate Person",
     "time": "Action",
     "range": "60 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "One Humanoid you can see within range must succeed on a Wisdom saving throw or have the Charmed condition for the duration. The target has Advantage on the save if you or your allies are fighting it. Whenever the target takes damage, it repeats the save, ending the spell on itself on a success.\n\nYou have a telepathic link with the Charmed target while the two of you are on the same plane of existence. On your turn, you can use this link to issue commands to the target (no action required), such as “Attack that creature,” “Move over there,” or “Fetch that object.” The target does its best to obey on its turn. If it completes an order and doesn’t receive further direction from you, it acts and moves as it likes, focusing on protecting itself.\n\nYou can command the target to take a Reaction but must take your own Reaction to do so.\n\nUsing a Higher-Level Spell Slot. Your Concentration can last longer with a spell slot of level 6 (up to 10 minutes), 7 (up to 1 hour), or 8+ (up to 8 hours)."
    }
   }
  ]
 },
 "XVI": {
  "n": "XVI",
  "name": "The Tower",
  "ability": "Strength",
  "impact": 0,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, as a reaction, sacrifice all your Destiny Points to transform any successful roll into a critical failure within 30 feet. Ignore the Chaos Effect."
  },
  "theme": "The Tower falls in a single night. It is the card of shock, revelation and pride brought down. What was built on a lie cannot stand, however high it rises. Its gift is the bare truth and clear ground to build on. Its danger is everyone still standing inside.",
  "vib": [
   {
    "vp": 1,
    "name": "First Crack",
    "effect": "1d6 thunder damage to one target, audible 300 ft away",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "1d6 thunder damage to one target, audible 300 ft away."
    }
   },
   {
    "vp": 2,
    "name": "Sudden Rupture",
    "effect": "Thunderwave",
    "c": {
     "spell": "Thunderwave",
     "time": "Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "You unleash a wave of thunderous energy. Each creature in a 15-foot Cube originating from you makes a Constitution saving throw. On a failed save, a creature takes 2d8 Thunder damage and is pushed 10 feet away from you. On a successful save, a creature takes half as much damage only.\n\nIn addition, unsecured objects that are entirely within the Cube are pushed 10 feet away from you, and a thunderous boom is audible within 300 feet.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Shattering Peal",
    "effect": "Shatter",
    "c": {
     "spell": "Shatter",
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "A loud noise erupts from a point of your choice within range. Each creature in a 10-foot-radius Sphere centered there makes a Constitution saving throw, taking 3d8 Thunder damage on a failed save or half as much damage on a successful one. A Construct has Disadvantage on the save.\n\nA nonmagical object that isn’t being worn or carried also takes the damage if it’s in the spell’s area.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 2."
    }
   },
   {
    "vp": 4,
    "name": "Bolt from Heaven",
    "effect": "Lightning Bolt",
    "c": {
     "spell": "Lightning Bolt",
     "time": "Action",
     "range": "Self",
     "duration": "Instantaneous",
     "text": "A stroke of lightning forming a 100-foot-long, 5-foot-wide Line blasts out from you in a direction you choose. Each creature in the Line makes a Dexterity saving throw, taking 8d6 Lightning damage on a failed save or half as much damage on a successful one.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 3."
    }
   },
   {
    "vp": 5,
    "name": "Sky's Collapse",
    "effect": "7d6 thunder, 20-ft-radius sphere (DEX save half) (5 pp = 7d6 @A)",
    "c": {
     "time": "Action",
     "range": "Self (20-foot radius)",
     "duration": "Instantaneous",
     "text": "7d6 thunder, 20-ft-radius sphere (DEX save half)."
    }
   },
   {
    "vp": 6,
    "name": "The Tower Falls",
    "effect": "9d6 thunder and fire, 20-ft-radius sphere (DEX save half) (6 pp = 9d6 @A)",
    "c": {
     "time": "Action",
     "range": "Self (20-foot radius)",
     "duration": "Instantaneous",
     "text": "9d6 thunder and fire, 20-ft-radius sphere (DEX save half)."
    }
   }
  ]
 },
 "XVII": {
  "n": "XVII",
  "name": "The Star",
  "ability": "Wisdom",
  "impact": 2,
  "power": {
   "kind": "Once per long rest",
   "mode": "mark",
   "text": "Once per long rest, take the average (rounded up) of a Destiny die instead of rolling."
  },
  "theme": "The Star shines once the storm has passed. It is the card of hope, healing and quiet faith in what comes next. It gives no orders; it only shows a direction. Its gift is an inspiration that others can follow. Its danger is watching the sky and never walking.",
  "vib": [
   {
    "vp": 1,
    "name": "Starlit Spark",
    "effect": "add 1d4 to one ability check",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Add 1d4 to one ability check."
    }
   },
   {
    "vp": 2,
    "name": "Gleam of Hope",
    "effect": "Healing Word",
    "c": {
     "spell": "Healing Word",
     "time": "Bonus Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "A creature of your choice that you can see within range regains Hit Points equal to 2d4 plus your spellcasting ability modifier.\n\nUsing a Higher-Level Spell Slot. The healing increases by 2d4 for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Vigil of the Star",
    "effect": "1 min: one creature has advantage on all saving throws",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 minute",
     "text": "One creature has advantage on all saving throws."
    }
   },
   {
    "vp": 4,
    "name": "Beacon Ascendant",
    "effect": "Beacon of Hope",
    "c": {
     "spell": "Beacon of Hope",
     "time": "Action",
     "range": "30 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "Choose any number of creatures within range. For the duration, each target has Advantage on Wisdom saving throws and Death Saving Throws and regains the maximum number of Hit Points possible from any healing."
    }
   },
   {
    "vp": 5,
    "name": "The Pole Star",
    "effect": "1 h: allies who can see you have advantage on saving throws against being charmed or frightened",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "Allies who can see you have advantage on saving throws against being charmed or frightened."
    }
   },
   {
    "vp": 6,
    "name": "Dream of Morning",
    "effect": "Dream",
    "c": {
     "spell": "Dream",
     "time": "1 minute",
     "range": "Special",
     "duration": "8 hours",
     "text": "You target a creature you know on the same plane of existence. You or a willing creature you touch enters a trance state to act as a dream messenger. While in the trance, the messenger is Incapacitated and has a Speed of 0.\n\nIf the target is asleep, the messenger appears in the target’s dreams and can converse with the target as long as it remains asleep, through the spell’s duration. The messenger can also shape the dream’s environment, creating landscapes, objects, and other images. The messenger can emerge from the trance at any time, ending the spell. The target recalls the dream perfectly upon waking.\n\nIf the target is awake when you cast the spell, the messenger knows it and can either end the trance (and the spell) or wait for the target to sleep, at which point the messenger enters its dreams.\n\nYou can make the messenger terrifying to the target. If you do so, the messenger can deliver a message of no more than ten words, and then the target makes a Wisdom saving throw. On a failed save, the target gains no benefit from its rest, and it takes 3d6 Psychic damage when it wakes up."
    }
   }
  ]
 },
 "XVIII": {
  "n": "XVIII",
  "name": "The Moon",
  "ability": "Dexterity",
  "impact": 2,
  "power": {
   "kind": "Passive",
   "mode": "auto",
   "text": "Except on an Arcane Critical Success or an Arcane Critical Failure (a max face or a 1), every Destiny Die you spend costs 1 Point less."
  },
  "theme": "The Moon lights the road and lies about its shape. It is the card of dreams, fears and things half seen. Beneath the surface, something old is stirring. Its gift is an instinct that finds its way in the dark. Its danger is taking a shadow for a monster, or the reverse.",
  "vib": [
   {
    "vp": 1,
    "name": "Moonlit Eye",
    "effect": "darkvision 60 ft for 1 hour",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, you have Darkvision with a range of 60 feet."
    }
   },
   {
    "vp": 2,
    "name": "Moonlit Veil",
    "effect": "1 h: in dim light or darkness, you are invisible to creatures more than 30 ft away",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, while you are in Dim Light or Darkness, you have the Invisible condition against any creature more than 30 feet away from you."
    }
   },
   {
    "vp": 3,
    "name": "Pale Radiance",
    "effect": "Moonbeam",
    "c": {
     "spell": "Moonbeam",
     "time": "Action",
     "range": "120 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "A silvery beam of pale light shines down in a 5-foot-radius, 40-foot-high Cylinder centered on a point within range. Until the spell ends, Dim Light fills the Cylinder, and you can take a Magic action on later turns to move the Cylinder up to 60 feet.\n\nWhen the Cylinder appears, each creature in it makes a Constitution saving throw. On a failed save, a creature takes 2d10 Radiant damage, and if the creature is shape-shifted (as a result of the Polymorph spell, for example), it reverts to its true form and can’t shape-shift until it leaves the Cylinder. On a successful save, a creature takes half as much damage only. A creature also makes this save when the spell’s area moves into its space and when it enters the spell’s area or ends its turn there. A creature makes this save only once per turn.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d10 for each spell slot level above 2."
    }
   },
   {
    "vp": 4,
    "name": "Waking Dream",
    "effect": "Hypnotic Pattern",
    "c": {
     "spell": "Hypnotic Pattern",
     "time": "Action",
     "range": "120 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "You create a twisting pattern of colors in a 30-foot Cube within range. The pattern appears for a moment and vanishes. Each creature in the area who can see the pattern must succeed on a Wisdom saving throw or have the Charmed condition for the duration. While Charmed, the creature has the Incapacitated condition and a Speed of 0.\n\nThe spell ends for an affected creature if it takes any damage or if someone else uses an action to shake the creature out of its stupor."
    }
   },
   {
    "vp": 5,
    "name": "Tide of the Unreal",
    "effect": "10 min: blindsight 30 ft, and you see illusions for what they are",
    "c": {
     "time": "Action",
     "range": "Self (30-foot blindsight)",
     "duration": "10 minutes",
     "text": "For the duration, you have Blindsight with a range of 30 feet, and you see illusions for what they are: any illusion you can see is plainly an illusion to you and cannot deceive you."
    }
   },
   {
    "vp": 6,
    "name": "Court of Masks",
    "effect": "Seeming",
    "c": {
     "spell": "Seeming",
     "time": "Action",
     "range": "30 feet",
     "duration": "8 hours",
     "text": "You give an illusory appearance to each creature of your choice that you can see within range. An unwilling target can make a Charisma saving throw, and if it succeeds, it is unaffected by this spell.\n\nYou can give the same appearance or different ones to the targets. The spell can change the appearance of the targets’ bodies and equipment. You can make each creature seem 1 foot shorter or taller and appear heavier or lighter. A target’s new appearance must have the same basic arrangement of limbs as the target, but the extent of the illusion is otherwise up to you. The spell lasts for the duration.\n\nThe changes wrought by this spell fail to hold up to physical inspection. For example, if you use this spell to add a hat to a creature’s outfit, objects pass through the hat.\n\nA creature that takes the Study action to examine a target can make an Intelligence (Investigation) check against your spell save DC. If it succeeds, it becomes aware that the target is disguised."
    }
   }
  ]
 },
 "XIX": {
  "n": "XIX",
  "name": "The Sun",
  "ability": "Charisma",
  "impact": 1,
  "power": {
   "kind": "Once per short rest",
   "mode": "mark",
   "text": "Once per short rest, add +2 to the result of a Destiny die without any additional cost."
  },
  "theme": "The Sun hides nothing. It is the card of joy, success, health and plain truth. Shadows shrink, and people find one another again. Its gift is a warmth that gives courage to everyone near. Its danger is a light so bright that it blinds you to other people's pain.",
  "vib": [
   {
    "vp": 1,
    "name": "Ray of Morning",
    "effect": "as Light, and one creature in its glow gains 1d4 temporary HP",
    "c": {
     "spell": "Light",
     "time": "Action",
     "range": "Touch",
     "duration": "1 hour",
     "text": "You touch one Large or smaller object that isn’t being worn or carried by someone else. Until the spell ends, the object sheds Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. The light can be colored as you like.\n\nCovering the object with something opaque blocks the light. The spell ends if you cast it again."
    }
   },
   {
    "vp": 2,
    "name": "All Made Plain",
    "effect": "Faerie Fire",
    "c": {
     "spell": "Faerie Fire",
     "time": "Action",
     "range": "60 feet",
     "duration": "Concentration, up to 1 minute",
     "text": "Objects in a 20-foot Cube within range are outlined in blue, green, or violet light (your choice). Each creature in the Cube is also outlined if it fails a Dexterity saving throw. For the duration, objects and affected creatures shed Dim Light in a 10-foot radius and can’t benefit from the Invisible condition.\n\nAttack rolls against an affected creature or object have Advantage if the attacker can see it."
    }
   },
   {
    "vp": 3,
    "name": "Solar Lash",
    "effect": "one creature: 5d6 radiant (DEX save half)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "One creature: 5d6 radiant (DEX save half)."
    }
   },
   {
    "vp": 4,
    "name": "Cleansing Light",
    "effect": "Daylight",
    "c": {
     "spell": "Daylight",
     "time": "Action",
     "range": "60 feet",
     "duration": "1 hour",
     "text": "For the duration, sunlight spreads from a point within range and fills a 60-foot-radius Sphere. The sunlight’s area is Bright Light and sheds Dim Light for an additional 60 feet.\n\nAlternatively, you cast the spell on an object that isn’t being worn or carried, causing the sunlight to fill a 60-foot Emanation originating from that\n\nobject. Covering that object with something opaque, such as a bowl or helm, blocks the sunlight.\n\nIf any of this spell’s area overlaps with an area of Darkness created by a spell of level 3 or lower, that other spell is dispelled."
    }
   },
   {
    "vp": 5,
    "name": "Corona",
    "effect": "creatures in a 10-ft emanation around you: 9d6 fire and radiant (DEX save half)",
    "c": {
     "time": "Action",
     "range": "Self (10-foot radius)",
     "duration": "Instantaneous",
     "text": "Creatures in a 10-ft emanation around you: 9d6 fire and radiant (DEX save half)."
    }
   },
   {
    "vp": 6,
    "name": "Zenith of Life",
    "effect": "Greater Restoration",
    "c": {
     "spell": "Greater Restoration",
     "time": "Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "You touch a creature and magically remove one of the following effects from it:\n\n• 1 Exhaustion level • The Charmed or Petrified condition • A curse, including the target’s Attunement to a cursed magic item • Any reduction to one of the target’s ability scores • Any reduction to the target’s Hit Point maximum"
    }
   }
  ]
 },
 "XX": {
  "n": "XX",
  "name": "Judgement",
  "ability": "Wisdom",
  "impact": 0,
  "power": {
   "kind": "Once per short rest",
   "mode": "mark",
   "text": "Once per short rest you may spend a Destiny die, with no cost in Destiny Points, to replace any d20 roll by a 10."
  },
  "theme": "Judgement sounds the trumpet, and the past gets up to answer. It is the card of reckoning, forgiveness and a calling you cannot ignore. Old debts are named so that they can be laid down. Its gift is a second life. Its danger is condemning yourself for ever.",
  "vib": [
   {
    "vp": 1,
    "name": "Herald's Note",
    "effect": "advantage on one Charisma (Intimidation) check",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "Until used",
     "text": "Advantage on one Charisma (Intimidation) check."
    }
   },
   {
    "vp": 2,
    "name": "First Trumpet",
    "effect": "Command",
    "c": {
     "spell": "Command",
     "time": "Action",
     "range": "60 feet",
     "duration": "Instantaneous",
     "text": "You speak a one-word command to a creature you can see within range. The target must succeed on a Wisdom saving throw or follow the command on its next turn. Choose the command from these options:\n\nApproach. The target moves toward you by the shortest and most direct route, ending its turn if it moves within 5 feet of you. Drop. The target drops whatever it is holding and then ends its turn. Flee. The target spends its turn moving away from you by the fastest available means. Grovel. The target has the Prone condition and then ends its turn. Halt. On its turn, the target doesn’t move and takes no action or Bonus Action.\n\nUsing a Higher-Level Spell Slot. You can affect one additional creature for each spell slot level above 1."
    }
   },
   {
    "vp": 3,
    "name": "Voice That Wakes",
    "effect": "Zone of Truth",
    "c": {
     "spell": "Zone of Truth",
     "time": "Action",
     "range": "60 feet",
     "duration": "10 minutes",
     "text": "You create a magical zone that guards against deception in a 15-foot-radius Sphere centered on a point within range. Until the spell ends, a creature that enters the spell’s area for the first time on a turn or starts its turn there makes a Charisma saving throw. On a failed save, a creature can’t speak a deliberate lie while in the radius. You know whether a creature succeeds or fails on this save.\n\nAn affected creature is aware of the spell and can avoid answering questions to which it would normally respond with a lie. Such a creature can be evasive yet must be truthful."
    }
   },
   {
    "vp": 4,
    "name": "Called to Account",
    "effect": "Revivify",
    "c": {
     "spell": "Revivify",
     "time": "Action",
     "range": "Touch",
     "duration": "Instantaneous",
     "text": "You touch a creature that has died within the last minute. That creature revives with 1 Hit Point. This spell can’t revive a creature that has died of old age, nor does it restore any missing body parts."
    }
   },
   {
    "vp": 5,
    "name": "The Reckoning",
    "effect": "one creature: 6d6 radiant and frightened for 1 round (WIS save)",
    "c": {
     "time": "Action",
     "range": "60 feet",
     "duration": "1 round",
     "text": "One creature: 6d6 radiant and frightened for 1 round (WIS save)."
    }
   },
   {
    "vp": 6,
    "name": "The Court Eternal",
    "effect": "1 min: 30-ft aura — undead and fiends inside have disadvantage on every d20 test, and your allies inside cannot be frightened",
    "c": {
     "time": "Action",
     "range": "Self (30-foot radius)",
     "duration": "1 minute",
     "text": "30-ft aura — undead and fiends inside have disadvantage on every d20 test, and your allies inside cannot be frightened."
    }
   }
  ]
 },
 "XXI": {
  "n": "XXI",
  "name": "The World",
  "ability": "Constitution",
  "impact": 1,
  "power": {
   "kind": "Once per long rest",
   "mode": "world",
   "text": "After a long rest, you restore 1 Destiny Point to every member of your group except yourself. Roll one die for the size of the group, then lose as many Points as it shows:",
   "table": [
    [
     "1–4 people",
     "1d4"
    ],
    [
     "5–6 people",
     "1d6"
    ],
    [
     "7–8 people",
     "1d8"
    ],
    [
     "9–10 people",
     "1d10"
    ],
    [
     "11–12 people",
     "1d12"
    ]
   ]
  },
  "theme": "The World is the end of the journey, when every piece finds its place. It is the card of fulfilment, unity and work well finished. The traveller belongs everywhere at last. Its gift is wholeness, shared with others. Its danger is fearing the next road, for a new one always begins.",
  "vib": [
   {
    "vp": 1,
    "name": "Well-Rounded",
    "effect": "advantage on one check with a skill you lack proficiency in",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "The next ability check you make before the Vibration ends, using a skill you lack proficiency in, has Advantage."
    }
   },
   {
    "vp": 2,
    "name": "Every Tongue",
    "effect": "Comprehend Languages",
    "c": {
     "spell": "Comprehend Languages",
     "time": "Action or Ritual",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, you understand the literal meaning of any language that you hear or see signed. You also understand any written language that you see, but you must be touching the surface on which the words are written. It takes about 1 minute to read one page of text. This spell doesn’t decode symbols or secret messages."
    }
   },
   {
    "vp": 3,
    "name": "Wayfarer's Gift",
    "effect": "1 h: swim and climb speeds, and you can breathe water",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, you have a Swim Speed and a Climb Speed equal to your Speed, and you can breathe water."
    }
   },
   {
    "vp": 4,
    "name": "The World Beneath",
    "effect": "1 h: fly speed 30 ft",
    "c": {
     "time": "Action",
     "range": "Self",
     "duration": "1 hour",
     "text": "For the duration, you have a Fly Speed of 30 feet."
    }
   },
   {
    "vp": 5,
    "name": "The Four Corners",
    "effect": "Conjure Minor Elementals",
    "c": {
     "spell": "Conjure Minor Elementals",
     "time": "Action",
     "range": "Self",
     "duration": "Concentration, up to 10 minutes",
     "text": "You conjure spirits from the Elemental Planes that flit around you in a 15-foot Emanation for the duration. Until the spell ends, any attack you make deals an extra 2d8 damage when you hit a creature in the Emanation. This damage is Acid, Cold, Fire, or Lightning (your choice when you make the attack).\n\nIn addition, the ground in the Emanation is Difficult Terrain for your enemies.\n\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 4."
    }
   },
   {
    "vp": 6,
    "name": "The Crown Traversed",
    "effect": "Teleportation Circle",
    "c": {
     "spell": "Teleportation Circle",
     "time": "1 minute",
     "range": "10 feet",
     "duration": "1 round",
     "text": "As you cast the spell, you draw a 5-foot-radius circle on the ground inscribed with sigils that link your location to a permanent teleportation circle of your choice whose sigil sequence you know and that is on the same plane of existence as you. A shimmering portal opens within the circle you drew and remains open until the end of your next turn. Any creature that enters the portal instantly appears within 5 feet of the destination circle or in the nearest unoccupied space if that space is occupied. Many major temples, guildhalls, and other important places have permanent teleportation circles. Each circle includes a unique sigil sequence—a string of runes arranged in a particular pattern.\n\nWhen you first gain the ability to cast this spell, you learn the sigil sequences for two destinations on the Material Plane, determined by the GM. You might learn additional sigil sequences during your adventures. You can commit a new sigil sequence to memory after studying it for 1 minute.\n\nYou can create a permanent teleportation circle by casting this spell in the same location every day for 365 days."
    }
   }
  ]
 }
};
