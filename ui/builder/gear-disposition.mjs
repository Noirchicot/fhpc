/* ═══ ÉCRAN R (Gear) — la disposition, en blg. Généré depuis R_cotes.json. ═══
   ⛔ Un blg = un px de feuille de style UNE FOIS `zoom: var(--echelle)` appliqué sur `.app`.
   ⛔ DESSIN et CIBLE sont DEUX cotes : le dessin rétrécit, la cible ne descend jamais sous --touch.
   ⛔ Aucune de ces valeurs ne se ré-invente : elles viennent de tokens.css ou d'une cote donnée. */

export const DALLE  = { l: 375, h: 560 };   /* la dalle utile, belt compris */
export const BELT_H = 60;                    /* le rail, en haut, pleine largeur */
export const MARGE  = 4;                     /* rien ne s'approche à moins de 4 d'un bord */
export const TOUCH  = 44;                    /* --touch — plancher de toute cible, jamais un dessin */
/* 🔄 02/01, LOT 440 — LE JETON D'OBJET PERD 10 % (Eric : « On va réduire de 10% la taille de tous les tokens […] tout en maintenant
   la taille des caractères », NORMES `equipement-jeton-moins-dix`) : `--objet-case` × `--objet-h`. Un collecteur = un jeton.
   ⭐ Sa CIBLE déborde de 1,5 de chaque côté (43,2 → 46,2) : le dessin rétrécit, jamais le plancher `--touch`. */
export const JETON  = { l: 78.3, h: 43.2 };
export const DEBORD_DU_JETON = 1.5;
export const PETIT  = 77;                    /* --bouton-petit  */
export const MOYEN  = 105;                   /* --bouton-moyen  */
export const SP4 = 4, SP8 = 8;               /* les deux seules gouttières */

/* 🔄 02/01, LOT 440 — LES HAUTEURS DE SON DESSIN (« Léger déplacement des espaces », IMG_7043, NORMES `equipement-gear-places-0201`),
   comptées depuis le haut de la dalle du corps. ⛔ Ce ne sont plus des rangées alignées : chaque étage du corps a la sienne. */
export const ETAGES = { tete: 6, torse: 59.3, ceinture: 107, bras: 130.3, poche: 177.5, pied: 224, reserve: 230.6, bas: 276.8 };
/* les trois rangs du pied : le collecteur, les carrés, le bas (le haut des CIBLES de 44 ; le collecteur a la hauteur d'un jeton) */
export const RANGS_DU_PIED = { collecteur: 403, carres: 453, bas: 504 };
export const BARRE  = { y: 504, h: 44 };   /* la rangée du bas */

/* ⚖️ LOT 318 — LA CÉSURE (Eric, 27/09 : « On fait une césure entre dalle 1 et 2 comme dans wares
   et pack ») : deux dalles, le CORPS sous le belt et le PIED, séparées de 8. */
export const DALLES = [{ nom: "CORPS", y: 60, h: 328 }, { nom: "PIED", y: 396, h: 159 }];

/* le pantin en filigrane — sa cote vit dans R_cotes.json, jamais dans le code du dessin.
   ⛔ `rendu_h` est le produit de `h` par `echelle` : ne pas le retaper, il est généré. */
export const PANTIN = { image: "pantin-h-contour.png", l: 441, h: 1400, echelle: 0.20714, x: 141.82, y: 85, rendu_h: 290 };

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
  { nom: "BODY FORGING",     sorte: "jeton",  x:      8, y:     66, l:  78.3, h: 43.2 },
  { nom: "HEAD/NECK 1",      sorte: "jeton",  x:  99.85, y:     66, l:  78.3, h: 43.2 },
  { nom: "HEAD/NECK 2",      sorte: "jeton",  x: 196.85, y:     66, l:  78.3, h: 43.2 },
  { nom: "BODY FORGING opt", sorte: "jeton",  x:  288.7, y:     66, l:  78.3, h: 43.2 },
  { nom: "TORSO/BACK 1",     sorte: "jeton",  x:  65.35, y:  119.3, l:  78.3, h: 43.2 },
  { nom: "TORSO/BACK 2",     sorte: "jeton",  x: 148.35, y:  119.3, l:  78.3, h: 43.2 },
  { nom: "TORSO/BACK 3",     sorte: "jeton",  x: 231.35, y:  119.3, l:  78.3, h: 43.2 },
  { nom: "ARM/HAND 1",       sorte: "jeton",  x:  58.35, y:  190.3, l:  78.3, h: 43.2 },
  { nom: "BELT",             sorte: "jeton",  x: 148.35, y:    167, l:  78.3, h: 43.2 },
  { nom: "ARM/HAND 2",       sorte: "jeton",  x: 238.35, y:  190.3, l:  78.3, h: 43.2 },
  { nom: "POCKET/WEAPON 1",  sorte: "jeton",  x:  63.35, y:  237.5, l:  78.3, h: 43.2 },
  { nom: "POCKET/WEAPON 2",  sorte: "jeton",  x: 233.35, y:  237.5, l:  78.3, h: 43.2 },
  { nom: "EXTRA STORAGE 1",  sorte: "jeton",  x:      8, y:  290.6, l:  78.3, h: 43.2 },
  { nom: "FOOT/LEG 1",       sorte: "jeton",  x:  99.35, y:    284, l:  78.3, h: 43.2 },
  { nom: "FOOT/LEG 2",       sorte: "jeton",  x: 197.35, y:    284, l:  78.3, h: 43.2 },
  { nom: "EXTRA STORAGE 3",  sorte: "jeton",  x:  288.7, y:  290.6, l:  78.3, h: 43.2 },
  { nom: "EXTRA STORAGE 2",  sorte: "jeton",  x:      8, y:  336.8, l:  78.3, h: 43.2 },
  { nom: "GROUND 1",         sorte: "jeton",  x:  88.85, y:  336.8, l:  78.3, h: 43.2 },
  { nom: "GROUND 2",         sorte: "jeton",  x: 207.85, y:  336.8, l:  78.3, h: 43.2 },
  { nom: "EXTRA STORAGE 4",  sorte: "jeton",  x:  288.7, y:  336.8, l:  78.3, h: 43.2 },
  /* 🔄 30/12, LOT 421 — LE PIED ET LA BOURSE, REDICTÉS PAR ERIC (NORMES `equipement-pied-drop-here-centre`,
     `equipement-bourse-sur-la-main`). Sur son croquis de 10:43 UTC : les cinq emplacements du milieu s'écartent
     (ARM/HAND 49 → 29 et 239 → 259, POCKET/WEAPON 61 → 37 et 227 → 251, BELT 176 → 172) ; la bourse quitte le
     pied pour le bout des doigts du pantin — « réduire taille de la bourse de 20 % », puis « 10% plus grosse »,
     « Sur le bout des doigts » : 44, centrée sur (218,5 ; 249,5). 10:50 : « Drop here centré, destination à
     gauche […] send à droite / Navigation interne sous drop here ».
     ⭐ TROIS RANGS : la destination, le collecteur, Send · les trois carrés sous le collecteur, un Tally de
     chaque côté · Companions et Done centrés, le `?` à sa place, la lune du double écran en face de lui, à gauche. ⛔ Les carrés et Send ne vivent plus dans une
     rangée : ce sont des organes du plan, posés un par un comme les autres.
     🗄️ Jusque-là : la bourse en haut à droite du pied (260,5 ; 404, 50 × 50), `Send to` sous le collecteur,
     Done et Companions en colonne à droite, les carrés à gauche de Send centré (lots 311, 363, 371).
     ⚠️ Ce plan est retouché À LA MAIN : `R_cotes.json` (le coffre) ne le sait pas encore. */
  /* 🔄 30/12, 12:27, Eric : « Remonte la bourse de la hauteur du caractère « 64 » (inscrit dans la bourse) », « Il ne
     touche pas belt mais est proche ». Un chiffre du montant (T1) fait 7 blg de haut : 227,5 → 220,5. BELT finit à 220. */
  { nom: "PURSE",            sorte: "bouton", x:  190.7, y:  212.5, l:  39.6, h: 39.6, cible: { x: 188.5, y: 211.8, l: 44, h: 44 }, mot: "Purse", cran: "T1/600" },
  { nom: "MONTANT",          sorte: "voyant", x:  192.5, y:  214.3, l:    36, h:   36, mot: "999 gp", cran: "T1/400", dans: "PURSE", lignes: 2 },
  { nom: "SEND TO",          sorte: "bouton", x:     38, y:  404.6, l:    77, h:   40, cible: { x: 38, y: 402.6, l: 77, h: 44 }, mot: "Send to", cran: "T2/600" },
  { nom: "SEND COLLECTOR",   sorte: "jeton",  x: 148.35, y:    403, l:  78.3, h: 43.2 },
  { nom: "SEND",             sorte: "porte",  x:    260, y:  402.6, l:    77, h:   44, mot: "Send", cran: "T2/600" },
  { nom: "PARTY TALLY",      sorte: "bouton", x:     71, y:    455, l:    40, h:   40, cible: { x: 69, y: 453, l: 44, h: 44 }, mot: "Party Tally", cran: "T1/600", creation: false, lignes: 2, double: { dx: -DEMI_PAS_DES_CARRES } },
  { nom: "PORTES",           sorte: "groupe", x:    115, y:    453, l:   145, h:   44, mot: "Gear · Pack · Wares", double: { dx: -DEMI_PAS_DES_CARRES, dl: PAS_DES_CARRES } },
  { nom: "GEAR",             sorte: "porte-carree", x: 121.25, y:    455, l:    40, h:   40, cible: { x: 119.25, y: 453, l: 44, h: 44 }, dans: "PORTES", mot: "Gear", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "BACKPACK",         sorte: "porte-carree", x:  167.5, y:    455, l:    40, h:   40, cible: { x: 165.5, y: 453, l: 44, h: 44 }, dans: "PORTES", mot: "Pack", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "WARES",            sorte: "porte-carree", x: 213.75, y:    455, l:    40, h:   40, cible: { x: 211.75, y: 453, l: 44, h: 44 }, dans: "PORTES", mot: "Wares", cran: "T0/600", double: { dx: DEMI_PAS_DES_CARRES } },
  { nom: "TALLY",            sorte: "bouton", x:    264, y:    455, l:    40, h:   40, cible: { x: 262, y: 453, l: 44, h: 44 }, mot: "Tally", cran: "T1/600", double: { dx: DEMI_PAS_DES_CARRES } },
  /* 🔄 30/12, LOT 424 — LE DOUBLE ÉCRAN EST UN CARRÉ, À GAUCHE DES TROIS (NORMES `equipement-double-ecran-carre`). Eric,
     11:40 UTC : « Le double screen va être à gauche des bouton de navigation interne il devient carré […] Les 4 ou 3
     boutons toujours centrés (3 sur mobile) ». ⭐ Quand il existe (grand écran), il entre DANS la boîte des carrés, en tête :
     elle en porte quatre, toujours centrée (`double` sur `PORTES`, sur les trois et sur les Tally). 🗄️ Jusque-là : une lune
     ronde de 30, en bas à gauche (lots 307, 325, 421). */
  { nom: "LUNE",             sorte: "lune",   x: 98.125, y:    455, l:    40, h:   40, cible: { x: 96.125, y: 453, l: 44, h: 44 }, dans: "PORTES", mot: "Double", cran: "T0/600", grandEcran: true },
  { nom: "COMPANIONS",       sorte: "bouton", x:  106.5, y:    506, l:    77, h:   40, cible: { x: 106.5, y: 504, l: 77, h: 44 }, mot: "Companions", cran: "T1/600" },
  { nom: "DONE",             sorte: "bouton", x:  191.5, y:    506, l:    77, h:   40, cible: { x: 191.5, y: 504, l: 77, h: 44 }, mot: "Done", cran: "16/600" },
  { nom: "?",                sorte: "rond",   x:    345, y:    515, l:    22, h:   22, cible: { x: 331, y: 504, l: 44, h: 44 } },
];

/* ═══ LES CRANS DE TEXTE — mesurés sur le site, police Inter ═══
   nom d'un slot sur un jeton ......... --t1 10px / 400   (.b3-nom)
   nom de l'objet posé ................ --t2 12px / 600   (.b3-objet)
   quantité sur un jeton .............. --t1 10px / 400   (.b3-qte-texte)
   Send, la porte du bas .............. --t2 12px / 600   (voir la note ci-dessous)
   Gear · Pack · Wares, les carrés ..... --t0  8px / 600, italique (lot 311, banc 310)
   Purse · Tally · Companions ......... --t1 10px / 600   (le sur-mesure d'Eric)
   ⚖️ Le gabarit du dépôt rend **16 px / 600** — tranché par Eric le 15/09
      (« garde 16 et corrige la règle » : la loi disait 14, le code rendait 16).
      `Backpack` y demande 75,46 pour 61 de place utile : il DÉBORDE de 14,46.
      La rangée descend donc à --t2 12px/600, où il tient à 56,95 dans 61 — et
      cette exception est NOMMÉE, elle ne se déduit pas. ⛔ Ne jamais tronquer ni rétrécir la
      police d'un bouton pour le faire tenir — lui rendre son rembourrage, ou
      changer le mot (tokens.css, loi du 06/09).
   rembourrage : --sp-8 sur les portes et SEND TO, --sp-4 sur le sur-mesure. */

