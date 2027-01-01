/* ══ LOT 435 — CE QU'UN LIVRE DE LA TABLE MET EN VENTE, DANS WARES ════════════════════════════════
   ⚖️ Eric, 2027-01-01 : *« Tout ce qui est dans le catalogue […] doit être dans la builder »* ; *« présent uniquement si [le livre
   est] coché »* ; gemmes : *« priorité FHD. Masquer les doublons »*. Règle : `livre-boutique-dans-wares` (NORMES.md).
   ⛔ PUBLIC : le « Tome » et sa marchandise sont inventés, aucun nom ni prix d'un livre acheté.

   🔴 CE QUE CE FICHIER GARDE :
     B1. la marchandise devient des records rangés, les mêmes octets partout ; ⛔ un article mal formé s'écarte seul.
     B2. livre éteint, rien ; allumé, tout au rayon ; ⛔ à Fate's Hand, une gemme de même valeur que les siennes se masque.
     B3. le texte d'un objet ne vient que de sa ligne, et n'en change pas les faits.
     B4. le rayon de l'appareil : un livre gardé avant ce lot se redemande une fois ; ⛔ jamais une couche à moitié.
     B5. le pont de la création : la marchandise se demande comme une ligne ; un livre refermé dont on n'a rien pris ne ferme rien. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
globalThis.document = createTestDocument();

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await import("../ui/builder/livres-de-la-table.mjs");
const { readLayer } = await import("../src/layers/document.mjs");
const { lireRangement, slotsDeLaPile, recordProse } = await import("../ui/builder/equipment-step.mjs");
const { creerLePontDeLaPage, livresAMonter, MOT_LIVRE_AILLEURS } = await import("../ui/builder/creation-pont.mjs");

const VENTE = "tome:wares:en:catalogue", LAME = "tome:item:en:paper-blade", CAPE = "tome:item:en:reader-s-cape";
const GOODS = [
  { name: "Inkstone", kind: "gem", aisle: "Trade Goods", shelf: "Gems", cost: "10 GP" },
  { name: "Odd Pebble", kind: "gem", aisle: "Trade Goods", shelf: "Gems", cost: "37 GP" },
  { name: "Gilded Bookend", kind: "gear", aisle: "Trade Goods", shelf: "Art Objects", cost: "1,250 GP" },
  { name: "Blotting Sand", kind: "gear", aisle: "Trade Goods", shelf: "Trade Goods", cost: "3 CP", unit: "2 lb." },
  { name: "Paper Blade", kind: "item", aisle: "Armory", shelf: "Magic Weapons", category: "weapon", subtype: "Any Ammunition or Melee Weapon", rarity: "Uncommon", line: LAME },
  { name: "Reader's Cape", kind: "item", aisle: "Marvels", shelf: "Clothing", category: "wondrous-item", rarity: "Rare (Requires Attunement)", attunement: true, slot: "back", line: CAPE }
];
const NOMS = [{ id: VENTE, kind: "wares", name: "Wares" }, { id: LAME, kind: "item", name: "Paper Blade" }, { id: CAPE, kind: "item", name: "Reader's Cape" }];
const LIVRE = { id: "tome", name: "Tome", version: "1", lines: NOMS };
const octets = (plus = {}) => T.octetsDuLivre({ ...LIVRE, goods: GOODS, ...plus });
const lu = (o) => JSON.parse(new TextDecoder().decode(o)).records;
const auRayon = () => ({ id: "table.tome", nom: "Tome", version: "1", prefixes: ["tome"], octets: octets(), boutique: true });
const TEXTE = { name: "Paper Blade", category: "weapon", subtype: "Any Ammunition or Melee Weapon", rarity: "Uncommon", attunement: false, description: "It folds." };

async function moteur(livres, lignes = new Map()) {
  const vrai = globalThis.fetch;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const { bootEngine } = await import("../ui/builder/engine.mjs");
    return await bootEngine({ root: ROOT, livresDeLaTable: async () => livres, completer: (verbs) => T.avecLesLignes(verbs, lignes) });
  } finally { globalThis.fetch = vrai; }
}
const auSRD = (v) => { for (const c of v.stack().filter((x) => x.enabled && x.id.startsWith("fh-")).reverse()) v.disable({ id: c.id }); };
const enVente = (v) => lireRangement(v.query).rayons.flatMap((r) => r.etageres.flatMap((e) => e.objets.filter((o) => o.view.id.startsWith("tome:")).map((o) => `${e.id} ${o.view.record.name}`))).sort();
const exemple = () => JSON.parse(fs.readFileSync(path.join(ROOT, "examples/personnage-fh-en-niveau1.fh-char.json"), "utf8"));

test("B1 — 🛒 LA MARCHANDISE EST RANGÉE, EN FAITS, et la même version rend les mêmes octets ; ⛔ un article mal formé s'écarte seul", () => {
  const r = readLayer(octets(), "tome") && lu(octets());
  assert.deepEqual(Object.fromEntries(Object.entries(r).map(([k, x]) => [k, Object.keys(x).length])), { gear: 2, gem: 2, item: 2, shelving: 6 });
  assert.deepEqual(r.gem["tome:gem:en:inkstone"].data, { name: "Inkstone", cost: "10 GP", weight: "—", value_gp: 10 });
  assert.deepEqual(r.gear["tome:gear:en:blotting-sand"].data, { name: "Blotting Sand", cost: "3 CP", weight: "2 lb.", description: "The price is for 2 lb." });
  assert.deepEqual(r.item[LAME].data, { name: "Paper Blade", ligne: "tome", category: "weapon", rarity: "Uncommon", attunement: false, subtype: "Any Melee Weapon" });
  assert.deepEqual(r.shelving["tome:shelving:en:reader-s-cape"].data, { extends: CAPE, of_kind: "item", name: "Reader's Cape", shelf: { aisle: "marvels", shelf: "clothing" }, slot: { slot: "back", state: "worn", worn: true } });
  assert.deepEqual(octets({ lines: [...NOMS].reverse() }), octets());
  assert.deepEqual(octets({ goods: [null, { kind: "gem" }, { ...GOODS[0], kind: "spell" }, { ...GOODS[0], shelf: "" }, ...GOODS, GOODS[0]] }), octets());
  assert.equal(T.octetsDuLivre({ ...LIVRE, goods: undefined }), null, "sans sa marchandise, ce livre n'a pas de couche");
  assert.equal(T.octetsDuLivre({ ...LIVRE, lines: NOMS.slice(1), goods: GOODS }), null, "pas de ligne `wares`, rien en vente");
});

test("B2 — ⚖️ ÉTEINT, RIEN ; ALLUMÉ, TOUT AU RAYON ; à Fate's Hand, une gemme de la même valeur que les siennes se masque, liste et rayon", async () => {
  const v = (await moteur([auRayon()])).layers.verbs, gemmes = () => v.query({ kind: "gem" }).filter((x) => x.id.startsWith("tome:")).map((x) => x.record.name);
  assert.deepEqual(enVente(v), [], "monté éteint");
  v.enable({ id: "table.tome" });
  const sansGemme = ["armory:magic-weapons Paper Blade", "marvels:clothing Reader's Cape", "trade-goods:art-objects Gilded Bookend", "trade-goods:trade-goods Blotting Sand"];
  assert.deepEqual(enVente(v), [...sansGemme, "trade-goods:gems Odd Pebble"].sort(), "l'Inkstone vaut 10 GP, comme une gemme de Fate's Hand");
  assert.deepEqual(gemmes(), ["Odd Pebble"]);
  assert.equal(v.query({ kind: "gem", id: "tome:gem:en:inkstone" }).record.data.cost, "10 GP", "celle qu'on possède se lit toujours");
  assert.equal(v.query({ kind: "gem" }).filter((x) => /^(s?r?fh):/.test(x.id)).length, 27, "aucune gemme de Fate's Hand ne part");
  assert.deepEqual(lireRangement(v.query).introuvables, []);
  auSRD(v);
  assert.deepEqual(enVente(v), [...sansGemme, "trade-goods:gems Inkstone", "trade-goods:gems Odd Pebble"].sort(), "au SRD, toutes");
  v.disable({ id: "table.tome" });
  assert.deepEqual(enVente(v), [], "le MJ referme le livre : plus rien");
});

test("B3 — ✉️ LE TEXTE D'UN OBJET VIENT DE SA LIGNE, et ses faits restent ceux du rayon ; pris, il la demande, il s'équipe et se dérive", async () => {
  const lignes = new Map(), engine = await moteur([auRayon()], lignes), v = engine.layers.verbs, doc = exemple();
  v.enable({ id: "table.tome" });
  const choix = [{ path: "gear[90]", ref: { kind: "item", id: LAME } }, { path: "gear[91]", ref: { kind: "gem", id: "tome:gem:en:inkstone" } }, { path: "gear[92]", ref: { kind: "gear", id: "tome:gear:en:gilded-bookend" } }].flatMap((c) => [c, { path: `${c.path}.quantity`, value: 1 }, { path: `${c.path}.equipped`, value: false }]);
  doc.build = { ...doc.build, layers: [], choices: [...doc.build.choices, ...choix] };
  assert.deepEqual(T.lignesAPrendre(doc, v.query), [{ id: LAME, livre: "tome" }], "une gemme et un objet d'art n'ont pas de ligne à lire");
  assert.deepEqual(engine.build.verbs.rebuild({ document: doc }).document.resolved.gear.map((g) => g.name).filter((n) => GOODS.some((g) => g.name === n)).sort(), ["Gilded Bookend", "Inkstone", "Paper Blade"]);
  assert.equal(slotsDeLaPile(v.query)({ kind: "item", id: CAPE }), "back");
  assert.equal(slotsDeLaPile(v.query)({ kind: "item", id: LAME }), "hands");
  lignes.set(LAME, TEXTE);
  const vue = v.query({ kind: "item", id: LAME });
  assert.match(recordProse(vue), /^It folds\./);
  assert.deepEqual([vue.record.data.subtype, vue.record.data.ligne], ["Any Melee Weapon", undefined]);
  assert.deepEqual(T.lignesAPrendre(doc, v.query), []);
});

test("B4 — 📥 UN APPAREIL D'AVANT CE LOT REDEMANDE LE LIVRE UNE FOIS, et garde ses lignes lues ; ⛔ sans la marchandise, pas de couche à moitié", async () => {
  const m = new Map([["table.tome", { nom: "Tome", version: "1", prefixes: ["tome"], octets: null, lignes: { [LAME]: TEXTE } }], ["table.contes", { nom: "Contes", version: "1", prefixes: ["contes"], octets: null, lignes: {} }]]), appels = [];
  const base = { tout: async () => [...m].map(([clef, valeur]) => ({ clef, valeur })), echanger: async (r, k, f) => { const s = f(m.get(k) ?? null); if (s !== undefined) m.set(k, s); } };
  const chemin = `/books/tome/${encodeURIComponent(VENTE)}`, reponses = { "/books/tome": { status: 200, corps: LIVRE }, "/books/contes": { status: 200, corps: { name: "Contes", lines: [{ id: "contes:item:en:cup", kind: "item", name: "Cup" }] } } };
  const demande = async () => T.demanderLesLivres({ base, livres: [{ id: "contes", name: "Contes", version: "1" }, { id: "tome", name: "Tome", version: "1" }], ici: await T.lireLesLivresDeLaTable(base),
    porte: async (_, c) => { appels.push(c); return reponses[c] || { status: 0, corps: null }; } });
  assert.deepEqual(await demande(), [], "la ligne `wares` ne répond pas : rien ne bouge, et un livre qui ne vend rien ne remonte pas le moteur");
  assert.equal(m.get("table.tome").octets, null);
  appels.length = 0; reponses[chemin] = { status: 200, corps: { id: VENTE, kind: "wares", name: "Wares", data: { goods: GOODS } } };
  assert.deepEqual(await demande(), ["table.tome"]);
  assert.deepEqual([appels, m.get("table.tome").octets, m.get("table.tome").lignes], [["/books/tome", chemin], octets(), { [LAME]: TEXTE }]);
  appels.length = 0;
  assert.deepEqual([await demande(), appels], [[], []], "plus rien à demander");
});

test("B5 — 🌉 LE PONT DEMANDE LA MARCHANDISE COMME UNE LIGNE, avec les objets déjà pris ; un livre refermé dont on n'a rien pris ne ferme pas le Manage", async () => {
  const premier = await moteur([auRayon()]), doc = exemple();
  premier.layers.verbs.enable({ id: "table.tome" });
  const pris = premier.build.verbs.rebuild({ document: { ...doc, build: { ...doc.build, layers: [], choices: [...doc.build.choices, { path: "gear[90]", ref: { kind: "item", id: LAME } }] } } }).document;
  const neuve = (duRayon = []) => { const lignes = new Map(); return creerLePontDeLaPage({ lignes, demarre: (apportes) => moteur(livresAMonter(duRayon, apportes, lignes), lignes) }); };
  const Q = neuve([{ ...auRayon(), octets: null, boutique: undefined }]);   // un rayon d'avant ce lot : le livre y est, sans couche
  let r = await Q.repond({ doc: pris });
  assert.deepEqual([r.refus, r.livres], [MOT_LIVRE_AILLEURS, ["tome"]]);
  r = await Q.repond({ doc: pris, livres: [LIVRE] });
  assert.deepEqual(r.manque, [{ id: VENTE, livre: "tome" }, { id: LAME, livre: "tome" }]);
  r = await Q.repond({ doc: pris, livres: [LIVRE], lignes: [{ id: VENTE, data: { goods: GOODS } }, { id: LAME, data: TEXTE }] });
  assert.equal(r.refus, undefined);
  assert.equal(JSON.stringify(r.doc.build.layers), JSON.stringify(pris.build.layers), "les mêmes empreintes que celles du builder");
  /* le MJ a refermé le livre : la fiche ne peut plus l'apporter */
  assert.equal((await neuve().repond({ doc: pris, sans: ["tome"] })).refus, MOT_LIVRE_AILLEURS, "il en a pris quelque chose");
  const rien = premier.build.verbs.rebuild({ document: { ...doc, build: { ...doc.build, layers: [] } } }).document;
  r = await neuve().repond({ doc: rien, sans: ["tome"] });
  assert.equal(r.refus, undefined);
  assert.deepEqual(r.doc.build.layers.map((c) => c.id), rien.build.layers.map((c) => c.id), "il le déclare toujours : rouvert, tout revient");
});
