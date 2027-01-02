/* ══ LE PLAN COTÉ DE WARES — les gardes du lot 218 ═════════════════════════════
   Ils tiennent ce que NORMES promet, ⛔ pas ce que le code fait. Chaque assertion se lit
   contre une ancre `equipement-wares-*` de `NORMES.md` ou contre une phrase d'Eric datée.

   🔴 CHAQUE TÉMOIN EST NOMMÉ AVANT D'ÊTRE MESURÉ, et chacun a été éprouvé ROUGE avant
   d'être cru vert — un garde qui ne peut jamais accuser est pire qu'aucun garde.
   ⛔ ET AUCUN NE LIT UN COMMENTAIRE : le sélecteur et la donnée font foi. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const UI = path.join(RACINE, "ui", "builder");
const D = await import("../ui/builder/wares-disposition.mjs");
const { DEBORD_DU_JETON } = await import("../ui/builder/gear-disposition.mjs");
const SAC = await import("../ui/builder/sac-disposition.mjs");
const NORMES = fs.readFileSync(path.join(UI, "NORMES.md"), "utf8");

/* ══ 1 · LE BUDGET VERTICAL ════════════════════════════════════════════════════
   ⭐ TÉMOIN : la somme des trois dalles et des deux line bleeds vaut exactement la scène.
   C'est LE garde du lot : tout le reste du plan a été tranché par lui. */
test("1 · les trois dalles et les deux bleeds font exactement la scène", () => {
  assert.equal(D.sommeVerticale(), D.DALLE.h,
    `⛔ le budget ne tombe plus juste : ${D.sommeVerticale()} pour une scène de ${D.DALLE.h}`);
  /* ⚖️ LOT 275 — 495 : sur l'étape Équipement le belt mesure 65 (la case « Equipment · 8 · Wares »
     porte trois lignes) ; Eric, 25/09, option a : 4 blg rendus entre les tambours, 1 au pied. */
  assert.equal(D.DALLE.h, 495, "Wares tient dans les 495 que la scène lui donne sous le belt de 65");
  assert.deepEqual(D.DALLES.map((d) => d.h), [92, 228, 159],
    "⛔ 92 le tambour (4·40·4·40·4), 228 la grille, 159 le pied (rembourrage bas 3)");
});

/* ⭐ TÉMOIN : les dalles se touchent par un bleed, sans trou ni recouvrement.
   ⛔ Trois hauteurs justes ne disent rien de leur EMPILEMENT — un `y` faux passerait
   sous le garde 1 sans le faire broncher. */
test("2 · chaque dalle commence là où la précédente finit, plus un bleed", () => {
  for (let i = 1; i < D.DALLES.length; i += 1) {
    const avant = D.DALLES[i - 1];
    assert.equal(D.DALLES[i].y, avant.y + avant.h + D.BLEED,
      `⛔ ${D.DALLES[i].nom} ne suit pas ${avant.nom} : attendu ${avant.y + avant.h + D.BLEED}, lu ${D.DALLES[i].y}`);
  }
  assert.equal(D.DALLES[0].y, 0, "la première dalle démarre au haut de la scène");
  const derniere = D.DALLES.at(-1);
  assert.equal(derniere.y + derniere.h, D.DALLE.h, "la dernière dalle finit au bas de la scène");
});

/* ══ 3 · POURQUOI QUATRE RANGÉES ═══════════════════════════════════════════════
   ⭐ TÉMOIN : la fonction qui a tranché rend bien 232 pour quatre et 288 pour cinq,
   et cinq met la somme à 556 — 56 de trop. ⛔ Ce garde ne vérifie pas un goût : il
   refait l'arithmétique qui a fermé la question d'Eric (« 5 rangées SI on a la place »). */
test("3 · quatre rangées ne tiennent plus sous l'en-tête, et le garde le prouve en chiffres", () => {
  /* 🔄 02/01, LOT 440 — « Toujours 12 tokens un peu moins d'espace entre, optimisation des marges » (Eric, 01/01) : trois rangées de quatre,
     et un en-tête au-dessus. 🗄️ Jusque-là : quatre rangées de trois (228), et cinq qui demandaient 56 de trop. */
  assert.deepEqual([D.RANGEES_GRILLE, D.COLONNES_GRILLE], [3, 4]);
  assert.equal(D.hauteurGrille(3), D.DALLES.find((d) => d.nom === "GRILLE").h, "l'en-tête, trois rangées et leur pied : la dalle, pile");
  const aQuatre = D.sommeVerticale() - D.hauteurGrille(3) + D.hauteurGrille(4);
  assert.ok(aQuatre - D.DALLE.h > 49, "⛔ une quatrième rangée demande 49,7 que la scène n'a pas (« je veux garder la hauteur limite »)");
  assert.equal(D.PAR_PAGE, D.COLONNES_GRILLE * D.RANGEES_GRILLE,
    "⛔ le nombre par page est DÉRIVÉ de la grille, jamais écrit à côté d'elle");
  assert.equal(D.PAR_PAGE, 12, "douze jetons par page (Eric, 20/09 : « eh ben 4 rangées alors »)");
  assert.notEqual(D.PAR_PAGE, 15,
    "⛔ Wares dévie de LISTE_PAR_PAGE, et il doit le déclarer — pas le recopier, pas le taire");
});

/* ══ 4 · LES CONSTATS SONT DES CONSTATS ════════════════════════════════════════
   ⭐ TÉMOIN : tout ce que `RENDU_*` annonce se recalcule depuis les pistes. ⛔ Un
   nombre à virgule recopié à la main deviendrait faux en silence le jour où un organe
   changerait de largeur — c'est exactement ce que le sacré n° 3 interdit. */
test("4 · ce que la grille RESTITUE se recalcule, il ne se recopie pas", () => {
  const c = (v) => Math.round(v * 100) / 100;
  const large = c(D.COLONNES_GRILLE * D.JETON.l + (D.COLONNES_GRILLE - 1) * D.ECART_COLONNES);
  assert.equal(large, D.RENDU_GRILLE.jetons.l, "4 × 78,3 + 3 × 8,9 = 339,9");
  assert.equal(c((D.DALLE.l - large) / 2), D.RENDU_GRILLE.gouttiere, "les deux marges : (375 − 339,9) / 2 = 17,55");
  const haut = c(D.RANGEES_GRILLE * D.JETON.h + (D.RANGEES_GRILLE - 1) * D.ECART_RANGEES);
  assert.equal(haut, D.RENDU_GRILLE.jetons.h, "3 × 43,2 + 2 × 6,5 = 142,6");
  assert.equal(c(D.EN_TETE + haut + D.PIED_DE_GRILLE), D.hauteurGrille(), "la dalle 2 = l'en-tête, les jetons, le pied de grille");

  /* 🔄 LOT 315 — LA DALLE 3 NE SE LIT PLUS ICI : ses trois colonnes `1fr | 96 | 1fr` et leurs
     centres (135,5 · 71,75 · 303,25) ont disparu avec la loi du 20/09. Le pied est celui de Pack,
     et ce qu'il restitue se tient au garde 315, plus bas. */
});

/* ══ 5 · LE PLANCHER TACTILE ═══════════════════════════════════════════════════
   🔒 TÉMOIN : aucune cible sous 44, et aucune cible hors de la dalle. ⛔ Le second est
   le piège payé le 18/09 : `.sac` porte `overflow: hidden`, donc une cible qui sort est
   CLIPPÉE — un garde qui ne lit que la boîte déclarée ne peut pas le voir. */
test("5 · toute cible tient son plancher de 44 ET reste dans la dalle", () => {
  const tapes = new Set(["bouton", "porte", "rond", "collecteur", "dropdown", "chevron", "roue"]);
  for (const o of D.ORGANES) {
    if (!tapes.has(o.sorte)) continue;
    /* 🔄 LOT 440 — un jeton (le collecteur) porte sa cible en débord de son dessin, 1,5 de chaque côté (`DEBORD_DU_JETON`) */
    const c = o.sorte === "collecteur" ? { x: o.x - DEBORD_DU_JETON, l: o.l + 2 * DEBORD_DU_JETON, h: o.h + 2 * DEBORD_DU_JETON } : o.cible || o;
    assert.ok(c.h >= D.TOUCH, `⛔ ${o.nom} : cible haute de ${c.h}, le plancher est ${D.TOUCH}`);
    assert.ok(c.l >= D.TOUCH, `⛔ ${o.nom} : cible large de ${c.l}, le plancher est ${D.TOUCH}`);
    assert.ok(c.x >= 0, `⛔ ${o.nom} : sa cible démarre à ${c.x}, hors de la dalle — elle serait clippée`);
    assert.ok(c.x + c.l <= D.DALLE.l, `⛔ ${o.nom} : sa cible finit à ${c.x + c.l}, hors des ${D.DALLE.l}`);
  }
});

/* ⭐ TÉMOIN : deux cibles VOISINES ne se recouvrent jamais. ⛔ Un plancher tenu par chaque
   organe pris SEUL ne dit rien de la paire — deux cibles de 44 côte à côte dans 90 blg se
   mordent, et c'est le doigt qui le découvre.
   🔴 ET CE GARDE A MORDU SUR SA PREMIÈRE VERSION, À RAISON DE SON CÔTÉ ET À TORT DU MIEN :
   il accusait les tuners de recouvrir leur roue. Ils le font, et c'est leur place — un tuner
   est le contrôle de la roue, posé sur son bord. ⛔ La correction n'est PAS de lever le garde :
   c'est de lui apprendre la différence entre VOISIN et ENFANT, et de lui donner, pour les
   enfants, l'assertion qui peut encore accuser — un enfant qui sort de son hôte. */
test("6 · deux cibles voisines ne se mordent pas, et un enfant reste chez son hôte", () => {
  /* 🔄 30/12, LOT 424 — LE PIED A DEUX ÉTATS (`etatsDuPied`) : à trois, sans le carré du double écran ; à quatre, avec lui, la
     boîte des trois et les Tally décalés d'un demi-pas. ⭐ La loi vaut dans CHACUN ; ⛔ le carré et la place à trois de ses
     voisins ne coexistent jamais, les comparer accuserait à tort. */
  const parente = (a, b) => a.dans === b.nom || b.dans === a.nom;
  for (const [e, etat] of D.etatsDuPied(D.ORGANES).entries()) {
    const voisines = etat.filter((o) => o.cible).map((o) => ({ nom: o.nom, dans: o.dans, ...o.cible }));
    assert.equal(voisines.some((o) => o.nom === "LUNE"), e === 1, "le carré du double écran n'est posé qu'à quatre");
    for (let i = 0; i < voisines.length; i += 1) {
      for (let j = i + 1; j < voisines.length; j += 1) {
        const a = voisines[i], b = voisines[j];
        if (parente(a, b)) continue;
        const seCroisent = a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;
        assert.ok(!seCroisent, `⛔ ${e === 0 ? "à trois" : "à quatre"} : les cibles de ${a.nom} et ${b.nom} se recouvrent`);
      }
    }
    /* et un carré reste DANS la boîte des trois, où qu'elle soit */
    for (const o of voisines.filter((x) => x.dans === "PORTES")) {
      const h = etat.find((x) => x.nom === "PORTES");
      assert.ok(o.x >= h.x && o.x + o.l <= h.x + h.l, `⛔ ${e === 0 ? "à trois" : "à quatre"} : ${o.nom} sort de la boîte des trois`);
    }
  }
  const boites = D.ORGANES.filter((o) => o.cible).map((o) => ({ nom: o.nom, dans: o.dans, ...o.cible }));
  /* l'assertion qui garde son mordant sur les paires qu'on vient d'exempter */
  for (const o of boites.filter((x) => x.dans)) {
    const h = boites.find((x) => x.nom === o.dans) || D.ORGANES.find((x) => x.nom === o.dans);
    assert.ok(h, `⛔ ${o.nom} déclare l'hôte « ${o.dans} », qui n'existe pas`);
    const c = h.cible || h;
    assert.ok(o.y >= c.y && o.y + o.h <= c.y + c.h,
      `⛔ ${o.nom} sort verticalement de ${o.dans} — il serait clippé`);
  }
});

/* ══ 7 · LA BIJECTION, LUE DANS LES DEUX SENS ══════════════════════════════════
   ⭐ TÉMOIN : chaque organe du plan a sa clef, et chaque clef a son organe. ⛔ Une
   bijection fausse est COHÉRENTE : seule la seconde lecture, en sens inverse, l'attrape. */
test("7 · plan et clefs se répondent dans les deux sens", () => {
  for (const o of D.ORGANES) {
    assert.ok(D.CLEF_DE[o.nom], `⛔ ${o.nom} est au plan et n'a pas de clef`);
  }
  const noms = new Set(D.ORGANES.map((o) => o.nom));
  for (const nom of Object.keys(D.CLEF_DE)) {
    assert.ok(noms.has(nom), `⛔ la clef « ${nom} » ne désigne aucun organe du plan`);
  }
  const clefs = Object.values(D.CLEF_DE);
  assert.equal(new Set(clefs).size, clefs.length, "⛔ deux organes partagent une clef");
  assert.equal(new Set(D.ORGANES.map((o) => o.nom)).size, D.ORGANES.length, "⛔ deux organes partagent un nom");
});

/* ⭐ TÉMOIN : chaque organe vit dans la dalle qu'il déclare. ⛔ Un `y` juste dans une
   dalle fausse est la faute du 19/09 sur le sac — la grille peignait 104 blg trop bas. */
test("8 · chaque organe tient dans la dalle qu'il nomme", () => {
  const parNom = new Map(D.DALLES.map((d) => [d.nom, d]));
  for (const o of D.ORGANES) {
    const d = parNom.get(o.dalle);
    assert.ok(d, `⛔ ${o.nom} déclare la dalle « ${o.dalle} », qui n'existe pas`);
    const c = o.cible || o;
    assert.ok(c.y >= d.y, `⛔ ${o.nom} démarre à ${c.y}, au-dessus de sa dalle (${d.y})`);
    assert.ok(c.y + c.h <= d.y + d.h, `⛔ ${o.nom} finit à ${c.y + c.h}, sous sa dalle (${d.y + d.h})`);
  }
});

/* ══ 9 · LE PIED : TROIS CARRÉS, PUIS SEND ══════════════════════════════════════
   ⚖️ LOT 311 (NORMES `equipement-portes-carrees`) — il remplace le triangle du 20/09.
   ⭐ TÉMOIN : Gear · Pack · Wares en carrés de même boîte, puis Send à la cote du plan.
   ⛔ `Equipment` est le nom de l'ÉTAPE, jamais d'une porte. */
test("9 · le pied dit Gear · Pack · Wares puis Send, et rien d'autre", () => {
  /* 🔎 lot 441 — la recherche est une porte du TAMBOUR, pas du pied */
  const portes = D.ORGANES.filter((o) => o.dalle !== "TAMBOUR" && (o.sorte === "porte" || o.sorte === "porte-carree"))
    .sort((a, b) => a.x - b.x);
  assert.deepEqual(portes.map((o) => D.CLEF_DE[o.nom]), [...D.PORTES],
    "⛔ le pied de Wares : les trois carrés, puis Send (Eric, 27/09)");
  assert.deepEqual([...D.PORTES], ["gear", "backpack", "wares", "send"]);
  assert.ok(!D.PORTES.includes("equipment"), "⛔ « Equipment » est le nom de l'ÉTAPE, jamais d'un écran");
  const carres = portes.filter((o) => o.sorte === "porte-carree");
  assert.equal(new Set(carres.map((o) => `${o.l}×${o.h}`)).size, 1, "⛔ les trois carrés n'ont pas la même boîte");
  assert.deepEqual([carres[0].l, carres[0].h], [D.RANGEE.carre.l, D.RANGEE.carre.h], "et c'est celle que le plan déclare");
  const send = portes.find((o) => o.sorte === "porte");
  assert.equal(send.l, D.RANGEE.porte.l, "Send garde sa cote");
});

/* ══ 10 · LES EXCEPTIONS SE NOMMENT ════════════════════════════════════════════
   ⭐ TÉMOIN : les deux écarts qui dévient du 8 sacré existent bien dans le plan ET dans
   le corpus. ⛔ Une exception qui ne vit que dans le code est une exception qui n'existe
   pas — et une règle orale n'existe pas non plus. */
test("10 · les écarts qui dévient du 8 sont nommés dans NORMES", () => {
  assert.equal(D.ECART, 8, "l'écart par défaut est celui du sacré n° 3");
  assert.equal(D.ECART_ETAGES, 4, "l'écart entre les deux étages du tambour — revenu à 4 (Eric, 25/09, option a)");
  assert.equal(D.REMBOURRAGE, 4, "le rembourrage d'une dalle de Wares");
  /* 🔄 02/01, LOT 440 — « Resserre encore de 10% les espaces », « Rapproche les token du pied de dalle » (Eric, 00:23 et 00:24) */
  assert.deepEqual([D.ECART_COLONNES, D.ECART_RANGEES, D.PIED_DE_GRILLE], [8.9, 6.5, 8], "⛔ sauf la grille : 8,9 · 6,5 · 8 sous elle");
  for (const ancre of ["equipement-wares-trois-dalles", "equipement-wares-swipe-pagine",
                       "equipement-wares-douze-par-page", "equipement-wares-rembourrage-quatre",
                       "equipement-wares-jeton-et-x2", "equipement-la-fiche-du-catalogue-est-un-x2",
                       "equipement-wares-bourse-et-tally-centres", "equipement-wares-pied-triangle",
                       "equipement-portes-carrees", "equipement-grille-trois-par-quatre", "equipement-entete-du-conteneur"]) {
    assert.ok(NORMES.includes(ancre), `⛔ la loi « ${ancre} » n'est pas dans NORMES.md`);
  }
});

/* ══ 12 · LE FILIGRANE SE DÉDUIT DE LA GRILLE ══════════════════════════════════
   ⭐ TÉMOIN : les quatre cotes du fond se recalculent depuis la grille et le rapport de
   l'image. ⛔ Aucune ne se tape — c'est la règle que le fond du sac porte déjà, et c'est
   elle qui fait qu'une rangée qui bouge emmène le fond avec elle. */
test("12 · le filigrane se déduit de la grille, il ne se tape pas", () => {
  const grille = D.DALLES.find((d) => d.nom === "GRILLE");
  /* 🔄 LOT 440 — il remplit la DALLE, en-tête compris : la grille n'en occupe plus que le bas */
  assert.deepEqual([D.FOND.y, D.FOND.h], [grille.y, grille.h], "le fond suit la dalle, du haut au bas");
  assert.equal(D.FOND.rapport, D.FOND.px.l / D.FOND.px.h,
    "⛔ le rapport se lit sur l'actif, il ne s'arrondit pas — un rapport arrondi est un second écrivain");
  assert.equal(D.FOND.l, D.FOND.h * D.FOND.rapport, "⛔ la largeur suit le rapport de l'image détourée");
  assert.equal(D.FOND.x, (D.DALLE.l - D.FOND.l) / 2, "et l'abscisse la centre sur la dalle");
  assert.ok(D.FOND.y >= grille.y && D.FOND.y + D.FOND.h <= grille.y + grille.h,
    `⛔ le fond sort de sa dalle : ${D.FOND.y} → ${D.FOND.y + D.FOND.h} hors de ${grille.y} → ${grille.y + grille.h}`);
  assert.ok(fs.existsSync(path.join(UI, "assets", D.FOND.image)), `⛔ l'actif ${D.FOND.image} n'est pas là`);
});

/* ══ 11 · LA ROUE PORTE CINQ CRANS ═════════════════════════════════════════════
   ⭐ TÉMOIN : le budget de la piste est exactement un dominant et quatre secondaires.
   ⛔ Un cinquième cran qui ne tiendrait pas se verrait au banc, pas ici — mais une piste
   dont le budget ne tombe plus juste se verra ICI, avant le banc. */
test("11 · la piste du tambour tient un dominant et quatre secondaires", () => {
  assert.equal(D.ROUE.dominant + 4 * D.ROUE.secondaire, D.ROUE.budget, "71 + 4 × 57 = 299");
  assert.ok(D.ROUE.budget <= D.ROUE.piste, "⛔ le budget déborde de la piste");
  assert.equal(D.ROUE.pas, D.ROUE.secondaire + D.ECART, "le pas d'un cran : 57 + 8");
  const etages = D.ORGANES.filter((o) => o.sorte === "roue");
  assert.equal(etages.length, 2, "⛔ le tambour de Wares a DEUX étages (Eric, 20/09)");
  assert.equal(etages[1].y - (etages[0].y + etages[0].h), D.ECART_ETAGES,
    "et ils sont séparés par les 4 blg dictés, pas par le 8 par défaut");
  /* chaque étage a ses deux tuners — un étage muet serait un étage qu'on ne peut pas tourner */
  assert.equal(D.ORGANES.filter((o) => o.sorte === "tuner").length, 2 * etages.length,
    "⛔ il manque une paire de tuners : un étage ne se tourne pas");
});

/* ══ 13 · LA CALE, ET C'EST UNE IDENTITÉ ═══════════════════════════════════════
   🔴 CE QUI L'A FAIT NAÎTRE — Eric, 2026-09-20 : *« problème de centrage sur les crans de
   droite, et ça bloque »*. La cale valait la MOITIÉ DU VIDE (137) et oubliait que le ruban
   pose aussi un écart entre elle et le premier cran. Centrer le cran k demandait donc
   `écart + pas × k`, quand le module écrit `pas × k`.
   ⭐ POURQUOI PERSONNE NE L'A VU PENDANT DEUX JOURS : le `scroll-snap` rattrapait les 8 blg.
   L'organe était faux et rendait juste — tant qu'il restait de la course. Il ne rendait plus
   juste qu'au bout, là où la course manque. ⛔ Un organe qui n'est juste que grâce à un
   correcteur attend le jour où le correcteur n'a plus de marge.
   ⭐ TÉMOIN NOMMÉ AVANT MESURE : l'identité de centrage. Éprouvé ROUGE à 137. */
test("13 · la cale met le premier cran au centre de la piste — et `scrollLeft = pas × k` est exact", () => {
  const ecart = D.ROUE.pas - D.ROUE.tuile;
  assert.equal(D.ROUE.cale + ecart + D.ROUE.tuile / 2, D.ROUE.piste / 2,
    `⛔ à scrollLeft = 0 le premier cran n'est pas sous le viseur : ` +
    `${D.ROUE.cale} + ${ecart} + ${D.ROUE.tuile / 2} ≠ ${D.ROUE.piste / 2}`);
});

/* ══ 14 · ET LE DERNIER CRAN PEUT ATTEINDRE LE CENTRE ══════════════════════════
   🔴 L'AUTRE MOITIÉ DU *« ça bloque »*, et elle est arithmétique : centrer le DERNIER cran
   demande `pas × (n − 1)` de course, et la course maximale vaut `contenu − piste`. Si la
   seconde est plus courte que la première, le navigateur SERRE le défilement — la roue
   s'arrête, le cran marqué n'est pas celui qui est sous le viseur, et rien n'accuse.
   📏 MESURÉ AU NAVIGATEUR sur six crans : course maximale **196**, course réclamée **325**.
   Seuls les trois premiers crans pouvaient se poser.
   ⚠️ ET JE DIS CE QUE CE GARDE NE PEUT PAS ACCUSER, parce que je l'ai éprouvé : à la cale
   fautive de 137 il reste **VERT**. La géométrie permettait la course ; c'est le RENDU qui la
   refusait — la cale de queue avait une hauteur nulle, donc elle ne comptait pas dans le
   `scrollWidth`. Ce témoin-ci ne garde donc pas l'incident du 20/09 : il garde la géométrie
   contre un futur réglage de `cale`, `pas` ou `piste`. ⭐ Le témoin de l'incident, lui, vit
   dans `tests/wares-ecran.test.mjs` — c'est la hauteur déclarée de la cale.
   ⛔ Éprouvé ROUGE en rétrécissant la cale : à 60 la course manque dès 12 crans. */
test("14 · le dernier cran atteint le viseur, quel que soit le nombre de crans", () => {
  const ecart = D.ROUE.pas - D.ROUE.tuile;
  for (const n of [1, 2, 3, 6, 12, 33]) {
    const contenu = 2 * D.ROUE.cale + n * D.ROUE.tuile + (n + 1) * ecart;
    const course = contenu - D.ROUE.piste;
    assert.ok(course >= D.ROUE.pas * (n - 1),
      `⛔ à ${n} crans la course manque : ${course} disponible pour ${D.ROUE.pas * (n - 1)} réclamés`);
  }
});

test("275 · ⚖️ WARES TIENT SOUS LE BELT DE 65 : 4 · 40 · 4 · 40 · 4, et 1 blg pris au bord du pied", () => {
  /* ⚖️ Eric, 25/09 : « tu peux récupérer 4 entre les tambours, et après tu récupères là où ça
     impacte le moins » — « a ». 🗄️ Le lot 274 avait posé 4·40·8·40·4 ; ce garde le remplace. */
  const [r1, r2] = D.ORGANES.filter((o) => o.sorte === "roue");
  const tambour = D.DALLES.find((d) => d.nom === "TAMBOUR");
  assert.deepEqual([r1.y - tambour.y, r1.h, r2.y - (r1.y + r1.h), r2.h, tambour.y + tambour.h - (r2.y + r2.h)],
    [4, 40, 4, 40, 4], "⚖️ 4 · 40 · 4 · 40 · 4");
  assert.equal(r2.y - (r1.y + r1.h), D.ECART_ETAGES, "⛔ la table et la feuille disent le même écart");
  const pied = D.DALLES.find((d) => d.nom === "PIED");
  const rangee = D.ORGANES.find((o) => o.nom === "RANGEE");
  assert.equal(pied.y + pied.h - (rangee.y + rangee.h), D.REMBOURRAGE_PIED_BAS, "⭐ sous la rangée du bas : 7 (lot 440, « 2x plus de marge basse » ; c'était 3)");
  assert.equal(D.REMBOURRAGE_PIED_BAS, 7);
  assert.equal(pied.y + pied.h, D.DALLE.h, "⭐ le bas du pied est le bas de la scène — rien n'est rogné");
  assert.equal(Math.round(D.ROUE.hauteurDominante / D.ROUE.loupe * 100) / 100, D.ROUE.hauteur,
    "⭐ la case non zoomée se déduit de la zoomée par la loupe (40 ÷ 1,2456)");
});

/* ══ 315 · LE PIED DE WARES EST CELUI DE PACK ═══════════════════════════════════
   ⚖️ Eric, 2026-09-27, mot pour mot : *« Harmonise le pied de page pack et wares, prends pack comme
   modèles, déplace encumbrance sous l'or dans wares »*.
   ⭐ TÉMOIN NOMMÉ AVANT MESURE : les organes que les deux pieds partagent ont, dans le plan de
   Wares, EXACTEMENT les cotes du plan du sac — dessin ET cible.
   🔄 30/12, LOT 421 — le pied redicté par Eric (« Drop here centré, destination à gauche […] send à droite /
   Navigation interne sous drop here ») : la bourse est descendue au centre du rang du bas ; l'encombrement se pose
   À SA GAUCHE, sur son axe, centré dans la bande libre entre la lune et elle, deux lignes de 14 au plus.
   🗄️ Jusque-là il était SOUS l'or, quand l'or était en haut à droite du pied.
   🔄 30/12, LOT 424 — la lune a quitté ce rang (le double écran est un carré, à gauche des trois) : la bande libre va du
   bord de la dalle à la bourse, et l'encombrement s'y centre. 🗄️ Jusque-là : entre la lune (au bord gauche) et la bourse. */
test("315 · le pied de Wares a les cotes de Pack, et l'encombrement est à gauche de l'or, sur son rang", () => {
  const W = Object.fromEntries(D.ORGANES.map((o) => [o.nom, o]));
  const P = Object.fromEntries(SAC.ORGANES.map((o) => [o.nom, o]));
  const cotes = (o) => ({ x: o.x, y: o.y, l: o.l, h: o.h, cible: o.cible || null });
  for (const nom of ["COLLECTEUR", "PURSE", "PARTY TALLY", "TALLY", "SEND VERS", "LUNE", "RANGEE", "SEND", "PORTES", "GEAR", "BACKPACK", "WARES"]) {
    assert.ok(W[nom], `⛔ ${nom} n'est plus au plan de Wares`);
    assert.deepEqual(cotes(W[nom]), cotes(P[nom]), `⛔ ${nom} : Wares et Pack ne disent pas la même cote`);
  }
  assert.deepEqual([W.MONTANT.x, W.MONTANT.y, W.MONTANT.l, W.MONTANT.h], [P.PURSE.x, P.PURSE.y, P.PURSE.l, P.PURSE.h],
    "⛔ le montant n'est plus posé SUR la bourse");
  const { ENCOMBREMENT: E, PURSE: B, "SEND VERS": S, LUNE: L, PORTES: C } = W;
  assert.equal(E.y + E.h / 2, B.y + B.h / 2, "⛔ l'encombrement n'est pas sur l'axe de la bourse");
  assert.ok(E.x + E.l <= B.x, "⛔ l'encombrement n'est pas À GAUCHE de l'or");
  assert.equal(L.cible.y, C.y, "le carré du double écran est sur le rang des trois, ⛔ plus sur celui de la bourse");
  assert.ok(E.x >= D.REMBOURRAGE, "⛔ l'encombrement mord le bord de la dalle");
  assert.equal(E.x, B.x - (E.x + E.l), "⛔ il n'est pas centré dans la bande libre, du bord de la dalle à la bourse");
  assert.ok(E.y >= S.cible.y + S.cible.h, "⛔ l'encombrement passe sous le dropdown `Send to`");
  assert.ok(E.h <= 28, "deux lignes de 14 au plus");
  const { colonnes, rangees } = D.pistesDuPied();
  const pied = D.DALLES.find((d) => d.nom === "PIED");
  assert.deepEqual([colonnes[0], colonnes.at(-1), rangees[0], rangees.at(-1)], [0, D.DALLE.l, 0, pied.h],
    "⛔ la grille du pied ne ferme pas sur les bords de sa dalle");
  /* 🔄 LOT 424 — la grille trace AUSSI les lignes de la place à quatre : la boîte des trois et les deux Tally y tombent */
  for (const nom of ["PORTES", "TALLY", "PARTY TALLY"]) {
    const q = D.aQuatre(W[nom]).cible || D.aQuatre(W[nom]);
    assert.ok(colonnes.includes(q.x) && colonnes.includes(q.x + q.l), `⛔ ${nom} : sa place à quatre n'est pas sur la grille`);
  }
});
