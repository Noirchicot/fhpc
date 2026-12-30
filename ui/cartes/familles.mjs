/* ══ LES FAMILLES DE CARTES ══════════════════════════════════════════════════════
   Une famille : son nom sur la carte, son nom dans une liste, son emblème, son domaine, et sa grille de faits, toujours la même
   (Eric, 30/12). ⭐ LA SEULE LISTE : la fiche, Manage et le prototype lisent celle-ci. */

export const DOMAINES = ["Character", "Magic", "Destiny", "Equipment", "Soulforge", "Rules"];

/** clé : { nom, liste, embleme, domaine, grille } */
export const FAMILLES = {
  species: { nom: "Species", liste: "Species", embleme: "species", domaine: 0, grille: ["Size", "Speed", "Darkvision", "Destiny"] },
  trait: { nom: "Species Trait", liste: "Species Traits", embleme: "species", domaine: 0, grille: ["Level", "Activation", "Uses", "Recharge"] },
  class: { nom: "Class", liste: "Classes", embleme: "class", domaine: 0, grille: ["Primary", "Hit die", "Saves", "Free points"] },
  feature: { nom: "Class Feature", liste: "Class Features", embleme: "class", domaine: 0, grille: ["Level", "Activation", "Uses", "Recharge"] },
  subclass: { nom: "Subclass", liste: "Subclasses", embleme: "subclass", domaine: 0, grille: ["Class", "Taken at", "Features at", "Prerequisite"] },
  subfeature: { nom: "Subclass Feature", liste: "Subclass Features", embleme: "subclass", domaine: 0, grille: ["Level", "Activation", "Uses", "Recharge"] },
  feat: { nom: "Feat", liste: "Feats", embleme: "feat", domaine: 0, grille: ["Taken at", "Prerequisite", "Ability", "Repeatable"] },
  background: { nom: "Background", liste: "Backgrounds", embleme: "background", domaine: 0, grille: ["Abilities", "Origin feat", "Skills", "Tool"] },
  skill: { nom: "Skill", liste: "Skills", embleme: "skill", domaine: 0, grille: ["Ability", "Passive", "In the SRD"] },
  training: { nom: "Training", liste: "Trainings", embleme: "training", domaine: 0, grille: ["Cost", "From", "Free for"] },
  spell: { nom: "Spell", liste: "Spells", embleme: "spell", domaine: 1, grille: ["Level", "Casting time", "Range / Area", "Components", "Duration", "School", "Attack / Save", "Effect"] },
  ritual: { nom: "Dark Ritual", liste: "Dark Rituals", embleme: "ritual", domaine: 1, grille: ["Level", "Grimoire", "Lead DC", "Dance DC", "Step", "Duration", "Failed step", "Components"] },
  arcana: { nom: "Arcana", liste: "Arcana", embleme: "arcana", domaine: 2, grille: ["Signature ability", "Destiny Impact", "Power"] },
  vibration: { nom: "Vibration", liste: "Vibrations", embleme: "vibration", domaine: 2, grille: ["Vibration", "Casting time", "Range / Area", "Duration", "Attack / Save", "Effect", "Cost", "Spell"] },
  weapon: { nom: "Weapon", liste: "Weapons", embleme: "weapon", domaine: 3, grille: ["Damage", "Type", "Range", "Mastery", "Category", "Hands", "Weight", "Cost"] },
  armor: { nom: "Armor", liste: "Armor", embleme: "armor", domaine: 3, grille: ["Armor Class", "Category", "Strength", "Stealth", "Don", "Doff", "Weight", "Cost"] },
  tool: { nom: "Tool", liste: "Tools", embleme: "tool", domaine: 3, grille: ["Ability", "Difficulty", "Weight", "Cost"] },
  gear: { nom: "Gear", liste: "Gear", embleme: "gear", domaine: 3, grille: ["Shelf", "Weight", "Cost"] },
  magic: { nom: "Magic Item", liste: "Magic Items", embleme: "magic", domaine: 3, grille: ["Rarity", "Attunement", "Activation", "Uses"] },
  catalyst: { nom: "Catalyst", liste: "Catalysts", embleme: "catalyst", domaine: 4, grille: ["Power", "Tier", "Save", "Uses"] },
  soulgem: { nom: "Soulgem", liste: "Soulgems", embleme: "soulgem", domaine: 4, grille: ["Power", "Tier", "Gem value", "Creature"] },
  soulcore: { nom: "Soulcore", liste: "Soulcores", embleme: "soulcore", domaine: 4, grille: ["Family", "Fits", "Awakens at", "Edge at"] },
  rule: { nom: "Rule", liste: "Rules", embleme: "rule", domaine: 5, grille: [] }
};
/** L'emblème de chaque domaine, pour une barre de navigation. */
export const EMBLEME_DU_DOMAINE = ["species", "spell", "arcana", "weapon", "soulgem", "rule"];

/** L'angle en haut à gauche de la carte, un par domaine (Eric, 30/12), dans un carré de 42 : le coin du cadre, puis l'ornement. Les trois
    autres angles en sont les miroirs ; la couleur vient de carte.css (.fc-d0 à .fc-d5). Écrit par outils/angles.py depuis angles/. */
export const ANGLES = [
  ["M.5 40V16.5A16 16 0 0 1 16.5 .5H40", "M.5 35C.5 16 19 24 16 11C15 4 26 .5 35 .5 M6 10C3.5 21 17 26 6 10Z M27 8C16 6 10 20 27 8Z"],
  ["M.5 40V16.5A16 16 0 0 1 16.5 .5H40", "M.5 35C.5 18 21 22 24 7C24.6 4 19 5 17 6M35 .5C18 .5 23 24 7 24C4 24 5 19 6 17 M12 5L13.5 10.5L19 12L13.5 13.5L12 18L10.5 13.5L5 12L10.5 10.5Z"],
  ["M.5 40V16.5A16 16 0 0 1 16.5 .5H40", "M14.5 8A6.2 6.2 0 1 0 19 16A6 6 0 0 1 14.5 8Z M.5 35C.5 20 18 20 11 25.5 M35 .5C20 .5 20 18 25.5 11 M5 7L7 9M3.5 13H5.5M10 4L11 6M16 3L15.5 5"],
  ["M.5 40V11.5L11.5 .5H40", "M.5 33L7 17V10L10 7H17L33 .5L23 10H19L10 19V23Z M8.5 8.5L6 6M13.95 11.7A2.25 2.25 0 1 1 9.45 11.7A2.25 2.25 0 1 1 13.95 11.7Z M.5 16H4L4 13M16 .5V4H13"],
  ["M.5 40V16.5A16 16 0 0 1 16.5 .5H40", "M6.5 6.5L17 8L19 13L13 19L8 17Z M8 17L17 8M6.5 6.5L16 16 M.5 35Q2 23 7 21L6 26Z M35 .5Q23 2 21 7L26 6Z M10 27L13 22L10 23Z M27 10L22 13L23 10Z"],
  ["M.5 40V11.5L11.5 .5H40", "M.5 34L16 18.5V12M16 8V6H6V16H18.5L34 .5 M.5 25.5L8.3 17.7M11.7 14.3L25.5 .5 M.5 18L3 15.5M18 .5L15.5 3"]
];

/** Les dessins, au trait, dans un carré de 32. */
export const EMBLEMES = {
  spell: "M16 1L19 11L26 6L21 13L31 16L21 19L26 26L19 21L16 31L13 21L6 26L11 19L1 16L11 13L6 6L13 11Z M16 12L19 16L16 20L13 16Z",
  feat: "M16 2L19 8L26 9L21 14L22 21L16 18L10 21L11 14L6 9L13 8Z M7 15Q2 24 16 28Q30 24 25 15M9 25L5 25M23 25L27 25M13 28L19 30M19 28L13 30",
  species: "M16 28V12M16 20Q2 21 3 8Q16 8 16 20M16 20Q30 21 29 8Q16 8 16 20M16 14Q8 8 16 1Q24 8 16 14M16 26L8 30M16 26L24 30M16 26V31M16 23L7 13M16 23L25 13",
  class: "M16 2L28 7V14Q28 24 16 30Q4 24 4 14V7Z M16 6L19 11L16 22L13 11Z M11 20H21M16 20V26",
  subclass: "M16 2L28 7V14Q28 24 16 30Q4 24 4 14V7Z M16 24V14M16 17Q16 11 10 10.5M16 17Q16 11 22 10.5 M10 8.6L11.9 10.5L10 12.4L8.1 10.5Z M22 8.6L23.9 10.5L22 12.4L20.1 10.5Z M16 22.1L17.9 24L16 25.9L14.1 24Z",
  gear: "M7 28Q4 28 4 25V12Q4 6 10 6H22Q28 6 28 12V25Q28 28 25 28Z M12 6V4Q12 2 14 2H18Q20 2 20 4V6 M4 11L13 16H19L28 11M13 14H19V19H13ZM9 22V28M23 22V28",
  magic: "M9.5 15.5H22Q23.5 21.5 15.5 22.5Q8 22 5.5 17Q4.5 14 1.5 12.5Q6 11.5 9.5 15.5Z M12 15.5Q12.5 11.5 15.8 11.5Q19 11.5 19.5 15.5M15.8 11.5V9.5 M22 16Q28 12.5 28.5 16.5Q28 20 21 20 M14 22.5V25M17.5 22.5V25M10.5 28Q11 25 15.8 25Q20.5 25 21 28Z M5 3Q5 6 8 6Q5 6 5 9Q5 6 2 6Q5 6 5 3Z",
  arcana: "M9 2H23Q25 2 25 4V28Q25 30 23 30H9Q7 30 7 28V4Q7 2 9 2Z M10 5H22V27H10Z M16 9.5Q16 16 20.5 16Q16 16 16 22.5Q16 16 11.5 16Q16 16 16 9.5Z",
  vibration: "M16 11Q16 16 21 16Q16 16 16 21Q16 16 11 16Q16 16 16 11Z M9.5 9.5A9.2 9.2 0 0 0 9.5 22.5M22.5 9.5A9.2 9.2 0 0 1 22.5 22.5M5.6 5.6A14.7 14.7 0 0 0 5.6 26.4M26.4 5.6A14.7 14.7 0 0 1 26.4 26.4",
  ritual: "M16 3A13 13 0 1 1 15.9 3Z M16 3L27.3 22.5H4.7Z M16 12.5A3.5 3.5 0 1 1 15.9 12.5Z M16 .8V3M16 29V31.2",
  soulgem: "M3 12L9 5H23L29 12L16 29Z M3 12H29M9 5L11 12L16 29L21 12L23 5M11 12L16 5L21 12",
  background: "M16 2.2A6.3 6.3 0 1 1 15.9 2.2Z M16 5.8L18.7 8.5L16 11.2L13.3 8.5Z M16 14.8V30M16 21H21.5V24.2M16 27.4H22.5V30.4",
  skill: "M16 2.5A13.5 13.5 0 1 1 15.9 2.5Z M22.5 9.5L18.3 18.3L9.5 22.5L13.7 13.7Z M13.7 13.7L18.3 18.3 M16 2.5V5.5M16 26.5V29.5M2.5 16H5.5M26.5 16H29.5",
  training: "M16 8.5Q10 4 2.5 6V25Q10 23 16 27.5Q22 23 29.5 25V6Q22 4 16 8.5Z M16 8.5V27.5 M6.5 11Q10 10.6 12.5 12.4M6.5 15.5Q10 15.1 12.5 16.9M25.5 11Q22 10.6 19.5 12.4M25.5 15.5Q22 15.1 19.5 16.9",
  weapon: "M16 1L19.2 5.5V19.5H12.8V5.5Z M16 6V19.5 M8 17.5Q8 19.5 10 19.5H22Q24 19.5 24 17.5 M14.4 19.5V25.5M17.6 19.5V25.5 M16 25.5L18.6 28.1L16 30.7L13.4 28.1Z",
  armor: "M10 3Q11.5 8.5 16 8.5Q20.5 8.5 22 3L28.5 6.5L27.5 14Q24.5 15.5 24.5 19L25.5 28.5H6.5L7.5 19Q7.5 15.5 4.5 14L3.5 6.5Z M16 8.5V28.5 M7.4 20.5Q11 23.5 16 23.5Q21 23.5 24.6 20.5 M10 13.5Q13 15.8 16 15.8Q19 15.8 22 13.5",
  tool: "M4.5 4.5H9.5V12.5H4.5Z M9.5 5.5H20Q26 5.5 28 12Q24.5 10.5 21 11.5H9.5 M12.5 11.5V28Q12.5 30 14.75 30Q17 30 17 28V11.5 M12.5 24H17",
  catalyst: "M12.5 2H19.5M13.8 2V11.2L6.2 25Q4 30 9.5 30H22.5Q28 30 25.8 25L18.2 11.2V2 M9.2 19.6Q12.5 17.8 16 19.6Q19.5 21.4 22.8 19.6 M16 22.2Q16 25 18.8 25Q16 25 16 27.8Q16 25 13.2 25Q16 25 16 22.2Z",
  soulcore: "M16 11.2A5.6 5.6 0 1 1 15.9 11.2Z M16 14.2Q16 16.8 18.6 16.8Q16 16.8 16 19.4Q16 16.8 13.4 16.8Q16 16.8 16 14.2Z M16 .8L18.8 4L16 7.2L13.2 4Z M4.9 20.1L7.7 23.3L4.9 26.5L2.1 23.3Z M27.1 20.1L29.9 23.3L27.1 26.5L24.3 23.3Z M12 5.2A12.6 12.6 0 0 0 3.8 18.6M20 5.2A12.6 12.6 0 0 1 28.2 18.6M9 27.2A12.6 12.6 0 0 0 23 27.2",
  rule: "M16 2V28.5M10 29.5H22M5.5 8.5Q11 9.5 16 6.5Q21 9.5 26.5 8.5 M5.5 8.5L1.8 18.5Q5.5 22.5 9.2 18.5Z M26.5 8.5L22.8 18.5Q26.5 22.5 30.2 18.5Z",
  conc: "M10 3Q-3 16 10 29M22 3Q35 16 22 29M16 3V7M16 25V29M10 16L16 8L22 16L16 24Z M16 14L17.5 16L16 18L14.5 16Z"
};
