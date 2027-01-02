/* ══ LES TESTS DE L'ÉTAPE ABILITIES — lots 45/50/51/63/74/79, refaits au 80 ═

   Même patron que `tests/skills-step.test.mjs` : on teste la FONCTION
   (`renderAbilitiesStep`), pas la page — `tests/dom-stub.mjs`, aucun paquet
   de plus.

   ══ ⚠️ CE QUE LE LOT 80 A CHANGÉ DANS CE FICHIER, ET CE QU'IL N'A PAS TOUCHÉ

   L'ÉCRAN a changé de forme : quatre méthodes (`FH 3D6`, `4D6`, `ARRAY`,
   `FREE`) sur UN SEUL entonnoir — un sélecteur, un organe, un vivier d'îlots
   FS, un collecteur. Les six rangées à molette, la molette de méthode de jet
   et les pastilles plates de `4d6` ont disparu avec les trois formes qu'elles
   servaient.

   ⛔ LES INVARIANTS, EUX, N'ONT PAS BOUGÉ D'UN MOT, et c'est ce que ce
   fichier existe pour prouver :
   · deux dés de MÊME VALEUR restent DEUX dés distincts (lot 50 — une
     caractéristique pointe vers l'INDEX d'un dé, jamais vers sa valeur) ;
   · un score HORS LOT ne consomme aucun dé (lot 50, le défaut d'origine) ;
   · les dés restent TOUS prenables après une distribution complète, et
     recouvrir ÉCHANGE (lot 51, §1a/§1b) ;
   · le DOCUMENT ne gagne AUCUN champ : au plus deux `set` (lot 51, §1d) ;
   · le choix BRUT et le score FINAL se lisent tous les deux, jamais l'un
     pour l'autre (lot 46) ;
   · le plafond de 18 PRÉVIENT, il ne bloque pas, et il ne parle qu'au
     niveau 1 (lot 50, §2d).
   Ils se lisent simplement ailleurs, et souvent plus directement.

   ⭐ CE QUE LE LOT AJOUTE À GARDER : les deux planchers de la règle de tirage
   (§3), le vivier INÉPUISABLE de `FREE` et son retrait (§5.3), le
   modificateur BRUT sous chaque dé du vivier (§5.2), et le panneau INFO
   (§5.4). */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
import { exempleFhEn } from "../src/tools/exemple-fh-en.mjs";
import { ABILITY_KEYS, CREATION_SCORES } from "../src/build/index.mjs";
import { stripComments } from "./source-scan.mjs";
/* 🔴 LU À SA SOURCE — depuis le 06/09 deux pages sur quatre ne rendent plus
   d'aiguilleur, donc « les quatre explications » ne se comptent plus à l'écran :
   elles se comptent là où elles VIVENT (la mécanique pour les deux méthodes à dés,
   `ABILITY_ENTRIES` pour les deux autres), et l'écran n'est plus interrogé que sur
   celles qu'il montre encore. */
import { mecaniqueDeJet } from "../ui/builder/dice.mjs";

globalThis.document = createTestDocument();

/* `shell.mjs` n'a AUCUN export et exécute son propre rendu à l'import : il ne
   peut pas être importé ici pour appeler `applyDecisionAction` en vrai (même
   limite que « garde 11 » de `tests/ui-jetons.test.mjs`, qui lit ses OCTETS
   pour la même raison). Les gardes d'octets de ce fichier passent par là. */
const UI_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder");

/** Le CORPS d'une fonction de premier niveau, découpé sur ses accolades.
 *
 *  🔴 POURQUOI IL EXISTE (lot 169) : les gardes d'octets de ce fichier
 *  cherchaient un appel « dans » une fonction avec un `[\s\S]*?` non borné. Ce
 *  motif ne s'arrête pas à l'accolade fermante — il traverse le reste du
 *  fichier et se satisfait d'une occurrence n'importe où. Mesuré : le garde du
 *  trait est resté VERT alors que l'appel avait été retiré de la fonction.
 *  ⛔ Un garde de FORME doit au moins garder la bonne portée. */
function corpsDe(source, nom) {
  const debut = source.indexOf(`function ${nom}(`);
  assert.notEqual(debut, -1, `témoin — la fonction ${nom} doit exister dans shell.mjs`);
  let i = source.indexOf("{", debut);
  let profondeur = 0;
  for (let j = i; j < source.length; j += 1) {
    if (source[j] === "{") profondeur += 1;
    else if (source[j] === "}") {
      profondeur -= 1;
      if (profondeur === 0) return source.slice(i, j + 1);
    }
  }
  throw new Error(`la fonction ${nom} n'est pas refermée`);
}

const {
  renderAbilitiesStep, rollAbilitySet, currentAbilityValue, emptyAbilityAssign,
  abilitiesValidate, standardArrayBatch, freeBatch, lotSansDes, ABILITY_ENTRIES
} = await import("../ui/builder/abilities-step.mjs");

const fixture = exempleFhEn();
const { build } = fixture;

function rebuild(document) { return build.verbs.rebuild({ document }); }
function set(document, path, value) { return build.verbs.set({ document, path, value }).document; }

/** Rejoue EXACTEMENT ce que `shell.mjs` (`applyDecisionAction`, action
 *  `"assignAbilityRoll"`) fait d'un geste — lot 51, §1b/§1d. Si cette
 *  fonction diverge un jour de `shell.mjs`, c'est ELLE qu'il faut corriger
 *  pour recoller à la source, jamais l'inverse. */
function applyAssignAbilityRoll(document, assign, rollBatch, action) {
  const prevIndex = assign[action.key] ?? null;
  let holderKey = null;
  for (const [otherKey, otherIndex] of Object.entries(assign)) {
    if (otherKey !== action.key && otherIndex === action.rollIndex) { holderKey = otherKey; break; }
  }
  const newAssign = { ...assign, [action.key]: action.rollIndex };
  if (holderKey) newAssign[holderKey] = prevIndex;
  let newDocument = set(document, `abilities.${action.key}`, action.value);
  if (holderKey && prevIndex !== null) {
    const prevDie = rollBatch.rolls.find((r) => r.index === prevIndex);
    if (prevDie) newDocument = set(newDocument, `abilities.${holderKey}`, prevDie.total);
  }
  return { document: newDocument, assign: newAssign };
}

/* ══ LES SONDES DU NOUVEL ÉCRAN ══════════════════════════════════════════
   ⚠️ UN DÉ SE CHERCHE DÉSORMAIS DES DEUX CÔTÉS, et il faut les distinguer :
   dans `FREE`, la palette GARDE son dé pendant qu'une cible en porte une
   copie du même index. Une sonde qui ne dirait pas de quel côté elle
   regarde rendrait deux nœuds pour un et mentirait sur l'état. */
function vivier(node) { return node.querySelectorAll(".fs-rangee")[0] || null; }
/* ⚠️ `.fs`, PAS `.fs-rangee > li` : le stub ne connaît pas le combinateur
   enfant (il découpe un sélecteur sur les espaces). Le nom de classe dit la
   même chose, et il le dit dans les deux mondes. */
function ilots(node) { return node.querySelectorAll(".fs"); }
function desDuVivier(node) {
  const rangee = vivier(node);
  return rangee ? rangee.querySelectorAll(".ability-de-garde") : [];
}
/* ⚠️ LA VALEUR SE LIT SUR LA FACE DU DÉ, plus au-dessus de lui : `.valeur` est
   le chiffre que l'écran peint par-dessus l'incrustation du moteur (qui, elle,
   ne sait afficher qu'une face de d6). Le total répété au-dessus est parti le
   2026-08-16 — même nombre, deux fois, à dix pixels d'écart. */
function totauxOfferts(node) {
  return desDuVivier(node).map((j) => j.querySelectorAll(".valeur")[0].textContent);
}
function deDuVivier(node, index) {
  return desDuVivier(node).find((j) => j.dataset.valeur === String(index)) || null;
}
function creneauPour(node, key) {
  return node.querySelectorAll(`.ability-creneau[data-creneau="${key}"]`)[0] || null;
}
function deDeLaCible(node, key) {
  const creneau = creneauPour(node, key);
  return creneau ? (creneau.querySelectorAll(".ability-de-garde")[0] || null) : null;
}
function valeurDe(creneau) {
  const v = creneau.querySelectorAll(".glisse-creneau-valeur")[0];
  return v ? v.textContent : null;
}
function tuiles(node) { return node.querySelectorAll(".ability-entry"); }
/** 🔴 LE LIVRE N'EST PLUS UNE TUILE — Eric, 2026-08-26 : *« info doit devenir
 *  un livre et disparaître »*. Il portait `ability-entry`, donc le gabarit,
 *  l'octogone et le pan coupé des quatre méthodes : un cinquième bouton
 *  identique proposait quelque chose qui n'est pas un choix. Il a maintenant
 *  sa propre classe, et ces suites le cherchent par elle.
 *  ⛔ NE PAS LE REMETTRE DANS `tuiles()` pour « faire passer un test » : c'est
 *  précisément la confusion qu'Eric a fait cesser. */
function livre(node) { return node.querySelectorAll(".fiche-livre")[0]; }

/** LE GESTE DU CROQUIS : on prend un dé, on le lâche sur une cible. Sans
 *  `cible`, c'est un TAP.
 *
 *  ⚠️ `attendreLeMaintien` — LES DÉS DE LA PALETTE NE SE SOULÈVENT PAS TOUT DE
 *  SUITE, et c'est le prix du second défilement (lot 79, `MAINTIEN_MS`). Dans
 *  une grille qui défile, un doigt qui bouge AVANT le soulèvement fait défiler
 *  la grille et le geste RENONCE — c'est exactement ce qu'on veut, et c'est ce
 *  que ce fichier a mesuré en rougissant quand la palette est passée en 4 × 4
 *  plafonnée. Un test qui contournerait l'attente prouverait un geste que
 *  personne ne peut faire.
 *  📌 L'attente est RÉELLE (360 ms) plutôt que simulée : `armerJeton` pose un
 *  `setTimeout` ordinaire, et truquer l'horloge pour trois tests coûterait
 *  plus de fiction que la seconde qu'on économise. */
const MAINTIEN_MS = 350;

async function glisser(de, cible, attendreLeMaintien) {
  globalThis.document.elementFromPoint = () => cible || null;
  de.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId: 1, button: 0, pointerType: "mouse" });
  if (attendreLeMaintien) await new Promise((ok) => setTimeout(ok, MAINTIEN_MS + 10));
  if (cible) document.dispatchEvent({ type: "pointermove", clientX: 40, clientY: 0, pointerId: 1 });
  document.dispatchEvent({ type: "pointerup", clientX: cible ? 40 : 0, clientY: 0, pointerId: 1 });
}

/** 🗑️ LÂCHER DANS LE VIDE — et ce n'est PAS `glisser(de, null)`.
 *  ⛔ La faute est instructive : sans cible, `glisser` ne dispatche aucun
 *  `pointermove`, donc le seuil de 6 px n'est jamais franchi et `armerJeton` lit
 *  un **TAP**. Un test écrit ainsi mesure le tap en croyant mesurer le vide — et
 *  il passe, parce que les deux appellent `reprendre`. Ici le pointeur BOUGE, et
 *  c'est `elementFromPoint` qui ne rend rien : le geste est un vrai glisser qui
 *  n'atterrit nulle part. */
async function glisserDansLeVide(de) {
  globalThis.document.elementFromPoint = () => null;
  de.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId: 1, button: 0, pointerType: "mouse" });
  document.dispatchEvent({ type: "pointermove", clientX: 90, clientY: 90, pointerId: 1 });
  document.dispatchEvent({ type: "pointerup", clientX: 90, clientY: 90, pointerId: 1 });
}

/* ⚠️ `method` VIT DANS LE `ctx`, PAS DANS LE DOCUMENT (B5.1c, lot 63) : « il
   faut CLIQUER pour faire apparaître les rollers/choosers — rien n'est déplié
   d'avance ». Les tests la posent explicitement : c'est le geste du joueur. */
function ctxFrom(document, resolvedReport, extra) {
  const base = { document, resolved: resolvedReport.resolved, rollBatch: null };
  const avec = Object.assign(base, extra || {});
  if (avec.method === undefined) avec.method = avec.rollBatch ? "fh3d6" : null;
  /* ⭐ ET LE PALIER SUIT LA MÉTHODE, parce que c'est ce que fait le joueur
     (Eric, 2026-08-16) : cliquer une tuile OUVRE la page de sa méthode. Un
     `ctx` qui porte une méthode décrit donc quelqu'un qui est SUR cette page
     (palier 2) ; sans méthode, il est sur la racine, où il n'y a que le
     sélecteur. Les tests qui veulent explicitement la racine avec une méthode
     déjà choisie posent `palier: 1` à la main. */
  if (avec.palier === undefined) avec.palier = avec.method ? 2 : 1;
  return avec;
}

/** Le personnage d'exemple porte une SURCHARGE sur `resolved.vitals.hpMax` ;
 *  au-delà du niveau 1 elle n'est plus dérivable et `applyOverride` jette.
 *  La retirer est donc nécessaire pour tester un niveau ≠ 1 avec lui. */
function withoutHpMaxOverride(document) {
  return { ...document, build: { ...document.build, overrides: document.build.overrides.filter((o) => o.path !== "resolved.vitals.hpMax") } };
}

/** Un lot prêt à poser dans `ctx.rollBatch` — les `keptTotals` GARDÉS
 *  (index 0..n, dans l'ORDRE donné), puis quatre écartés. */
function makeRollBatch(keptTotals, assign) {
  const rolls = keptTotals.map((total, index) => ({ dice: [total], total, index, kept: true }));
  const rejected = [3, 3, 3, 3].map((total, i) => ({ dice: [total], total, index: keptTotals.length + i, kept: false }));
  return { rerollCount: 0, method: "fh3d6", rolls: rolls.concat(rejected), assign: assign || emptyAbilityAssign() };
}

/** Un lot de FH 3D6 tiré sur un hasard SCRIPTÉ — dix jets réels de trois dés.
 *  ⛔ Pas `makeRollBatch` quand un test parle des FACES : son fixture porte
 *  `dice: [total]`, un dé par jet. */
function lotScripte() {
  const seq = [0.9, 0.9, 0.9, 0, 0, 0, 0.5, 0.5, 0.5, 0.4, 0.4, 0.4, 0.3, 0.3, 0.3,
    0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  let n = 0;
  return { ...rollAbilitySet(() => seq[n++ % seq.length]), method: "fh3d6", assign: emptyAbilityAssign() };
}

/* ══ 1 — LE VIVIER OFFRE TOUJOURS LES SIX, ET DEUX 14 RESTENT DEUX DÉS ════
   La loi du lot 51 (§1a), lue là où elle vit maintenant : dans le rendu, et
   plus dans une liste d'options. */

test("le vivier porte les six dés gardés, jamais les écartés — et chacun avec son index", () => {
  const rollBatch = makeRollBatch([14, 14, 15, 11, 8, 8]);
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch }), () => {});
  assert.deepEqual(totauxOfferts(node), ["14", "14", "15", "11", "8", "8"]);
  assert.deepEqual(desDuVivier(node).map((j) => j.dataset.valeur), ["0", "1", "2", "3", "4", "5"],
    "⛔ un dé s'identifie par son INDEX, jamais par sa valeur — c'était la cause du défaut du lot 50");
  assert.equal(ilots(node).length, 6, "six îlots, pas dix : les écartés sont barrés au plateau, pas offerts au vivier");
});

test("⚔️ LE TEST QUI PROUVE LE LOT 50 — deux dés à 14 sont DEUX dés : en poser un laisse l'autre", () => {
  const rollBatch = makeRollBatch([14, 14, 15, 11, 8, 8], { str: 0, dex: null, con: null, int: null, wis: null, cha: null });
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch }), () => {});
  /* Le 14 d'index 0 est parti chez STR : son îlot est vide, celui du 14
     d'index 1 ne l'est pas. Une comparaison par VALEUR les aurait confondus. */
  assert.equal(deDuVivier(node, 0), null, "le 14 posé a quitté le vivier");
  assert.ok(deDuVivier(node, 1), "l'AUTRE 14 est toujours là — deux index, deux dés");
  assert.equal(ilots(node)[0].dataset.vide, "true", "⛔ et son îlot GARDE SA PLACE : la rangée ne se referme pas sous le doigt");
  assert.equal(deDeLaCible(node, "str").dataset.valeur, "0", "et c'est bien le dé 0 que STR tient");
});

test("une valeur HORS LOT (le 14 que dex porte déjà, jamais tiré) ne consomme aucun dé", () => {
  /* Le défaut d'origine du lot 50, mesuré sur la page déployée : une valeur du
     personnage d'exemple qui « ressemblait » à un dé lui volait sa place. */
  const rollBatch = makeRollBatch([14, 12, 15, 11, 8, 8]);
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch }), () => {});
  assert.equal(desDuVivier(node).length, 6, "les six dés sont tous au vivier : rien n'a été consommé");
  const dex = creneauPour(node, "dex");
  assert.equal(dex.dataset.rempli, "false", "DEX n'a reçu aucun dé");
  assert.equal(dex.dataset.source, "hors-lot", "…et l'état se dit encore, pour la feuille et pour l'aria");
  /* ⌨️ MAIS PLUS RIEN N'EST ÉCRIT DANS LE CARRÉ — Eric, 2026-08-16 : *« un
     carré avec une cible de la taille du dé, RIEN ÉCRIT DEDANS »*. Une cible
     qui montre déjà un nombre n'invite pas à y poser un dé.
     ⚠️ Ce que ça retire est dit plutôt que tu : la valeur qu'une carac portait
     déjà au document ne s'affiche plus tant qu'aucun dé n'est posé. Elle reste
     dite à qui ne la voit pas. */
  assert.equal(valeurDe(dex), null, "rien d'écrit dans le carré");
  assert.equal(dex.querySelectorAll(".glisse-cible-vide").length, 1, "…rien qu'une cible");
  assert.match(dex.getAttribute("aria-label"), new RegExp(String(currentAbilityValue(fixture.document, "dex"))),
    "et la valeur reste DITE à qui ne la voit pas");
});

test("⚔️ LE TEST QUI PROUVE LE LOT 51 — après une distribution COMPLÈTE, les six dés restent TOUS prenables", () => {
  /* Le défaut : une fois les six posées, ZÉRO geste restait possible. Le
     vivier est alors vide — c'est NORMAL —, et c'est dans les CIBLES que les
     six dés restent prenables. Chacune porte le sien, armé du même geste. */
  const assign = { str: 0, dex: 1, con: 2, int: 3, wis: 4, cha: 5 };
  const rollBatch = makeRollBatch([15, 14, 13, 12, 10, 8], assign);
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch }), () => {});
  assert.equal(desDuVivier(node).length, 0, "le vivier est vide : les six sont posées");
  assert.equal(ilots(node).filter((i) => i.dataset.vide === "true").length, 6, "et les six îlots gardent leur place");
  for (const key of ABILITY_KEYS) {
    const de = deDeLaCible(node, key);
    assert.ok(de, `${key} porte un dé PRENABLE — sinon on ne peut plus changer d'avis`);
    assert.equal(de.dataset.pris, "true", "…et il s'annonce posé, il ne se retire pas (lot 51)");
  }
});

test("⚔️ L'ÉCHANGE — lâcher sur une cible OCCUPÉE commet le geste que shell.mjs troque", async () => {
  const assign = { str: 4, dex: 1, con: 2, int: 3, wis: 0, cha: 5 };
  const rollBatch = makeRollBatch([16, 14, 13, 12, 10, 8], assign);
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch }), (a) => calls.push(a));
  /* Le dé de WIS (index 0, un 16) part sur STR, qui tient déjà le 10. */
  await glisser(deDeLaCible(node, "wis"), creneauPour(node, "str"));
  assert.deepEqual(calls, [{ kind: "assignAbilityRoll", key: "str", rollIndex: 0, value: 16 }]);

  /* Et voici ce que `shell.mjs` en fait — la logique rejouée à la main, avec
     les VRAIS verbes : STR prend le 16, WIS reprend le 10 que STR tenait.
     ⛔ Jamais WIS vide, jamais deux clefs sur le même index. */
  const apres = applyAssignAbilityRoll(fixture.document, assign, rollBatch, calls[0]);
  assert.equal(apres.assign.str, 0, "STR tient maintenant le 16");
  assert.equal(apres.assign.wis, 4, "et WIS a repris le 10 — l'échange, pas un trou");
  assert.equal(currentAbilityValue(apres.document, "str"), 16);
  assert.equal(currentAbilityValue(apres.document, "wis"), 10);
  const index = Object.values(apres.assign);
  assert.equal(new Set(index).size, index.length, "⛔ jamais deux caractéristiques sur le même dé");
});

test("deux dés de MÊME VALEUR restent distincts À L'ÉCHANGE — l'acquis du lot 50 survit au lot 51", () => {
  const assign = { str: 0, dex: 1, con: 2, int: 3, wis: 4, cha: 5 };
  const rollBatch = makeRollBatch([14, 14, 13, 12, 10, 8], assign);
  const apres = applyAssignAbilityRoll(fixture.document, assign, rollBatch,
    { kind: "assignAbilityRoll", key: "str", rollIndex: 1, value: 14 });
  assert.equal(apres.assign.str, 1, "STR prend le SECOND 14");
  assert.equal(apres.assign.dex, 0, "et DEX reprend le PREMIER — deux 14, deux places");
  assert.notEqual(apres.assign.str, apres.assign.dex);
});

test("§1b, LE CAS LIMITE — une cible NON SERVIE échange quand même, et rien n'est effacé", () => {
  const assign = { str: null, dex: 1, con: null, int: null, wis: null, cha: null };
  const rollBatch = makeRollBatch([14, 16, 13, 12, 10, 8], assign);
  const apres = applyAssignAbilityRoll(fixture.document, assign, rollBatch,
    { kind: "assignAbilityRoll", key: "str", rollIndex: 1, value: 16 });
  assert.equal(apres.assign.str, 1, "STR prend le 16");
  assert.equal(apres.assign.dex, null, "DEX n'avait rien à recevoir en retour : elle redevient « pas de ce tirage »");
  assert.equal(currentAbilityValue(apres.document, "dex"), currentAbilityValue(fixture.document, "dex"),
    "⛔ et sa valeur d'avant N'EST PAS EFFACÉE — un second `set` qui réécrirait la même valeur ne prouverait rien");
});

test("⚔️ après une distribution complète, le document ne porte QUE six abilities.<key> — aucun index ne s'y glisse", () => {
  const rollBatch = makeRollBatch([15, 14, 13, 12, 10, 8]);
  let document = fixture.document;
  let assign = emptyAbilityAssign();
  ABILITY_KEYS.forEach((key, i) => {
    const out = applyAssignAbilityRoll(document, assign, rollBatch,
      { kind: "assignAbilityRoll", key, rollIndex: i, value: rollBatch.rolls[i].total });
    document = out.document; assign = out.assign;
  });
  const chemins = document.build.choices.map((c) => c.path).filter((p) => p.startsWith("abilities."));
  assert.deepEqual(chemins.filter((p) => p !== "abilities.mode").sort(),
    ABILITY_KEYS.map((k) => `abilities.${k}`).sort(),
    "⛔ le document ne gagne AUCUN champ : la carte `assign` vit hors document et meurt avec le lot (§2a)");
  assert.deepEqual(ABILITY_KEYS.map((k) => currentAbilityValue(document, k)), [15, 14, 13, 12, 10, 8]);
});

test("emptyAbilityAssign() remet les six clefs à null — la carte que shell.mjs pose à chaque nouveau lot", () => {
  assert.deepEqual(emptyAbilityAssign(), { str: null, dex: null, con: null, int: null, wis: null, cha: null });
});

/* ══ 2 — LE MODIFICATEUR SOUS CHAQUE DÉ (§5.2), ET LES DEUX REGISTRES ════ */

test("⛔ AUCUN MODIFICATEUR SOUS UN DÉ — il n'est celui de personne, et il coûte une ligne", () => {
  /* TRANCHÉ PAR ERIC, 2026-08-16 : *« aucun intérêt de mettre les bonus sous
     chaque dé, seulement en bas dans le collecteur »*. Un brut posé au vivier
     n'est le modificateur de PERSONNE — un dé n'appartient encore à aucune
     caractéristique, et son brut ne survit pas à la pose (les boosts
     d'héritage le changent). Deux nombres pour un dé, dont un qui ne sera
     jamais vrai : la contradiction du lot 46, un étage plus haut.
     📏 ET IL COÛTAIT UNE LIGNE PAR TUILE — 91 px de haut contre 73 sans lui.
     C'est ce qui rendait le 4 × 4 de FREE trop grand pour son champ, et donc
     ce qui avait fait proposer un plafond et un second défilement. */
  const node = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { rollBatch: makeRollBatch([18, 15, 13, 12, 10, 8]) }), () => {});
  assert.equal(node.querySelectorAll(".ability-de-mod").length, 0,
    "aucun modificateur sous un dé DU VIVIER : il n'y est celui de personne");
  /* ⛔ NI TOTAL AU-DESSUS : le dé porte sa valeur sur sa face, l'écrire deux
     fois coûtait une seconde ligne par tuile. */
  assert.equal(node.querySelectorAll(".ability-de-total").length, 0);
  assert.equal(desDuVivier(node).length, 6, "témoin : les six dés sont bien là, c'est le doublon qui est parti");
  /* ⭐ ET AUCUN BONUS DANS UNE CIBLE VIDE NON PLUS — Eric, 2026-08-16 : le
     bonus n'apparaît QUE quand un dé se pose. Une cible vide n'a rien à
     montrer : le nombre qui produirait ce bonus n'a pas encore été choisi. */
  assert.equal(node.querySelectorAll(".ability-row-final-value").length, 0,
    "rien de posé, donc aucun bonus");
});

test("⭐ LE BONUS APPARAÎT SOUS LE CARRÉ, ET SEULEMENT QUAND UN DÉ EST POSÉ", () => {
  /* Eric, 2026-08-16 : *« quand un dé se pose sur la cible, en dessous, à
     l'extérieur de ce carré, apparaît le bonus de carac »* — puis, sur mon
     objection : *« je m'en fous, le dé nomme la carac »*.

     🔴 L'OBJECTION EST CONSIGNÉE PARCE QU'ELLE A ÉTÉ TRANCHÉE, pas parce
     qu'elle était fausse : sur le personnage d'exemple, CON porte **13**, un
     boost d'héritage le monte à 14, donc le bonus vaut **+2** — un « +2 » sous
     un dé qui dit « 13 ». C'est la forme de la contradiction du lot 46.
     ⭐ La décision d'Eric se tient : sur CET écran, le dé qu'on pose EST le
     score de base qu'on choisit ; ce que le boost en fait appartient à la
     fiche, pas au geste. Le lot 46 réparait un écran où les deux registres se
     disputaient la MÊME ligne sans qu'un mot les sépare ; ici le dé dit le
     choix, le bonus dit ce qu'il donne, et ils sont à deux endroits.
     ⛔ Ce test existe pour qu'un prochain lot ne « répare » pas ça en
     remettant le score : ce serait rouvrir un arbitrage. */
  const report = rebuild(fixture.document);
  assert.equal(currentAbilityValue(report.document, "con"), 13, "mesure : le brut de CON");
  assert.equal(report.resolved.abilities.con.score, 14, "mesure : le boost le porte à 14");

  /* Rien de posé → aucun bonus, six cibles nues. */
  const vide = renderAbilitiesStep(
    ctxFrom(report.document, report, { method: "standard", rollBatch: standardArrayBatch() }), () => {});
  assert.equal(vide.querySelectorAll(".ability-row-final-value").length, 0);
  assert.equal(vide.querySelectorAll(".ability-creneau .glisse-cible-vide").length, 6);

  /* Un dé posé → le bonus, SEUL, sous le carré. */
  const lot = standardArrayBatch();
  lot.assign = { ...emptyAbilityAssign(), con: 0 };
  const pose = renderAbilitiesStep(ctxFrom(report.document, report, { method: "standard", rollBatch: lot }), () => {});
  const con = creneauPour(pose, "con");
  assert.equal(con.querySelectorAll(".ability-row-final-value")[0].textContent, "+2",
    "le BONUS seul — pas le score, c'est la décision d'Eric");
  assert.equal(con.querySelectorAll(".glisse-cible-vide").length, 0, "et le carré porte le dé, plus la cible");
  /* ⭐ Le bonus vient de `resolved`, à l'octet : il suit la règle du moteur
     (12-13 → +1, 14-15 → +2…) et se met à jour à chaque `rebuild`. */
  assert.equal(motDuModAttendu(report.resolved.abilities.con.mod), "+2");
  /* Les cinq autres restent nues : le bonus ne suit QUE le dé. */
  assert.equal(pose.querySelectorAll(".ability-row-final-value").length, 1);
});

/** Le modificateur écrit comme un joueur l'écrit — recopié du rendu pour que
 *  le test compare une FORME, pas une implémentation. */
function motDuModAttendu(mod) { return mod >= 0 ? `+${mod}` : String(mod); }

/* ══ 3 — LE PLAFOND DE 18 : LA RÈGLE SURVIT, L'AVIS S'EN VA ═════════════
   Eric, 2026-08-17 : *« enlève partout la mention “> 18 at creation”. Ce sera
   rappelé plus tard, là ça fait juste moche »*.

   🔴 CE GARDE CHANGE DE CAMP, IL NE DISPARAÎT PAS. Il tenait « l'alerte parle
   au niveau 1, se tait au niveau 5, et ne bloque jamais » ; il tient désormais
   « l'écran ne dit plus rien ET la règle n'a rien perdu ». Supprimer les deux
   cas aurait laissé partir la mention SANS jamais vérifier que ce qu'elle
   annonçait est encore opposé ailleurs — c'est-à-dire en confondant un avis
   avec la règle qu'il répétait. */

test("⛔ AUCUNE mention de plafond à l'écran, à aucun niveau — l'avis est parti", () => {
  const un = rebuild(set(fixture.document, "abilities.str", 19));
  assert.equal(un.resolved.identity.level, 1, "mesure : niveau 1, celui où l'alerte parlait");
  assert.ok(un.resolved.abilities.str.score > 18, "mesure : le score final dépasse bien 18");
  const nodeUn = renderAbilitiesStep(
    ctxFrom(un.document, un, { method: "standard", rollBatch: standardArrayBatch() }), () => {});
  assert.equal(nodeUn.querySelectorAll(".ability-cap-warning").length, 0, "plus de balise d'alerte");
  assert.doesNotMatch(nodeUn.textContent, /at creation/, "ni le mot, où qu'il soit sur l'écran");
});

test("⭐ ET LA RÈGLE, ELLE, REFUSE TOUJOURS — c'est le moteur qui l'opposait, pas l'écran", () => {
  /* 🔴 LA PREUVE QUE LE RETRAIT NE COÛTE RIEN AU JEU. `decisions.mjs` verrouille
     `abilities.score-out-of-creation-range` hors de 3..18 : un score de 19 posé
     à la création reste refusé, exactement comme avant, et l'écran n'y était
     pour rien (il le disait lui-même : *« alerte seulement »*). */
  const bornes = CREATION_SCORES;
  assert.equal(bornes[bornes.length - 1], 18, "la borne haute de création est bien 18, LUE au moteur");
  assert.ok(!bornes.includes(19), "19 n'est pas une valeur de création offerte");
});

test("un score final > 18 ne bloque toujours AUCUN geste sur cet écran", async () => {
  const report = rebuild(set(fixture.document, "abilities.int", 18));
  assert.ok(report.resolved.abilities.int.score > 18, "mesure : 18 + boost dépasse déjà 18");
  const calls = [];
  const node = renderAbilitiesStep(
    ctxFrom(report.document, report, { rollBatch: makeRollBatch([12, 11, 10, 9, 8, 7]) }), (a) => calls.push(a));
  await glisser(deDuVivier(node, 0), creneauPour(node, "int"));
  assert.equal(calls.length, 1, "le geste produit bien son action");
  assert.equal(calls[0].kind, "assignAbilityRoll");
});

/* ══ 4 — LE SÉLECTEUR : QUATRE MÉTHODES, ET RIEN N'EST DÉPLIÉ D'AVANCE ═══ */

test("🔴 LES QUATRE MÉTHODES DU CROQUIS, plus INFO — et `Point buy` n'est toujours pas offerte", () => {
  assert.deepEqual(ABILITY_ENTRIES.map((e) => e.id), ["fh3d6", "4d6", "standard", "free"]);
  assert.deepEqual(ABILITY_ENTRIES.map((e) => e.label), ["FH 3D6", "4D6", "ARRAY", "FREE"],
    "⌨️ les libellés sont ceux du croquis, mot pour mot");
  /* 🔴 `Point buy` MANQUE, ET PAS PAR OUBLI : son barème n'existe nulle part
     dans le dépôt. L'écrire ici mettrait une règle du jeu dans l'interface et
     publierait des nombres dont on ne sait pas s'ils sont SRD (§0.8). Une
     tuile morte serait un faux magasin. Ce test garde l'absence VOLONTAIRE. */
  assert.equal(ABILITY_ENTRIES.some((e) => /point/i.test(e.id + e.label)), false);
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), () => {});
  assert.deepEqual(tuiles(node).map((t) => t.dataset.entry), ["fh3d6", "4d6", "standard", "free"],
    "QUATRE tuiles — les quatre méthodes, et rien qui leur ressemble sans en être une");
  /* ⭐ Le cinquième bouton existe toujours, mais il ne se déguise plus en
     méthode : c'est le livre, et il se cherche par sa forme. */
  assert.equal(livre(node).dataset.entry, "info", "le livre est là, hors de la famille des méthodes");
});

test("⚔️ le nom accessible d'une tuile est le libellé humain, jamais l'id", () => {
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), () => {});
  const libelles = tuiles(node).map((t) => t.textContent);
  assert.deepEqual(libelles, ["FH 3D6", "4D6", "ARRAY", "FREE"]);
  assert.equal(libelles.some((l) => /^(fh3d6|standard|free|info)$/.test(l)), false, "jamais une clef machine à l'écran");
  /* 🔴 ET LE MOT « INFO » A QUITTÉ L'ÉCRAN — la seconde moitié de la consigne
     d'Eric (*« et disparaître »*). Le livre ne porte plus de libellé visible ;
     son nom vit dans `aria-label`, qui est fait pour ça. */
  assert.equal(livre(node).textContent, "", "le livre ne porte aucun mot");
  /* 🔴 LIBELLÉ RÉÉCRIT LE 2026-09-05, ET LA PROPRIÉTÉ N'A PAS BOUGÉ. Ce garde
     tenait « Compare the methods » — le livre comparait alors les méthodes dans
     un panneau interne. Il MÈNE désormais au chapitre `ability-scores` de FH
     WEB (sacré n° 2 : le livre ne raconte pas la règle, il y mène), donc le nom
     dit la destination, pas un geste qui n'existe plus.
     ⭐ Ce qui est gardé ici est inchangé : un bouton muet à l'écran ne doit pas
     l'être pour un lecteur d'écran. C'est la PROPRIÉTÉ, pas le mot. */
  assert.equal(livre(node).getAttribute("aria-label"), "Ability scores — read the rules on FH Web",
    "⚠️ mais il se NOMME pour qui ne voit pas le dessin — un bouton muet à "
    + "l'écran ne doit pas l'être aussi pour un lecteur d'écran");
  assert.equal(livre(node).hasAttribute("aria-pressed"), false,
    "⛔ et il n'est PLUS un interrupteur : un organe qui ouvre un onglet n'a pas "
    + "d'état à dire, et l'annoncer apprendrait une bascule qui n'existe pas");
});

test("B5.1b/c — une tuile commet `abilityMethod`, et RIEN n'est déplié d'avance", () => {
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), (a) => calls.push(a));
  assert.equal(node.querySelectorAll(".ability-organe").length, 0, "B5.1c : aucun organe déplié");
  assert.equal(vivier(node), null, "aucun vivier");
  assert.equal(node.querySelectorAll(".ability-collecteur").length, 0, "et aucun collecteur");
  tuiles(node).find((t) => t.dataset.entry === "free").click();
  assert.deepEqual(calls, [{ kind: "abilityMethod", value: "free" }]);
});

test("⌨️ LE MOT DE LA RACINE — celui d'Eric, dans SA dalle, et il rend LE LIVRE découvrable", () => {
  /* ⚠️ CE TEST A CHANGÉ DE LOI, PAS DE VIGILANCE. Il gardait un APPARIEMENT
     (lot 74) : tant que `DONE` restait éteint au repos, une phrase devait dire
     pourquoi — « un bouton éteint ET muet » était le défaut mesuré.
     🔴 LA RACINE N'A PLUS DE `DONE` DU TOUT (Eric, 2026-08-16) : une note qui
     explique un bouton absent n'explique rien, et l'appariement n'a plus de
     seconde moitié. La phrase reste, mais elle ne décrit plus un ÉTAT — elle
     dit QUOI FAIRE, donc elle est là en permanence.

     ⌨️ Le texte est celui d'Eric, mot pour mot — un libellé est à lui. */
  /* 🔴 LA PHRASE A SUIVI LE BOUTON — 2026-08-26. Elle disait *« click on
     INFO »* ; il n'y a plus d'INFO à cliquer, il y a un livre. Une consigne
     qui nomme un bouton disparu est pire qu'aucune consigne.
     ⭐ ET ELLE EST EN HAUT MAINTENANT : *« ici la barre de texte recouvre la
     zone de boutons ; le texte devait être en haut »* — elle courait sous le
     `?` de la dalle. Une consigne se lit AVANT le geste qu'elle commande. */
  const MOT = "Pick one of the methods below to begin. The book explains the key differences.";
  const racine = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), () => {});
  const note = racine.querySelectorAll(".guide-mot")[0];
  assert.ok(note, "la racine porte son mot");
  assert.equal(note.textContent, MOT);

  /* ⭐ ET IL VIT DANS LA DALLE DU SÉLECTEUR — *« texte à intégrer dedans »*.
     Posé à côté, il flotterait sur le fond au lieu d'appartenir au bloc. */
  const dalle = racine.querySelectorAll(".ability-methodes")[0];
  assert.equal(dalle.querySelectorAll(".guide-mot").length, 1,
    "il est DANS la dalle, pas en dessous d'elle");

  /* ⭐ IL RESTE QUAND UNE MÉTHODE EST DÉJÀ CHOISIE : la racine sert aussi à
     CHANGER d'avis, et « quoi faire » ne cesse pas d'être vrai. */
  const revenu = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch(), palier: 1 }), () => {});
  assert.equal(revenu.querySelectorAll(".guide-mot")[0].textContent, MOT);

  /* ⛔ MAIS PAS SUR LA PAGE D'UNE MÉTHODE : là, le sélecteur n'est plus, et
     son mot part avec lui.

     🔴 CE GARDE A CHANGÉ DE FORME LE 2026-09-05, PAS DE PROPRIÉTÉ. Il exigeait
     **zéro** `.guide-mot` sur la page d'une méthode — ce qui disait la bonne
     chose tant que la racine était la SEULE à en porter un. Eric a désigné la
     prose de B1 comme un aiguilleur (*« Ten rolls of 3d6 … = aiguilleur »*),
     donc la page en porte un désormais, et « zéro » cesserait de défendre la
     règle pour défendre un état du monde.
     ⭐ CE QUI EST GARDÉ RESTE EXACTEMENT LE MÊME : le mot de la RACINE ne fuit
     pas sur la page d'une méthode. On le vérifie donc sur son TEXTE, la seule
     chose qui l'identifie — ⛔ jamais sur un compte, qui confond deux organes
     que rien n'oblige à rester seuls. */
  const page = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch() }), () => {});
  const motsDeLaPage = [...page.querySelectorAll(".guide-mot")].map((n) => n.textContent);
  assert.equal(motsDeLaPage.includes(MOT), false,
    "⛔ le mot de la racine ne suit pas sur la page d'une méthode — le sélecteur parti, sa consigne aussi");
  /* ⭐ ET LA PAGE PORTE BIEN LE SIEN : l'aiguilleur de la méthode, qui dit sa
     règle à elle. Un garde qui n'éprouve qu'une moitié d'alternative laisse
     l'autre libre de mentir (TRAPS, lot 124). */
  const motDeLaMethode = page.querySelectorAll(".ability-organe .guide-mot");
  assert.equal(motDeLaMethode.length, 1,
    "et elle porte SON aiguilleur, celui de la méthode, dans SA dalle");
  /* 📌 Depuis le 05/09 la dalle du collecteur porte le sien aussi (la FINALITÉ du
     geste — Eric : *« l'aiguilleur peut expliquer plus précisément la finalité de
     ce processus »*) : on compte celui de la méthode dans sa dalle, pas les
     aiguilleurs de la page. */
  assert.equal(page.querySelectorAll(".ability-collecteur .guide-mot").length, 1,
    "et le collecteur porte le sien, celui de la finalité");

  /* 🔴 ET LE MOT NOMME LE LIVRE, PLUS `INFO` — Eric, 2026-08-26 : *« Abilities :
     info doit disparaître et devenir un bouton livre ! »*
     ⭐ LE TRAVAIL DE CETTE PHRASE N'A PAS CHANGÉ, SON OBJET SI : elle rend le
     bouton DÉCOUVRABLE. Elle était née parce qu'`INFO` portait le gabarit des
     quatre méthodes et ne se distinguait plus par sa forme — elle rattrapait
     une confusion. Le livre, lui, ne ressemble à aucune méthode : la phrase
     n'a plus à réparer, seulement à désigner.
     ⛔ ET LE GARDE APPARIE TOUJOURS LES DEUX MOITIÉS : un mot qui nomme un
     bouton absent est pire qu'aucun mot. Si le livre disparaît, ce test
     rougit — c'est ce que la seconde assertion tient. */
  assert.match(note.textContent, /\bbook\b/i);
  assert.ok(livre(racine), "témoin : le bouton que la phrase nomme existe bien");
  assert.equal(livre(racine).textContent, "", "et il n'écrit pas « INFO » : le mot a disparu de l'écran");
});

test("🔴 SUR DU VERRE, L'AIGUILLEUR ÉCRIT EN `--text` — 2,63:1 mesuré avant", () => {
  /* ⚠️ CE GARDE A CHANGÉ D'OBJET LE 2026-09-04, ET C'EST LA LOI §0.6.
     Il tenait `.ability-methodes-mot`, une classe locale ; cette classe est
     partie avec son balisage quand Eric a nommé l'organe : *« le texte en
     dessous, ça devrait être en bleu : L'AIGUILLEUR »*. Le BESOIN, lui, n'a pas
     bougé d'un mot — il a seulement changé d'adresse.

     📏 ET IL S'EST AVÉRÉ PLUS LARGE QUE SON ANCIEN OBJET. Mesuré sur la page
     rendue, sur le rendu CUMULÉ (fond + voile 35 % + lavis d'info) : l'encre
     de l'organe (`--text-soft`) rendait **2,63:1 le jour** et **2,74:1 la
     nuit**, pour 4,5 exigés — et pas seulement ici : `.guide-mot` vit déjà sur
     une `dalle-simple` à **Destiny R**. La réparation est donc à l'organe,
     conditionnée au voile, et elle répare les deux écrans d'un coup.
     📏 APRÈS : **5,51:1** et **5,68:1**. */
  /* 🔴 CE GARDE CITAIT LE SÉLECTEUR AU CARACTÈRE PRÈS, `>` COMPRIS — et il a
     donc rougi sur sa propre réparation, le 2026-09-05, avec l'air d'avoir
     raison. L'enfant direct ne voyait que les aiguilleurs posés au premier rang
     d'une dalle ; celui de B1 vit un cran plus bas et rendait `--text-soft`,
     **2,63:1**, sous la garde de ce test.
     ⭐ *Un garde décrit ce qui doit RESTER VRAI, jamais comment c'est écrit*
     (TRAPS, lot 124). La promesse est : sur du verre, l'aiguilleur écrit en
     `--text` — à un rang comme à trois. */
  const css = fs.readFileSync(path.join(UI_DIR, "shell.css"), "utf8");
  const regleDuVerre = /:is\(\.dalle-simple, \.dalle-intermediaire\)( >)? \.guide-mot \{ color: var\(--text\); \}/;
  assert.match(css, regleDuVerre,
    "sur du verre, seule --text tient les 4,5:1 (CADRES.md §8)");
  /* ⛔ ET ELLE NE SE LIMITE PAS À L'ENFANT DIRECT : le combinateur `>` encode
     une STRUCTURE là où la règle parle d'un MILIEU, et une structure change au
     premier emboîtement. C'est ce qui a laissé passer le défaut de B1. */
  assert.doesNotMatch(css, /:is\(\.dalle-simple, \.dalle-intermediaire\) > \.guide-mot \{ color: var\(--text\); \}/,
    "⛔ pas `>` : ce qui décide est le FOND de la dalle, pas la profondeur de l'organe dedans");

  /* ⚔️ ATTAQUE — le garde mord-il ? On relit la règle de l'organe NU : si elle
     portait déjà `--text`, la règle ci-dessus serait décorative et sa
     disparition ne se verrait jamais. */
  /* ⚠️ ANCRÉ EN DÉBUT DE LIGNE : `.ability-methodes > .guide-mot` contient la
     même chaîne et arrive AVANT dans le fichier — un `indexOf` naïf lisait la
     règle de marge et croyait l'organe sans encre. */
  const nu = css.slice(css.indexOf("\n.guide-mot {"));
  assert.match(nu.slice(0, nu.indexOf("}")), /color:\s*var\(--text-soft\)/,
    "témoin : l'organe écrit bien en encre douce SUR FOND OPAQUE — c'est ce que la règle du verre corrige");
});

test("🔲 R ABILITIES — DEUX RANGÉES, ET LA SECONDE EST UNE RANGÉE DE CONTRÔLES", () => {
  /* 🔴 ERIC, 2026-09-04 : *« 2 rangées de bouton : 1ère rangée nickel ; 2ème
     rangée contient un élément centré avec livre et ? là où il faut. »*

     ⛔ CE QUE ÇA REMPLACE ÉTAIT JUSTE PAR HASARD : une seule rangée en
     `flex-wrap` coupait à trois, et le livre comme le `?` étaient posés en
     `absolute` aux deux coins BAS de la dalle. Mesuré avant — livre y=177,
     `?` y=177, `FREE` y=177 : trois organes alignés par coïncidence de cotes,
     que la moindre ligne de plus dans la dalle aurait séparés. */
  const racine = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), () => {});

  const rang1 = racine.querySelectorAll(".ability-methodes-rang");
  assert.equal(rang1.length, 1, "une première rangée, déclarée");
  const controles = racine.querySelectorAll("[data-rangee]");
  assert.equal(controles.length, 1, "une seconde rangée, et elle DÉCLARE ce qu'elle est");

  /* ⭐ LE DÉCOUPAGE EST DÉDUIT DE LA LARGEUR, PAS COMPTÉ : 3 × 87 + 2 × 8 = 277
     tiennent dans les 351 utiles ; quatre en demanderaient 372. Le garde relit
     donc la SOMME des deux rangées, jamais un nombre écrit ici. */
  const enRang1 = rang1[0].querySelectorAll(".ability-entry").length;
  const enControles = controles[0].querySelectorAll(".ability-entry").length;
  assert.equal(enRang1 + enControles, ABILITY_ENTRIES.length,
    "toutes les méthodes sont rendues, et une seule fois");
  assert.ok(enControles >= 1, "le reste tombe dans la rangée de contrôles — §6 pré la centre sans savoir combien");

  /* 🔴 LE LIVRE EST UNE BORNE DE CETTE RANGÉE, plus une pastille sur un coin. */
  assert.equal(controles[0].querySelectorAll(".fiche-livre").length, 1,
    "le livre est DANS la rangée : une borne a une colonne, jamais une réserve");
  assert.equal(rang1[0].querySelectorAll(".fiche-livre").length, 0,
    "⛔ et pas dans la première : elle ne porte que des méthodes");

  /* ⭐ ET LE COMPTE N'EST ÉCRIT QUE DANS LE DÉCOUPAGE : la feuille ne le
     connaît pas, elle emploie `grid-auto-flow: column`. Le garde le tient à
     l'envers — si un `repeat(N, …)` réapparaissait, le nombre serait écrit deux
     fois et divergerait au premier réglage. */
  const feuille = fs.readFileSync(path.join(UI_DIR, "shell.css"), "utf8");
  const bloc = feuille.slice(feuille.indexOf(".ability-methodes-rang {"));
  assert.match(bloc.slice(0, bloc.indexOf("}")), /grid-auto-flow:\s*column;/,
    "la grille déduit ses colonnes de ses enfants — elle ne compte pas");

  /* ⚔️ ATTAQUE — le garde mord-il ? Si la seconde rangée cessait de déclarer
     `data-rangee`, la coquille ne lui descendrait plus le `?` et ne cadrerait
     plus son groupe : elle redeviendrait une file de boutons. On le prouve en
     relisant les DEUX lecteurs de cet attribut dans la coquille. */
  /* ⚠️ CE QUE CE GARDE VÉRIFIAIT A CHANGÉ D'ADRESSE LE 04/09 — il lisait les
     DEUX sélecteurs que la coquille employait alors. Les deux ont fusionné dans
     une seule constante quand Eric a posé l'absolu (*« livre et `?` toujours
     dans la dernière rangée »*) : une liste recopiée à deux endroits ne peut pas
     tenir un absolu. Le garde lit donc la constante, et la porte qu'elle ouvre. */
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  assert.match(shellText, /const RANGEES = "[^"]*\[data-rangee\]";/,
    "`[data-rangee]` est une des cinq rangées du site — sans elle, cette rangée-ci n'en serait pas une");
  assert.match(shellText, /function poserLesBornes\(racine\)/,
    "et c'est un passage UNIQUE qui y descend le livre et le `?` (shell-wiring garde 19)");
});

test("🔲 LA CINQUIÈME PORTE EST OUVERTE PARTOUT — les cinq listes de la feuille", () => {
  /* ⛔ LA RANGÉE DE CONTRÔLES EST ÉNUMÉRÉE À CINQ ENDROITS DANS `shell.css` :
     la géométrie, les deux bornes, le livre, le `?`, le groupe. Une porte
     ouverte dans quatre listes sur cinq ne se voit pas — elle rend juste UN
     organe de travers, et §6 pré dit que ce défaut a déjà coûté trois passes.
     ⭐ D'où un garde qui compte, plutôt qu'un œil qui relit. */
  const css = fs.readFileSync(path.join(UI_DIR, "shell.css"), "utf8");
  const listes = css.match(/\.parcours-pied,\s*\n\.sortie,\s*\n\.fiche-actions,\s*\n\.card-pied,\s*\n\[data-rangee\]|:is\(\.parcours-pied, \.sortie, \.fiche-actions, \.card-pied, \[data-rangee\]\)/g) || [];
  assert.equal(listes.length, 5,
    "les CINQ listes portent la cinquième porte — pas quatre, pas six");

  /* ⚔️ ATTAQUE — et aucune liste des quatre ne survit sans elle. */
  const orphelines = css.match(/:is\(\.parcours-pied, \.sortie, \.fiche-actions, \.card-pied\)/g) || [];
  assert.equal(orphelines.length, 0,
    "⛔ aucune liste n'est restée à quatre : c'est exactement comme ça qu'un organe se retrouve seul de travers");
});

test("🔲 LA DALLE DE R EST UNE GRILLE, ET ELLE SEULE ÉCRIT SES ÉCARTS", () => {
  /* 🔴 ERIC, 2026-09-04 : *« désormais tout est dans une boîte, toutes les
     boîtes sont sur une grille y compris les boutons »* · *« on définit les
     espaces en général 8 blg »*.
     📏 MESURÉ APRÈS : la dalle rend **188 blg** — 8 + 15 + 8 + 45 + 8 + 44 + 8
     + 44 + 8 — et les quatre intervalles valent 8. AVANT le zérotage des marges
     d'enfants, deux d'entre eux rendaient **16** (le `gap` PLUS la marge), et
     la dalle 204. */
  const css = fs.readFileSync(path.join(UI_DIR, "shell.css"), "utf8");
  const dalle = css.slice(css.indexOf(".ability-methodes {"));
  const corps = dalle.slice(0, dalle.indexOf("}"));
  assert.match(corps, /display:\s*grid;/, "la dalle est une grille");
  assert.match(corps, /gap:\s*var\(--sp-8\);/, "et son écart vaut 8 — le général d'Eric");

  /* ⭐ UN SEUL ÉCRIVAIN : les enfants qui portent une marge pour leurs AUTRES
     hôtes la rendent ici, et l'exception est NOMMÉE — jamais un `> *` qui
     parierait sur l'ordre du fichier. */
  assert.match(css, /\.ability-methodes > \.guide-mot \{ margin-block: 0; \}/,
    "l'aiguilleur rend sa marge à la grille, nommément");

  /* ⛔ ET LES BOUTONS SONT SUR UNE GRILLE, À LEUR COTE — jamais des parts. */
  const rang = css.slice(css.indexOf(".ability-methodes-rang {"));
  const rangCorps = rang.slice(0, rang.indexOf("}"));
  assert.match(rangCorps, /grid-auto-columns:\s*var\(--glisse-case\);/,
    "des colonnes à la cote du jeton — jamais une part, jamais un compte écrit");
  assert.equal(/1fr/.test(rangCorps), false,
    "⛔ pas de parts : « une case qui s'étire ne laisse RIEN à centrer »");
  assert.match(rangCorps, /gap:\s*var\(--sp-8\);/);

  /* ⚔️ ATTAQUE — l'ancienne rangée est bien partie AVEC son balisage (§0.6). */
  const ecran = stripComments(fs.readFileSync(path.join(UI_DIR, "abilities-step.mjs"), "utf8"));
  assert.equal(/ability-methodes-boutons|ability-methodes-mot/.test(ecran), false,
    "⛔ le balisage d'avant ne survit pas au lot qui le remplace");
  assert.equal(/"aiguilleur"/.test(ecran), false,
    "⛔ et aucun sosie de l'aiguilleur : `.aiguilleur` est le recouvrement d'Équipement (mesuré : 375 × 500 blg)");
});

test("garde d'octets — la coquille écrit TOUJOURS `abilities.mode` quand la méthode change", () => {
  /* Aucune règle ne consomme ce champ (Review le classe dans « player choices
     no rule consumed »), mais c'est une intention du joueur : cesser de
     l'écrire serait la perdre en silence. ⚠️ L'ÉCRAN, lui, ne le lit plus. */
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  assert.match(shellText, /set\(\{ document: state\.document, path: "abilities\.mode", value: action\.value \}\)/);
  const ecran = stripComments(fs.readFileSync(path.join(UI_DIR, "abilities-step.mjs"), "utf8"));
  assert.equal(/abilities\.mode/.test(ecran), false,
    "⛔ et l'écran ne lit plus ce champ : rien n'est déplié d'avance, il n'y a donc pas de méthode à en déduire");
});

/* ══ 5 — LES QUATRE ORGANES, ET UN SEUL PLATEAU ═════════════════════════ */

test("🔴 `FH 3D6` : le PLATEAU est sur le chemin vivant, avec les trois libellés d'Eric — et la scène 1", () => {
  /* Le défaut qui a résisté à quatre branchements : `renderTray` était
     importé et câblé dans une fonction que PERSONNE n'appelait. Ce test passe
     donc par la porte du joueur, jamais par `renderTray` en direct. */
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "fh3d6" }), () => {});
  assert.equal(node.querySelectorAll(".tray").length, 1, "le plateau est sur le chemin vivant de l'écran");
  assert.equal(node.querySelectorAll(".tray-titre")[0].textContent, "Roll Options", "le titre est à Eric");
  const libelles = node.querySelectorAll(".tray-bouton").map((b) => b.textContent);
  /* ⛔ `10x3D6` EST PARTI LE 2026-09-05 — Eric : *« exit 10x3d6 »*. Trois
     libellés, toujours les siens, à sa casse. Un jet par pression, ou `Flash`. */
  assert.deepEqual(libelles, ["3d6", "Flash", "Reset"],
    "les trois libellés sont ceux d'Eric, mot pour mot (2026-08-15, puis « exit 10x3d6 » le 2026-09-05)");
  assert.equal(node.querySelectorAll(".tray-case").length, 10, "les dix cases existent DÈS LE DÉPART, vides");
  assert.deepEqual(node.querySelectorAll(".tray-case-num").map((n) => n.textContent).slice(0, 2), ["roll 1", "roll 2"],
    "⌨️ et chacune dit `roll N` — Eric, 05/09 : « roll 1 (en T1) … roll 10 »");
  assert.equal(node.querySelectorAll(".tray-des")[0].childNodes.length, 0,
    "sans lot, le plateau est vide — il n'invente pas de dés");
  /* 🎬 SCÈNE 1 — sans lot complet : le tapis vert porte les dés, la sortie vit
     sous les résultats, et elle DÉCLARE `Cancel` sans `Done` (rien à valider). */
  assert.equal(node.querySelectorAll(".ability-tapis").length, 1, "scène 1 : le tapis vert est là");
  /* 🟦 Eric, 05/09 : *« ton cancel doit être sur une dalle »* — la rangée vit sur SA
     dalle de verre, après les résultats (qui sont à voile 0). */
  const hote = node.querySelectorAll(".ability-sortie-dalle[data-sortie-ici]")[0];
  assert.ok(hote, "scène 1 : la rangée de contrôles est sur sa propre dalle");
  assert.ok(hote.className.includes("dalle-simple"), "et c'est du verre à 35 %, pas le fond nu");
  assert.equal(hote.getAttribute("data-sortie-mot"), "Cancel");
  assert.equal(hote.getAttribute("data-sortie-sans-done"), "true");
  assert.equal(hote.querySelectorAll(".livre-de-sortie").length, 1, "et l'écran y DÉPOSE son livre");
  assert.equal(node.querySelectorAll(".ability-collecteur").length, 0, "scène 1 s'arrête aux résultats : pas de sélection");
  assert.equal(node.querySelectorAll(".ability-des-gardes").length, 0, "ni podium");
  /* ⚠️ LE BUDGET DE LARGEUR — `Reset` est parti COUPÉ au bord droit de
     l'iPhone SE d'Eric, et la suite était verte : la largeur ne vivait que
     dans un commentaire. Ce garde est un PROXY (Node n'a pas de
     `measureText`) : il compte des caractères là où le navigateur compte des
     pixels, et il attrape le cas qui a réellement mordu. */
  const totalCar = libelles.join("").length;
  assert.ok(totalCar <= 24, `les trois libellés font ${totalCar} caractères : au-delà de 24, la rangée déborde à 360`);
});

test("⭐ `4D6` EST LE MÊME PLATEAU, une autre mécanique — plus jamais un second organe", () => {
  /* 🔴 CE QUE CE TEST REMPLACE : `4d6` avait son propre rendu
     (`renderRollBatch`, des pastilles sans dés 3D) parce que le plateau ne
     savait faire que du 3d6 × 10. Deux formes du même geste, qui divergeaient
     déjà. Le §1 du mandat l'interdit : *« ne pas écrire quatre écrans »*. */
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "4d6" }), () => {});
  assert.equal(node.querySelectorAll(".tray").length, 1, "le MÊME plateau sert 4D6");
  assert.equal(node.querySelectorAll(".ability-roll-batch").length, 0, "et les pastilles plates ont disparu");
  assert.deepEqual(node.querySelectorAll(".tray-bouton").map((b) => b.textContent), ["4d6", "Flash", "Reset"],
    "⌨️ son premier libellé vient de SA mécanique, à la casse d'Eric — et `6x4D6` est parti avec `10x3D6` (un seul plateau)");
  assert.equal(node.querySelectorAll(".tray-case").length, 6, "SIX cases : six jets, pas dix");
  assert.equal(node.querySelectorAll(".tray")[0].dataset.des, "4",
    "et la feuille sait combien de dés elle héberge — quatre ne tiennent pas à la cote de trois");
});

test("⚔️ ATTAQUE — plus aucun jet en dur dans la coquille : c'est le plateau qui jette, et lui seul", () => {
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  assert.equal(/rollAbilitySet\(/.test(shellText), false, "aucun 3d6 servi en douce par la coquille");
  assert.equal(/rollAbilityBatch\(/.test(shellText), false,
    "ni aucun lot produit par elle — l'action `roll` est morte avec les pastilles plates");
  assert.equal(/kind === "rollBatch"/.test(shellText), false,
    "et le palier qui jetait a bien disparu : un seul propriétaire du lot");
  assert.equal(/rollingMethod/.test(shellText), false,
    "⛔ la molette de méthode de jet n'existe plus : FH 3D6 et 4D6 sont deux TUILES, pas un réglage");
});

test("🔴 L'ABSOLU DU 04/09 — les QUATRE méthodes portent le livre dans leur dernière rangée", () => {
  /* Eric, 06/09 : *« array et free : livre / bouton / ? — absolu »*. §6 pré :
     *« dernière rangée de boutons = `?` et livre dedans, c'est un absolu »*.
     ⚠️ ARRAY et FREE ne le tenaient pas, et RIEN NE CRIAIT : une borne absente ne
     casse aucune rangée — les organes restants se centrent très bien sans elle.
     C'est le miroir de la faute que §6 pré nomme (*« il PARAISSAIT aligné, il ne
     l'était que par coïncidence »*) : ici la rangée paraissait complète.
     Le `?`, lui, est descendu par la coquille (`poserLesBornes`) et son garde vit
     là-bas ; ce test-ci répond de l'AUTRE borne, celle que l'écran dépose. */
  for (const m of ["fh3d6", "4d6", "standard", "free"]) {
    const lot = m === "fh3d6" || m === "4d6"
      ? makeRollBatch([16, 14, 13, 12, 10, 8], emptyAbilityAssign(), m === "4d6" ? "4d6" : "fh3d6")
      : lotSansDes(m);
    const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: m, rollBatch: lot }), () => {});
    const hote = node.querySelectorAll("[data-sortie-ici]")[0];
    assert.ok(hote, `${m} : un hôte de sortie`);
    assert.equal(hote.querySelectorAll(".livre-de-sortie").length, 1,
      `${m} : le livre est DANS la dalle qui porte la dernière rangée`);
  }
  /* ⚓ ET L'ANCRE SUIT LA MÉTHODE : `#the-3d6-10-method` est une ancre relevée sur
     la page publiée, et elle ne décrit QUE le tirage FH. ARRAY et FREE ouvrent le
     chapitre entier — le chapitre ne porte aucune section pour eux. */
  const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder", "abilities-step.mjs"), "utf8");
  assert.match(src, /renderLivreDeLaMethode\(plateau \? "the-3d6-10-method" : null\)/,
    "le collecteur passe l'ancre du 3d6 aux seules méthodes à dés");
  assert.match(src, /lienAbilityScoresFhWeb\(ancre \|\| null\)/,
    "…et le livre ouvre le chapitre entier quand il n'en reçoit pas");
});

test("les quatre explications sont DIFFÉRENTES, et celles des dés viennent de leur mécanique", () => {
  /* 🔴 LES QUATRE PHRASES SE COMPTENT À LEUR SOURCE, PLUS À L'ÉCRAN — depuis le
     06/09, B1 et B2 n'ont d'aiguilleur qu'en scène 1 et FREE n'en a plus du tout
     (sa palette de seize prend la place, le budget est dans `renderAbilitiesStep`).
     Les LIRE aux quatre organes ne dit donc plus rien sur les quatre phrases : ça
     dirait seulement lesquelles sont à l'écran ce jour-là.
     ⭐ La source, elle, n'a pas bougé : `ROLLING_METHODS` pour les deux méthodes à
     dés, `ABILITY_ENTRIES.blurb` pour les deux autres — exactement ce que
     `explicationDe` choisit, sans le `if` sur un id. */
  const phrases = ABILITY_ENTRIES.map((e) => (e.mecanique ? mecaniqueDeJet(e.mecanique).summary : e.blurb));
  /* ⚔️ ET L'ÉCRAN EST INTERROGÉ SUR CE QU'IL MONTRE ENCORE : la scène 1 des deux
     méthodes à dés (leur phrase PLUS les trois boutons) et ARRAY (la sienne, nue). */
  const auxOrganes = ["fh3d6", "4d6", "standard"].map((m) => renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: m, rollBatch: lotSansDes(m) }), () => {})
    .querySelectorAll(".ability-organe-mot")[0].textContent);
  auxOrganes.forEach((mot, i) => assert.ok(mot.startsWith(phrases[i]),
    `l'organe de ${ABILITY_ENTRIES[i].id} OUVRE sur la phrase de sa source, il ne la réécrit pas`));
  assert.equal(new Set(phrases).size, 4, "quatre méthodes, quatre explications — jamais la même phrase");
  /* ⌨️ Celle de FH 3D6 est validée MOT POUR MOT par Eric le 2026-08-16 — elle OUVRE
     toujours l'aiguilleur, et depuis le 06/09 la phrase des trois boutons la suit
     (*« l'aiguilleur doit expliquer ce que font ces trois boutons »*), en scène 1
     seulement : c'est là que les boutons existent. */
  assert.ok(phrases[0].startsWith(
    "Ten rolls of 3d6 — keep the six best. If your highest falls short of 14, it becomes 14; your lowest always becomes 8."),
    "la phrase d'Eric ouvre l'aiguilleur");
  assert.match(auxOrganes[0], /\. 3d6 rolls the next one, Flash rolls them all, Reset starts over\.$/,
    "…et les trois boutons sont nommés, le premier par sa MÉCANIQUE");
  /* ⌨️ CELLES DE `4D6` ET `ARRAY` SONT LES FORMULATIONS DU PANNEAU INFO, et
     c'est délibéré : entre deux textes d'agent, on garde celui qui est passé
     sous l'œil d'Eric (il a relu le panneau et en a fait corriger une phrase).
     Les miennes, proposées au mandat §5 bis, n'ont jamais été ratifiées. */
  assert.ok(phrases[1].startsWith("Roll four dice six times, drop the lowest die each time."));
  assert.match(auxOrganes[1], /\. 4d6 rolls the next one, /, "⭐ le premier bouton suit la mécanique, il n'est pas recopié");
  /* ⛔ ET LES DEUX MÉTHODES SANS DÉS N'ONT PAS DE BOUTONS : leur aiguilleur ne
     parle donc pas d'organes qu'elles n'ont pas. */
  assert.equal(phrases[2], "Six numbers, handed to everyone.");
  assert.equal(auxOrganes[2], phrases[2], "ARRAY n'a pas de boutons : son aiguilleur est sa phrase, nue");
  assert.match(phrases[3], /never runs out/);
});

test("un redessin REPOSE les dés du plateau, il ne les efface pas — et il n'anime rien", () => {
  /* LE DÉFAUT MESURÉ AU NAVIGATEUR, que 1 104 tests verts n'ont pas vu : le
     joueur pressait `Flash`, l'écran se redessinait pour lui montrer où poser
     ses dés — et les trois dés disparaissaient du plateau. */
  const rollBatch = lotScripte();
  assert.equal(rollBatch.rolls[9].dice.length, 3, "mesure : un jet FH porte bien trois dés");
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "fh3d6", rollBatch }), () => {});
  /* 🎬 SCÈNE 2 — 2026-09-05, Eric : *« disparition de la dalle 3d6 de tirage une
     fois tous les jets effectués »*. Un lot dans `state` est toujours complet :
     le tapis et ses trois dés vivants ne sont PLUS là. Ce que le redessin
     repose, ce sont les DIX instantanés des résultats — et aucun ne tombe :
     un redessin prend la pose, il ne rejoue pas la scène (la propriété d'avant,
     déplacée avec l'organe qu'elle gardait). */
  assert.equal(node.querySelectorAll(".ability-tapis").length, 0, "scène 2 : le tapis de tirage a disparu");
  assert.equal(node.querySelectorAll(".tray-des").length, 0, "et ses dés vivants avec lui");
  const socles = node.querySelectorAll(".tray-case .porte-de");
  assert.equal(socles.length, 10, "les dix résultats portent chacun leur dé-socle");
  assert.ok(node.querySelectorAll(".tray-case .fh-cd-static-die, .tray-case [data-animate]")
    .every((d) => d.getAttribute("data-animate") !== "1"), "et AUCUN ne tombe");
  assert.deepEqual(node.querySelectorAll(".tray-case .valeur").map((v) => v.textContent),
    rollBatch.rolls.map((r) => String(r.total)), "chaque socle porte le total de son jet");
  /* ⭐ ET LA SORTIE A TRANSITÉ : plus d'hôte sous les résultats, la sélection
     déclare `Cancel` qui EFFACE (verbe déclaré) et garde `Done`. */
  assert.equal(node.querySelectorAll(".ability-resultats [data-sortie-ici]").length, 0, "la rangée a quitté les résultats");
  const collecteur = node.querySelectorAll(".ability-collecteur")[0];
  assert.equal(collecteur.getAttribute("data-sortie-mot"), "Cancel");
  assert.equal(collecteur.getAttribute("data-sortie-verbe"), "abilityClear", "en scène 2, `Cancel` efface le lot — il ne recule pas d'un palier");
  assert.equal(collecteur.getAttribute("data-sortie-sans-done"), null, "et `Done` est là : il y a six dés à valider");
  assert.equal(collecteur.querySelectorAll(".livre-de-sortie").length, 1, "le livre a transité avec elle");
  assert.equal(node.querySelectorAll(".ability-des-gardes[data-podium]").length, 1, "le podium est apparu");
  /* 🎬 `ROLL OPTIONS` PART AVEC SES BOUTONS — Eric, 06/09 : *« Roll Options peut
     disparaître avec les trois boutons et les dés mobiles en scène 2 »*. Il n'y a
     plus rien à jeter, et la place va au podium et à la sélection.
     ⚖️ Le retour en scène 1 ne se perd pas, il change de bouton : `Reset` le
     faisait, `Cancel` le fait — son verbe `abilityClear` est vérifié plus haut. */
  assert.equal(node.querySelectorAll(".tray-titre").length, 0, "scène 2 : `Roll Options` a disparu");
  assert.equal(node.querySelectorAll(".tray-bouton").length, 0, "…et les trois boutons avec lui");
  /* 🔴 ET L'AIGUILLEUR DE L'ORGANE EST PARTI TOUT ENTIER — Eric, 06/09 au soir :
     *« le premier aiguilleur disparaît quand le 2ᵉ apparaît en scène 2, il ne reste
     que le titre FH 3D6 »*. Ne plus NOMMER les boutons ne suffisait pas : deux
     paragraphes de guidage sur un écran sont deux fois la même faute (§6 pré bis),
     et le gabarit trois bandes n'en montrait qu'une ligne et demie. */
  assert.equal(node.querySelectorAll(".ability-organe-mot").length, 0, "scène 2 : l'aiguilleur de l'organe a disparu");
  assert.equal(node.querySelectorAll(".ability-methode-titre")[0]?.textContent, "FH 3D6", "…il ne reste que le titre");
  assert.equal(node.querySelectorAll(".ability-collecteur-mot").length, 1, "…et l'UNIQUE aiguilleur est celui du collecteur");
});

test("le lot tiré : dix cases PLEINES sans qu'aucune salve n'ait tourné, six marquées gardées", () => {
  const node = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "fh3d6", rollBatch: lotScripte() }), () => {});
  const cases = node.querySelectorAll(".tray-case");
  assert.equal(cases.length, 10);
  assert.equal(cases.filter((c) => c.getAttribute("data-garde") === "true").length, 6, "six, et seulement six");
  /* ⭐ LE GARDE QUI COMPTE : un lot rangé dans `state` est TOUJOURS FINI, donc
     il se peint ENTIER. La version d'avant ne peignait que `revele` cases — et
     `revele` vaut 0 ici. La moitié des dix disparaissait au premier redessin. */
  /* `plein` est devenu quatre états le 05/09 (garde · ecarte · haut · bas) :
     « pleine » se lit comme « pas vide ». */
  assert.equal(cases.filter((c) => c.getAttribute("data-etat") !== "vide").length, 10,
    "`revele` ne décrit qu'une salve EN COURS, jamais ce qu'on affiche");
});

test("⭐ LES DEUX PLANCHERS SE VOIENT — un jet ajusté ne se fait pas passer pour un jet ordinaire", () => {
  /* ⚠️ IL FAUT UN LOT SANS AUCUN 14 NATUREL pour que les DEUX planchers
     mordent : `lotScripte()` porte un 18 d'entrée, donc seul celui du bas y
     part (mesuré). Ici, dix jets de 3+3+3 = 9 — le meilleur monte à 14, le
     pire descend à 8, et les deux doivent se DIRE — mais PLUS AU VIVIER.

     ⚠️ CE GARDE A CHANGÉ D'ENDROIT LE 2026-08-17, sur arbitrage d'Eric : *« tes
     totaux changent de nomenclature avec le 8 et le 14 ; moi je préfère
     minimaliste »*. La ligne sous le dé disait `3+6+2 → 14` là où sa voisine
     disait `3+2+4` — deux formes pour la même chose. Elle est uniformisée.
     🔴 CE QUE LE GARDE CONTINUE D'EXIGER, ET C'EST L'ESSENTIEL : que l'ajustement
     reste VISIBLE quelque part. Il l'est sur la CASE du plateau (`data-ajuste`,
     qui dit lequel des deux planchers a mordu) et dans l'infobulle du plateau.
     Supprimer la vérification du détail sans reporter l'exigence aurait laissé
     partir la seule preuve que le plancher se voit encore. */
  const rollBatch = { ...rollAbilitySet(() => 0.4), method: "fh3d6", assign: emptyAbilityAssign() };
  assert.deepEqual(rollBatch.rolls[0].dice, [3, 3, 3], "témoin : le hasard scripté donne bien des 3");
  const ajustes = rollBatch.rolls.filter((r) => r.ajuste);
  assert.equal(ajustes.length, 2, "mesure : ce lot déclenche bien les deux planchers");
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "fh3d6", rollBatch }), () => {});
  const marquees = node.querySelectorAll(".tray-case").filter((c) => c.getAttribute("data-ajuste"));
  assert.deepEqual(marquees.map((c) => c.getAttribute("data-ajuste")).sort(), ["bas", "haut"],
    "la case dit LEQUEL des deux planchers l'a touchée");
  /* 🎨 ET L'ÉTAT DIT LA COULEUR — Eric, 05/09 : gris pour les écartés, blanc pour
     les gardés, orange pour le plancher bas (8), bleu pour le 14 garanti. */
  const etats = node.querySelectorAll(".tray-case").map((c) => c.getAttribute("data-etat"));
  assert.deepEqual([...new Set(etats)].sort(), ["bas", "ecarte", "garde", "haut"], "les quatre états sont à l'écran");
  assert.equal(etats.filter((e) => e === "ecarte").length, 4, "quatre écartés en gris");
  assert.equal(node.querySelectorAll(".tray-case .tray-case-detail").length, 10, "et chaque case porte son détail `a+b+c`");
  /* ⛔ ET AU VIVIER, UNE SEULE NOMENCLATURE : ce qui est TOMBÉ, rien d'autre.
     Le test le vérifie sur un jet AJUSTÉ et sur un jet ordinaire, sinon
     « minimaliste » ne serait prouvé que d'un côté. */
  /* 🧊 LE DÉTAIL A QUITTÉ LE PODIUM LE 2026-09-05 (Eric : *« ne mets pas les calculs
     sous les podiums »*) : il vit sur la CASE du tapis bleu, barré quand un plancher
     a parlé. Ce que ce garde exige n'a pas bougé — l'ajustement reste visible, à
     l'endroit qui l'explique — seul l'endroit a changé. */
  assert.equal(node.querySelectorAll(".ability-des-gardes .ability-de-detail").length, 0,
    "aucun calcul sous un dé du podium");
  const caseAjustee = node.querySelectorAll(".tray-case").find((c) => c.getAttribute("data-numero") === String(ajustes[0].index + 1));
  assert.equal(caseAjustee.querySelectorAll(".tray-case-detail")[0].textContent, "3+3+3",
    "la case du jet ajusté dit ce qui est tombé — le socle porte le total");
  assert.ok(caseAjustee.getAttribute("data-ajuste"), "et elle est marquée : le détail se barre en feuille");
  const ordinaire = rollBatch.rolls.find((r) => r.kept && !r.ajuste);
  const caseOrdinaire = node.querySelectorAll(".tray-case").find((c) => c.getAttribute("data-numero") === String(ordinaire.index + 1));
  assert.doesNotMatch(caseOrdinaire.querySelectorAll(".tray-case-detail")[0].textContent, /→/,
    "et l'ordinaire n'a jamais eu de flèche : les deux formes sont UNE");
});

/* ══ 6 — `ARRAY` : SIX VALEURS, SANS DÉS ════════════════════════════════ */

test("B5.7 — `ARRAY` : six valeurs, SANS dés, par la MÊME machinerie", () => {
  const lot = standardArrayBatch();
  assert.deepEqual(lot.rolls.map((r) => r.total), [15, 14, 13, 12, 10, 8]);
  assert.ok(lot.rolls.every((r) => r.kept), "aucun écarté : il n'y a rien à trier");
  assert.deepEqual(lot.assign, emptyAbilityAssign(), "et la carte part vide — le remède au piège des deux 14");
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: lot }), () => {});
  assert.equal(node.querySelectorAll(".tray").length, 0, "PAS de plateau : il n'y a rien à jeter");
  assert.equal(node.querySelectorAll(".ability-creneau").length, 6, "mais les six cibles, oui");
  assert.deepEqual(totauxOfferts(node), ["15", "14", "13", "12", "10", "8"], "et les six valeurs à poser");
  assert.equal(node.querySelectorAll(".ability-de-detail").length, 0,
    "⭐ aucun détail de dés : il n'y a pas eu de jet, et rien n'invente une ligne vide");
});

/* ══ 7 — `FREE` : UNE PALETTE, PAS UN STOCK (§5.3) ══════════════════════ */

/* ══ 7 — `FREE` : UNE PALETTE QUI COMPOSE LE VIVIER ═════════════════════
   ✅ TRANCHÉ PAR ERIC LE 2026-08-16, sur son croquis : la rangée de six carrés
   entre la dalle et le collecteur porte **ses six valeurs choisies**, et la
   palette les y dépose.

   ⭐ CE QUE ÇA SIMPLIFIE, ET POURQUOI CES TESTS ONT CHANGÉ DE LOI. FREE avait
   deux verbes à lui, une porte à lui, et une carte `assign` qui pointait vers
   une palette SANS ÉTAT — le piège que le §4.4 du mandat annonçait comme « ce
   que ça casse, et il faut le dire avant de commencer ». Tout ça disparaît :
   la palette remplit un vivier, le vivier nourrit le collecteur, exactement
   comme le plateau le fait pour `FH 3D6`. **FREE devient la quatrième
   méthode, plus l'exception.**
   🔴 Et le piège du §4.4 tombe de lui-même : `assign` associe une clef à un
   INDEX, et l'index d'un CRÉNEAU est parfaitement défini — même quand deux
   créneaux portent la même valeur. Le problème n'était pas l'index, c'était de
   le faire pointer vers une palette qui n'en avait pas. */

test("🔴 `FREE` — DEUX dalles, et aucune rangée d'îlots entre les deux", () => {
  /* ✅ REPRIS PAR ERIC LE 2026-08-16 : *« les îlots vont être utiles dans 4D6
     et 3D6 mais pas ici ; garde ce code et mets-le de côté »*, et *« en
     dessous du premier îlot il y a un deuxième îlot, et il contient la zone de
     réception des dés »*. Sa page FREE a DEUX dalles, pas trois.
     ⭐ Le code des îlots ne bouge pas d'une ligne pour autant : il sert
     toujours `FH 3D6`, `4D6` et `ARRAY`. Ce n'est pas du code « mis de côté »
     au sens où il dormirait — il est sur le chemin vivant de trois méthodes
     sur quatre, et le test du bas le prouve. */
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: freeBatch() }), () => {});
  assert.equal(node.querySelectorAll(".ability-organe").length, 1, "la dalle FF1");
  assert.equal(node.querySelectorAll(".ability-collecteur").length, 1, "…et la zone de réception dessous");
  assert.equal(node.querySelectorAll(".fs-rangee").length, 1,
    "⛔ UNE seule rangée FS, et c'est la palette — aucune rangée d'îlots entre les deux dalles");
  assert.equal(node.querySelectorAll(".ability-palette").length, 1);

  /* LA PALETTE — seize valeurs, celles PUBLIÉES par le moteur (lot 74), jamais
     un `for (let i = 3; i <= 18; …)` réécrit dans l'écran. */
  const palette = node.querySelectorAll(".ability-palette .ability-de-garde");
  assert.equal(palette.length, 16);
  assert.deepEqual(palette.map((j) => j.querySelectorAll(".valeur")[0].textContent), CREATION_SCORES.map(String));
  /* 🎨 06/09 — ELLE EST UNE RANGÉE À ELLE, SUR LE MODÈLE DU PODIUM DE B1 (Eric :
     *« toujours un grid, prends B1 en exemple »*). Elle vivait DANS l'organe,
     donc dans la zone qui défile : mesuré à 375, 344 blg de palette dans un flux
     qui n'en montrait que ~90 — on ne voyait que la première rangée. Elle est
     désormais FILLE DE L'ÉTAPE, entre les deux dalles, hors de tout défilement.
     ⛔ Ce test dit son PARENT, pas seulement sa présence : c'est le parent qui
     décide si on la voit. */
  assert.equal(node.querySelectorAll(".ability-organe")[0].querySelectorAll(".ability-palette").length, 0,
    "⛔ plus dans l'organe — elle y était sous le défilement du gabarit trois bandes");
  assert.equal([...node.children].filter((e) => (e.className || "").includes("ability-palette")).length, 1,
    "…elle est une rangée de l'étape, comme le podium de B1");
  /* ✅ ET L'ORGANE PORTE SON AIGUILLEUR DEPUIS LE 06/09 AU SOIR (lot 168) — Eric le
     voulait (*« dans FREE, il faut un aiguilleur sous le titre »*), il aura fallu
     trois sièges pour lui trouver ses 38 blg.
     🔵 RELEVÉ AU BANC LE 06/09 À 15:11, ÉCRAN LIVRÉ : carte **492**, contenu 490,37
     — organe 79,59 · écart 4 · palette 188 · écart 4 · collecteur 214,78 — donc
     **1,63 de place libre**. La bande vaut **38** (4 + 2 × 15 + 4, plancher ramené à
     deux lignes et BORNÉ à `.ability-organe[data-methode="free"] .guide-mot`).
     💰 CE QUI L'A PAYÉE : le rembourrage haut de `.ability-collecteur > .sortie`
     (16 → 8, +8) et le rembourrage vertical du tapis 4/4 (4 → 0, +8) — ⭐ ce dernier
     était DÉDUIT du rapport de `tapis-4x4.webp` (1,764) et le `row-gap` 8 → 4 du
     matin avait porté la boîte à 1,872 : il ne servait déjà plus, Eric a tranché de
     le retirer plutôt que de recadrer son image.
     🔴 LE TÉMOIN QUI TRANCHE, ET IL N'Y EN A QU'UN : `.ability-flux` rend
     `scrollHeight` **38** pour `clientHeight` **38**, et l'écran montre DEUX LIGNES
     ENTIÈRES. Les deux sièges précédents ont lu 38/25 puis 38/32 et ont refusé de
     livrer — un aiguilleur qui défile est le défaut qu'Eric interdit nommément.
     ⚔️ ET C'EST LA MOITIÉ QUI MANQUAIT À L'ALTERNATIVE : l'autre est le garde de la
     scène 2 (« l'aiguilleur de l'organe a disparu », plus haut dans ce fichier). Un
     garde qui n'éprouve qu'une branche laisse l'autre libre de mentir. */
  assert.equal(node.querySelectorAll(".ability-organe-mot").length, 1, "FREE : la dalle porte son aiguilleur");
  assert.equal(node.querySelectorAll(".ability-organe-mot")[0].textContent,
    ABILITY_ENTRIES.find((e) => e.id === "free").blurb,
    "…et il LIT la phrase de l'entrée, il ne la recopie pas");
  /* ⌨️ ET SA PHRASE EST DÉJÀ TAILLÉE POUR LES DEUX LIGNES QU'ELLE AURA — l'architecte,
     06/09, au nom d'Eric : *« on ne réduit JAMAIS une police et on ne tronque pas un
     mot pour gagner de la place — on raccourcit le texte »*. Mesuré à 351 blg de
     large : 155 signes tombent en 3 lignes, 86 en 2. Le plafond est la cote donnée
     par l'architecte (≤ ~126), pas la longueur du jour — un garde qui épellerait 86
     rougirait sur une reformulation légitime. */
  const motFree = ABILITY_ENTRIES.find((e) => e.id === "free").blurb;
  assert.ok(motFree.length <= 126,
    `la phrase de FREE tient en deux lignes : ${motFree.length} signes pour un plafond de 126`);
  /* ⛔ ET LE GESTE QUI A QUITTÉ CETTE PHRASE N'A PAS QUITTÉ LE PRODUIT : raccourcir
     sans rattraper ailleurs, c'est supprimer en silence. Il est dans le `?`. */
  const shellSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder", "shell.mjs"), "utf8");
  const guideAbilities = shellSrc.slice(shellSrc.indexOf("  abilities: {"), shellSrc.indexOf("  skills: {"));
  assert.match(guideAbilities, /drag a die off to discard it/i,
    "…et « drag a die off to discard it » est descendu dans le tutoriel du `?` (GUIDES.abilities)");
  assert.equal(node.querySelectorAll(".ability-methode-titre")[0].textContent, "FREE");
  /* 📏 ET LE COLLECTEUR DE FREE N'EN A TOUJOURS PAS, LUI : les deux ne tiennent pas.
     ⚠️ Le chiffre d'ici était périmé — la carte fait **492**, pas 486, et le relevé
     du 06/09 à 15:11 la donne pleine à 490,37 AVEC l'aiguilleur de l'organe : 1,63
     de reste, là où celui du collecteur en demanderait 52. Le TITRE du collecteur
     reste, et c'est lui qui dit le geste. */
  assert.equal(node.querySelectorAll(".ability-collecteur-mot").length, 0, "FREE : pas d'aiguilleur au collecteur non plus");
  assert.equal(node.querySelectorAll(".ability-collecteur .ability-dalle-titre")[0].textContent,
    "Drag a score onto each of your character's abilities", "…mais son titre dit le geste");
  /* ⚔️ LE TÉMOIN — les trois autres le gardent. */
  const arrayCol = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch() }), () => {});
  assert.equal(arrayCol.querySelectorAll(".ability-collecteur-mot").length, 1, "ARRAY garde le sien");

  /* ⚔️ LE TÉMOIN — les trois autres méthodes GARDENT leur rangée d'îlots. */
  const array = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch() }), () => {});
  assert.equal(array.querySelectorAll(".fs-rangee").length, 1);
  assert.equal(desDuVivier(array).length, 6, "ARRAY pose bien ses six valeurs dans une rangée d'îlots");
});

test("⭐ §4.4 RÈGLE 1 — LA PALETTE NE S'ÉPUISE PAS : on peut poser 12 trois fois", () => {
  const lot = freeBatch();
  lot.rolls[0].total = 12; lot.rolls[1].total = 12; lot.rolls[2].total = 12;
  lot.assign = { ...emptyAbilityAssign(), str: 0, dex: 1, con: 2 };
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: lot }), () => {});
  assert.equal(node.querySelectorAll(".ability-palette .ability-de-garde").length, 16,
    "⛔ la palette n'a AUCUN état : prendre un 12 n'enlève pas le 12 (§4.4, règle 3)");
  assert.deepEqual(["str", "dex", "con"].map((k) => deDeLaCible(node, k).querySelectorAll(".valeur")[0].textContent),
    ["12", "12", "12"], "et trois caractéristiques portent bien le même nombre");
});

test("⭐ LA PALETTE POSE DIRECTEMENT SUR UNE CARACTÉRISTIQUE — sans étape intermédiaire", async () => {
  const lot = freeBatch();
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: lot }), (a) => calls.push(a));
  const seize = node.querySelectorAll(".ability-palette .ability-de-garde")
    .find((j) => j.querySelectorAll(".valeur")[0].textContent === "16");
  await glisser(seize, creneauPour(node, "cha"));
  assert.deepEqual(calls, [{ kind: "abilityFreeDirect", key: "cha", value: 16 }]);

  /* ⭐ ET LA COQUILLE FAIT LES DEUX D'UN COUP — le créneau (hors document) ET
     le `set` ORDINAIRE. `assignAbilityRoll` ne pouvait pas servir : il suppose
     qu'un dé EXISTE déjà dans le lot, alors qu'ici la valeur NAÎT du geste.
     ⛔ Aucun champ nouveau pour autant : c'est la saisie manuelle avec la peau
     du glisser-déposer, comme le §4.4 l'annonçait. */
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  /* ⚠️ On coupe à l'action SUIVANTE, pas au premier `return;` : le bloc en a
     deux gardes en tête (`if (!lot) return;`), et s'arrêter au premier ne
     lisait que trois lignes — un garde qui mesure du vide passe toujours. */
  const bloc = shellText.slice(shellText.indexOf('action.kind === "abilityFreeDirect"'));
  const corps = bloc.slice(0, bloc.indexOf('action.kind === "abilityLot"'));
  assert.match(corps, /path: `abilities\.\$\{action\.key\}`, value: action\.value/,
    "la valeur atteint le document par le `set` ordinaire");
  assert.match(corps, /ABILITY_KEYS\.indexOf\(action\.key\)/,
    "📌 le créneau d'une clef est son RANG — chacune a le sien, donc jamais deux sur le même index");
});

test("🔴 EN FREE, UN DÉPLACEMENT LATÉRAL VIDE SA SOURCE — il ne duplique plus", async () => {
  /* Eric, 06/09 : *« il faut qu'on puisse déplacer un dé posé latéralement, vider
     le collecteur et le poser ailleurs ; ici, pas fait, on duplique »*.
     ⛔ CE QUE ÇA RENVERSE, et la raison d'alors était INCOMPLÈTE : on lisait
     *« la palette est inépuisable, donc déplacer RECOPIE »* — vrai de la PALETTE,
     faux du COLLECTEUR. Prendre une valeur au magasin ne l'épuise pas ; prendre un
     dé POSÉ, si. C'est l'ORIGINE du geste qui décide, pas la nature du vivier.
     ⭐ Et l'ordre des deux écritures compte : on POSE avant de VIDER, sinon la
     valeur n'est nulle part pendant un instant. */
  const lot = freeBatch();
  lot.rolls[0].total = 15;
  lot.assign = { ...emptyAbilityAssign(), str: 0 };
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: lot }), (a) => calls.push(a));
  await glisser(deDeLaCible(node, "str"), creneauPour(node, "wis"));
  assert.deepEqual(calls, [
    { kind: "abilityFreeDirect", key: "wis", value: 15 },
    { kind: "unassignAbilityRoll", key: "str" }
  ], "la cible reçoit, PUIS la source se vide — et toujours pas d'`assignAbilityRoll` (on ne s'échange pas, on se déplace)");
});

test("🗑️ EN FREE, UN DÉ LÂCHÉ DANS LE VIDE ÉVACUE SON COLLECTEUR", async () => {
  /* Eric, 06/09 : *« il faut qu'on puisse balancer un dé dans le vide pour évacuer
     un collecteur »*. `glisser.mjs` distinguait déjà les deux cas depuis le 20/08
     (« pour un jeton du VIVIER c'est un non-geste ; pour le contenu d'un RÉCEPTEUR
     c'est le geste d'annulation ») — il attendait qu'un appelant le lui dise.
     ⛔ ET SEULEMENT EN FREE : les trois autres ont un podium, leur dé y retourne,
     et B1 est FIGÉ (§7.3). Le témoin ci-dessous le prouve dans les deux sens. */
  const lot = freeBatch();
  lot.rolls[0].total = 15;
  lot.assign = { ...emptyAbilityAssign(), str: 0 };
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: lot }), (a) => calls.push(a));
  await glisserDansLeVide(deDeLaCible(node, "str"));
  assert.deepEqual(calls, [{ kind: "unassignAbilityRoll", key: "str" }],
    "le vide vide la case");

  /* ⚔️ LE TÉMOIN — en B1 le même geste ne fait RIEN : le dé rentre chez lui. */
  const lotB1 = makeRollBatch([16, 14, 13, 12, 10, 8], { ...emptyAbilityAssign(), str: 0 });
  const appelsB1 = [];
  const b1 = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch: lotB1 }), (a) => appelsB1.push(a));
  await glisserDansLeVide(deDeLaCible(b1, "str"));
  assert.deepEqual(appelsB1, [], "⛔ B1 est figé : le vide n'y est pas un lieu");
});

test("⭐ LE RETOUR — ramener un dé sur le vivier le REPREND, dans toutes les méthodes", async () => {
  /* Eric, 2026-08-16 : *« que ça marche dans les 2 sens »* ; 2026-09-05 au soir,
     devant un écran qui ne le faisait toujours pas : *« le drag and drop doit se
     faire en aller-retour »*. Le retour ne touche PAS le document (`rebuild()`
     jette sur une valeur manquante) : il retire la clef de la carte `assign`,
     et c'est la porte qui compte les poses. Ce test a remplacé « AUCUN RETRAIT,
     DANS AUCUNE MÉTHODE », la loi que ce soir a retournée. */
  const lot = freeBatch();
  lot.rolls.forEach((r, i) => { r.total = [15, 14, 13, 12, 10, 8][i]; });
  lot.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: lot }), (a) => calls.push(a));
  /* 🔴 LOT 355 — CE GESTE-CI MESURAIT UN CLIC, PAS UN RETOUR. `.fs-rangee[1]` n'existe pas en FREE : sans cible, `glisser`
     n'envoie aucun `pointermove`, et `armerJeton` lisait un TAP — qui rendait le dé lui aussi, donc le garde passait
     (le piège que `glisserDansLeVide`, plus haut, décrit mot pour mot). Sous la grammaire le clic de souris ARME : le
     faux témoin est tombé. ⭐ Il vise maintenant la palette, qui existe — et il le vérifie avant de glisser. */
  const palette = node.querySelector(".ability-palette");
  assert.ok(palette, "témoin — la palette de FREE est là, le glisser a une cible");
  await glisser(deDeLaCible(node, "str"), palette);
  assert.deepEqual(calls, [{ kind: "unassignAbilityRoll", key: "str" }],
    "FREE : ramener un dé posé le reprend — la clef quitte la carte, rien d'autre");

  const tableau = standardArrayBatch();
  tableau.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
  const calls2 = [];
  const node2 = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: tableau }), (a) => calls2.push(a));
  await glisser(deDeLaCible(node2, "dex"), node2.querySelector(".ability-des-gardes[data-podium]"));
  assert.deepEqual(calls2, [{ kind: "unassignAbilityRoll", key: "dex" }],
    "ARRAY : lâcher sur le podium reprend le dé — même verbe, aucune valeur dedans");
  assert.ok(!calls2.some((c) => c.kind === "assignAbilityRoll"),
    "⛔ et surtout pas un `set` déguisé : le document n'apprend rien d'un retour");
});

/* ══ 🎲 LOT 355 — LA GRAMMAIRE « ARMER PUIS POSER » SUR LES DÉS, et le TAP tranché par Eric (29/09) ═══════════════
   ⚖️ Q1 — « Dé POSÉ, au doigt, le tap ? » → « Revenir au podium » (le 🔒 du 06/09 tient ; le reste de la grammaire
   s'applique : l'appui long arme, le glisser est immédiat).
   ⚖️ Q2 — « Dé du PODIUM ou de la PALETTE, au doigt, le tap ? » → « Il arme le dé », comme le clic gauche à la souris :
   les caractéristiques libres s'allument, un tap pose. ⛔ Le « tap pose au premier libre » reste mort. */
function tapDoigt(el, pointerId = 21) {
  globalThis.document.elementFromPoint = () => null;
  el.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId, button: 0, pointerType: "touch" });
  document.dispatchEvent({ type: "pointerup", clientX: 0, clientY: 0, pointerId });
}
/** l'appui qui POSE : livré au document, avec sa cible — l'organe l'écoute là, en capture */
function tapSur(cible, pointerType = "touch", pointerId = 22) {
  document.dispatchEvent({ type: "pointerdown", target: cible, clientX: 0, clientY: 0, pointerId, button: 0, pointerType });
  document.dispatchEvent({ type: "pointerup", clientX: 0, clientY: 0, pointerId });
}
const allumees = (node) => [...node.querySelectorAll('[data-destination="oui"]')].map((c) => c.dataset.creneau).sort();
/** un écran posé AU DOCUMENT (ses destinations se cherchent dans la page), puis retiré et désarmé */
function monte(node) { document.body.append(node); return node; }
function demonte(node) {
  document.dispatchEvent({ type: "keydown", key: "Escape" });
  const i = document.body.childNodes.indexOf(node);
  if (i >= 0) document.body.childNodes.splice(i, 1);
}

test("🎲 355 · Q1 — dé POSÉ : au doigt le tap, 🔄 et à la souris le clic gauche (lot 356), le rendent au podium", () => {
  /* 🔄 LOT 356 — CE GARDE TENAIT « à la souris, le clic gauche d'un dé posé l'ARME » (ma lecture de « le reste de la
     grammaire s'applique »). ⚖️ Eric, 29/09, à « à la souris, un clic gauche sur un dé POSÉ : l'arme-t-il ou le
     rend-il ? » : « Le rend au podium ». ⭐ RÉÉCRIT, jamais désarmé : les deux gestes courts rendent le dé. */
  const tableau = standardArrayBatch();
  tableau.assign = { ...emptyAbilityAssign(), dex: 1 };
  const calls = [];
  const node = monte(renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: tableau }), (a) => calls.push(a)));
  try {
    tapDoigt(deDeLaCible(node, "dex"));
    assert.deepEqual(calls, [{ kind: "unassignAbilityRoll", key: "dex" }],
      "⛔ au doigt, le tap d'un dé posé ne le rend plus au podium — Q1 : « Revenir au podium »");
    calls.length = 0;
    /* ⭐ À LA SOURIS, LE CLIC GAUCHE AUSSI — Q5 (29/09) : « Le rend au podium » */
    const de = deDeLaCible(node, "dex");
    de.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId: 23, button: 0, pointerType: "mouse" });
    document.dispatchEvent({ type: "pointerup", clientX: 0, clientY: 0, pointerId: 23 });
    assert.deepEqual(calls, [{ kind: "unassignAbilityRoll", key: "dex" }],
      "⛔ à la souris, le clic gauche d'un dé posé ne le rend pas au podium — Eric, 29/09 : « Le rend au podium »");
    assert.notEqual(de.dataset.deplacement, "arme", "⛔ et il ne l'arme plus");
    /* ⚔️ TÉMOIN : au PODIUM, le clic gauche arme toujours (Q2, « comme le clic gauche à la souris ») */
    const libre = node.querySelectorAll(".ability-des-gardes[data-podium] .fs .fs-de")[0];
    assert.ok(libre, "témoin : un dé est au podium");
    calls.length = 0;
    libre.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId: 26, button: 0, pointerType: "mouse" });
    document.dispatchEvent({ type: "pointerup", clientX: 0, clientY: 0, pointerId: 26 });
    assert.deepEqual(calls, [], "⛔ le clic gauche d'un dé du podium a fait autre chose qu'armer");
    assert.equal(libre.dataset.deplacement, "arme", "⛔ au podium, le clic gauche n'arme plus");
  } finally { demonte(node); }
});

test("🎲 355 · Q2 — dé du PODIUM, au doigt : le tap l'ARME (les caractéristiques libres s'allument), un tap pose ; ⛔ jamais au premier libre", () => {
  const tableau = standardArrayBatch();
  tableau.assign = { ...emptyAbilityAssign(), dex: 1 };
  const calls = [];
  const node = monte(renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: tableau }), (a) => calls.push(a)));
  try {
    const pastilles = node.querySelectorAll(".ability-des-gardes[data-podium] .fs");
    const de = pastilles[0].querySelector(".fs-de");
    assert.ok(de, "témoin — le premier jet est encore au podium");
    tapDoigt(de);
    assert.deepEqual(calls, [], "⛔ le tap a posé le dé tout seul : « le tap pose au premier libre » est mort (1a)");
    assert.equal(de.dataset.deplacement, "arme", "⛔ au doigt, le tap d'un dé du podium ne l'arme pas — Q2 : « Il arme le dé »");
    assert.deepEqual(allumees(node), ABILITY_KEYS.filter((k) => k !== "dex").sort(),
      "⛔ armé, le dé doit allumer les caractéristiques LIBRES et elles seules — ni `dex` (pleine), ni les pastilles, ni la rangée");
    tapSur(creneauPour(node, "wis"));
    assert.deepEqual(calls.map((c) => [c.kind, c.key]), [["assignAbilityRoll", "wis"]],
      "⛔ le tap sur la caractéristique allumée n'y a pas posé le dé");
  } finally { demonte(node); }
});

test("🎲 355 · Q2 — la PALETTE (FREE) fait comme le podium : le tap arme, un tap pose", () => {
  const calls = [];
  const node = monte(renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: freeBatch() }), (a) => calls.push(a)));
  try {
    const de = node.querySelector(".ability-palette .fs-de");
    assert.ok(de, "témoin — la palette porte ses dés");
    tapDoigt(de);
    assert.deepEqual(calls, [], "⛔ le tap de la palette a posé au premier libre (1a)");
    assert.equal(de.dataset.deplacement, "arme", "⛔ au doigt, le tap d'un dé de la palette ne l'arme pas");
    const libres = allumees(node);
    assert.ok(libres.length >= 1 && libres.every((k) => ABILITY_KEYS.includes(k)),
      `⛔ armé, un dé de la palette doit allumer des caractéristiques, et rien d'autre (${libres.join(", ")})`);
    tapSur(creneauPour(node, libres[0]));
    assert.deepEqual(calls.map((c) => [c.kind, c.key]), [["abilityFreeDirect", libres[0]]],
      "⛔ le tap sur la caractéristique allumée n'y a pas posé la valeur de la palette");
  } finally { demonte(node); }
});

test("🎲 355 — au doigt, un dé se GLISSE tout de suite : porté sans tenue, il se pose", () => {
  const tableau = standardArrayBatch();
  tableau.assign = emptyAbilityAssign();
  const calls = [];
  const node = monte(renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: tableau }), (a) => calls.push(a)));
  try {
    const de = node.querySelectorAll(".ability-des-gardes[data-podium] .fs")[2].querySelector(".fs-de");
    globalThis.document.elementFromPoint = () => creneauPour(node, "con");
    de.dispatchEvent({ type: "pointerdown", clientX: 0, clientY: 0, pointerId: 24, button: 0, pointerType: "touch" });
    document.dispatchEvent({ type: "pointermove", clientX: 40, clientY: 0, pointerId: 24 });
    document.dispatchEvent({ type: "pointerup", clientX: 40, clientY: 0, pointerId: 24 });
    assert.deepEqual(calls.map((c) => [c.kind, c.key]), [["assignAbilityRoll", "con"]],
      "⛔ porté tout de suite au doigt, le dé ne s'est pas posé — une attente est revenue sur les dés");
  } finally { globalThis.document.elementFromPoint = () => null; demonte(node); }
});

test("🔁 D'UN PODIUM À L'AUTRE — lâcher un dé sur une pastille échange les places, depuis le podium comme depuis un collecteur", async () => {
  /* Eric, 05/09 : *« manque la possibilité de se déplacer d'un podium à l'autre »*.
     Chaque pastille est une cible `podium:<index du jet>` ; le verbe porte les
     deux index, et la clef du collecteur quand le dé en vient. Aucun `set`. */
  const tableau = standardArrayBatch();
  tableau.assign = { ...emptyAbilityAssign(), dex: 1 };
  const calls = [];
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: tableau }), (a) => calls.push(a));
  const pastilles = node.querySelectorAll(".ability-des-gardes[data-podium] .fs");
  assert.equal(pastilles.length, 6, "six pastilles");
  assert.ok([...pastilles].every((p) => /^podium:\d+$/.test(p.dataset.creneau)), "chacune est une cible nommée par son jet");
  const deDuPodium = pastilles[0].querySelector(".fs-de");
  await glisser(deDuPodium, pastilles[3]);
  assert.deepEqual(calls, [{ kind: "abilityPodium", rollIndex: 0, slotOf: 3, key: null }],
    "podium → pastille : un échange de places, sans clef");
  calls.length = 0;
  await glisser(deDeLaCible(node, "dex"), pastilles[1]);
  assert.deepEqual(calls, [{ kind: "abilityPodium", rollIndex: 1, slotOf: 1, key: "dex" }],
    "collecteur → sa propre pastille : il revient, la clef sort");
  calls.length = 0;
  await glisser(deDeLaCible(node, "dex"), pastilles[5]);
  assert.deepEqual(calls, [{ kind: "abilityPodium", rollIndex: 1, slotOf: 5, key: "dex" }],
    "collecteur → une autre pastille : il revient LÀ, et les places s'échangent");
});

test("🏁 LE BILAN (R2) — Done mène au bilan, le bilan porte Next et un Cancel déclaré, et il est commun aux quatre méthodes", () => {
  /* Eric, 06/09 : *« quand j'appuie sur Done, je suis envoyé dans Skills ; je veux
     qu'on remonte en R avec les résultats — R1 disparaît, devient R2 un bilan »*,
     puis *« le R2 sera une destination commune à B1 / B2 / B3 / B4 »*. */
  for (const m of ["standard", "free"]) {
    const lot = lotSansDes(m);
    lot.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
    const surLaPage = abilitiesValidate({ document: fixture.document, method: m, rollBatch: lot, bilan: false });
    assert.deepEqual([surLaPage.ready, surLaPage.next], [true, "bilan"], `${m} : six poses → Done mène au BILAN, pas à l'étape suivante`);
    const surLeBilan = abilitiesValidate({ document: fixture.document, method: m, rollBatch: lot, bilan: true });
    assert.deepEqual([surLeBilan.ready, surLeBilan.next], [true, "step"], `${m} : sur le bilan, Next avance`);
  }
  /* L'écran : à la racine avec le drapeau, le bilan remplace le sélecteur. */
  const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch(), palier: 1, bilan: true }), () => {});
  assert.equal(node.querySelectorAll(".ability-methodes").length, 0, "R1 (le choix) a disparu");
  const bilan = node.querySelectorAll(".ability-bilan")[0];
  assert.ok(bilan, "R2, le bilan, est là");
  assert.equal(bilan.querySelectorAll(".ability-bilan-cellule").length, 6, "six cellules — nom, dé, bonus");
  assert.deepEqual(bilan.querySelectorAll(".ability-bilan-nom").map((n) => n.textContent),
    ["Strength", "Dexterity", "Constitution", "Intelligence", "Wisdom", "Charisma"], "dans l'ordre du SRD");
  assert.equal(bilan.querySelectorAll(".ability-row-final-value").length, 6, "un bonus par cellule");
  const dalle = bilan.querySelectorAll(".ability-bilan-dalle")[0];
  assert.ok(dalle && dalle.dataset.sortieIci === "true", "la dalle du dessous héberge la sortie");
  assert.equal(dalle.dataset.sortieMot, "Cancel");
  assert.equal(dalle.dataset.sortieVerbe, "abilityBilanCancel", "Cancel rend le choix — un verbe déclaré, la coquille l'exécute");
  assert.equal(dalle.dataset.sortieDoneMot, "Next", "et le bouton d'avance dit Next");
  assert.equal(dalle.querySelectorAll(".guide-mot").length, 1, "l'aiguilleur dit que l'étape est validée");
  /* Sans le drapeau, la racine reste le choix — un lot complet ne suffit pas. */
  const racine = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: standardArrayBatch(), palier: 1 }), () => {});
  assert.equal(racine.querySelectorAll(".ability-bilan").length, 0, "pas de bilan sans le drapeau de la coquille");
  assert.equal(racine.querySelectorAll(".ability-methodes").length, 1, "…c'est le choix");
  /* 🌱 LATE BLOOMER EST UN TOKEN — Eric, 06/09 au soir : *« présente-le comme un
     token classique, il se place sous les caracs, il n'a aucune destination, clic
     droit pour info, l'unique aiguilleur dit juste qu'il existe »* + *« il a un
     liseré vert car il est valide »*. Le drapeau est celui du moteur des jets
     (`ajuste: "haut"`) ; l'écran le lit, jamais ne le recalcule.
     ⛔ ET LE SECOND AIGUILLEUR EST MORT : la ligne d'or du matin (`.ability-bilan-trait`,
     `.ability-bloomer-mot`) était un deuxième paragraphe de guidage — ce test la
     refuse par son NOM, pas seulement par son absence de contenu. */
  const rattrape = standardArrayBatch();
  rattrape.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
  rattrape.rolls[2] = { ...rattrape.rolls[2], ajuste: "haut", brut: 12, total: 14 };
  const bilanRattrape = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: rattrape, palier: 1, bilan: true }), () => {});
  const tokenBilan = bilanRattrape.querySelectorAll(".ability-bilan-dalle .ability-trait .glisse-jeton");
  assert.equal(tokenBilan.length, 1, "un dé bleu : le token du trait sous le tapis du bilan");
  assert.equal(tokenBilan[0].textContent, "Late Bloomer", "il porte le NOM du trait, rien d'autre");
  assert.equal(tokenBilan[0].dataset.trait, "late-bloomer");
  assert.equal(bilanRattrape.querySelectorAll(".ability-bilan-trait, .ability-bloomer-mot").length, 0,
    "⛔ plus de second aiguilleur : la ligne d'or a disparu des DEUX écrans");
  assert.equal(bilan.querySelectorAll(".ability-trait").length, 0, "sans dé bleu : rien");
  /* 🔦 IL INFORME, ET SUR LES DEUX GESTES — clic droit (la moitié souris de la loi
     du 16/08) et clic simple (il n'a rien à sélectionner : un clic mort passerait
     pour un contrôle cassé). Le même popup, le même texte. */
  const ouvertures = [];
  const bilanArme = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: rattrape, palier: 1, bilan: true }), (a) => ouvertures.push(a));
  const jetonArme = bilanArme.querySelectorAll(".ability-trait .glisse-jeton")[0];
  jetonArme.dispatchEvent({ type: "click", preventDefault() {} });
  jetonArme.dispatchEvent({ type: "contextmenu", preventDefault() {} });
  assert.equal(ouvertures.length, 2, "les deux gestes ouvrent l'info — aucun clic mort");
  assert.deepEqual(ouvertures.map((a) => [a.kind, a.titre]), [["popup", "Late Bloomer"], ["popup", "Late Bloomer"]]);
  assert.match(ouvertures[0].texte, /No natural roll reached 14/, "l'info dit POURQUOI le trait est là");
  assert.match(ouvertures[0].texte, /Expertise at level 1/, "…et ce qu'il donne, comme le chapitre le publie");
  /* En B1 (une méthode À DÉS — le plancher n'existe pas sur ARRAY ni FREE), scène 2. */
  const lotFh = makeRollBatch([16, 14, 13, 12, 10, 8], emptyAbilityAssign());
  lotFh.rolls = lotFh.rolls.map((r, i) => i === 1 ? { ...r, ajuste: "haut", brut: 12, total: 14 } : r);
  const pageRattrapee = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch: lotFh }), () => {});
  assert.equal(pageRattrapee.querySelectorAll(".ability-collecteur .ability-trait .glisse-jeton").length, 1, "en B1, scène 2 : le token sous les six collecteurs");
  assert.equal(pageRattrapee.querySelectorAll(".ability-collecteur-mot strong.ability-bloomer")[0]?.textContent, "You gained a trait.", "et l'unique aiguilleur — celui du collecteur, en scène 2 — dit juste qu'il existe");
  const pageSage = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { rollBatch: makeRollBatch([16, 14, 13, 12, 10, 8], emptyAbilityAssign()) }), () => {});
  assert.equal(pageSage.querySelectorAll("strong.ability-bloomer").length, 0, "…et se tait quand aucun plancher n'a parlé");
  assert.equal(pageSage.querySelectorAll(".ability-trait").length, 0, "…et aucun token n'apparaît");
  /* 🟢 LA PASTILLE DU BELT — Eric, 06/09 : *« pourtant on a complété le chapitre »*.
     La ceinture lit `estConfirme(document, "abilities")` : le passage au bilan
     signe, Cancel / lot jeté / autre méthode lèvent la signature. */
  const coquille = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder", "shell.mjs"), "utf8");
  const blocBilan = coquille.slice(coquille.indexOf('if (gate.next === "bilan")'), coquille.indexOf('if (gate.next === "close")'));
  assert.match(blocBilan, /docWriters\.confirm\(\{ document: state\.document, path: "abilities" \}\)/, "le bilan SIGNE l'étape");
  /* REWRITTEN 2026-09-06 (lot 169) — ce garde portait le MÊME défaut que son
     jumeau du trait, découvert en éprouvant celui-ci : `[\s\S]*?` n'était borné
     par rien, donc il traversait la fin de la fonction et retrouvait l'appel
     ailleurs dans le fichier. L'assertion ne change pas de sens, elle cesse
     seulement de pouvoir répondre oui pour la mauvaise raison. */
  assert.match(corpsDe(coquille, "leverLaSignatureDAbilities"), /revoke\(\{ document: state\.document, path: "abilities" \}\)/, "et une seule fonction la lève");
  const blocCancel = coquille.slice(coquille.indexOf('if (action.kind === "abilityBilanCancel")'), coquille.indexOf('/* ⛔ L\'ACTION `roll` A DISPARU'));
  assert.match(blocCancel, /leverLaSignatureDAbilities\(\)/, "Cancel sur le bilan la lève");
});

test("⭐ UNE SEULE PORTE POUR LES QUATRE MÉTHODES — et quand un lot existe, elle compte les POSES", () => {
  /* Sans lot (un score saisi à la main), les valeurs du document décident.
     Avec un lot, ce sont les poses : un dé REPRIS (05/09, l'aller-retour)
     laisse sa valeur au document — `rebuild()` jette sur une valeur manquante —
     et seule la carte `assign` sait qu'il manque. Une porte qui lirait le
     document laisserait `Done` allumé sur un collecteur vide. */
  for (const m of ["fh3d6", "4d6"]) {
    assert.equal(abilitiesValidate({ document: fixture.document, method: m, rollBatch: null }).ready, true,
      `${m} sans lot : les six scores du personnage d'exemple sont posés, la porte s'ouvre`);
  }
  for (const m of ["standard", "free"]) {
    const lot = lotSansDes(m);
    assert.equal(abilitiesValidate({ document: fixture.document, method: m, rollBatch: lot }).ready, false,
      `${m} : un lot sans aucune pose ferme la porte, même si le document porte six scores`);
    lot.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
    assert.equal(abilitiesValidate({ document: fixture.document, method: m, rollBatch: lot }).ready, true,
      `${m} : six poses, la porte s'ouvre`);
    delete lot.assign.wis;
    assert.equal(abilitiesValidate({ document: fixture.document, method: m, rollBatch: lot }).ready, false,
      `${m} : un dé repris (WIS) la referme — la valeur est encore au document, la pose non`);
  }
  assert.equal(abilitiesValidate({ document: fixture.document, method: null, rollBatch: null }).ready, false,
    "…et aucune méthode choisie la referme");
});

test("la porte ne JETTE plus rien — le plateau est le seul jeteur", () => {
  /* DEUX PROPRIÉTAIRES DU MÊME LOT est la cause racine des quatre
     branchements ratés du lot 79. Si un futur lot rebranche un
     `{ kind: "rollBatch" }` sur la porte, ce test rougit avant qu'ils ne
     recommencent à se contredire. */
  const gate = abilitiesValidate({ document: fixture.document, method: "fh3d6", rollBatch: null });
  assert.equal(gate.action, null);
  assert.equal(gate.next, "step", "un seul palier : avancer quand les six sont posées");
});

/* ══ 8 — LE PANNEAU INFO (§5.4) ═════════════════════════════════════════ */

test("📖 LE LIVRE SORT DU BUILDER — il ouvre le chapitre `ability-scores` de FH WEB", () => {
  /* 🔴 CE QUE CE GARDE REMPLACE, ET POURQUOI IL NE LE PROLONGE PAS.
     Deux gardes tenaient ici le PANNEAU INFO : *« `INFO` ouvre le panneau »* et
     *« le panneau porte les chiffres mesurés »*. Leur objet n'existe plus —
     Eric, 2026-09-05 : *« le livre doit emmener vers le site FH WEB »* · *« en
     tout cas ton livre doit pointer là »*.
     ⛔ Ils ne sont pas relâchés, ils sont RÉÉCRITS À LA NOUVELLE VÉRITÉ (TRAPS,
     la note `// REWRITTEN`). La propriété qu'ils servaient — *le livre donne
     accès à l'argumentaire des méthodes* — n'est pas abandonnée : elle a changé
     d'adresse. Ce qu'ils gardaient EN PLUS (les chiffres de la simulation de
     3 000 000 de tirages) part avec le texte au chapitre, et c'est là qu'il
     faudra le garder — ⛔ un garde d'ici ne peut rien dire d'une page publiée
     par un autre dépôt, et prétendre le contraire serait un garde qui ment.

     ⭐ CE QU'IL TIENT MAINTENANT : la SORTIE. C'est la moitié du sacré n° 2 que
     rien ne gardait — le livre parle du JEU et sort, le `?` parle de l'ÉCRAN et
     reste. Deux organes ronds de même cote aux deux bouts d'une rangée : rien
     dans leur géométrie ne les distingue, seul un garde le peut. */
  const ouvertures = [];
  const avant = globalThis.window;
  globalThis.window = { open: (...args) => ouvertures.push(args) };
  try {
    const calls = [];
    const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), (a) => calls.push(a));
    assert.equal(node.querySelectorAll(".ability-info").length, 0,
      "⛔ plus aucun panneau interne : le texte de règle a quitté l'interface");
    livre(node).click();
    assert.equal(ouvertures.length, 1, "le livre ouvre, une fois");
    assert.equal(ouvertures[0][0], "https://noirchicot.github.io/fh-phb/chapters/ability-scores/",
      "⛔ et il ouvre LE chapitre des caractéristiques — l'adresse vient de "
      + "`lienAbilityScoresFhWeb`, jamais d'une URL recopiée ici");
    assert.equal(ouvertures[0][2], "noopener",
      "⛔ `noopener` : sans lui la page ouverte reçoit `window.opener` sur le "
      + "builder et peut le renaviguer (même note qu'à `destiny-step.mjs`)");
    assert.deepEqual(calls, [],
      "⛔ et il ne commet AUCUNE action : sortir n'est pas changer l'état de l'écran");
  } finally {
    if (avant === undefined) delete globalThis.window; else globalThis.window = avant;
  }
});

test("🔴 LES TROIS ÉTAGES SONT LES MÊMES POUR LES QUATRE MÉTHODES — c'est ce qui rend le lot faisable", () => {
  /* ⛔ Si un jour une méthode gagne son propre collecteur, ce test rougit — et
     c'est exactement ce qu'il existe pour empêcher (§1 du mandat : *« ne pas
     écrire quatre écrans »*). */
  for (const id of ["fh3d6", "4d6", "standard", "free"]) {
    const lot = lotSansDes(id) || makeRollBatch([15, 14, 13, 12, 10, 8]);
    const node = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: id, rollBatch: lot }), () => {});
    /* ⛔ PLUS DE SÉLECTEUR SUR UNE PAGE DE MÉTHODE — il est DÉTACHÉ, à la
       racine (Eric, 2026-08-16). Ce que les quatre pages partagent est ce qui
       est en dessous, et c'est ça que ce test garde. */
    assert.equal(node.querySelectorAll(".ability-methodes").length, 0, `${id} : le sélecteur est resté à la racine`);
    /* ⭐ LE TITRE EST DANS LA DALLE, PAS AU-DESSUS (Eric, 2026-08-17) — et
       c'est cette APPARTENANCE que le test garde, pas seulement le mot : on
       le cherche SOUS l'organe, sinon un titre qui ressortirait dans le vide
       repasserait vert. */
    const organe = node.querySelectorAll(".ability-organe")[0];
    assert.equal(organe.querySelectorAll(".ability-dalle-titre")[0].textContent,
      ABILITY_ENTRIES.find((e) => e.id === id).label, `${id} : la dalle dit de quelle méthode elle est`);
    assert.equal(node.querySelectorAll(".ability-organe").length, 1, `${id} : un organe`);
    assert.ok(vivier(node), `${id} : un vivier`);
    assert.equal(node.querySelectorAll(".ability-collecteur").length, 1, `${id} : un collecteur`);
    assert.equal(node.querySelectorAll(".ability-creneau").length, 6, `${id} : six cibles, dans l'ordre SRD`);
    /* Le nom ENTIER depuis le 05/09 (Eric : *« Strength / Intelligence, en entier »*),
       toujours dans l'ordre du SRD. */
    assert.deepEqual(node.querySelectorAll(".glisse-creneau-nom").map((n) => n.textContent),
      ["Strength", "Dexterity", "Constitution", "Intelligence", "Wisdom", "Charisma"], `${id} : et l'ordre est celui du SRD`);
  }
});

test("🔴 LA RACINE NE PORTE QUE LE SÉLECTEUR — et la page d'une méthode ne le porte plus", () => {
  /* Eric, 2026-08-16, en regardant l'écran : *« ceci doit être détaché et être
     à la racine de Abilities. On arrive sur FREE quand on clique sur le bouton
     FREE, qui est une AUTRE page »*. Deux pages, pas une page qui s'allonge. */
  const racine = renderAbilitiesStep(ctxFrom(fixture.document, fixture.report, { method: null }), () => {});
  assert.equal(racine.querySelectorAll(".ability-methodes").length, 1, "la racine porte le sélecteur");
  assert.equal(racine.querySelectorAll(".ability-organe").length, 0, "…et RIEN d'autre : aucun organe");
  assert.equal(vivier(racine), null, "aucun vivier");
  assert.equal(racine.querySelectorAll(".ability-collecteur").length, 0, "aucun collecteur");

  /* ⭐ ET LA RACINE RESTE LA RACINE MÊME QUAND UNE MÉTHODE EST DÉJÀ CHOISIE :
     c'est le PALIER qui décide de la page, jamais la méthode. Sans ça,
     revenir en arrière rouvrirait la page qu'on vient de quitter. */
  const revenu = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "free", rollBatch: freeBatch(), palier: 1 }), () => {});
  assert.equal(revenu.querySelectorAll(".ability-methodes").length, 1);
  assert.equal(vivier(revenu), null, "la palette appartient à la PAGE de FREE, pas à la racine");
  assert.equal(revenu.querySelectorAll(".ability-entry[data-active=\"true\"]")[0].textContent, "FREE",
    "…et le sélecteur montre ce qu'on avait choisi");
});

test("🔴 REVENIR À LA RACINE N'INTERROMPT RIEN — rouvrir la MÊME méthode ne jette pas son lot", () => {
  /* Eric, 2026-08-16 : *« à cette racine je n'interromps rien en revenant en
     arrière »*. ⛔ Ce n'était PAS vrai quand il l'a dit : l'action remettait le
     lot à zéro à chaque clic de tuile, y compris sur celle qu'on venait de
     quitter — `BACK` puis `FREE` effaçait les dés posés, en silence.
     ⭐ Le remède : seul un CHANGEMENT de méthode jette le lot. Garde d'octets,
     faute de harnais de rendu sur `shell.mjs`. */
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  assert.match(shellText, /const memeMethode = state\.abilityMethod === action\.value;\s*if \(!memeMethode\) \{/,
    "rouvrir la même méthode ne retouche à rien");
  /* Et ce qui est DANS la garde est bien tout ce qui jette : le lot, le compte
     de révélation, et l'écriture au document. */
  const bloc = shellText.slice(shellText.indexOf("const memeMethode"));
  const corps = bloc.slice(0, bloc.indexOf("state.palier = 2;"));
  for (const jette of ["state.abilityRoll = lotSansDes(action.value);", "state.abilityRevele = 0;", "abilities.mode"]) {
    assert.ok(corps.includes(jette), `« ${jette} » doit être SOUS la garde — sinon il repart à chaque clic`);
  }
  /* ⭐ Et le palier, LUI, est HORS de la garde : rouvrir la même méthode doit
     quand même ouvrir sa page. C'est la moitié qu'on casserait en déplaçant
     l'accolade d'une ligne. */
  assert.equal(corps.includes("state.palier = 2;"), false,
    "⛔ le palier s'avance TOUJOURS — sinon reclíquer sa méthode ne mènerait nulle part");
});

test("garde d'octets — c'est la COQUILLE qui ouvre la page d'une méthode, pas l'écran", () => {
  /* L'enchaînement appartient à `shell.mjs` (I.4, et l'arbitrage du lot 79
     §4.1). L'écran ne fait que LIRE le palier — deux propriétaires d'une même
     porte est la faute que `rollBatch` a payée. */
  const shellText = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  assert.match(shellText, /action\.kind === "abilityMethod"[\s\S]{0,900}state\.palier = 2;/,
    "choisir une méthode avance le palier, dans la coquille");
  const ecran = stripComments(fs.readFileSync(path.join(UI_DIR, "abilities-step.mjs"), "utf8"));
  assert.equal(/state\.palier/.test(ecran), false, "⛔ et l'écran ne l'écrit jamais : il le lit dans son ctx");
});

test("`lotSansDes` ne connaît que les deux méthodes qui n'en jettent pas", () => {
  assert.equal(lotSansDes("standard").method, "standard");
  assert.equal(lotSansDes("free").method, "free");
  assert.equal(lotSansDes("fh3d6"), null, "FH 3D6 attend son plateau — pas de lot posé d'avance");
  assert.equal(lotSansDes("4d6"), null);
});

/* ══ 🌱 LATE BLOOMER — LE DÉCLENCHEUR SURVIT AU FICHIER (lot 169) ═════════
   🔴 LE DÉFAUT MESURÉ AVANT CE LOT : les trois endroits qui montrent le trait
   lisaient `ctx.rollBatch`, c'est-à-dire un état d'ÉCRAN. Un personnage rouvert
   depuis son fichier n'a pas de lot de dés — le token disparaissait, et le
   moteur n'avait aucun moyen de savoir que le trait s'était déclenché.

   ⚠️ CE TEST NE VÉRIFIE PAS QUE L'ÉCRAN A CHANGÉ D'AVIS : il vérifie que le
   trait se montre à partir de CHACUNE des deux sources, séparément, et qu'il se
   tait quand AUCUNE des deux ne parle. Trois cas, trois assertions — c'est
   l'alternative gardée des deux côtés. */

test("🌱 le token du trait se montre depuis le PERSONNAGE seul, sans un dé en mémoire", () => {
  const avecLeTrait = {
    ...fixture.document,
    build: {
      ...fixture.document.build,
      choices: fixture.document.build.choices.concat([
        { path: "fh.skills.trait.late-bloomer", value: true }
      ])
    }
  };
  /* ⛔ AUCUN LOT DE DÉS — c'est exactement l'état d'un fichier rouvert : six
     scores, et rien qui dise comment ils ont été tirés. */
  const bilan = renderAbilitiesStep(
    ctxFrom(avecLeTrait, fixture.report, { method: "standard", rollBatch: null, palier: 1, bilan: true }), () => {});
  const token = bilan.querySelectorAll(".ability-bilan-dalle .ability-trait .glisse-jeton");
  assert.equal(token.length, 1, "le trait est là — il vient du personnage, pas de la session");
  assert.equal(token[0].textContent, "Late Bloomer");

  /* 🔴 LE TÉMOIN CONTRAIRE — le MÊME rendu, le MÊME personnage privé du seul
     choix qui change. Sans lui, un token posé inconditionnellement passerait. */
  const sansLeTrait = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: null, palier: 1, bilan: true }), () => {});
  assert.equal(sansLeTrait.querySelectorAll(".ability-trait").length, 0,
    "sans le choix au personnage et sans lot rattrapé, RIEN ne s'affiche");

  /* ⭐ ET LA SECONDE SOURCE TIENT TOUJOURS : le lot de dés seul, sur un
     personnage qui ne porte pas encore le choix — c'est la scène 2 de B1, AVANT
     que `Done` n'écrive quoi que ce soit. Les deux lectures, pas une. */
  const lot = standardArrayBatch();
  lot.assign = Object.fromEntries(ABILITY_KEYS.map((k, i) => [k, i]));
  lot.rolls[2] = { ...lot.rolls[2], ajuste: "haut", brut: 12, total: 14 };
  const parLeLot = renderAbilitiesStep(
    ctxFrom(fixture.document, fixture.report, { method: "standard", rollBatch: lot, palier: 1, bilan: true }), () => {});
  assert.equal(parLeLot.querySelectorAll(".ability-trait .glisse-jeton").length, 1,
    "avant `Done`, c'est le lot de dés qui porte le drapeau");
});

test("🌱 garde d'octets — la coquille POSE le trait au bilan et le LÈVE avec la signature", () => {
  /* `shell.mjs` n'a aucun harnais de rendu (voir la tête de ce fichier) : la
     seule preuve possible est sur les octets. ⚠️ Ce garde décrit un INVARIANT
     — « le trait s'écrit là où l'étape se signe, et s'efface là où elle se
     dessigne » —, pas la forme d'une ligne : il n'exige ni l'ordre des
     arguments ni le nom d'une variable, seulement que les deux moitiés vivent
     dans les deux blocs qui les rendent symétriques. Un trait posé ailleurs, ou
     jamais effacé, le fait rougir. */
  const coquille = stripComments(fs.readFileSync(path.join(UI_DIR, "shell.mjs"), "utf8"));
  const blocBilan = coquille.slice(coquille.indexOf('if (gate.next === "bilan")'), coquille.indexOf('if (gate.next === "close")'));
  assert.match(blocBilan, /poserLeTraitTardif\(\)/, "le passage au bilan POSE le trait");
  /* 🔴 LE CORPS DE LA FONCTION, DÉCOUPÉ — jamais un `[\s\S]*?` lâché dans tout le
     fichier. Mesuré en éprouvant ce garde : la version non ancrée est restée
     VERTE alors que `effacerLeTraitTardif()` avait été RETIRÉ de la fonction —
     le point-quelconque paresseux traversait l'accolade fermante et retrouvait
     l'appel dans la DÉFINITION de la fonction, plus bas. Un garde qui répond
     OUI trop facilement achète la confiance sans la mériter. */
  assert.match(corpsDe(coquille, "leverLaSignatureDAbilities"), /effacerLeTraitTardif\(\)/,
    "et la seule fonction qui dessigne l'étape l'EFFACE — un lot jeté ne laisse pas un trait derrière lui");

  /* ⛔ UN SEUL ÉCRIVAIN DE CHAQUE CÔTÉ. Deux `set` sur ce chemin, ou un `set`
     hors de `poserLeTraitTardif`, et la symétrie ne tiendrait plus. */
  const poses = coquille.match(/set\(\{ document: state\.document, path: CHEMIN_TRAIT_TARDIF/g) || [];
  assert.equal(poses.length, 1, "un seul endroit écrit le trait");
  const effacements = coquille.match(/clear\(\{ document: state\.document, path: CHEMIN_TRAIT_TARDIF/g) || [];
  assert.equal(effacements.length, 1, "un seul endroit l'efface");

  /* 🔴 ET LA CONDITION EST LUE AU LOT DE DÉS, JAMAIS RECALCULÉE ICI : la
     coquille ne connaît ni le 14, ni le plancher, ni les 17 %. */
  assert.match(coquille, /function poserLeTraitTardif\(\)[\s\S]*?lotRattrape\(state\.abilityRoll\)/,
    "la coquille LIT le drapeau du moteur des dés, elle ne le refait pas");
  assert.equal(/\bajuste\b/.test(coquille), false,
    "⛔ et elle ne connaît pas le nom du drapeau — c'est `abilities-step` qui le lit");
});
