/* ═══ ÉCRAN SB3.1 (le sac) — la disposition, en blg. Généré depuis backpack_cotes.json. ═══
   ⛔ Un blg = un px de feuille de style UNE FOIS `zoom: var(--echelle)` appliqué sur `.app`.
   ⛔ DESSIN et CIBLE sont DEUX cotes : le dessin rétrécit, la cible ne descend jamais sous --touch.
   ⛔ Aucune de ces valeurs ne se ré-invente : elles viennent de tokens.css ou d'une cote dictée. */

export const DALLE = { l: 375, h: 495 };
export const MARGE = 4;
export const TOUCH = 44;
/* 🔄 02/01, LOT 440 — le jeton d'objet, −10 % (`--objet-case` × `--objet-h`, NORMES `equipement-jeton-moins-dix`) */
export const JETON = { l: 78.3, h: 43.2 };

/* ⚖️ LA RÈGLE D'ERIC (18/09) : « il faut que le T0 des petites tuiles remplissent idem que le T1
   de la grande tuile » — donc W/D = T0/T1 = 0,8 — et « la proportionnalité en largeur prime, on a
   amplement la place en hauteur ». La marge intérieure s'écrit en POUR-CENT : deux nombres fixes
   deviendraient faux au premier ajustement. */
export const ROUE = { piste: 331, budget: 299, dominant: 71, secondaire: 57, margePct: 0.075,
                      tuile: 57, pas: 65, loupe: 1.2456, loupeX: 152.0,
                      hauteur: 32.11, hauteurDominante: 40 };

/* les trois colonnes et les cinq rangées de la grille — la grille de R au blg près */
/* 🎯 LA BANDE QUI DEFILE — une dalle de douze jetons par section, et elles glissent
   ensemble sous la roue. ⛔ Ses bords ne s inventent pas : la grille, plus 8 au-dessus du
   premier jeton et 8 sous le dernier (croquis d Eric, 19/09). */
export const DALLES = { x: 0, y: 100, l: 375, h: 228, jour: 52.63 };

/* ⚖️ LA CÉSURE ENTRE DEUX DALLES — 8 (Eric, 19/09 : « séparation de 8 blg »). 🔄 LOT 440 : elle se lisait dans la gouttière des jetons
   (pas d'une rangée − hauteur d'un jeton) tant que les deux valaient 8 ; les jetons se sont resserrés, ⛔ pas les dalles. */
export const CESURE = 8;

/* 🔄 02/01, LOT 440 — TROIS RANGÉES DE QUATRE (Eric : « Toujours 12 tokens un peu moins d'espace entre, optimisation des marges »,
   NORMES `equipement-grille-trois-par-quatre`) : 17,55 à gauche et à droite, 8,9 entre deux colonnes, 6,5 entre deux rangées, 8 sous la
   dernière. La place gagnée en haut de la dalle porte l'en-tête. */
export const MARGE_GRILLE = 17.55;
export const COLONNES = [17.55, 104.75, 191.95, 279.15];
export const RANGEES = [177.4, 227.1, 276.8];
/* ⚖️ LES BANDES QUI TOURNENT LES SACS PENDANT UN GLISSER (Eric, 01/01 : « je m'inquiète du maintien de la fonctionnalité du drag
   latéral »). La marge de la grille est passée de 49 à 17,55 : la bande ne s'en déduit plus. À côté de l'en-tête, elle va jusqu'au bout des
   flèches ; à côté de la grille, elle mord de 4,45 sur la première colonne, où lâcher pose toujours (elle ne tourne qu'au bout de 500 ms). */
export const BANDES_DU_GLISSER = { entete: 48, grille: 22 };

/* ✏️ LE MODE EDIT — et il n'y en a plus qu'UN (Eric, 2026-09-20). Le mode déplacement,
   qui s'ouvrait par un maintien de 1,5 s, a disparu : les deux flèches bleues font son
   travail. ⭐ ET LE PANNEAU COUVRE TOUT CE QUI EST SOUS LE SÉLECTEUR — *« on recouvre toute
   la section sous le sélecteur »* : ses deux bornes SONT celles des organes qu'il
   recouvre, de la rangée d'outils au bas de la plaque.
   🔄 LOT 407 (Eric, 27 et 28/12) : cette boîte ne se PEINT plus, elle ne sert plus que de repère à
   l'établi posé dans la bande du bas ; le sac reste visible dessous (`equipement-sections-etabli`). */
export const EDITION = { notice: { x: 0, y: 44, l: 375, h: 451 } };

/* 🔄 30/12, LOT 424 — LE PAS DES CARRÉS DU PIED : d'une cible à la suivante (119,25 → 165,5 → 211,75), les trois dessins de 40 et
   leurs gouttières de 6,25 (lot 311). ⭐ Un quatrième carré à gauche (le double écran), DANS la boîte des trois, et l'ensemble
   reste centré : la boîte s'élargit d'un pas (145 → 191,25) en reculant d'un DEMI-pas, les trois avancent d'un demi-pas, et
   les Tally qui flanquent la boîte s'écartent d'autant. ⛔ Jamais retapé : `double: { dx, dl }` le lit ici. */
export const PAS_DES_CARRES = 46.25;
export const DEMI_PAS_DES_CARRES = PAS_DES_CARRES / 2;

/** La place « à quatre » d'un organe — la sienne, décalée de `double.dx` et élargie de `double.dl` (le dessin ET la cible) ;
 *  sans `double`, lui-même.
 *  ⭐ Le pied a DEUX états, et ils ne coexistent jamais : à trois (pas de carré du double écran — téléphone, volet voisin),
 *  chaque organe à sa place et `LUNE` absente ; à quatre, `LUNE` présente et les organes à `double` décalés. Un garde de
 *  chevauchement compare donc les organes D'UN MÊME ÉTAT (`etatsDuPied`), ⛔ jamais la lune avec la place à trois d'un voisin. */
export const aQuatre = (o) => {
  if (!o.double) return o;
  const { dx = 0, dl = 0 } = o.double;
  return { ...o, x: o.x + dx, l: o.l + dl, ...(o.cible ? { cible: { ...o.cible, x: o.cible.x + dx, l: o.cible.l + dl } } : {}) };
};
/** les deux états d'une liste d'organes : `[à trois, à quatre]` */
export const etatsDuPied = (organes) => [organes.filter((o) => !(o.sorte === "lune" && o.grandEcran === true)), organes.map(aQuatre)];

export const ORGANES = [
  { nom: "ROUE",        sorte: "roue",     x:     22, y:      4, l:    331, h:    40, cible: { x: 22, y: 2, l: 331, h: 44 }, cran: "T1/600" },
  { nom: "LOUPE",       sorte: "loupe",    x:    152, y:      4, l:     71, h:    40, dans: "ROUE", mot: "Potions", cran: "T1/600", dominant: true },
  { nom: "EDITER",      sorte: "bouton",   x:   58.5, y:    296, l:     80, h:    40, cible: { x: 58.5, y: 294, l: 80, h: 44 }, dans: "NOTICE", mot: "Rename", cran: "T2/600" },
  { nom: "EFFACER",     sorte: "bouton",   x:  236.5, y:    296, l:     80, h:    40, cible: { x: 236.5, y: 294, l: 80, h: 44 }, dans: "NOTICE", mot: "Delete", cran: "T2/600" },
  { nom: "RECULER",     sorte: "bouton",   x:  144.5, y:    296, l:     40, h:    40, cible: { x: 144.5, y: 294, l: 40, h: 44 }, dans: "NOTICE", mot: "←", cran: "T4/600" },
  { nom: "AVANCER",     sorte: "bouton",   x:  190.5, y:    296, l:     40, h:    40, cible: { x: 190.5, y: 294, l: 40, h: 44 }, dans: "NOTICE", mot: "→", cran: "T4/600" },
  { nom: "AJOUT SAC",   sorte: "bouton",   x:   58.5, y:    340, l:     82, h:    40, cible: { x: 58.5, y: 338, l: 82, h: 44 }, dans: "NOTICE", mot: "+ Storage", cran: "T0/600" },
  { nom: "AJOUT DEHORS", sorte: "bouton",   x:  146.5, y:    340, l:     82, h:    40, cible: { x: 146.5, y: 338, l: 82, h: 44 }, dans: "NOTICE", mot: "+ Storage", cran: "T0/600" },
  /* 🎒 LOT 356 — le troisième `+`, « Backpack dropdown », SOUS le premier (Eric, 29/09 : « donc rajouter "+backpack
     dropdown" »). ⭐ La rangée des flèches a sa place libre à gauche : la cible (44) finit à 88, l'encart commence à 89. */
  { nom: "AJOUT PARTY", sorte: "bouton",   x:  234.5, y:    340, l:     82, h:    40, cible: { x: 234.5, y: 338, l: 82, h: 44 }, dans: "NOTICE", mot: "+ Party bag", cran: "T0/600" },
  { nom: "ENCART",      sorte: "bande",    x:      8, y:    384, l:    359, h:    20, dans: "NOTICE", mot: "ce que la section sous le viseur est, en une ligne" },
  { nom: "DONE",        sorte: "bouton",   x:    327, y:      4, l:     40, h:    40, cible: { x: 325, y: 2, l: 44, h: 44 }, dans: "NOTICE", mot: "done sections", cran: "T0/600" },
  { nom: "TUNER G",     sorte: "tuner",    x:     12, y:     14, l:     10, h:    20, cible: { x: 0, y: 2, l: 44, h: 44 }, dans: "ROUE" },
  { nom: "TUNER D",     sorte: "tuner",    x:    353, y:     14, l:     10, h:    20, cible: { x: 331, y: 2, l: 44, h: 44 }, dans: "ROUE" },
  { nom: "TRIER",       sorte: "bouton",   x:      8, y:     48, l:     40, h:    40, cible: { x: 6, y: 46, l: 44, h: 44 }, mot: "Sort", cran: "T0/600" },
  { nom: "TASSER",      sorte: "bouton",   x:    327, y:     48, l:     40, h:    40, cible: { x: 325, y: 46, l: 44, h: 44 }, mot: "sections", cran: "T0/600" },
  { nom: "POIDS TOTAL", sorte: "voyant",   x:     56, y:     48, l:    263, h:    14, mot: "Encumbrance : 46,5", cran: "T2/600" },
  { nom: "POIDS DETAIL", sorte: "voyant",   x:     56, y:     62, l:    263, h:    22, mot: "Gear 34,5   Backpack 12   Other 61", cran: "T1/400" },
  { nom: "DALLES",      sorte: "bande",    x:      0, y:    100, l:    375, h:   228, mot: "une dalle par section" },
  /* 🔄 02/01, LOT 440 — L'EN-TÊTE DE LA DALLE (NORMES `equipement-entete-du-conteneur`) : le nom du conteneur et son poids entre deux
     flèches, qui le porte dessous. Les deux flèches ne défilent pas ; le reste glisse avec sa dalle. */
  { nom: "SAC PRECEDENT", sorte: "tuner",  x:     20, y:    120, l:     12, h:    24, cible: { x: 4, y: 110, l: 44, h: 44 } },
  { nom: "SAC SUIVANT", sorte: "tuner",    x:    343, y:    120, l:     12, h:    24, cible: { x: 327, y: 110, l: 44, h: 44 } },
  { nom: "ENTETE NOM",  sorte: "voyant",   x:     48, y:    107, l:    279, h:    22, dans: "DALLES", mot: "Backpack - drop", cran: "T6/400" },
  { nom: "ENTETE PORTEUR", sorte: "bouton", x:  107.5, y:   132, l:    160, h:    28, cible: { x: 107.5, y: 129, l: 160, h: 44 }, dans: "DALLES", mot: "Carried by", cran: "T4/400" },
  { nom: "CASE 1.1",    sorte: "jeton",    x:  17.55, y:  177.4, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 1.2",    sorte: "jeton",    x: 104.75, y:  177.4, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 1.3",    sorte: "jeton",    x: 191.95, y:  177.4, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 1.4",    sorte: "jeton",    x: 279.15, y:  177.4, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 2.1",    sorte: "jeton",    x:  17.55, y:  227.1, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 2.2",    sorte: "jeton",    x: 104.75, y:  227.1, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 2.3",    sorte: "jeton",    x: 191.95, y:  227.1, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 2.4",    sorte: "jeton",    x: 279.15, y:  227.1, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 3.1",    sorte: "jeton",    x:  17.55, y:  276.8, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 3.2",    sorte: "jeton",    x: 104.75, y:  276.8, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 3.3",    sorte: "jeton",    x: 191.95, y:  276.8, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "CASE 3.4",    sorte: "jeton",    x: 279.15, y:  276.8, l:   78.3, h:  43.2, dans: "DALLES" },
  { nom: "NOTICE",      sorte: "bande",    x:      0, y:     44, l:    375, h:   451, mot: "le panneau du mode edit" },
  { nom: "COLLECTEUR",  sorte: "collecteur", x: 148.35, y:    343, l:   78.3, h:  43.2, cible: { x: 148.35, y: 343, l: 78.3, h: 43.2 }, mot: "SEND COLLECTOR", cran: "T1/600" },
  /* 🔄 30/12, LOT 421 — LE PIED REDICTÉ PAR ERIC (NORMES `equipement-pied-drop-here-centre`), 10:50 UTC : « Drop
     here centré, destination à gauche […] send à droite / Navigation interne sous drop here ». ⭐ TROIS RANGS, les
     mêmes sur Gear, Pack et Wares : la destination, le collecteur, Send · les trois carrés sous le collecteur, un
     Tally de chaque côté · la bourse au centre du rang du bas (44, la taille qu'elle a prise sur Gear), le `?` à
     sa place. La lune du double écran descend au rang du bas, à gauche, en face du `?` : la destination a pris sa place.
     ⛔ Les carrés et Send ne vivent plus dans une rangée : ce sont des organes du plan. `PORTES` est la boîte des
     trois carrés (trois dessins de 40 et quatre gouttières de 6,25, la répartition du lot 311), centrée sur la
     dalle ; `RANGEE` ne garde que la borne du `?`.
     🗄️ Jusque-là : la bourse à droite du collecteur (260,5 ; 344, 50 × 50), `Send to` sous le collecteur, les
     Tally à sa gauche, les carrés à gauche de Send centré dans la rangée du bas (lots 311, 363, 371).
     ⚠️ Ce plan est retouché À LA MAIN : `backpack_cotes.json` (le coffre) ne le sait pas encore. */
  { nom: "SEND VERS",   sorte: "dropdown", x:     38, y:  344.6, l:     77, h:    40, cible: { x: 38, y: 342.6, l: 77, h: 44 }, mot: "Destination — Backpack - drop", cran: "T2/600" },
  { nom: "SEND",        sorte: "porte",    x:    260, y:  342.6, l:     77, h:    44, cible: { x: 260, y: 342.6, l: 77, h: 44 }, mot: "Send", cran: "T2/600" },
  { nom: "PARTY TALLY", sorte: "bouton",   x:     71, y:    395, l:     40, h:    40, cible: { x: 69, y: 393, l: 44, h: 44 }, mot: "Party Tally", cran: "T1/600", double: { dx: -DEMI_PAS_DES_CARRES } },
  /* 🔴 30/12, LOT 422 — EN MODE « EDIT SECTIONS », LES CARRÉS DESCENDENT AU RANG DU BAS (`edition`). L'établi des sections
     occupe la bande du collecteur : ses trois `+` (382..426 à l'écran) et sa phrase (428..448) recouvraient les carrés
     depuis que le lot 421 les avait montés à 400 (vu en ligne sur la 964). ⭐ La place du bas est libre à ce moment-là :
     la bourse se retire avec le collecteur et `Send`. */
  { nom: "PORTES",      sorte: "groupe",   x:    115, y:    393, l:    145, h:    44, mot: "Gear · Pack · Wares", edition: { y: 448 }, double: { dx: -DEMI_PAS_DES_CARRES, dl: PAS_DES_CARRES } },
  { nom: "GEAR",        sorte: "porte-carree", x: 121.25, y:    395, l:     40, h:    40, cible: { x: 119.25, y: 393, l: 44, h: 44 }, dans: "PORTES", mot: "Gear", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "BACKPACK",    sorte: "porte-carree", x:  167.5, y:    395, l:     40, h:    40, cible: { x: 165.5, y: 393, l: 44, h: 44 }, dans: "PORTES", mot: "Pack", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "WARES",       sorte: "porte-carree", x: 213.75, y:    395, l:     40, h:    40, cible: { x: 211.75, y: 393, l: 44, h: 44 }, dans: "PORTES", mot: "Wares", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "TALLY",       sorte: "bouton",   x:    264, y:    395, l:     40, h:    40, cible: { x: 262, y: 393, l: 44, h: 44 }, mot: "Tally", cran: "T1/600", double: { dx: DEMI_PAS_DES_CARRES } },
  /* 🔄 30/12, LOT 424 — LE DOUBLE ÉCRAN EST UN CARRÉ, À GAUCHE DES TROIS (NORMES `equipement-double-ecran-carre`). Eric,
     11:40 UTC : « Le double screen va être à gauche des bouton de navigation interne il devient carré […] Les 4 ou 3
     boutons toujours centrés (3 sur mobile) ». ⭐ Quand il existe (grand écran), il entre DANS la boîte des carrés, en tête :
     elle en porte quatre, toujours centrée (`double` sur `PORTES`, sur les trois et sur les Tally). En édition des sections
     il descend donc avec elle (lot 422). 🗄️ Jusque-là : une lune ronde de 30, en bas à gauche. */
  { nom: "LUNE",        sorte: "lune",     x: 98.125, y:    395, l:     40, h:    40, cible: { x: 96.125, y: 393, l: 44, h: 44 }, dans: "PORTES", mot: "Double", cran: "T0/600", grandEcran: true },
  { nom: "PURSE",       sorte: "bouton",   x:  167.7, y:  446.2, l:   39.6, h:  39.6, cible: { x: 165.5, y: 444, l: 44, h: 44 }, mot: "Purse", cran: "T1/600" },
  { nom: "RANGEE",      sorte: "rangee",   x:    331, y:    444, l:     44, h:    44, cran: "—" },
  /* ⚖️ LOT 363 — « ? à 8 blg du bord droit » (Eric, 30/09) : le dessin à 8 du bord, la cible collée au bord */
  { nom: "?",           sorte: "rond",     x:    345, y:    455, l:     22, h:    22, cible: { x: 331, y: 444, l: 44, h: 44 }, mot: "?" },
];

/* 🎒 LE SAC EN FILIGRANE — Eric, 2026-09-20 : *« comme avec le bonhomme dans Gear, en fond
   transparent derrière »*. ⭐ MÊME RÔLE ET MÊME PLACE QUE LE PANTIN DE R : une image qu'on ne
   tape pas, derrière la grille, et dont la cote vit AU PLAN.
   ⛔ AUCUN DE CES NOMBRES N'EST TAPÉ : la hauteur est celle de la grille plus un débord égal
   en haut et en bas, la largeur suit le RAPPORT MESURÉ de l'image détourée, et l'abscisse
   centre le tout sur la dalle. Une rangée qui bouge emmène le fond avec elle. */
export const FOND = { image: "sac-fond.webp", x: 90.48, y: 100, l: 194.03, h: 228, rapport: 0.851 };
