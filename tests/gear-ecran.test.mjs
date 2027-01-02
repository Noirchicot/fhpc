/* ══ LE GARDE DE L'ÉCRAN R (Gear) — lot 212, 2026-09-16 ═══════════════════════

   🔴 CE QU'IL DÉFEND : que la disposition posée au dépôt soit BIEN la table
   générée (`Plan-ecran-R/R_cotes.json` → `R_declaration.js`), et que cette
   table tienne les lois du 15/09 — la dalle, la marge, les deux gouttières,
   le jeton des tokens, le plancher des cibles, aucun chevauchement, le budget
   vertical fermé. Les neuf gardes du générateur sont en Python, dans le vault :
   ils ne tournent pas ici. Ceux-ci sont leur écho en `node:test`, pour que
   `npm test` rougisse le jour où quelqu'un retouche un nombre à la main.

   ⛔ SA LIMITE : il lit la table et le DOM du stub. Il ne mesure aucun rendu —
   la preuve en blg (`getBoundingClientRect() ÷ --echelle`) se prend au
   navigateur, et elle est dans le rapport du lot. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";
globalThis.document = createTestDocument();

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const UI = path.join(ROOT, "ui", "builder");
const D = await import("../ui/builder/gear-disposition.mjs");
const { construireLEcranGear, feuilleDesCotes, CLEF_DE, DESTINATIONS, libelleDe, BOURSE, reglesDeLaBourse } =
  await import("../ui/builder/gear-ecran.mjs");
const { BOITES, SLOT_VERS_BOITES } = await import("../ui/builder/b3-disposition.mjs");
/* ⭐ LA LOI DU LIEU EST SORTIE DE LA COQUILLE LE 19/09 au soir, justement pour
   qu'un garde puisse l'interroger au lieu de lire du texte. */
const { lieuDeLaBoite, seRange, boiteDeSection, SECTION_PARTY } =
  await import("../ui/builder/equipment-step.mjs");
const TABLE = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "gear-cotes.json"), "utf8"));
const tokens = stripComments(fs.readFileSync(path.join(UI, "tokens.css"), "utf8"));
const shell = stripComments(fs.readFileSync(path.join(UI, "shell.css"), "utf8"));

const { DALLE, BELT_H, MARGE, TOUCH, JETON, ORGANES, ETAGES, DEBORD_DU_JETON, BARRE } = D;
const jetons = ORGANES.filter((o) => o.sorte === "jeton");
const dessins = ORGANES.filter((o) => o.creation !== false);   // les lunes : `creation: false` au plan
const rect = (o) => ({ x: o.x, y: o.y, l: o.l, h: o.h });
const cibleDe = (o) => (o.cible ? { x: o.cible.x, y: o.cible.y, l: o.cible.l, h: o.cible.h } : rect(o));
const secants = (a, b) => a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;
/* ⚖️ LA SEULE INCLUSION ADMISE : un voyant `dans` un bouton (le MONTANT sur la
   bourse, Eric 16/09 soir). Ce n'est pas un chevauchement, c'est une inclusion,
   et elle se VÉRIFIE : la boîte tient entièrement dans son hôte. Tout autre
   croisement rougit. (Le gel du 17/09 — MONTANT mordait TORSO/BACK 3 — est
   levé par la descente de la bourse : plus d'exception nommée.) */
const hote = (a, b) => (a.dans === b.nom ? b : b.dans === a.nom ? a : null);
const contenu = (d, h) => h.x <= d.x && h.y <= d.y && d.x + d.l <= h.x + h.l && d.y + d.h <= h.y + h.h;

/* ══ 1 — LA DÉCLARATION EST LA TABLE, PAS UNE COPIE QUI DÉRIVE ═══════════ */

test("1 — la déclaration posée au dépôt EST la table du plan (mêmes organes, mêmes cotes)", () => {
  const parNom = Object.fromEntries(TABLE.boites.map((b) => [b.nom, b]));
  assert.equal(ORGANES.length, TABLE.boites.length, "même compte d'organes que la table");
  for (const o of ORGANES) {
    const t = parNom[o.nom];
    assert.ok(t, `« ${o.nom} » est dans la déclaration mais pas dans la table`);
    for (const k of ["x", "y", "l", "h", "sorte"]) assert.equal(o[k], t[k], `${o.nom}.${k}`);
  }
  assert.deepEqual([DALLE.l, DALLE.h, BELT_H, MARGE, TOUCH], [TABLE.dalle.l, TABLE.dalle.h, TABLE.belt, TABLE.marge, TABLE.touch]);
  assert.deepEqual({ ...ETAGES }, TABLE.etages);
});

test("1 bis — le jeton de la déclaration EST celui des tokens, et la cible est `--touch`", () => {
  const [, caseL] = tokens.match(/--objet-case:\s*([\d.]+)px/) || [];
  const [, caseH] = tokens.match(/--objet-h:\s*([\d.]+)px/) || [];
  const [, touche] = tokens.match(/--touch:\s*(\d+)px/) || [];
  assert.equal(JETON.l, Number(caseL)); assert.equal(JETON.h, Number(caseH));
  assert.equal(TOUCH, Number(touche));
  for (const j of jetons) assert.deepEqual([j.l, j.h], [JETON.l, JETON.h], `${j.nom} n'est pas un jeton 78,3 × 43,2`);
  /* ⚖️ LOT 440 — « réduire de 10% la taille de tous les tokens » : 87 × 48 moins 10 %, et la cible, elle, ne descend pas */
  assert.deepEqual([JETON.l, JETON.h], [87 * 0.9, 48 * 0.9].map((v) => Math.round(v * 100) / 100));
  assert.ok(JETON.h + 2 * DEBORD_DU_JETON >= TOUCH, "⛔ la cible du jeton descend sous 44");
});

/* ══ 2 — LES LOIS DU PLAN ══════════════════════════════════════════════════ */

test("2 — rien à moins de 4 d'un bord, et rien hors de la dalle (les dessins)", () => {
  for (const o of dessins) {
    assert.ok(o.x >= MARGE && o.y >= BELT_H + MARGE && o.x + o.l <= DALLE.l - MARGE && o.y + o.h <= DALLE.h - MARGE,
      `⛔ ${o.nom} mord la marge : ${o.x},${o.y} ${o.l}×${o.h}`);
  }
});

test("2 bis — ⚖️ LOT 440 : chaque case à la place du dessin d'Eric, la CÉSURE de 8, et le pied de Pack", async () => {
  /* 🔄 02/01, LOT 440 — Eric, 01/01 : « dans gear on va aussi gagner en oxygène », puis son dessin du 02/01 (« Léger déplacement des
     espaces »). Les hauteurs sont des ÉTAGES, chacun à un endroit du corps (NORMES `equipement-gear-places-0201`) : deux jetons
     d'une même colonne ne se touchent jamais, et le corps garde 8 au pied. 🗄️ Jusque-là : six rangées de 48, séparées de 4 ou 8. */
  const { DALLES } = await import("../ui/builder/gear-disposition.mjs");
  const hauts = jetons.filter((j) => j.nom !== "SEND COLLECTOR");
  assert.equal(hauts.length, 20, "vingt cases sur le corps");
  for (const a of hauts) for (const b of hauts) if (a !== b && a.y <= b.y && Math.abs(a.x - b.x) < JETON.l)
    assert.ok(b.y - (a.y + a.h) >= 2.9, `${a.nom} → ${b.nom} : ${b.y - a.y - a.h}`);
  for (const j of hauts) assert.ok(j.x >= 8 && j.x + j.l <= DALLE.l - 7.9, `${j.nom} : 8 de marge sur les côtés`);
  const [corps, pied] = DALLES;
  assert.deepEqual([corps.nom, pied.nom], ["CORPS", "PIED"]);
  assert.equal(corps.y, BELT_H, "le corps commence sous le belt");
  assert.ok(Math.abs(corps.y + corps.h - (BELT_H + ETAGES.bas + JETON.h) - 8) < 0.01, "le corps borde sa dernière rangée de 8, la marge basse doublée");
  assert.equal(pied.y - (corps.y + corps.h), 8, "⚖️ la césure vaut 8, comme dans Wares");
  assert.equal(pied.h, 159, "le pied de Wares, au blg près");
  /* 🔄 LOT 440 — 108, 4 de moins : « 2x plus de marge basse ». Les trois rangs sont les mêmes sur les trois écrans. */
  assert.equal(BARRE.y - pied.y, 108, "la rangée du bas à 108 du haut du pied, comme dans Wares");
  assert.equal(BARRE.h, TOUCH, "la barre vaut la cible");
  assert.ok(pied.y + pied.h <= DALLE.h, "⛔ le pied déborde la dalle");
  /* ⚖️ et le pied porte les organes de Pack, aux mêmes écarts à son haut */
  const O = Object.fromEntries(ORGANES.map((o) => [o.nom, o]));
  assert.equal(O["SEND COLLECTOR"].y - pied.y, 7);
  /* 🔄 30/12, LOT 421 — LE PIED REDICTÉ PAR ERIC (« Drop here centré, destination à gauche […] send à droite /
     Navigation interne sous drop here » ; NORMES `equipement-pied-drop-here-centre`) : la destination et Send sur
     le rang du collecteur, les Tally et les carrés au rang suivant, la lune au rang du bas. La bourse a quitté le
     pied pour la main du pantin. 🗄️ Jusque-là : la bourse à 8 du haut du pied, Tally et `Send to` à 68, la lune à 19. */
  assert.equal(Math.round((O["SEND TO"].y - pied.y) * 10) / 10, 8.6);
  assert.equal(Math.round((O.SEND.y - pied.y) * 10) / 10, 6.6);
  assert.equal(O.TALLY.y - pied.y, 59);
  assert.equal(O.PORTES.y - pied.y, 57);
  /* 🔄 30/12, LOT 424 — le double écran est un CARRÉ, sur le rang des trois (Eric : « Le double screen va être à gauche des
     bouton de navigation interne il devient carré »). 🗄️ Jusque-là : `O.LUNE.y - pied.y === 119`, la lune au rang du bas. */
  assert.equal(O.LUNE.y - pied.y, 59, "le carré du double écran est sur le rang des carrés");
  assert.ok(O.PURSE.y + O.PURSE.h <= corps.y + corps.h, "la bourse est sur le corps, plus dans le pied");
});

test("2 ter — aucun dessin n'en chevauche un autre, aucune cible non plus, et toute cible atteint 44 dans les deux sens", () => {
  /* 🔄 30/12, LOT 424 — LE PIED A DEUX ÉTATS, et la loi vaut DANS CHACUN (`etatsDuPied`) : à trois (pas de carré du double
     écran, chaque organe à sa place), à quatre (le carré présent, la boîte des trois et les Tally décalés d'un demi-pas).
     ⛔ Comparer le carré avec la place à trois de ses voisins accuserait deux organes qui ne coexistent jamais. */
  const etats = D.etatsDuPied(dessins);
  assert.equal(etats[0].length, dessins.length - 1, "à trois : le carré du double écran n'est pas posé");
  assert.equal(etats[1].length, dessins.length, "à quatre : tout est posé");
  for (const [e, etat] of etats.entries()) for (let i = 0; i < etat.length; i++) for (let j = i + 1; j < etat.length; j++) {
    const ou = e === 0 ? "à trois" : "à quatre";
    const h = hote(etat[i], etat[j]);
    if (h) { const d = h === etat[i] ? etat[j] : etat[i]; assert.ok(contenu(d, h), `${ou} : ${d.nom} sort de son hôte ${h.nom}`); continue; }
    assert.ok(!secants(rect(etat[i]), rect(etat[j])), `${ou} — dessins sécants : ${etat[i].nom} × ${etat[j].nom}`);
    assert.ok(!secants(cibleDe(etat[i]), cibleDe(etat[j])), `${ou} — cibles sécantes : ${etat[i].nom} × ${etat[j].nom}`);
  }
  /* et à quatre, les QUATRE carrés sont centrés sur la dalle, au même pas (« Les 4 ou 3 boutons toujours centrés ») */
  for (const [e, etat] of etats.entries()) {
    const carres = etat.filter((o) => o.sorte === "porte-carree" || o.sorte === "lune").map((o) => cibleDe(o)).sort((a, b) => a.x - b.x);
    assert.equal(carres.length, e === 0 ? 3 : 4);
    assert.equal(carres[0].x + (carres.at(-1).x + carres.at(-1).l), DALLE.l, `${e === 0 ? "trois" : "quatre"} carrés centrés sur la dalle`);
    for (let i = 1; i < carres.length; i++) assert.equal(carres[i].x - carres[i - 1].x, D.PAS_DES_CARRES, "au même pas");
    assert.ok(carres.every((c) => c.y === carres[0].y && c.l === TOUCH && c.h === TOUCH), "sur un rang, cibles de 44");
  }
  for (const o of dessins) {
    if (o.sorte === "jeton") continue;    // un jeton est plus grand que la cible dans les deux sens (48 > 44 ; 87 > 44)
    if (o.sorte === "voyant") continue;   // un voyant se lit, il n'a AUCUNE cible (artefact 15/09)
    const c = cibleDe(o);
    assert.ok(c.l >= TOUCH && c.h >= TOUCH, `⛔ ${o.nom} : cible ${c.l} × ${c.h} sous le plancher 44`);
    /* et la cible CONTIENT le dessin */
    assert.ok(c.x <= o.x && c.y <= o.y && c.x + c.l >= o.x + o.l && c.y + c.h >= o.y + o.h, `${o.nom} : le dessin sort de sa cible`);
  }
});

test("2 quater — ⚔️ ATTAQUE : une cible de 40 rougirait", () => {
  const faux = { nom: "X", sorte: "bouton", x: 327, y: 236, l: 40, h: 40, cible: { x: 327, y: 234, l: 40, h: 44 } };
  const c = cibleDe(faux);
  assert.equal(c.l >= TOUCH && c.h >= TOUCH, false, "le plancher se voit bien sur la largeur aussi — c'est la faute que le plan portait");
});

/* ══ 3 — LA TABLE NOM → CLEF, ET LE DÉPÔT QUI LA PORTE ═════════════════════ */

test("3 — chaque organe posé a une clef, chaque clef est unique, et les emplacements existent au dépôt", () => {
  const clefs = [];
  for (const o of ORGANES) {
    /* ⚖️ HORS CRÉATION, MAIS PAS DE LA MÊME FAÇON — et la nuance est tout le sujet.
       Les quatre LUNES appartiennent à un autre écran (double vue, fiche) : elles
       n'ont pas de clef du tout, rien ici ne les connaît.
       Le GROUP TALLY, lui, appartient à CET écran mais à un autre MOMENT — Eric,
       16/09 : « n'apparaît que quand un des joueurs ou DM envoie vers le party
       inventory ». Il a donc une clef et une cote posée, et c'est la DONNÉE qui
       décide s'il se montre. ⛔ Lui refuser sa clef obligerait à le poser plus tard
       par une seconde règle écrite ailleurs — deux écrivains pour une place. */
    if (o.creation === false) {
      if (o.nom === "PARTY TALLY") {
        assert.equal(CLEF_DE[o.nom], "party-tally", "le Group Tally a sa clef : sa place est réservée");
        /* ⛔ SA CIBLE, PAS SON DESSIN : depuis qu'Eric a réduit les parchemins à 40
           (16/09 au soir), la règle pose la BOÎTE DE CIBLE et laisse des bords
           transparents porter l'écart. Comparer `o.x` ici aurait rougi pour la
           bonne raison — je l'ai écrit, et le garde me l'a dit. */
        assert.ok(feuilleDesCotes().includes(`[data-organe="party-tally"]{left:${cibleDe(o).x}px`), "et sa cote est posée d'avance");
        clefs.push(CLEF_DE[o.nom]);
        continue;
      }
      assert.fail(`${o.nom} : hors création sans être le Group Tally`);
    }
    assert.ok(CLEF_DE[o.nom], `« ${o.nom} » n'a pas de clef`);
    clefs.push(CLEF_DE[o.nom]);
  }
  assert.equal(new Set(clefs).size, clefs.length, "deux organes se partagent une clef");
  const boites = new Set(BOITES.map((b) => b.clef));
  for (const j of jetons) {
    const clef = CLEF_DE[j.nom];
    if (["collecteur", "sol1", "sol2"].includes(clef)) continue;   // hors personnage : pas des boîtes du rangement
    assert.ok(boites.has(clef), `${j.nom} → ${clef} n'existe pas dans BOITES`);
  }
  assert.ok(SLOT_VERS_BOITES.torso.includes("torse3") && SLOT_VERS_BOITES.back.includes("torse3"),
    "la troisième boîte du torse reçoit torso et back");
});

test("3 bis — les libellés sont ceux du croquis : sans numéro, sans `opt`", () => {
  assert.equal(libelleDe("HEAD/NECK 1"), "HEAD/NECK");
  assert.equal(libelleDe("BODY FORGING opt"), "BODY FORGING");
  assert.equal(libelleDe("BELT"), "BELT");
  assert.equal(libelleDe("FOOT/LEG 2"), "FOOT/LEG", "Eric, 16/09 : « foot leg mieux » — au plan depuis");
  /* et le dépôt ne dit plus « Sheath » nulle part dans sa table */
  assert.ok(!BOITES.some((b) => /sheath/i.test(b.nom)), "« Sheath » est périmé (croquis du 15/09)");
});

/* ══ 4 — LA FEUILLE DES COTES : une règle par organe, les px de la table ════ */

test("4 — la feuille construite pose chaque organe à ses px du plan, sous le belt", () => {
  const css = feuilleDesCotes();
  for (const o of dessins) {
    const id = CLEF_DE[o.nom];
    /* 🔄 30/12, LOT 421 — `Send` et la boîte des trois carrés sont des organes du plan : la feuille les pose.
       Restent hors d'elle les carrés (rangés dans leur boîte) et le `?` (la coquille). */
    /* 🔄 30/12, LOT 424 — ni le carré du double écran (`LUNE`, `dans: "PORTES"`), rangé en tête de la même boîte. */
    if (o.sorte === "porte-carree" || o.sorte === "rond" || o.sorte === "lune") {
      assert.ok(!css.includes(`[data-organe="${id}"]`), `${o.nom} n'est pas posé par la feuille`);
      continue;
    }
    const m = css.match(new RegExp(`\\[data-organe="${id}"\\]\\{([^}]*)\\}`));
    assert.ok(m, `pas de règle pour ${o.nom}`);
    const boite = o.sorte === "jeton" ? rect(o) : cibleDe(o);
    /* 🔄 LOT 424 — la feuille arrondit au centième (`px`) : 96,125 s'écrit 96.13, et le garde arrondit comme elle */
    assert.ok(m[1].includes(`left:${Math.round(boite.x * 100) / 100}px`), `${o.nom} : left`);
    assert.ok(m[1].includes(`top:${Math.round((boite.y - BELT_H) * 100) / 100}px`), `${o.nom} : top ${boite.y - BELT_H}`);
    if (o.sorte === "jeton") assert.ok(!/width|height/.test(m[1]), "un jeton lit sa cote dans les tokens, pas dans la feuille");
    else assert.ok(m[1].includes(`width:${boite.l}px`) && m[1].includes(`height:${boite.h}px`), `${o.nom} : la boîte est la cible`);
  }
  /* 🔄 30/12, LOT 424 — LA PLACE À QUATRE : portée par l'état de la dalle (`data-lune`), `left` et `width` seuls (la boîte
     des carrés s'élargit d'un pas, les Tally s'écartent), et seulement sur grand écran */
  /* ⭐ lus dans TOUT le plan : le Party Tally est hors création (`creation: false`), et sa place à quatre est posée d'avance comme l'autre */
  const aQuatre = ORGANES.filter((x) => x.double && x.sorte !== "porte-carree");
  assert.deepEqual(aQuatre.map((o) => o.nom).sort(), ["PARTY TALLY", "PORTES", "TALLY"]);
  for (const o of aQuatre) {
    const q = cibleDe(D.aQuatre(o));
    assert.ok(css.includes(`.gear[data-lune="oui"] > [data-organe="${CLEF_DE[o.nom]}"]{left:${Math.round(q.x * 100) / 100}px;width:${q.l}px}`), `${o.nom} : sa place à quatre`);
  }
  assert.ok(!feuilleDesCotes({ grandEcran: false }).includes("data-lune"), "⛔ un téléphone n'a ni le carré ni ses règles");
  const r = css.match(/\.gear > \.gear-rangee\{([^}]*)\}/);
  /* 🔄 LOT 421 — la rangée ne porte plus que la borne : sa boîte est la cible du `?` */
  const borne = ORGANES.find((o) => o.sorte === "rond").cible;
  assert.ok(r && r[1].includes(`left:${borne.x}px`) && r[1].includes(`top:${BARRE.y - BELT_H}px`)
    && r[1].includes(`width:${borne.l}px`) && r[1].includes(`height:${BARRE.h}px`), "la rangée est posée sur la cible du `?`");
  assert.deepEqual([borne.y, borne.h], [BARRE.y, BARRE.h], "et cette cible est au rang du bas");
});

test("4 bis — shell.css ne porte AUCUNE position de l'écran : les cotes sont dans la table", () => {
  /* 🔴 RÉÉCRIT LE 2026-09-17 (lot 213), ET LA RAISON EST DANS TRAPS : ce garde
     épelait une IMPLÉMENTATION — le texte exact `.gear {` et `.gear-porte::before {`
     — au lieu de l'invariant. La fiche X1 recouvre la même dalle que R, donc les
     deux écrans partagent leur bloc (`.gear, .x1 {`) et leur place dans la famille
     des boutons (`.gear-porte::before, .x1-porte::before {`).
     ⛔ CE QUE ÇA A PRODUIT, ET C'EST LE DÉFAUT QU'ON NE VOIT PAS : `.gear {` ne
     matchait plus que la ligne du cran serré, 365 lignes plus bas — le garde a
     continué de passer en mesurant un bloc de trois lignes au lieu du bloc de
     l'écran. Une preuve qui cesse de prouver EN RESTANT VERTE.
     ⭐ Il cherche donc maintenant le bloc par ce qu'il EST (le sélecteur de la
     dalle, seul ou accompagné) et la famille par APPARTENANCE à une liste, pas par
     une fin de ligne. */
  const debut = shell.search(/^\.gear(?:,\s*\.[\w-]+)*\s*\{$/m);
  assert.ok(debut > 0, "le bloc de la dalle existe, seul ou partagé avec la fiche X1");
  const bloc = shell.slice(debut, shell.indexOf(".gear-porte", debut));
  assert.ok(bloc.length > 100, "et le garde mesure bien le bloc de l'écran, pas trois lignes");
  assert.ok(!/\b(left|top)\s*:\s*\d*\.?\d+px/.test(bloc), "une position en dur dans shell.css serait une cote recopiée");
  /* 🔴 CE GARDE ÉPELAIT ENCORE UNE IMPLÉMENTATION, et c'est la faute que son propre
     commentaire condamne trente lignes plus haut. Il exigeait `.gear {` SEUL ; le lot 218
     partage la règle avec Wares (`.gear, .wares {`), exactement comme X1 partage le bloc de
     la dalle. ⭐ Ce qui compte est que `.gear` soit DANS la liste qui pose le cran, pas qu'il
     y soit seul — la même forme que les deux marques ci-dessus. */
  /* 🔄 30/12, lot 418 — le cran vaut `--t5` : en Nodesto (la police des boutons du site), 18 tient où Inter demandait 12. */
  assert.match(shell, /\.gear\s*[,{][^{}]*\{ --bouton-cran-serre: var\(--t5\); \}/,
    "l'exception du cran est nommée sur l'écran, seule ou partagée");
  /* les trois portes sont de la famille : corps, face et plancher les listent —
     ⭐ en tête de liste OU au milieu, ce qui compte est d'y être. */
  for (const marque of [".gear-porte::before", ".gear-porte::after"]) {
    assert.match(shell, new RegExp(marque.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*[,{]"),
      `la famille des boutons ne liste pas ${marque}`);
  }
  /* et le PLANCHER de 77 : on cherche la règle par ce qu'elle POSE (la cote de la
     famille petite), puis on demande si la porte est dans sa liste. ⛔ Recopier la
     fin du sélecteur reviendrait à épeler l'implémentation, ce que ce garde vient
     de payer. */
  const plancher = shell.match(/:is\(([^)]*)\)[^{]*\{[^}]*min-width: var\(--bouton-petit\)/);
  assert.ok(plancher, "la règle du gabarit petit existe et pose `--bouton-petit`");
  assert.ok(plancher[1].split(",").map((m) => m.trim()).includes(".gear-porte"),
    "la porte de R est dans la liste du gabarit petit");
});

/* ══ 5 — LE DOM : ce que l'écran rend ══════════════════════════════════════ */

function rendu(options) {
  return construireLEcranGear(options).noeud;
}
const tous = (n, sel) => [...n.querySelectorAll(sel)];

test("5 — l'écran rend chaque organe posé du plan, une fois — et la lune seulement sur grand écran", () => {
  const n = rendu({});
  const ids = tous(n, "[data-organe]").map((e) => e.dataset.organe);
  /* 🌕 LOT 307 — la lune (`grandEcran`) n'est posée que si l'étape la donne */
  /* 🔄 LOT 421 — `Send` et la boîte des carrés (`portes`) sont posés comme les autres organes */
  const attendus = dessins.filter((o) => !["porte-carree", "rond"].includes(o.sorte) && o.grandEcran !== true).map((o) => CLEF_DE[o.nom]);
  /* le montant : de la table s'il y est, déduit de PURSE sinon — dans les deux cas rendu une fois */
  if (!ORGANES.some((o) => o.nom === "MONTANT")) attendus.push("montant");
  attendus.push("party-tally");   /* posé bien que `creation: false` : son voile dit qu'il est vide */
  assert.deepEqual(ids.sort(), attendus.sort());
  assert.equal(ORGANES.filter((o) => o.creation === false).length, 1, "le Party Tally est au plan, hors création");
  /* 🌕 LOT 307 — UNE lune (Eric, 27/09 : « une lune qui propose un dropdown »), à gauche */
  const lunes = ORGANES.filter((o) => o.sorte === "lune");
  assert.equal(lunes.length, 1);
  assert.equal(lunes[0].grandEcran, true);
  assert.equal(n.querySelector('[data-organe="lune"]'), null, "sans la place : pas de lune");
  const sonde = document.createElement("select"); sonde.dataset.organe = "lune";
  assert.equal(rendu({ lune: sonde }).querySelector('[data-organe="lune"]'), sonde, "avec : posée");
  /* 🔄 30/12, LOT 424 — c'est un CARRÉ, rangé EN TÊTE de la boîte des trois ; et la dalle DIT qu'elle le porte : c'est cet
     état qui élargit la boîte et centre les quatre */
  const boiteDesCarres = rendu({ lune: sonde }).querySelector('[data-organe="portes"]');
  assert.equal(boiteDesCarres.children[0], sonde, "en tête de la boîte des carrés");
  assert.equal(boiteDesCarres.children.length, 4, "quatre carrés");
  assert.equal(n.querySelector('[data-organe="portes"]').children.length, 3, "⛔ sans lui : trois");
  assert.equal(rendu({ lune: sonde }).dataset.lune, "oui");
  assert.equal(n.dataset.lune, undefined, "⛔ sans lui, la dalle ne dit rien");
  /* ⚖️ LE GROUP TALLY EST TOUJOURS POSÉ, ET C'EST LE VOILE QUI DIT SON ÉTAT — Eric,
     16/09 au soir : *« tu l'as pas mis »*. Il avait raison : rien n'alimente encore
     `compteParty`, donc « conditionnel » voulait dire « jamais », et une place
     réservée que rien n'occupe n'est pas un organe, c'est un trou.
     ⛔ CE GARDE TENAIT LE CONTRAIRE ET IL AVAIT TORT AVEC MOI : il vérifiait
     l'absence, donc il aurait défendu la faute. Il tient maintenant la présence, et
     l'état se lit sur `data-compte` — que le voile à 20 % traduit à l'œil. */
  const pt = n.querySelector('[data-organe="party-tally"]');
  assert.ok(pt, "le Group Tally est posé, même vide — son voile dit qu'il est vide");
  assert.equal(pt.dataset.compte, "0");
  assert.equal(rendu({ compteParty: 0 }).querySelector('[data-organe="party-tally"]').dataset.compte, "0");
  assert.equal(rendu({ compteParty: 7 }).querySelector('[data-organe="party-tally"]').dataset.compte, "7");
  assert.match(rendu({ compteParty: 7 }).querySelector('[data-organe="party-tally"]').getAttribute("aria-label"), /^Party tally — 7 lines$/);
  /* et la feuille lui donne SON parchemin, pas celui du Tally personnel */
  assert.match(shell, /\[data-organe="party-tally"\]\s*\{\s*background-image:\s*var\(--icone-parchemin-party\)/);
  /* ⚖️ UN TALLY VIDE S'EFFACE AU LIEU DE S'ENTOURER — Eric, 16/09 au soir : « plutôt
     que de faire un halo… mets un voile à 10 % sur l'image ». ⛔ Et le halo ne doit
     pas revenir par une autre porte : il disait la même chose une seconde fois. */
  assert.match(shell, /\.gear-bouton\[data-organe="party-tally"\]\s*\{\s*opacity:\s*var\(--organe-eteint\)/);
  /* ⚖️ LE MÊME VOILE HABILLE L'EMPLACEMENT OPTIONNEL — Eric, 16/09 : « le body forging,
     mets-le à 20 %, idem », « l'optionnel uniquement ». ⛔ UN SEUL JETON POUR LES DEUX :
     deux nombres de même valeur auraient divergé au premier réglage. */
  assert.match(shell, /\.gear-emplacement\[data-optionnelle\]\s*\{\s*opacity:\s*var\(--organe-eteint\)/);
  assert.ok(!/opacity:\s*\.6/.test(shell.slice(shell.indexOf(".gear-emplacement[data-optionnelle]"))),
    "⛔ le .6 hérité d'un autre écran ne revient pas");
  assert.match(shell, /:not\(\[data-compte="0"\]\)\s*\{\s*opacity:\s*1\s*;?\s*\}/, "plein dès la première ligne");
  assert.match(tokens, /--organe-eteint:\s*\.\d+/, "le voile est un jeton, pas un littéral perdu dans la feuille");
  assert.ok(!/opacity:\s*var\(--organe-eteint\)[^}]*box-shadow/.test(shell), "⛔ le halo du tally est retiré, il ne revient pas");
  /* ⚖️ ET LE NOM D'UNE PLACE EN ATTENTE EST EN ITALIQUE, encre douce — Eric, 16/09 :
     « pour les emplacements et les collecteurs, idem ». ⭐ Une seule règle les tient
     tous les deux : `.gear-nom` est porté par l'emplacement vide ET par le collecteur. */
  assert.match(shell, /\.gear-nom\s*\{[^}]*font-style:\s*italic/);
  assert.match(shell, /\.gear-nom\s*\{[^}]*color:\s*var\(--text-soft\)/);
  assert.match(shell, /\.gear-nom\s*\{[^}]*font-size:\s*var\(--t1\)/);
  /* ⚖️ CENTRÉ DANS LES DEUX SENS, DONC SANS ENFANT VIDE — Eric, 16/09 au soir. Un
     `<span>` vide ne se voit pas mais compte dans le flex : le mot cessait d'être au
     milieu sans qu'on voie pourquoi. ⛔ Le vide ne se pose pas. */
  const vide = rendu({}).querySelector(".gear-collecteur");
  assert.equal(vide.children.length, 1, "un collecteur vide n'a QUE son nom");
  assert.equal(vide.children[0].className, "gear-nom");
  /* ⚠️ LE CAS DÉGRADÉ, ET IL EST NOMMÉ POUR NE PAS ÊTRE PRIS POUR LA RÈGLE : une
     collecte qui désigne un index qu'aucune boîte ne porte. L'écran ne peut pas
     nommer ce qu'il ne trouve pas, alors il compte — plutôt que de mentir en se
     disant vide. ⛔ Le cas NORMAL est plus bas : le collecteur NOMME son objet. */
  const orphelin = rendu({ collecte: new Set(["introuvable"]) }).querySelector(".gear-collecteur");
  assert.equal(orphelin.children.length, 2, "à défaut de le nommer, il dit qu'il retient quelque chose");
  assert.equal(orphelin.children[1].textContent, "1 to send");
  /* et le mot du dropdown ne cède jamais sa place au select */
  /* 🔄 LOT 318 — le mot est celui de l'organe partagé (`.destination-mot`), sur les trois écrans */
  /* 🔄 30/12, LOT 421 — le mot est DANS le menu, en haut (Eric : « destintation marqué dans dropdown pas au dessus ») */
  assert.match(shell, /\.destination-mot\s*\{\s*align-self:\s*start/, "toujours visible, en haut du menu");
  assert.match(tokens, /--icone-parchemin-party:\s*url\(/);
  /* 🔄 30/12, LOT 421 — LA RANGÉE NE PORTE PLUS QUE LA BORNE (NORMES `equipement-pied-drop-here-centre`). Eric :
     « Drop here centré, destination à gauche […] send à droite / Navigation interne sous drop here ». Les trois
     carrés et `Send` sont des organes du plan, enfants de l'écran, chacun avec sa clef.
     🗄️ Jusque-là : un groupe `rangee-majeurs` dans la rangée, les carrés puis `Send` (lots 311 et le défaut des
     deux appareils du 16/09, qui ne peut plus se produire : la rangée n'a plus de porte à ranger). */
  const rang = n.querySelector(".gear-rangee");
  assert.equal(rang.children.length, 0, "la rangée est vide tant que la coquille n'y a pas posé le `?`");
  const carres = n.querySelector('[data-organe="portes"]');
  assert.equal(carres.className, "portes-carrees", "la boîte des trois carrés est l'organe partagé");
  assert.equal(carres.parentNode, n, "posée à même l'écran");
  assert.equal(tous(carres, ".porte-carree").length, 3, "trois portes carrées");
  const send = n.querySelector('[data-organe="send"]');
  assert.equal(send.className, "gear-porte");
  assert.equal(send.dataset.porte, "send");
  assert.equal(send.parentNode, n, "Send est posé à même l'écran");
  assert.equal(tous(n, '.gear-porte[data-porte="send"]').length, 1, "un seul Send");
  assert.equal(tous(n, ".gear-rangee").length, 1);
  assert.ok(n.querySelector(".gear-rangee").dataset.rangee, "la rangée déclare data-rangee (§6 pré, cinquième porte)");
  assert.equal(n.querySelector(".gear-rangee").dataset.pied, "equipement", "le gabarit du pied d'Équipement (lot 311)");
  assert.equal(tous(n, ".fiche-livre").length, 0, "⛔ le livre a dégagé d'Équipement (Eric, 27/09)");
  assert.ok(n.querySelector("style"), "la feuille des cotes est dans l'écran");
});

test("5 bis — un emplacement occupé porte l'objet et QUATRE marques dans sa bande (croquis d'Eric, 17/09)", () => {
  const n = rendu({ boites: { tete1: { nom: "Winged helmet", qte: 2, index: 3, equipped: true } } });
  const e = n.querySelector('[data-organe="tete1"]');
  assert.equal(e.dataset.occupe, "oui");
  assert.equal(e.querySelector(".gear-nom"), null, "(b) Eric 16/09 : le nom du slot s'efface quand un objet est posé");
  assert.match(e.getAttribute("aria-label"), /^HEAD\/NECK 1 — Winged helmet/, "…mais il reste dans le nom accessible");
  /* 🔴 RÉÉCRIT LE 17/09 — LA QUANTITÉ A CHANGÉ D'ORGANE. Elle suivait le nom sur
     sa ligne ; le croquis d'Eric la met au centre de la bande des marques, encadrée
     et en T0 : *« la quantité encadrée ou pas avec un x99 en t0 ça devrait passer »*.
     ⭐ CE QUE CE GARDE PROTÈGE N'A PAS BOUGÉ — que la quantité soit LUE quelque part
     et qu'elle ne soit écrite qu'UNE fois — mais il le vérifie là où elle vit
     maintenant, et il exige en plus que le nom reste seul sur ses trois lignes. */
  assert.equal(e.querySelector(".jeton-nom").textContent, "Winged helmet",
    "⛔ le nom et RIEN d'autre : la quantité ne lui mange plus de caractères");
  assert.equal(e.querySelector(".jeton-marques .jeton-qte").textContent, "×2",
    "la quantité est une MARQUE, dans la bande, avec le verrou et l'anneau");
  assert.equal(e.querySelector(".jeton-marques .jeton-qte").getAttribute("aria-hidden"), "true",
    "…et muette : l'aria-label de la case la dit déjà");
  const etats = Object.fromEntries(tous(e, ".jeton-marque").map((v) => [v.dataset.marque, v.dataset.etat]));
  assert.deepEqual(etats, { verrou: "non", equipe: "oui", harmonise: "non" });
  /* ⭐ ET LES TROIS S'ALLUMENT VRAIMENT DEPUIS QUE X1 LES ÉCRIT (lot 213) : la
     condition du 16/09 — « pas un lecteur pour une donnée que personne n'écrit » —
     est levée par l'écrivain. Le témoin le prouve plutôt que de le croire. */
  const tout = rendu({ boites: { tete1: { nom: "Belt of Dwarvenkind", qte: 2, index: 3,
    equipped: true, attuned: true, locked: true } } });
  const b = tout.querySelector('[data-organe="tete1"]');
  assert.deepEqual(Object.fromEntries(tous(b, ".jeton-marque").map((v) => [v.dataset.marque, v.dataset.etat])),
    { verrou: "oui", equipe: "oui", harmonise: "oui" }, "les trois marques allumées ensemble");
  assert.equal(b.getAttribute("aria-label"),
    "HEAD/NECK 1 — Belt of Dwarvenkind ×2, equipped, attuned, locked",
    "⛔ une marque visible que rien ne prononce serait réservée aux voyants");
  assert.equal(n.querySelector('[data-organe="tete2"]').dataset.occupe, undefined, "le voisin reste vide");
  /* Eric, 16/09 : la barre d'un libellé est un retour à la ligne (« weapons sous pocket ») */
  const nom = n.querySelector('[data-organe="tete2"]').querySelector(".gear-nom");
  /* ⚖️ ET LE NUMÉRO EST À L'ÉCRAN DEPUIS LE 17/09 — Eric : *« pour pas se paumer,
     numéroter les emplacements de même nom est essentiel »*, *« le chiffre, mets-le
     en petit, un incrément en dessous »*. Il était dans la table et nulle part
     ailleurs : deux cases disaient « HEAD/NECK » sans qu'on puisse les nommer. */
  assert.equal(nom.textContent, "HEAD/NECK 2");
  assert.equal(nom.querySelector(".gear-numero").textContent, "2", "le chiffre est un organe à lui, pour être plus petit");
  assert.equal(n.querySelector('[data-organe="tete2"]').getAttribute("aria-label"), "HEAD/NECK 2 — empty",
    "…et le nom accessible le porte aussi : deux « HEAD/NECK — empty » identiques sont la confusion qu'Eric nomme");
  assert.equal(n.querySelector('[data-organe="ceinture"]').querySelector(".gear-nom").textContent, "BELT",
    "⛔ et une case SEULE de son nom n'en porte pas : le numéro distingue, il ne décore pas");
  assert.equal(nom.querySelectorAll("wbr").length, 1, "la barre est une occasion de retour, pas un retour (« on superpose quand ça dépasse »)");
});

test("5 bis ter — 🔒 VERROUILLÉ : le jeton ne se lève pas, mais il s'ouvre (Eric, 18/09)", () => {
  /* ⚖️ *« l'item reste collé à son collecteur, ne bouge pas »*.
     ⛔ LE GLISSER N'EST PAS ARMÉ — pas de fantôme, pas de cible qui s'allume :
     rien ne promet un dépôt que la coquille refusera trois gestes plus tard.
     ⭐ ET LA CONDITION POUR QUE LE VERROU NE SOIT PAS UNE IMPASSE : le jeton
     s'OUVRE toujours, puisque c'est dans sa fiche qu'on le déverrouille. */
  const ouvertes = [];
  const n = rendu({ boites: { tete1: { nom: "Belt of Dwarvenkind", qte: 1, index: 3, equipped: true, locked: true } },
    surJeton: (i) => ouvertes.push(i) });
  const e = n.querySelector('[data-organe="tete1"]');
  assert.equal(e.dataset.verrouille, "oui", "l'état est sur le nœud : la feuille peint, l'écran n'écrit aucune teinte");
  assert.equal(e.dataset.glissable, undefined, "⛔ le geste n'est pas armé");
  e.dispatchEvent({ type: "click" });
  assert.deepEqual(ouvertes, [3], "…mais le tap ouvre la fiche — sinon on ne pourrait plus le déverrouiller");

  /* ⭐ ET LE TÉMOIN INVERSE, sans lequel le garde ne prouve rien : le même jeton
     NON verrouillé s'arme, et ne porte pas la marque. */
  const libre = rendu({ boites: { tete1: { nom: "Belt of Dwarvenkind", qte: 1, index: 3, equipped: true } } })
    .querySelector('[data-organe="tete1"]');
  assert.equal(libre.dataset.verrouille, undefined);
  assert.equal(libre.dataset.glissable, "true", "un jeton libre se saisit");
});

test("5 ter — les cibles de dépôt : tout emplacement VIDE et le collecteur VIDE (Eric, 16/09 : « dans tous les sens », « un item, pas 2 »)", () => {
  const vide = rendu({});
  const cibles = tous(vide, "[data-creneau]").map((c) => c.dataset.creneau).sort();
  /* ⚖️ LOT 305 — SAUF LE BODY FORGING : Eric, 26/09, « des objets issus du Soulforging,
     spécifique prévus pour le bodyforging » — aucun objet ordinaire n'y va, donc pas une cible
     tant que X6 ne fabrique pas de gemme forgée pour le corps. */
  const emplacements = jetons.map((j) => CLEF_DE[j.nom]).filter((c) => !["forge1", "forge2"].includes(c)).sort();
  assert.deepEqual(cibles, emplacements, "vide, chaque emplacement est une cible, le collecteur aussi — sauf le Body forging");
  for (const f of ["forge1", "forge2"]) {
    const b = vide.querySelector(`[data-organe="${f}"]`);
    if (b) assert.equal(b.dataset.creneau, undefined, `⛔ ${f} (Body forging) n'est la cible d'aucun dépôt`);
  }
  assert.ok(vide.querySelector('[data-organe="forge1"]'), "témoin : la case Body forging est dessinée");
  assert.equal(vide.querySelector('[data-organe="collecteur"]').dataset.compte, "0");
  /* occupé, un emplacement n'est plus une cible — une case tient une chose */
  const porte = rendu({ boites: { tete1: { nom: "Helm", qte: 1, index: 3, equipped: true } } });
  assert.equal(porte.querySelector('[data-organe="tete1"]').dataset.creneau, undefined, "occupé : plus une cible");
  assert.equal(porte.querySelector('[data-organe="tete1"]').dataset.occupe, "oui");

  /* ⚖️ COLLECTÉ, L'OBJET A QUITTÉ SA BOÎTE — Eric, 16/09 au soir : « il doit quitter
     l'emplacement et rester dans le collecteur ». ⛔ CE GARDE TENAIT LES DEUX CAS POUR
     UN SEUL et défendait donc l'ancien mensonge : la boîte restait « occupée » alors
     que son objet était ailleurs, et on voyait la même chose à deux endroits.
     ⭐ La place redevient VIDE, donc une CIBLE : on peut y reposer autre chose. */
  const plein = rendu({ boites: { tete1: { nom: "Helm", qte: 1, index: 3, equipped: true } }, collecte: new Set([3]) });
  const boiteVidee = plein.querySelector('[data-organe="tete1"]');
  assert.equal(boiteVidee.dataset.occupe, undefined, "la boîte n'est plus occupée : son objet est dans le collecteur");
  assert.equal(boiteVidee.dataset.creneau, "tete1", "et elle redevient une cible");
  assert.equal(boiteVidee.querySelector(".gear-nom").textContent, "HEAD/NECK 1",
    "elle redit son nom — AVEC son numéro (Eric, 17/09 : « pour pas se paumer »)");

  const col = plein.querySelector('[data-organe="collecteur"]');
  assert.equal(col.dataset.occupe, "oui", "c'est le collecteur qui porte l'objet");
  assert.equal(col.querySelector(".jeton-nom").textContent, "Helm", "et il le NOMME, il ne compte pas");
  assert.match(col.getAttribute("aria-label"), /^Send collector — Helm$/);
  assert.equal(col.dataset.creneau, undefined, "plein : le collecteur n'accepte pas un second objet");
  /* ⚖️ ET L'OBJET EN RESSORT PAR LE MÊME GESTE QU'IL Y EST ENTRÉ — Eric, 16/09 au soir.
     ⭐ Rien de neuf côté données : `surPlacer` retire déjà la ligne de la collecte avant
     de la poser. Ce qui manquait était le geste — une chose qu'on voit mais qu'on ne
     peut pas reprendre est une impasse. */
  assert.equal(col.dataset.glissable, "true", "le collecteur plein se saisit comme un jeton");
  assert.equal(plein.querySelector('[data-organe="tete1"]').dataset.glissable, undefined,
    "⛔ et la boîte vidée ne se saisit plus : il n'y a plus rien dedans");
  assert.equal(col.dataset.compte, "1");
  /* la quantité suit l'objet, comme dans une boîte */
  const parPaquet = rendu({ boites: { tete1: { nom: "Arrow", qte: 20, index: 7 } }, collecte: new Set([7]) });
  assert.equal(parPaquet.querySelector('[data-organe="collecteur"] .gear-qte').textContent, "×20");
});

test("5 ter bis — 🔴 LE LIEU D'UNE BOÎTE EST UNE LOI, ⛔ pas une forme de clef", () => {
  /* 🔴 CE GARDE LISAIT LE TEXTE DE `shell.mjs` — `/auSol \? "ground" : "self"/`. Il
     tenait donc la FORME d'une décision, jamais son RÉSULTAT, et c'est exactement
     sous lui qu'une faute a vécu : le test portait sur la forme de la clef
     (`/^s\d+$/`), or celle du party bag est un MOT. Un objet déposé dans le sac
     commun sortait **équipé sur le personnage** — mesuré dans l'application le 19/09
     au soir, et les 2324 témoins étaient verts.
     ⭐ LA LOI A ÉTÉ SORTIE DE LA COQUILLE POUR ÇA : `shell.mjs` n'exporte rien, donc
     rien n'y était interrogeable. On interroge maintenant `lieuDeLaBoite`. */

  /* ① LES QUATRE LIEUX, PAR LEUR RÉSULTAT */
  assert.equal(lieuDeLaBoite("s0"), "backpack", "une section du sac se PORTE");
  assert.equal(lieuDeLaBoite("s3"), "backpack");
  assert.equal(lieuDeLaBoite("sol1"), "ground",
    "⚖️ le sol est le troisième état — Eric : « tu portes pas, tu n'équipes pas »");
  assert.equal(lieuDeLaBoite("tete1"), "self", "un emplacement du corps, lui, s'équipe");

  /* ② 🔴 LE PARTY BAG — la faute du 19/09, nommée par son résultat */
  const bp = boiteDeSection(SECTION_PARTY.clef);
  assert.doesNotMatch(String(bp), /^s\d+$/,
    "⭐ sa clef est un MOT, et c'est précisément ce qui la faisait tomber dans le `else`");
  assert.equal(lieuDeLaBoite(bp), "storage",
    "⛔ déposer dans le sac du groupe ne l'ÉQUIPE pas — `storage`, donc la ligne `Other`, hors `Encumbrance`");

  /* ③ CE QUI SE RANGE NE SE PORTE PAS — le corollaire, sur les deux écritures */
  assert.deepEqual(["s0", bp].map(seRange), [true, true],
    "les deux sont des rangements, quelle que soit la forme de leur clef");
  assert.deepEqual(["sol1", "tete1"].map(seRange), [false, false]);

  /* ④ ET LA COQUILLE DÉLÈGUE — ⛔ elle ne REFAIT pas la décision */
  const shellText = stripComments(fs.readFileSync(path.join(UI, "shell.mjs"), "utf8"));
  assert.ok(shellText.includes('action.kind === "placerGearLine"'), "le geste vit toujours dans la coquille");
  assert.match(shellText, /gear\[\$\{action\.index\}\]\.boite/, "il écrit `gear[N].boite`");
  /* ⭐ ET IL LUI DONNE CE QU'ELLE NE PEUT PAS DEVINER : quelles boîtes sont DEHORS.
     ⚖️ Eric, 2026-09-20 : *« implication des other storage : ne compte pas dans
     l'équipement, c'est ailleurs — le cheval, un coffre dans le manoir »*. ⛔ La loi ne
     peut pas le lire dans un nom de boîte : c'est le joueur qui l'a dit, en tapant le
     `+` doré, et ça vit au DOCUMENT. La coquille délègue toujours la décision — elle
     fournit seulement le fait. */
  assert.match(shellText, /lieuDeLaBoite\(action\.boite, boitesDehors\(state\.document\)\)/,
    "et il LIT la loi, en lui passant les boîtes rangées dehors");
  assert.doesNotMatch(shellText, /\? "ground" : "self"/,
    "⛔ un second écrivain pour le même choix : c'est la faute qu'on vient de retirer");
});

test("5 quater — les portes et les boutons publient leur geste ; Companions est `disabled`", () => {
  const gestes = [];
  const n = rendu({ surPorte: (p) => gestes.push(`porte:${p}`), surBouton: (b) => gestes.push(`bouton:${b}`),
    surDestination: (v) => gestes.push(`dest:${v}`), compteTally: 3 });
  /* ⚖️ lot 311 : le carré `Gear` est celui de l'écran où l'on est — il ne publie rien */
  for (const b of [...tous(n, ".porte-carree"), ...tous(n, ".gear-porte")]) b.click();
  n.querySelector('[data-organe="purse"]').click();
  n.querySelector('[data-organe="tally"]').click();
  assert.deepEqual(gestes, ["porte:backpack", "porte:wares", "porte:send", "bouton:purse", "bouton:tally"]);
  assert.equal(n.querySelector('[data-organe="tally"]').dataset.compte, "3");
  assert.equal(n.querySelector('[data-organe="companions"]').disabled, true);
  assert.equal(n.querySelector('[data-organe="companions"]').className, "gear-porte", "Companions est un petit de la famille, pas un bouton à image");
  /* le dropdown : les quatre destinations de la création, deux encore fermées */
  const options = tous(n, "option");
  assert.deepEqual(options.map((o) => o.textContent), DESTINATIONS.map((d) => d.mot));
  assert.deepEqual(options.map((o) => o.disabled === true), DESTINATIONS.map((d) => !d.actif));
  /* ⚖️ LE MOT « destination » EST COLLÉ AU HAUT DE LA BOÎTE, PAS DANS LE SELECT —
     Eric, 16/09 au soir. ⛔ Un `<select>` ne rend que ses `<option>` : le mot vit
     donc dans la boîte qui porte l'organe, et le select la remplit.
     🔄 LOT 318 — « harmonise les étiquettes de destination · Pour les 3 · Même typo même taille
     couleur etc » (Eric, 27/09) : la boîte et son mot viennent de l'organe PARTAGÉ avec Pack et
     Wares (`destinationDEnvoi`) ; les classes sont les siennes. */
  const boite = n.querySelector('[data-organe="send-to"]');
  assert.equal(boite.tagName, "DIV", "l'organe du plan est la BOÎTE — c'est elle qui reçoit la cote");
  assert.equal(boite.className, "sac-destination", "⛔ Gear refabrique son dropdown au lieu de prendre l'organe partagé");
  assert.equal(boite.children[0].className, "destination-mot", "le mot vient EN PREMIER : c'est ce qui le colle au haut");
  assert.equal(boite.children[0].textContent, "Destination");
  assert.equal(boite.children[0].getAttribute("aria-hidden"), "true", "le select porte déjà le nom accessible");
  /* 🔄 LOT 440 — le choix s'écrit dans la case, sur deux lignes au besoin ; le select, transparent, est par-dessus et la couvre */
  assert.equal(boite.children[1].className, "destination-choix");
  assert.equal(boite.children[1].getAttribute("aria-hidden"), "true");
  assert.equal(boite.children[2].tagName, "SELECT", "et le select est dessus, entier");
  assert.equal(boite.querySelector("select").getAttribute("aria-label"), "Send to");
  assert.match(shell, /\.destination-mot\s*\{[^}]*font-size:\s*var\(--t1\)/, "T1");
  assert.match(shell, /\.destination-mot\s*\{[^}]*font-style:\s*italic/, "italique");
  assert.match(shell, /\.destination-mot\s*\{[^}]*color:\s*var\(--text-soft\)/,
    "une encre douce qui bascule — « un peu moins blanc flashy », et un blanc fixe aurait crié la nuit");
});

test("5 sexies — LA BOURSE : on tape COMBIEN dans la case, les crans disent DANS QUEL SENS", () => {
  /* 🔴 LA LOGIQUE VIENT DU CROQUIS D'ERIC, ET JE L'AVAIS MANQUÉE. Ma première
     version faisait `+1` par appui : poser cinquante pièces d'or demandait
     cinquante appuis, et je l'ai livrée en la disant « conforme au mandat ».
     ⭐ LE CROQUIS DIT AUTRE CHOSE, ET IL LE DIT PAR SA DISPOSITION : en haut ce
     qu'on POSSÈDE, puis `+` qui pousse vers lui, LA CASE qu'on remplit, puis `−`
     qui tire de l'autre côté. La case n'est pas décorative : elle porte le
     COMBIEN, et les deux crans ne portent que le SENS.
     ⛔ Un garde qui ne tient que « le cran publie une valeur » aurait laissé
     passer le `+1` — il faut tenir ce que la valeur VAUT. */
  assert.equal(BOURSE.l, 186);
  assert.equal(BOURSE.marge * 2 + BOURSE.monnaies.length * BOURSE.pas, BOURSE.l,
    "les quatre colonnes et les deux marges FONT la largeur — sinon l'une des deux est fausse");
  assert.equal(BOURSE.pas, TOUCH, "une colonne EST une cible tactile");
  assert.deepEqual(BOURSE.monnaies.map((m) => m.clef), ["pp", "gp", "sp", "cp"]);
  /* ⚠️ LA HAUTEUR N'EST PLUS 133 : les 133 couvraient « quatre monnaies avec + et
     − », rien d'autre. Le croquis porte sept lignes, dont DEUX cibles de 44 et une
     saisie touchable. Rogner ici, c'est rogner un plancher tactile. */
  assert.ok(BOURSE.h >= 2 * TOUCH + BOURSE.saisie, "les deux crans et la case ne se compriment pas");

  /* fermée par défaut : un popup ne s'ouvre que sur un geste */
  assert.equal(rendu({}).querySelector(".gear-bourse"), null);

  const n = rendu({ bourseOuverte: true, bourse: { pp: 1, gp: 5, sp: 0, cp: 9 } });
  const pop = n.querySelector(".gear-bourse");
  assert.ok(pop);
  const enfants = [...n.children];
  assert.equal(enfants[enfants.length - 1].className, "gear-voile",
    "posée en DERNIER : l'ordre du DOM suffit à la mettre au-dessus, sans z-index à accorder");
  /* le titre et le total sont DU CROQUIS : ce sont eux qui en font une bourse */
  assert.equal(pop.querySelector(".gear-bourse-titre").textContent, "Purse");
  assert.equal(pop.querySelector(".gear-bourse-total-mot").textContent, "Total in GP");
  assert.equal(pop.querySelector(".gear-bourse-total-valeur").textContent, "15",
    "1 pp + 5 gp + 9 cp = 15 gp — le total se CALCULE, il ne se tape pas");
  /* ⭐ ET SES MILLIERS SE SÉPARENT, par la MÊME fonction que le montant posé sur la
     bourse : deux façons d'écrire un nombre dans un écran, c'est deux façons de le
     lire. Eric, 17/09 : « montre-moi un 152 210 gp en total ». */
  assert.equal(rendu({ bourseOuverte: true, bourse: { pp: 15221, gp: 0, sp: 0, cp: 0 } })
    .querySelector(".gear-bourse-total-valeur").textContent, "152K");
  assert.equal(rendu({ bourseOuverte: true, bourse: { gp: 9999 } })
    .querySelector(".gear-bourse-total-valeur").textContent, "9\u202f999", "sous dix mille, le nombre entier");
  assert.deepEqual(tous(pop, ".gear-monnaie").map((c) => c.dataset.monnaie), ["pp", "gp", "sp", "cp"]);
  assert.deepEqual(tous(pop, ".gear-monnaie-compte").map((c) => c.textContent), ["1", "5", "0", "9"]);
  /* ⛔ LE POSSÉDÉ SE SÉPARE COMME LE TOTAL — vu au rendu : le total disait
     « 152 210 » pendant que la colonne au-dessus disait « 15221 ». Une seule façon
     d'écrire un nombre par écran, sinon on en lit deux. */
  assert.equal(rendu({ bourseOuverte: true, bourse: { pp: 15221, gp: 0, sp: 0, cp: 0 } })
    .querySelector('.gear-monnaie[data-monnaie="pp"] .gear-monnaie-compte').textContent, "15\u202f221");

  /* ⭐ L'ORDRE DE LA COLONNE DIT LE GESTE : possédé · `+` · la case · `−` */
  const col = pop.querySelector('.gear-monnaie[data-monnaie="gp"]');
  assert.deepEqual([...col.children].map((e) => e.className),
    ["gear-monnaie-tete", "gear-monnaie-compte", "gear-monnaie-bouton", "gear-monnaie-saisie", "gear-monnaie-bouton"]);
  /* ⚖️ TROIS LIGNES D'EN-TÊTE, POUR CHACUNE DES QUATRE — Eric, 17/09 : « PP (T2
     centré) / Platinium (T0 italique centré) / pieces (T0 italique centré) », puis
     « tu fais idem pour chacune des monnaies ». ⛔ Le garde vérifie les QUATRE :
     une seule colonne servie aurait passé un test écrit sur une seule. */
  for (const m of BOURSE.monnaies) {
    const t = pop.querySelector(`.gear-monnaie[data-monnaie="${m.clef}"] .gear-monnaie-tete`);
    assert.deepEqual([...t.children].map((e) => e.textContent), [m.mot, m.nom, BOURSE.piece], m.clef);
  }
  assert.deepEqual(BOURSE.monnaies.map((m) => m.nom), ["Platinum", "Gold", "Silver", "Copper"]);
  assert.match(shell, /\.gear-monnaie-mot\s*\{[^}]*font-size:\s*var\(--t2\)/, "l'abréviation en T2");
  assert.match(shell, /\.gear-monnaie-saisie\s*\{[^}]*font-size:\s*var\(--t1\)/,
    "la case qu'on REMPLIT ne pèse pas autant que le montant qu'on LIT (Eric, 17/09)");
  /* ⚠️ ET LE POSSÉDÉ EST À T2 PAR MESURE : à T3, « 99 999 » rend 47,1 dans 44 — il
     sortait de sa colonne. Un débord ne se voit pas tant qu'on ne compte que de
     petites sommes, et une bourse est faite pour en tenir de grandes. */
  assert.match(shell, /\.gear-monnaie-compte \{[^}]*font-size:\s*var\(--t2\)/, "le possédé tient dans sa colonne");
  assert.match(shell, /\.gear-monnaie-nom\s*\{[^}]*font-size:\s*var\(--t0\)[^}]*font-style:\s*italic/, "la glose en T0 italique");
  assert.match(shell, /\.gear-bourse-titre\s*\{[^}]*margin:\s*0 0 var\(--sp-4\)/, "4 blg sous le titre");
  assert.match(shell, /\.gear-bourse-total\s*\{[^}]*justify-content:\s*center/,
    "le total est la SOMME des quatre colonnes, pas la suite de la dernière — il se centre");
  assert.match(shell, /\.gear-bourse-total\s*\{[^}]*margin:\s*var\(--sp-4\) 0/,
    "4 blg au-dessus et en dessous : l'air autour détache la seule ligne qui ne se tape pas");

  const gestes = [];
  const n2 = rendu({ bourseOuverte: true, bourse: { pp: 0, gp: 5, sp: 0, cp: 0 },
    surMonnaie: (k, v) => gestes.push(`${k}:${v}`), surFermerBourse: () => gestes.push("fermer") });
  const c2 = n2.querySelector('.gear-monnaie[data-monnaie="gp"]');
  const champ = c2.querySelector(".gear-monnaie-saisie");
  const cran = (sens) => c2.querySelector(`[data-cran="${sens}"]`);

  /* ⚖️ VIDE VAUT UN — le croquis montre les cases vides, et une case vide dont le
     cran ne ferait rien serait un piège. Le placeholder le dit à l'œil. */
  assert.equal(champ.placeholder, "1");
  cran("plus").click();
  assert.deepEqual(gestes, ["gp:6"], "vide : on ajoute 1");

  /* 🔴 ET VOICI CE QUE MA PREMIÈRE VERSION NE POUVAIT PAS FAIRE : cinquante d'un coup */
  champ.value = "50";
  cran("plus").click();
  cran("moins").click();
  assert.deepEqual(gestes, ["gp:6", "gp:55", "gp:0"],
    "le cran publie la valeur VOULUE, calculée depuis la case — pas un delta, pas une unité");
  /* ⚖️ LES DEUX BORDS SONT TENUS PAR L'ÉCRAN, pas devinés : jamais sous zéro, jamais
     au-dessus du plafond de colonne. ⛔ Le noyau refuse déjà la dette, mais un écran
     qui DEMANDE ce qu'il sait refusé s'en remet à quelqu'un d'autre pour sa propre
     règle. Eric, 17/09 : « plafond à 5 chiffres sur les montants ». */
  gestes.length = 0;
  champ.value = "999999";
  cran("plus").click();
  assert.deepEqual(gestes, [`gp:${BOURSE.plafond}`], "cinq chiffres au plus, jamais six");
  const plein = rendu({ bourseOuverte: true, bourse: { gp: BOURSE.plafond } });
  assert.equal(plein.querySelector('.gear-monnaie[data-monnaie="gp"] [data-cran="plus"]').disabled, true,
    "au plafond, le `+` s'éteint — un cran qui ne peut plus rien faire se DIT");
  gestes.length = 0;

  champ.value = "12abc3";
  gestes.length = 0;
  cran("plus").click();
  assert.deepEqual(gestes, ["gp:128"], "ce qui n'est pas un chiffre est ignoré, jamais interprété");

  /* le voile ferme ; un clic DANS la bourse ne ferme pas */
  gestes.length = 0;
  n2.querySelector(".gear-bourse").click();
  assert.deepEqual(gestes, [], "un clic dans la bourse ne la ferme pas");
  n2.querySelector(".gear-voile").click();
  assert.deepEqual(gestes, ["fermer"], "le voile la ferme");

  /* ⚖️ ET LE VOILE NE PEINT RIEN — Eric, 16/09 : « écran noir derrière la bourse ;
     on veut qu'elle se superpose, pas qu'elle shunte le background ». */
  assert.match(shell, /\.gear-voile\s*\{[^}]*background:\s*transparent/);

  /* les cotes viennent de la table, pas de la feuille */
  const f = feuilleDesCotes();
  assert.ok(f.includes(`.gear .gear-bourse{width:${BOURSE.l}px;height:${BOURSE.h}px;padding:${BOURSE.marge}px}`));
  assert.ok(!f.includes(".gear > .gear-bourse"), "un sélecteur d'enfant direct enfermerait la cote dans une structure");
  assert.ok(f.includes(`.gear .gear-monnaie-bouton{width:${BOURSE.pas}px;height:${BOURSE.pas}px;border-width:${(BOURSE.pas - BOURSE.bouton) / 2}px}`),
    "dessin 40 dans une cible de 44 — le retrait est porté par des bords transparents, comme le Tally");
  assert.ok(f.includes(`.gear .gear-monnaie-saisie{height:${BOURSE.saisie}px}`));
  assert.ok(!/\.gear-bourse\s*\{[^}]*width:\s*\d/.test(shell), "⛔ aucune cote de la bourse dans shell.css");

  /* ⚖️ CENTRÉE SUR LE BOUTON QUI L'OUVRE, PUIS SERRÉE DANS LA DALLE — Eric, 16/09.
     🔄 30/12, LOT 421 — la bourse est sur la main du pantin (Eric : « Sur le bout des doigts ») : centré sur elle,
     le popup tient dans la dalle, il n'est plus serré. ⛔ Le serrage reste un organe : une bourse posée près du
     bord (x 342,5, sa place d'avant le lot 318) enverrait le popup à 435,5, et il le rattrape. */
  const purse = ORGANES.find((o) => CLEF_DE[o.nom] === "purse");
  const gaucheMax = DALLE.l - MARGE - BOURSE.l;
  const centre = purse.x + purse.l / 2 - BOURSE.l / 2;
  assert.ok(centre >= MARGE && centre <= gaucheMax, "centré sur la bourse, le popup tient dans la dalle");
  assert.ok(f.includes(`.gear .gear-bourse{left:${centre}px;`), "centré sur la bourse");
  const auBord = reglesDeLaBourse(".gear", { x: 317.5, y: 60, l: 50, h: 50 }, DALLE, BELT_H).join("\n");
  assert.ok(auBord.includes(`.gear .gear-bourse{left:${gaucheMax}px;`), "près du bord, serré à la marge droite");
});

test("5 quinquies — la bourse s'affiche en gp, arrondie à l'inférieur, et vide elle dit 0", () => {
  const lire = (n) => { const m = n.querySelector(".gear-montant"); return [m.querySelector(".gear-montant-nombre").textContent, m.querySelector(".gear-montant-unite").textContent, m.dataset.empile]; };
  assert.deepEqual(lire(rendu({ bourse: { pp: 1, gp: 5, sp: 9, cp: 9 } })), ["15", "gp", "false"], "deux chiffres : « gp » reste en ligne");
  const n = rendu({});
  assert.deepEqual(lire(n), ["0", "gp", "false"]);
  assert.equal(n.querySelector('[data-organe="purse"]').textContent, "", "rien d'écrit DANS le bouton : le montant est le voyant posé dessus");
  assert.match(n.querySelector('[data-organe="purse"]').getAttribute("aria-label"), /^Purse — 0 gp$/);
  /* le voyant est SUR la bourse (Eric, 16/09 soir) : `dans: "PURSE"` au plan, 40 dans 50,
     et sa règle vient de la table — pas retapée */
  const purse = ORGANES.find((o) => CLEF_DE[o.nom] === "purse");
  const montant = ORGANES.find((o) => o.nom === "MONTANT");
  assert.equal(montant.dans, "PURSE"); assert.ok(contenu(montant, purse), "le montant tient dans la bourse");
  assert.equal(purse.l, purse.h, "la bourse est un carré"); /* 🔄 LOT 440 — la bourse perd ses 10 % comme les jetons : 39,6, et sa cible reste 44 */
  assert.equal(purse.l, 39.6); assert.deepEqual([purse.cible.l, purse.cible.h], [TOUCH, TOUCH]);
  assert.match(shell, /\.gear-montant\s*\{[^}]*color:\s*var\(--bourse-encre\)/, "l'encre du montant est le jeton de la bourse");
  /* 🔴 LES MILLIERS SE SÉPARENT, ET PAR UNE ESPACE FINE INSÉCABLE — Eric, 16/09 au
     soir, qui écrit lui-même « 85 565 gp » en demandant à voir. L'insécable est le
     fond de l'affaire : le nombre ne doit JAMAIS se couper en deux lignes, seul le
     blanc avant « gp » le peut. ⛔ Et le séparateur ne vient pas de la locale de la
     machine : `toLocaleString` rendrait une virgule en anglais et autre chose en test
     qu'au navigateur. */
  /* ⚖️ AU-DELÀ DE DIX MILLE, L'ÉCRITURE SE RACCOURCIT — Eric, 17/09, et la règle vaut
     des DEUX côtés : « le total en bas et dans la bourse sur la fiche R ». C'est le
     même nombre vu à deux endroits ; l'écrire de deux façons ferait douter que ce
     soit le même. ⛔ On TRONQUE, on n'arrondit pas : « 9 999 » affiché « 10K » ferait
     croire au joueur qu'il a passé un seuil qu'il n'a pas passé. */
  assert.deepEqual(lire(rendu({ bourse: { gp: 85565 } })), ["85K", "gp", "true"]);
  assert.deepEqual(lire(rendu({ bourse: { gp: 9999 } })), ["9\u202f999", "gp", "true"], "sous le seuil, le nombre entier");
  assert.deepEqual(lire(rendu({ bourse: { gp: 10000 } })), ["10K", "gp", "true"], "au seuil, il passe en K");
  assert.deepEqual(lire(rendu({ bourse: { gp: 999 } })), ["999", "gp", "true"], "sous mille, rien à séparer — mais trois chiffres, donc empilé");
  assert.deepEqual(lire(rendu({ bourse: { gp: 1234567 } })), ["1\u202f234K", "gp", "true"], "les milliers du K se séparent aussi");
  /* ⚖️ LA BASCULE EST À TROIS CHIFFRES, ET ELLE SE PROUVE DES DEUX CÔTÉS — Eric,
     16/09 : « les gp sous le chiffre au-delà de 2 digits ». ⛔ 99 en ligne, 100
     empilé : un garde qui ne testerait qu'un côté laisserait passer un `>=`. */
  assert.equal(lire(rendu({ bourse: { gp: 99 } }))[2], "false", "99 : deux chiffres, en ligne");
  assert.equal(lire(rendu({ bourse: { gp: 100 } }))[2], "true", "100 : trois chiffres, empilé");
  assert.match(shell, /\.gear-montant\[data-empile="true"\]\s*\{[^}]*flex-direction:\s*column/,
    "c'est la feuille qui empile, sur l'état que le module déclare");
  /* ⚖️ ET LE CRAN DU MONTANT EST LE SEUL MAIGRE DE L'ÉCRAN — Eric : « ne mets pas en
     gras et descends d'un incrément ». La table le porte, la feuille le rend : les
     deux doivent dire la même chose, sinon le garde des libellés du plan mesure un
     mot dans une taille que personne ne sert. */
  assert.equal(montant.cran, "T1/400", "le plan porte le cran du montant — remonté le 17/09 grâce au K");
  assert.match(shell, /\.gear-montant\s*\{[^}]*font-size:\s*var\(--t1\)[^}]*font-weight:\s*400/,
    "la feuille sert le cran que le plan déclare — T1, maigre");
  assert.match(tokens, /--bourse-encre:\s*#/, "le jeton existe");
  /* ⭐ MÊME CORRECTION QUE POUR LE CRAN : on demande que la porte `send` de R soit DANS la
     liste qui pose le vert, ⛔ pas qu'elle y soit seule. Wares porte le même `Send`, avec la
     même conséquence, donc la même encre — et une règle partagée a un seul écrivain. */
  assert.match(shell, /\.gear-porte\[data-porte="send"\]\s*[,{][^{}]*\{\s*--bouton-fond:\s*var\(--positive\)/,
    "Send : liseré vert (une conséquence) ; les autres portes restent bleues");
  if (montant) assert.ok(feuilleDesCotes().includes(`[data-organe="montant"]{left:${montant.x}px;top:${montant.y - BELT_H}px;width:${montant.l}px;height:${montant.h}px}`), "le montant est posé par la table");
  else assert.ok(feuilleDesCotes().includes(`.gear > .gear-montant{left:${purse.x}px;top:${purse.y + purse.h + MARGE - BELT_H}px;width:${purse.l}px}`));
});
