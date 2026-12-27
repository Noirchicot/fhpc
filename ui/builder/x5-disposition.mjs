/* ══ X5 — LA TABLE DES COTES — ⛔ GÉNÉRÉ, NE PAS ÉDITER ═══════════════════
   Source : `FH-WEB/FHPC/Plan-ecran-X5/X5_gen.py` (vault), v5 — la fiche BLUEPRINT.
   Une cote change DANS LA TABLE, puis `python3 X5_gen.py`, puis on recopie ce fichier.
   ⚖️ La dictée qui fait foi : Eric, 2026-09-25 (titre Blueprint, quatre rangées de
   menus, l'encart à deux colonnes, la phrase, le jeton cliquable, le pied à trois).
   📏 490 / 500 blg occupés (base 470 · variante 422 · parchemin 490 · essence 490 · piece 482). Vérifié par le générateur :
   marges, cibles ≥ 44, aucun chevauchement dans une famille, les trois interstices sur une
   verticale, la bourse centrée entre le jeton et le bord droit, le dernier organe sur la hauteur.
   ⭐ v3 (lot 277) : `famille` — `base` (arme, armure), `variante` (wondrous, potions, wand),
   absente = commun. Une fiche ne pose que sa famille et les organes communs.
   ⭐ v4 (lot 285) : `parchemin` (Spell Scroll). Une famille peut REDÉCLARER un commun (même
   nom, ses cotes à elle) ; `COMMUNS_DE` nomme les communs qu'elle GARDE.
   ⭐ v5 (lot 402) : `essence` et `piece` (les pièces du Soulforge) — des menus, une grille de
   jetons, le bas du parchemin. CREATURE et GEM se posent l'un SUR l'autre : jamais ensemble. */
export const DALLE = { l: 375, h: 500, y: 60 };
export const MARGE = 4, MARGE_COTE = 14, TOUCH = 44, H_ORGANE = 40;
export const HAUTEUR = 490;   /* ce que les organes occupent vraiment */

/* ⭐ LES POUVOIRS TIENNENT DANS 169,5 — mesuré au lot 259 : 153,5 utiles une fois le
   chevron retiré, 17 des 18 noms d'armes magiques passent. */
export const L_POUVOIR = 169.5, UTILE_POUVOIR = 153.5;

export const ORGANES = [
  { nom: "TITRE", sorte: "zone", x: 14, y: 4, l: 347, h: 24, mot: "Blueprint", cran: "T3/600" },
  { nom: "TYPE", sorte: "dropdown", x: 112.5, y: 34, l: 150, h: 40, cible: { x: 112.5, y: 32, l: 150, h: 44 }, mot: "Armor", cran: "T2/600", famille: "base" },
  { nom: "PLAN", sorte: "dropdown", x: 57.5, y: 34, l: 260, h: 40, cible: { x: 57.5, y: 32, l: 260, h: 44 }, mot: "Ioun Stone", cran: "T2/600", famille: "variante" },
  { nom: "ITEM", sorte: "dropdown", x: 14, y: 82, l: 169.5, h: 40, cible: { x: 14, y: 80, l: 169.5, h: 44 }, mot: "Breastplate", cran: "T2/600", famille: "base" },
  { nom: "BONUS", sorte: "dropdown", x: 191.5, y: 82, l: 169.5, h: 40, cible: { x: 191.5, y: 80, l: 169.5, h: 44 }, mot: "+1", cran: "T2/600", famille: "base" },
  { nom: "VARIANT", sorte: "dropdown", x: 57.5, y: 82, l: 260, h: 40, cible: { x: 57.5, y: 80, l: 260, h: 44 }, mot: "Awareness", cran: "T2/600", famille: "variante" },
  { nom: "POWER 1", sorte: "dropdown", x: 14, y: 130, l: 169.5, h: 40, cible: { x: 14, y: 128, l: 169.5, h: 44 }, mot: "Flame Tongue", cran: "T2/600", famille: "base" },
  { nom: "POWER 2", sorte: "dropdown", x: 191.5, y: 130, l: 169.5, h: 40, cible: { x: 191.5, y: 128, l: 169.5, h: 44 }, mot: "—", cran: "T2/600", famille: "base" },
  { nom: "STATUS", sorte: "dropdown", x: 73.5, y: 178, l: 110, h: 40, cible: { x: 73.5, y: 176, l: 110, h: 44 }, mot: "Crafting", cran: "T1/600" },
  { nom: "QTY", sorte: "dropdown", x: 191.5, y: 178, l: 77, h: 40, cible: { x: 191.5, y: 176, l: 77, h: 44 }, mot: "1", cran: "T1/600" },
  { nom: "ENCART", sorte: "zone", x: 14, y: 228, l: 347, h: 96, mot: "Crafting · Cost | Crafting time · Qty · Total", cran: "T1/400" },
  { nom: "PHRASE", sorte: "zone", x: 14, y: 328, l: 347, h: 28, mot: "The total is taken from the purse when you tap Send.", cran: "T0/400" },
  { nom: "JETON", sorte: "jeton", x: 144, y: 365, l: 87, h: 48, mot: "Breastplate +1", cran: "T1/600" },
  { nom: "LUNE", sorte: "lune", x: 21, y: 374, l: 30, h: 30, cible: { x: 14, y: 367, l: 44, h: 44 }, mot: "Screens", cran: "T0/600", grandEcran: true },
  { nom: "PURSE", sorte: "bouton", x: 271, y: 364, l: 50, h: 50, mot: "Purse", cran: "T1/600" },
  { nom: "MONTANT", sorte: "voyant", x: 276, y: 369, l: 40, h: 40, mot: "999 gp", cran: "T1/400", dans: "PURSE" },
  { nom: "CANCEL", sorte: "porte", x: 14, y: 424, l: 77, h: 40, cible: { x: 14, y: 422, l: 77, h: 44 }, mot: "Cancel", cran: "T2/600", role: "retour" },
  { nom: "SEND TO", sorte: "dropdown", x: 112.5, y: 424, l: 150, h: 40, cible: { x: 112.5, y: 422, l: 150, h: 44 }, mot: "Backpack", cran: "T2/600" },
  { nom: "SEND", sorte: "porte", x: 284, y: 424, l: 77, h: 40, cible: { x: 284, y: 422, l: 77, h: 44 }, mot: "Craft &\nSend", cran: "T2/600" },
  { nom: "CLASS", sorte: "dropdown", x: 14, y: 34, l: 169.5, h: 40, cible: { x: 14, y: 32, l: 169.5, h: 44 }, mot: "Wizard", cran: "T2/600", famille: "parchemin" },
  { nom: "LEVEL", sorte: "dropdown", x: 191.5, y: 34, l: 169.5, h: 40, cible: { x: 191.5, y: 32, l: 169.5, h: 44 }, mot: "Level 3", cran: "T2/600", famille: "parchemin" },
  { nom: "SORTS", sorte: "grille", x: 49, y: 80, l: 277, h: 216, mot: "Fireball", cran: "T1/600", famille: "parchemin" },
  { nom: "PAGE G", sorte: "chevron", x: 49, y: 302, l: 44, h: 40, cible: { x: 49, y: 300, l: 44, h: 44 }, mot: "‹", cran: "T4/400", famille: "parchemin" },
  { nom: "PAGES", sorte: "voyant", x: 101, y: 302, l: 173, h: 40, cible: { x: 101, y: 300, l: 173, h: 44 }, mot: "1/4", cran: "T1/600", famille: "parchemin" },
  { nom: "PAGE D", sorte: "chevron", x: 282, y: 302, l: 44, h: 40, cible: { x: 282, y: 300, l: 44, h: 44 }, mot: "›", cran: "T4/400", famille: "parchemin" },
  { nom: "NOTE", sorte: "zone", x: 14, y: 348, l: 347, h: 28, mot: "Scribing: 5 days · 150 GP · Uncommon", cran: "T1/400", famille: "parchemin" },
  { nom: "LUNE", sorte: "lune", x: 21, y: 394, l: 30, h: 30, cible: { x: 14, y: 387, l: 44, h: 44 }, mot: "Screens", cran: "T0/600", famille: "parchemin", grandEcran: true },
  { nom: "QTY", sorte: "dropdown", x: 62, y: 389, l: 77, h: 40, cible: { x: 62, y: 387, l: 77, h: 44 }, mot: "1", cran: "T1/600", famille: "parchemin" },
  { nom: "JETON", sorte: "jeton", x: 144, y: 385, l: 87, h: 48, mot: "Spell Scroll (Fireball)", cran: "T1/600", famille: "parchemin" },
  { nom: "PURSE", sorte: "bouton", x: 271, y: 384, l: 50, h: 50, mot: "Purse", cran: "T1/600", famille: "parchemin" },
  { nom: "MONTANT", sorte: "voyant", x: 276, y: 389, l: 40, h: 40, mot: "999 gp", cran: "T1/400", dans: "PURSE", famille: "parchemin" },
  { nom: "CANCEL", sorte: "porte", x: 14, y: 444, l: 77, h: 40, cible: { x: 14, y: 442, l: 77, h: 44 }, mot: "Cancel", cran: "T2/600", role: "retour", famille: "parchemin" },
  { nom: "SEND TO", sorte: "dropdown", x: 112.5, y: 444, l: 150, h: 40, cible: { x: 112.5, y: 442, l: 150, h: 44 }, mot: "Backpack", cran: "T2/600", famille: "parchemin" },
  { nom: "SEND", sorte: "porte", x: 284, y: 444, l: 77, h: 40, cible: { x: 284, y: 442, l: 77, h: 44 }, mot: "Craft &\nSend", cran: "T2/600", famille: "parchemin" },
  { nom: "RARITY", sorte: "dropdown", x: 14, y: 34, l: 169.5, h: 40, cible: { x: 14, y: 32, l: 169.5, h: 44 }, mot: "PP 3 · Uncommon+", cran: "T2/600", famille: "essence" },
  { nom: "CREATURE TYPE", sorte: "dropdown", x: 191.5, y: 34, l: 169.5, h: 40, cible: { x: 191.5, y: 32, l: 169.5, h: 44 }, mot: "Dragon", cran: "T2/600", famille: "essence" },
  { nom: "GRILLE", sorte: "grille", x: 49, y: 80, l: 277, h: 216, mot: "Ogre", cran: "T1/600", famille: "essence" },
  { nom: "PAGE G", sorte: "chevron", x: 49, y: 302, l: 44, h: 40, cible: { x: 49, y: 300, l: 44, h: 44 }, mot: "‹", cran: "T4/400", famille: "essence" },
  { nom: "PAGES", sorte: "voyant", x: 101, y: 302, l: 173, h: 40, cible: { x: 101, y: 300, l: 173, h: 44 }, mot: "1/4", cran: "T1/600", famille: "essence" },
  { nom: "PAGE D", sorte: "chevron", x: 282, y: 302, l: 44, h: 40, cible: { x: 282, y: 300, l: 44, h: 44 }, mot: "›", cran: "T4/400", famille: "essence" },
  { nom: "NOTE", sorte: "zone", x: 14, y: 348, l: 347, h: 28, mot: "PP 1 · Common · Ogre", cran: "T1/400", famille: "essence" },
  { nom: "LUNE", sorte: "lune", x: 21, y: 394, l: 30, h: 30, cible: { x: 14, y: 387, l: 44, h: 44 }, mot: "Screens", cran: "T0/600", famille: "essence", grandEcran: true },
  { nom: "QTY", sorte: "dropdown", x: 62, y: 389, l: 77, h: 40, cible: { x: 62, y: 387, l: 77, h: 44 }, mot: "1", cran: "T1/600", famille: "essence" },
  { nom: "JETON", sorte: "jeton", x: 144, y: 385, l: 87, h: 48, mot: "Essence (Ogre)", cran: "T1/600", famille: "essence" },
  { nom: "PURSE", sorte: "bouton", x: 271, y: 384, l: 50, h: 50, mot: "Purse", cran: "T1/600", famille: "essence" },
  { nom: "MONTANT", sorte: "voyant", x: 276, y: 389, l: 40, h: 40, mot: "999 gp", cran: "T1/400", dans: "PURSE", famille: "essence" },
  { nom: "CANCEL", sorte: "porte", x: 14, y: 444, l: 77, h: 40, cible: { x: 14, y: 442, l: 77, h: 44 }, mot: "Cancel", cran: "T2/600", role: "retour", famille: "essence" },
  { nom: "SEND TO", sorte: "dropdown", x: 112.5, y: 444, l: 150, h: 40, cible: { x: 112.5, y: 442, l: 150, h: 44 }, mot: "Backpack", cran: "T2/600", famille: "essence" },
  { nom: "SEND", sorte: "porte", x: 284, y: 444, l: 77, h: 40, cible: { x: 284, y: 442, l: 77, h: 44 }, mot: "Harvest &\nSend", cran: "T2/600", famille: "essence" },
  { nom: "RARITY", sorte: "dropdown", x: 14, y: 34, l: 169.5, h: 40, cible: { x: 14, y: 32, l: 169.5, h: 44 }, mot: "PP 3 · Uncommon+", cran: "T2/600", famille: "piece" },
  { nom: "CREATURE TYPE", sorte: "dropdown", x: 191.5, y: 34, l: 169.5, h: 40, cible: { x: 191.5, y: 32, l: 169.5, h: 44 }, mot: "Dragon", cran: "T2/600", famille: "piece" },
  { nom: "CREATURE", sorte: "dropdown", x: 14, y: 82, l: 347, h: 40, cible: { x: 14, y: 80, l: 347, h: 44 }, mot: "Ogre · CR 2", cran: "T2/600", famille: "piece" },
  { nom: "GEM", sorte: "dropdown", x: 14, y: 82, l: 347, h: 40, cible: { x: 14, y: 80, l: 347, h: 44 }, mot: "Onyx · up to PP 1 · 50 GP", cran: "T2/600", famille: "piece" },
  { nom: "GRILLE", sorte: "grille", x: 49, y: 128, l: 277, h: 160, mot: "Churning Vial", cran: "T1/600", famille: "piece" },
  { nom: "PAGE G", sorte: "chevron", x: 49, y: 294, l: 44, h: 40, cible: { x: 49, y: 292, l: 44, h: 44 }, mot: "‹", cran: "T4/400", famille: "piece" },
  { nom: "PAGES", sorte: "voyant", x: 101, y: 294, l: 173, h: 40, cible: { x: 101, y: 292, l: 173, h: 44 }, mot: "1/4", cran: "T1/600", famille: "piece" },
  { nom: "PAGE D", sorte: "chevron", x: 282, y: 294, l: 44, h: 40, cible: { x: 282, y: 292, l: 44, h: 44 }, mot: "›", cran: "T4/400", famille: "piece" },
  { nom: "NOTE", sorte: "zone", x: 14, y: 340, l: 347, h: 28, mot: "PP 3 · Uncommon+ · Whelm", cran: "T1/400", famille: "piece" },
  { nom: "LUNE", sorte: "lune", x: 21, y: 386, l: 30, h: 30, cible: { x: 14, y: 379, l: 44, h: 44 }, mot: "Screens", cran: "T0/600", famille: "piece", grandEcran: true },
  { nom: "QTY", sorte: "dropdown", x: 62, y: 381, l: 77, h: 40, cible: { x: 62, y: 379, l: 77, h: 44 }, mot: "1", cran: "T1/600", famille: "piece" },
  { nom: "JETON", sorte: "jeton", x: 144, y: 377, l: 87, h: 48, mot: "Catalyst (Churning Vial)", cran: "T1/600", famille: "piece" },
  { nom: "PURSE", sorte: "bouton", x: 271, y: 376, l: 50, h: 50, mot: "Purse", cran: "T1/600", famille: "piece" },
  { nom: "MONTANT", sorte: "voyant", x: 276, y: 381, l: 40, h: 40, mot: "999 gp", cran: "T1/400", dans: "PURSE", famille: "piece" },
  { nom: "CANCEL", sorte: "porte", x: 14, y: 436, l: 77, h: 40, cible: { x: 14, y: 434, l: 77, h: 44 }, mot: "Cancel", cran: "T2/600", role: "retour", famille: "piece" },
  { nom: "SEND TO", sorte: "dropdown", x: 112.5, y: 436, l: 150, h: 40, cible: { x: 112.5, y: 434, l: 150, h: 44 }, mot: "Backpack", cran: "T2/600", famille: "piece" },
  { nom: "SEND", sorte: "porte", x: 284, y: 436, l: 77, h: 40, cible: { x: 284, y: 434, l: 77, h: 44 }, mot: "Harvest &\nSend", cran: "T2/600", famille: "piece" },
];

/* ⚖️ L'ENCART : deux colonnes égales, des lignes de 14 blg (T1). */
export const H_LIGNE_ENCART = 14;

/* ⚖️ Eric, 24/09 : la rangée des pouvoirs DISPARAÎT quand la base n'en offre aucun ;
   tout ce qui la suit remonte de sa hauteur. */
export const H_RANGEE = 48;   /* cible + gouttière */

/* ⭐ LOT 285 — LA FICHE DU PARCHEMIN : les communs qu'elle garde (⛔ pas ceux qu'elle retire),
   la grille des sorts (celle de Wares : 3 × 4 jetons de 87 × 48, écart 8) et les hauteurs
   occupées par famille. */
export const COMMUNS_DE = { parchemin: ["TITRE"], essence: ["TITRE"], piece: ["TITRE"] };
export const GRILLE_SORTS = { colonnes: 3, rangees: 4, l: 87, h: 48, ecart: 8 };
/* ⭐ LOT 402 — la grille des pièces du Soulforge : les jetons de Wares, sur N rangées. */
export const GRILLES_SOULFORGE = { essence: { colonnes: 3, rangees: 4 }, piece: { colonnes: 3, rangees: 3 } };
export const HAUTEURS = { base: 470, variante: 422, parchemin: 490, essence: 490, piece: 482 };
