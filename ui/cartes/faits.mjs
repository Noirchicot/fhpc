/* Ce que la grille d'une carte demande et que la fiche ne porte pas. Écrit par outils/faits.mjs depuis les couches du builder
   (SRD 5.2.1, CC BY 4.0, et Fate's Hand) : ne pas retoucher à la main. */
/** Une espèce : [taille, vitesse en pieds, vision dans le noir en pieds (0 : aucune)] */
export const ESPECES = {
  "Dragonborn": ["Medium",30,60],
  "Dwarf": ["Medium",30,120],
  "Elf": ["Medium",30,60],
  "Gnome": ["Small",30,60],
  "Goliath": ["Medium",35,0],
  "Halfling": ["Small",30,0],
  "Human": ["Small / Medium",30,0],
  "Orc": ["Medium",30,120],
  "Tiefling": ["Small / Medium",30,60],
  "Araag": ["Medium",30,60],
  "Elestu": ["Medium",30,60],
  "Loroka": ["Medium",30,120],
  "Hoddon": ["Small",30,60]
};
/** Une classe : [sauvegardes, points libres, points liés à des compétences, points liés à des outils], au niveau 1 en première classe */
export const CLASSES = {
  "Barbarian": ["STR, CON",10,2,0],
  "Bard": ["DEX, CHA",12,3,2],
  "Cleric": ["WIS, CHA",10,2,0],
  "Druid": ["INT, WIS",12,2,1],
  "Fighter": ["STR, CON",10,2,0],
  "Monk": ["STR, DEX",10,2,0],
  "Paladin": ["WIS, CHA",10,2,0],
  "Ranger": ["STR, DEX",12,3,0],
  "Rogue": ["DEX, INT",14,6,1],
  "Sorcerer": ["CON, CHA",10,2,0],
  "Warlock": ["WIS, CHA",10,2,0],
  "Wizard": ["INT, WIS",10,2,0]
};
/** Une compétence : [caractéristique, groupe chez Fate's Hand, à quoi elle sert, son nom dans le SRD ("" : elle n'y est pas)] */
export const COMPETENCES = {
  "Acrobatics": ["DEX","Physical","Stay on your feet in a tricky situation, or perform an acrobatic stunt.","Acrobatics"],
  "Animal Handling": ["WIS","Exploration","Calm or train an animal, or get an animal to behave in a certain way.","Animal Handling"],
  "Arcana": ["INT","Knowledge","Recall lore about spells, magic items, and the planes of existence.","Arcana"],
  "Athletics": ["STR","Physical","Jump farther than normal, stay afloat in rough water, or break something.","Athletics"],
  "Deception": ["CHA","Social","Tell a convincing lie, or wear a disguise convincingly.","Deception"],
  "History": ["INT","Knowledge","Recall lore about historical events, people, nations, and cultures.","History"],
  "Insight": ["WIS","Social","Discern a person’s mood and intentions.","Insight"],
  "Intimidation": ["CHA","Social","Awe or threaten someone into doing what you want.","Intimidation"],
  "Investigation": ["INT","Exploration","Find obscure information in books, or deduce how something works.","Investigation"],
  "Medicine": ["WIS","Knowledge","Diagnose an illness, or determine what killed the recently slain.","Medicine"],
  "Nature": ["INT","Knowledge","Recall lore about terrain, plants, animals, and weather.","Nature"],
  "Perception": ["WIS","Exploration","Using a combination of senses, notice something that’s easy to miss.","Perception"],
  "Performance": ["CHA","Social","Act, tell a story, perform music, or dance.","Performance"],
  "Persuasion": ["CHA","Social","Honestly and graciously convince someone of something.","Persuasion"],
  "Religion": ["INT","Knowledge","Recall lore about gods, religious rituals, and holy symbols.","Religion"],
  "Sleight of Hand": ["DEX","Physical","Pick a pocket, conceal a handheld object, or perform legerdemain.","Sleight of Hand"],
  "Stealth": ["DEX","Physical","Escape notice by moving quietly and hiding behind things.","Stealth"],
  "Survival": ["WIS","Exploration","Follow tracks, forage, find a trail, or avoid natural hazards.","Survival"],
  "Vigilance": ["WIS","Exploration","Immediate threat detection: spotting ambushes or fleeting danger.","Perception"],
  "Might": ["STR","Physical","Raw power—lifting gates, pushing boulders, tearing down obstacles.",""],
  "Appraise": ["INT","Knowledge","Determining the value, authenticity, or quality of items (treasure, art, goods).",""],
  "Academics": ["INT","Knowledge","Formal learning: reading, research, and theoretical knowledge, accounting, mathematics, commerce.",""],
  "Tactics": ["INT","Knowledge","Battlefield strategy, military history, assessing enemy strength, planning maneuvers.",""],
  "Hunting": ["WIS","Exploration","Tracking, skinning and butchering, and camouflage while motionless (hide or ambush).",""],
  "Delve": ["WIS","Exploration","Exploring urban areas, ruins and built structures, finding hidden passages and traps, and navigating through them.",""],
  "Streetwise": ["CHA","Social","Urban survival, black markets, navigating the underworld.",""],
  "Leadership": ["CHA","Social","Command presence, rallying allies, coordinating teams.",""]
};
/** Un outil : [caractéristique, poids en livres, prix en pièces de cuivre (0 : variable), son texte] */
export const OUTILS = {
  "Alchemist’s Supplies": ["INT",8,5000,"Utilize. Identify a substance (DC 15), or start a fire (DC 15).\n\nCraft. Acid, Alchemist’s Fire, Component Pouch, Oil, Paper, Perfume."],
  "Brewer’s Supplies": ["INT",9,2000,"Utilize. Detect poisoned drink (DC 15), or identify alcohol (DC 10).\n\nCraft. Antitoxin."],
  "Calligrapher’s Supplies": ["DEX",5,1000,"Utilize. Write text with impressive flourishes that guard against forgery (DC 15).\n\nCraft. Ink, Spell Scroll."],
  "Carpenter’s Tools": ["STR",6,800,"Utilize. Seal or pry open a door or container (DC 20).\n\nCraft. Club, Greatclub, Quarterstaff, Barrel, Chest, Ladder, Pole, Portable Ram, Torch."],
  "Cartographer’s Tools": ["WIS",6,1500,"Utilize. Draft a map of a small area (DC 15).\n\nCraft. Map."],
  "Cobbler’s Tools": ["DEX",5,500,"Utilize. Modify footwear to give Advantage on the wearer’s next Dexterity (Acrobatics) check (DC 10).\n\nCraft. Climber’s Kit."],
  "Cook’s Utensils": ["WIS",8,100,"Utilize. Improve food’s flavor (DC 10), or detect spoiled or poisoned food (DC 15).\n\nCraft. Rations."],
  "Disguise Kit": ["CHA",3,2500,"Utilize. Apply makeup (DC 10).\n\nCraft. Costume."],
  "Forgery Kit": ["DEX",5,1500,"Utilize. Mimic 10 or fewer words of someone else’s handwriting (DC 15), or duplicate a wax seal (DC 20)."],
  "Gaming Set": ["WIS",0,0,"Utilize. Discern whether someone is cheating (DC 10), or win the game (DC 20)."],
  "Glassblower’s Tools": ["INT",5,3000,"Utilize. Discern what a glass object held in the past 24 hours (DC 15).\n\nCraft. Glass Bottle, Magnifying Glass, Spyglass, Vial."],
  "Herbalism Kit": ["INT",3,500,"Utilize. Identify a plant (DC 10).\n\nCraft. Antitoxin, Candle, Healer’s Kit, Potion of Healing."],
  "Jeweler’s Tools": ["INT",2,2500,"Utilize. Discern a gem’s value (DC 15).\n\nCraft. Arcane Focus, Holy Symbol."],
  "Leatherworker’s Tools": ["DEX",5,500,"Utilize. Add a design to a leather item (DC 10).\n\nCraft. Sling, Whip, Hide Armor, Leather Armor, Studded Leather Armor, Backpack, Crossbow Bolt Case, Map or Scroll Case, Parchment, Pouch, Quiver, Waterskin."],
  "Mason’s Tools": ["STR",8,1000,"Utilize. Chisel a symbol or hole in stone (DC 10).\n\nCraft. Block and Tackle."],
  "Musical Instrument": ["CHA",0,0,"Utilize. Play a known tune (DC 10), or improvise a song (DC 15)."],
  "Navigator’s Tools": ["WIS",2,2500,"Utilize. Plot a course (DC 10), or determine position by stargazing (DC 15)."],
  "Painter’s Supplies": ["WIS",5,1000,"Utilize. Paint a recognizable image of something you’ve seen (DC 10).\n\nCraft. Druidic Focus, Holy Symbol."],
  "Poisoner’s Kit": ["INT",2,5000,"Utilize. Detect a poisoned object (DC 10).\n\nCraft. Basic Poison."],
  "Potter’s Tools": ["INT",3,1000,"Utilize. Discern what a ceramic object held in the past 24 hours (DC 15).\n\nCraft. Jug, Lamp."],
  "Smith’s Tools": ["STR",8,2000,"Utilize. Pry open a door or container (DC 20).\n\nCraft. Any Melee weapon (except Club, Greatclub, Quarterstaff, and Whip), Medium armor (except Hide), Heavy armor, Ball Bearings, Bucket, Caltrops, Chain, Crowbar, Firearm Bullets, Grappling Hook, Iron Pot, Iron Spikes, Sling Bullets."],
  "Thieves’ Tools": ["DEX",1,2500,"Utilize. Pick a lock (DC 15), or disarm a trap (DC 15)."],
  "Tinker’s Tools": ["DEX",10,5000,"Utilize. Assemble a Tiny item composed of scrap, which falls apart in 1 minute (DC 20).\n\nCraft. Musket, Pistol, Bell, Bullseye Lantern, Flask, Hooded Lantern, Hunting Trap, Lock, Manacles, Mirror, Shovel, Signal Whistle, Tinderbox."],
  "Weaver’s Tools": ["DEX",5,100,"Utilize. Mend a tear in clothing (DC 10), or sew a Tiny design (DC 10).\n\nCraft. Padded Armor, Basket, Bedroll, Blanket, Fine Clothes, Net, Robe, Rope, Sack, String, Tent, Traveler’s Clothes."],
  "Woodcarver’s Tools": ["DEX",5,100,"Utilize. Carve a pattern in wood (DC 10).\n\nCraft. Club, Greatclub, Quarterstaff, Ranged weapons (except Pistol, Musket, and Sling), Arcane Focus, Arrows, Bolts, Druidic Focus, Ink Pen, Needles Other Tools."]
};
