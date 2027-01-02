/* ══ LES PIÈCES DU SOULFORGE DANS LE BUILDER — lot 402 ═══════════════════════════════
   ⚖️ Eric, 2026-12-27 : *« Le Soulforging les catalystes, essences, gemmes, soulgems, doivent
   apparaître dans le builder »*.

   ── CE QUE CES GARDES TIENNENT ──────────────────────────────────────────────
     ① L'ÉCHELLE — les onze PP, le CR, la gemme : ceux du chapitre, recopiés ici à la main ;
     ② LA COUCHE — 562 catalyseurs, ⛔ aucun rangé au catalogue, et le générateur qui refuse ;
     ③ LE FORMULAIRE — rareté, type, créature, gemme : ce qu'ils offrent, et ce qui se tient ;
     ④ LA FICHE — les organes du plan, la note, Harvest / Infuse ;
     ⑤ LE PRIX — une part se récolte, une Soulgem prend ses gemmes puis la bourse ;
     ⑥ LE MOTEUR ET L'ÉCRAN — `gear[N].creature`, `.catalyst`, `.gem` : écrits, relus, nommés, récités. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
import { exempleFhEn } from "../src/tools/exemple-fh-en.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => fs.readFileSync(path.join(ROOT, f), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");

const S = await import("../src/build/soulforge.mjs");
const G = await import("../src/tools/gen-fh-catalysts.mjs");
const C = await import("../ui/builder/craft-soulforge.mjs");
const D = await import("../ui/builder/x5-disposition.mjs");
const W = await import("../ui/builder/wares-disposition.mjs");
const { construireX5, organesDeLaFamille } = await import("../ui/builder/x5-ecran.mjs");
const { ouvertureX5, enPieces } = await import("../ui/builder/craft.mjs");
const { currentGearLines, recordProse } = await import("../ui/builder/equipment-step.mjs");

const exemple = exempleFhEn();
const { query } = exemple.layers.verbs;
const recs = (kind) => query({ kind }).map((v) => v.record);
const MONSTRES = recs("monster");
const PARTS = recs("catalyst");
const GEMMES = recs("gem");
const plan = (nom) => recs("gear").find((r) => r.name === nom && r.data.blueprint);
const [ESSENCE, CATALYST, SOULGEM] = ["Essence", "Catalyst", "Soulgem"].map(plan);
const monstre = (nom) => MONSTRES.find((r) => r.name === nom);
const gemme = (nom) => GEMMES.find((r) => r.name === nom);

const VIVIER = { creatures: MONSTRES, catalyseurs: PARTS, gemmes: GEMMES, gemmesTenues: new Map(), essencesTenues: new Map() };
function monte(o) {
  const avant = globalThis.document;
  globalThis.document = createTestDocument();
  try { return construireX5({ soulforge: VIVIER, surChoix: () => {}, surEnvoyer: () => {}, ...o }); }
  finally { if (avant === undefined) delete globalThis.document; else globalThis.document = avant; }
}
const organe = (n, nom) => n.querySelector(`[data-organe="${nom}"]`);
const mots = (n, nom) => [...organe(n, nom).querySelectorAll("option")].map((o) => o.textContent);
const jetons = (n) => [...organe(n, "GRILLE").querySelectorAll("button")];
const note = (n) => [...organe(n, "NOTE").querySelectorAll("span")].map((s) => s.textContent);

/* ══ ① L'ÉCHELLE ═════════════════════════════════════════════════════════════ */

test("soulforge 1 — ⚖️ L'ÉCHELLE EST CELLE DU CHAPITRE : palier, gemme, forge, PP par PP", () => {
  /* 📏 recopiée du chapitre À LA MAIN, exprès : un garde qui lirait `ECHELLE_PP` pour vérifier
     `ECHELLE_PP` n'accuserait jamais. */
  assert.deepEqual(S.ECHELLE_PP.map((l) => [l.pp, l.palier, l.gemme, l.forge]), [
    [1, "Common", 50, 25], [2, "Uncommon", 100, 100], [3, "Uncommon+", 250, 300], [4, "Rare", 500, 1000],
    [5, "Rare+", 750, 3000], [6, "Very Rare", 1000, 10000], [7, "Very Rare+", 2500, 22500],
    [8, "Legendary", 5000, 50000], [9, "Legendary+", 10000, 110000], [10, "Epic", 25000, 250000],
    [11, "Epic+", 50000, 560000]]);
});

test("soulforge 2 — ⚖️ LE CR DONNE LES PP : 1-2 → 1, 3-4 → 2, 21 et plus → 11 ; sous 1, rien", () => {
  const cas = [["0 (XP 0; PB +2)", null], ["1/8 (XP 25; PB +2)", null], ["1/2 (XP 100; PB +2)", null], ["1 (XP 200; PB +2)", 1],
    ["2 (XP 450; PB +2)", 1], ["3 (XP 700; PB +2)", 2], ["4", 2], ["5", 3], ["20", 10], ["21", 11], ["22", 11], ["30 (XP 155,000; PB +9)", 11],
    ["", null], ["varies", null]];
  for (const [cr, pp] of cas) assert.equal(S.ppDuCR(cr), pp, `CR « ${cr} »`);
});

test("soulforge 3 — ⚖️ LA VALEUR D'UNE GEMME DIT LE PLUS FORT PP QU'ELLE PORTE — sous 50 GP, aucune", () => {
  for (const [v, pp] of [[10, null], [49, null], [50, 1], [99, 1], [100, 2], [500, 4], [749, 4], [1000, 6], [50000, 11], [90000, 11]]) {
    assert.equal(S.ppDeLaGemme({ value_gp: v }), pp, `${v} GP`);
  }
  assert.equal(S.ppDeLaGemme({}), null, "⛔ une gemme sans valeur lisible n'en porte aucun — jamais 1 par défaut");
});

test("soulforge 4 — LE TYPE D'UNE CRÉATURE se lit sans sa taille, et une nuée est faite de ses bêtes", () => {
  for (const [s, t] of [["Large Giant", "Giant"], ["Medium or Small Humanoid (Elf)", "Humanoid"],
    ["Medium Swarm of Tiny Beasts", "Beast"], ["Medium Swarm of Tiny Undead", "Undead"], ["Huge Dragon (Chromatic)", "Dragon"]]) {
    assert.equal(S.typeDeCreature({ size_type: s }), t, s);
  }
  const sansOrgane = [...new Set(MONSTRES.map((m) => S.typeDeCreature(m.data)))].filter((t) => !S.ORGANE_DE_L_ESSENCE[t]);
  assert.deepEqual(sansOrgane, [], "⛔ un type de créature de la pile n'a pas d'organe d'Essence");
});

/* ══ ② LA COUCHE ═════════════════════════════════════════════════════════════ */

test("soulforge 5 — ⭐ 562 CATALYSEURS, chacun complet, et chacun d'une créature de la pile", () => {
  assert.equal(PARTS.length, 562);
  const noms = new Set(MONSTRES.map((m) => m.name));
  for (const p of PARTS) {
    const d = p.data;
    assert.ok(noms.has(d.creature), `⛔ « ${p.name} » : ${d.creature} n'est pas dans la pile`);
    assert.ok(S.lignePP(d.pp) && d.pp <= S.ppDuCR(d.cr), `⛔ « ${p.name} » : ${d.pp} PP pour un CR ${d.cr}`);
    assert.ok(d.effect && d.fits.length && S.ORGANE_DE_L_ESSENCE[d.creature_type], `⛔ « ${p.name} » est incomplet`);
    assert.ok(!("cost" in d) && !("weight" in d), "⛔ le chapitre ne donne ni prix ni poids à une part");
  }
});

test("soulforge 6 — ⚖️ « JE NE VEUX PAS CRÉER UNE CATÉGORIE DANS LAQUELLE TU AS 100 CATALYSTES » : aucun n'est rangé", () => {
  const vises = recs("shelving").map((r) => r.data.shelves || JSON.stringify(r.data)).map(String);
  assert.ok(vises.some((v) => v.includes("fh:gear:en:essence")), "témoin : l'étagère nomme bien ce qu'elle range");
  assert.deepEqual(vises.filter((v) => /:(catalyst|monster):/.test(v)), [], "⛔ un catalyseur ou une créature est devenu un objet du catalogue");
  const plans = recs("gear").filter((r) => r.data.blueprint);
  assert.deepEqual(plans.map((r) => r.name).sort(), ["Catalyst", "Essence", "Soulforged Item", "Soulgem"]);
  assert.deepEqual(plans.map((r) => S.pieceDuPlan(r.data)).filter(Boolean).sort(), ["catalyst", "essence", "soulgem"],
    "⭐ le plan dit sa pièce lui-même ; l'objet forgé n'en est pas une");
});

test("soulforge 7 — 🔴 LE GÉNÉRATEUR REFUSE ce que le chapitre et le SRD ne disent pas", () => {
  const srd = Object.fromEntries(MONSTRES.map((m, i) => [`m${i}`, m]));
  const bonne = { catalyst_name: "Test Vial", creature: "Ogre", type: "Giant", cr: "2",
    power: { pp: 1, name: "Test", effect: "An effect." }, access: { weapon: { gate: "open" } } };
  assert.equal(Object.keys(G.construire([bonne], srd).catalyst).length, 1, "le témoin passe");
  const cas = [["PP hors échelle", { power: { ...bonne.power, pp: 12 } }], ["PP au-dessus du CR", { power: { ...bonne.power, pp: 2 } }],
    ["autre type que le SRD", { type: "Fiend" }], ["autre CR que le SRD", { cr: "4" }], ["sans effet", { power: { pp: 1 } }],
    ["aucune famille", { access: { weapon: { gate: "denied" } } }], ["sans nom", { catalyst_name: "" }]];
  for (const [quoi, faux] of cas) {
    assert.throws(() => G.construire([{ ...bonne, ...faux }], srd), G.CatalystError, `⛔ ${quoi} : accepté en silence`);
  }
  assert.throws(() => G.construire([bonne, bonne], srd), G.CatalystError, "⛔ deux fiches pour la même part");
});

/* ══ ③ LE FORMULAIRE ═════════════════════════════════════════════════════════ */

test("soulforge 8 — ⭐ X5 S'OUVRE SUR LE PLAN, et sous CR 1 une créature n'est pas offerte", () => {
  for (const p of [ESSENCE, CATALYST, SOULGEM]) {
    assert.deepEqual(ouvertureX5(p, [], []), { plan: p, choix: {} }, `⛔ « ${p.name} » ouvre la fiche d'achat`);
  }
  const offertes = C.creaturesDuSoulforge(MONSTRES);
  assert.ok(!offertes.some((c) => c.nom === "Goblin Warrior"), "⛔ CR 1/4 : « gives only materials »");
  assert.ok(offertes.some((c) => c.nom === "Ogre" && c.pp === 1));
});

test("soulforge 9 — LES CHOIX RESTENT D'ACCORD : un filtre impossible retombe sur « tout », la grille n'est jamais vide", () => {
  const pieces = C.catalyseursDuSoulforge(PARTS);
  const seul = C.offreDuFormulaire({ pieces, parCreature: true, choix: { type: "Elemental", creature: "Water Elemental" } });
  assert.deepEqual(seul.offerts.map((p) => p.nom), ["Churning Vial", "First Spring Drop"]);
  const autre = C.offreDuFormulaire({ pieces, parCreature: true, choix: { type: "Dragon", creature: "Water Elemental", rarete: "4" } });
  assert.equal(autre.creature, C.TOUT, "⛔ la créature d'un autre type est restée");
  assert.ok(autre.offerts.length && autre.offerts.every((p) => p.type === "Dragon" && p.pp === 4));
  for (const type of autre.types) {
    for (const rarete of ["1", "11", "zzz"]) {
      assert.ok(C.offreDuFormulaire({ pieces, parCreature: true, choix: { type, rarete } }).offerts.length, `⛔ ${type} / ${rarete} : grille vide`);
    }
  }
});

test("soulforge 10 — ⭐ UNE GEMME N'OFFRE QUE CE QU'ELLE PORTE ; ses Essences et ses gemmes viennent en premier", () => {
  const citrine = gemme("Citrine");
  const { noeud } = monte({ plan: SOULGEM, choix: { gemme: citrine.slug, type: C.TOUT } });
  assert.ok(jetons(noeud).every((j) => /PP 1\b/.test(j.getAttribute("aria-label"))), "⛔ une gemme de 50 GP porte plus d'un PP");
  const ogre = monstre("Ogre");
  const siennes = { ...VIVIER, essencesTenues: new Map([[ogre.slug, 1]]), gemmesTenues: new Map([[citrine.slug, 2]]) };
  const sien = monte({ plan: SOULGEM, soulforge: siennes }).noeud;
  assert.equal(mots(sien, "CREATURE TYPE")[0], "Your Essences");
  assert.deepEqual(jetons(sien).map((j) => j.dataset.sort), [ogre.slug], "⛔ la fiche ne s'ouvre pas sur l'Essence qu'il tient");
  assert.match(mots(sien, "GEM")[0], /^Citrine · up to PP 1 · you have 2$/);
});

/* ══ ④ LA FICHE ══════════════════════════════════════════════════════════════ */

test("soulforge 11 — 📐 CHAQUE ORGANE DU PLAN EST SUR SA FICHE, et chaque organe de la fiche est au plan", () => {
  for (const [p, choix, menu] of [[ESSENCE, {}, null], [CATALYST, {}, "CREATURE"], [SOULGEM, { type: C.TOUT }, "GEM"]]) {
    const { noeud } = monte({ plan: p, choix });
    const famille = p === ESSENCE ? "essence" : "piece";
    assert.equal(noeud.dataset.famille, famille);
    /* `CREATURE` et `GEM` partagent une place : chaque fiche porte le sien */
    const attendus = organesDeLaFamille(famille).filter((o) => !o.grandEcran && !["MONTANT", "PURSE", "LUNE"].includes(o.nom))
      .map((o) => o.nom).filter((n) => !["CREATURE", "GEM"].includes(n) || n === menu);
    const manquants = attendus.filter((n) => !organe(noeud, n) && !(/^PAGE [GD]$/.test(n)));
    assert.deepEqual(manquants, [], `⛔ « ${p.name} » : des organes du plan manquent`);
    const g = D.GRILLES_SOULFORGE[famille];
    assert.ok(jetons(noeud).length <= g.colonnes * g.rangees);
  }
  /* 🔄 02/01, LOT 440 — Wares a perdu 10 %, la forge non : « pour les choix inhérents à tout le reste du builder […] on attend déjà voir » (Eric, 01/01) */
  assert.deepEqual([D.GRILLE_SORTS.l, D.GRILLE_SORTS.h], [87, 48], "les jetons de la forge gardent la cote de la maison");
});

test("soulforge 12 — ⚖️ LA NOTE DIT LA RARETÉ, LA CRÉATURE, PUIS CE QU'IL FAUT FAIRE OU PAYER ; rien de choisi, la porte est close", () => {
  const vide = monte({ plan: CATALYST }).noeud;
  assert.equal(organe(vide, "SEND").disabled, true);
  assert.deepEqual(note(vide), ["Choose the part you harvested.", ""]);
  const part = PARTS.find((p) => p.name === "Churning Vial");
  const { noeud } = monte({ plan: CATALYST, choix: { type: "Elemental", sort: part.slug } });
  assert.match(note(noeud)[0], /^PP 3 · Uncommon\+ · Water Elemental, CR 5$/);
  assert.match(note(noeud)[1], /^Hunting DC 17 · nothing to pay · fits /, "⚖️ DC 12 + le CR");
  assert.equal(organe(noeud, "SEND").textContent, "Harvest &\nSend");
  assert.equal(organe(noeud, "JETON").getAttribute("aria-label"), "Catalyst (Churning Vial) — preview");
  const refus = monte({ plan: CATALYST, choix: { type: "Elemental", sort: part.slug }, alerte: "Not enough coin in the purse." }).noeud;
  assert.equal(note(refus)[1], "Not enough coin in the purse.");
});

/* ══ ⑤ LE PRIX ═══════════════════════════════════════════════════════════════ */

test("soulforge 13 — 💰 UNE PART NE SE PAIE PAS ; UNE SOULGEM PREND SES GEMMES, PUIS LA BOURSE", () => {
  const ogre = monstre("Ogre");
  const citrine = gemme("Citrine");
  const envois = [];
  const envoyer = (p, choix, soulforge = VIVIER) => {
    const { noeud } = monte({ plan: p, choix, soulforge, surEnvoyer: (e) => envois.push(e) });
    organe(noeud, "SEND").dispatchEvent(new Event("click"));
    return envois.at(-1);
  };
  const essence = envoyer(ESSENCE, { type: "Giant", sort: ogre.slug, qte: "3" });
  assert.deepEqual([essence.piece, essence.creature, essence.cout, essence.cote.qte], ["essence", ogre, null, 3]);
  const sf = { ...VIVIER, gemmesTenues: new Map([[citrine.slug, 1]]), essencesTenues: new Map([[ogre.slug, 1]]) };
  const deux = envoyer(SOULGEM, { gemme: citrine.slug, sort: ogre.slug, qte: "2" }, sf);
  assert.deepEqual([deux.cote.prises, deux.cote.achetees, deux.cote.essences], [1, 1, 1]);
  assert.deepEqual(deux.gemme, citrine);
  assert.equal(JSON.stringify({ ...enPieces(0), ...deux.cout }), JSON.stringify(enPieces(50)), "une seule Citrine à payer");
  const une = envoyer(SOULGEM, { gemme: citrine.slug, sort: ogre.slug }, sf);
  assert.equal(une.cout, null, "⛔ il tient la gemme et l'Essence : la bourse ne bouge pas");
});

/* ══ ⑥ LE MOTEUR ET L'ÉCRAN ══════════════════════════════════════════════════ */

const { build } = exemple;
const ref = (kind, id) => ({ kind, id });
const LIGNES = [
  ["fh:gear:en:essence", { creature: ref("monster", "srd:monster:en:ogre") }, "Essence (Ogre)"],
  ["fh:gear:en:catalyst-part", { catalyst: ref("catalyst", "fh:catalyst:en:water-elemental-churning-vial") }, "Catalyst (Churning Vial)"],
  ["fh:gear:en:soulgem", { creature: ref("monster", "srd:monster:en:ogre"), gem: ref("gem", "srfh:gem:en:citrine") }, "Soulgem (Ogre)"],
];

test("soulforge 14 — ⭐ LA LIGNE GARDE LA RECETTE : le moteur la nomme, ne laisse aucun chemin orphelin, et l'écran la relit", () => {
  let doc = exemple.document;
  const depart = 90;
  LIGNES.forEach(([plan, recette], k) => {
    const tete = `gear[${depart + k}]`;
    doc = build.verbs.choose({ document: doc, path: tete, ref: ref("gear", plan) }).document;
    doc = build.verbs.set({ document: doc, path: `${tete}.quantity`, value: 1 }).document;
    doc = build.verbs.set({ document: doc, path: `${tete}.equipped`, value: false }).document;
    for (const [champ, r] of Object.entries(recette)) doc = build.verbs.choose({ document: doc, path: `${tete}.${champ}`, ref: r }).document;
  });
  const r = build.verbs.rebuild({ document: doc });
  assert.deepEqual(r.resolved.gear.slice(-3).map((g) => g.name), LIGNES.map((l) => l[2]));
  assert.deepEqual(r.unconsumed.filter((p) => /\.(creature|catalyst|gem)$/.test(p)), [], "⛔ un choix écrit et jamais relu");
  const lues = currentGearLines(doc).filter((l) => l.index >= depart);
  lues.forEach((l, k) => { for (const [champ, v] of Object.entries(LIGNES[k][1])) assert.deepEqual(l[champ], v); });
});

test("soulforge 15 — ⭐ LA PIÈCE RÉCITE CE QU'ELLE EST, ⛔ pas la consigne de son plan", () => {
  const ogre = S.lireLaCreature(monstre("Ogre"));
  const dit = (p, piece) => recordProse({ record: p }, { piece });
  const essence = dit(ESSENCE, { piece: "essence", creature: ogre });
  assert.match(essence, /^PP 1 · Common$/m);
  assert.match(essence, /^Organ: marrow$/m);
  assert.match(essence, /^Stability: 1 hour, or 10 hours under Gentle Repose$/m);
  const soulgem = dit(SOULGEM, { piece: "soulgem", creature: ogre, gemme: gemme("Citrine").data });
  assert.match(soulgem, /^Gem: Citrine \(50 GP\)$/m);
  assert.match(soulgem, /^Stability: forever$/m);
  const vial = PARTS.find((p) => p.name === "Churning Vial");
  const part = dit(CATALYST, { piece: "catalyst", catalyseur: vial.data });
  assert.ok(part.includes(vial.data.effect), "⛔ l'effet du catalyseur manque");
  assert.match(part, /30 days/);
  for (const t of [essence, soulgem, part]) assert.doesNotMatch(t, /Choose /, "⛔ la pièce faite récite encore la consigne");
});

test("soulforge 16 — 🔴 LA COQUILLE ÉCRIT LES TROIS RÉFÉRENCES, et la fiche prend ce que la Soulgem consomme", () => {
  assert.match(lire("ui/builder/shell.mjs"), /for \(const champ of \["creature", "catalyst", "gem"\]\)/);
  const ecran = lire("ui/builder/equipment-step.mjs");
  assert.match(ecran, /if \(e\.cout && !bourseCouvre\(bourse, e\.cout\)\)[\s\S]{0,1600}?if \(e\.piece === "soulgem"\) \{\s*prendre\(e\.cote\.prises,[\s\S]{0,120}?prendre\(e\.cote\.essences,/,
    "⛔ la gemme ou l'Essence resterait dans le sac après l'infusion");
});
