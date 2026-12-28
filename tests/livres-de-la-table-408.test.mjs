/* ══ LOT 408 — LES LIVRES QUE LE MJ OUVRE, DANS LES ÉTAPES DU BUILDER ═════════════════════════════
   ⚖️ Eric, 28/12 : *« Les feats des livres n'apparaissent pas dans le builder »*. Règle : `livre-de-la-table-dans-les-etapes`
   (NORMES.md). ⛔ Aucun texte de livre ici : le « Tome » est inventé, comme ses dons.

   🔴 CE QUE CE FICHIER GARDE :
     C. LA COUCHE — des noms, de niveau 1, les mêmes octets partout ; ⛔ jamais une description.
     L. LES LIGNES — elles complètent à la lecture, sans toucher à la couche ; ⛔ une seule demandée à la fois.
     R. LE RAYON — une version déjà là ne se redemande pas ; un refus du serveur n'est pas une panne.
     M. LE MOTEUR — montée éteinte, sous les livres du joueur ; ⛔ à Fate's Hand, l'Inheritance reste seule de son genre.
     A. L'ACCORD — ce qui s'allume, s'éteint, s'oublie pour CE personnage, né d'hier ou de l'instant.
     U. L'ÉCRAN — la liste mêlée se range par nom, la fenêtre d'une ligne, le mot court du Menu. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
globalThis.document = createTestDocument();

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await import("../ui/builder/livres-de-la-table.mjs");
/* `interrupteurs.mjs` tient une liste : c'est la copie que les écrans lisent (leur adresse versionnée) qu'il faut remplir. */
const MOT = path.join(ROOT, "ui/builder/mot-du-choix.mjs");
const I = await import(new URL(/from "(\.\/interrupteurs\.mjs[^"]*)"/.exec(fs.readFileSync(MOT, "utf8"))[1], pathToFileURL(MOT)).href);
const { readLayer } = await import("../src/layers/document.mjs");
const { infoALire, avecSonLivre } = await import("../ui/builder/mot-du-choix.mjs");
const { featInfo } = await import("../ui/builder/inheritance-step.mjs");

/* ── LES FIXTURES ───────────────────────────────────────────────── */
const LIGNES = [
  { id: "tome:feat:en:lantern-bearer", kind: "feat", name: "Lantern Bearer", line: "complete", category: "origin", prerequisite: "Elf" },
  { id: "tome:feat:en:mark-of-ink", kind: "feat", name: "Mark of Ink", line: "complete", category: "dragonmark" },
  { id: "tome:feat:en:great-reader", kind: "feat", name: "Great Reader", line: "complete", category: "general" },
  { id: "tome:spell:en:candle", kind: "spell", name: "Candle", line: "complete", level: 0, class_keys: ["Wizard"] },
  { id: "tome:spell:en:bonfire", kind: "spell", name: "Bonfire", line: "complete", level: 3, class_keys: ["Wizard"] },
  { id: "tome:background:en:librarian", kind: "background", name: "Librarian", line: "short" },
  { id: "tome:subclass:en:binder", kind: "subclass", name: "Binder", line: "complete", class_keys: ["Wizard"] }
];
const LIVRE = { id: "tome", name: "Tome", version: "1", lines: LIGNES };
const lireCouche = (octets) => JSON.parse(new TextDecoder().decode(octets));
const DON = { name: "Lantern Bearer", category: "origin", prerequisite: "Elf", description: "Your light reaches twice as far." };

function rayon() {
  const m = new Map();
  return { m, lire: async (r, k) => m.get(k) ?? null, ecrire: async (r, k, v) => { m.set(k, v); }, effacer: async (r, k) => { m.delete(k); },
    tout: async () => [...m].map(([clef, valeur]) => ({ clef, valeur })),
    echanger: async (r, k, decider) => { const s = decider(m.get(k) ?? null); if (s !== undefined) m.set(k, s); } };
}
const serveur = (reponses) => { const appels = []; const porte = async (methode, chemin) => { appels.push(`${methode} ${chemin}`); return reponses[chemin] || { status: 404, corps: { error: "no such book" } }; }; return { porte, appels }; };

async function moteur(livresDeLaTable, lignes = new Map()) {
  const vrai = globalThis.fetch;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const { bootEngine } = await import("../ui/builder/engine.mjs");
    return await bootEngine({ root: ROOT, livresDeLaTable: async () => livresDeLaTable, completer: (verbs) => T.avecLesLignes(verbs, lignes) });
  } finally { globalThis.fetch = vrai; }
}
const AU_RAYON = { id: "table.tome", nom: "Tome", version: "1", prefixes: ["tome"], octets: T.octetsDuLivre(LIVRE) };

/* ══ C — LA COUCHE ══════════════════════════════════════════════════ */
test("C1 — 📚 LA COUCHE NE PORTE QUE DES NOMS, ET CE QU'ON CHOISIT AU NIVEAU 1", () => {
  const couche = readLayer(T.octetsDuLivre(LIVRE), "tome") && lireCouche(T.octetsDuLivre(LIVRE));
  assert.equal(couche.id, "table.tome");
  assert.deepEqual(Object.fromEntries(Object.entries(couche.records).map(([k, r]) => [k, Object.keys(r)])), {
    background: ["tome:background:en:librarian"], feat: ["tome:feat:en:lantern-bearer", "tome:feat:en:mark-of-ink"], spell: ["tome:spell:en:candle"]
  }, "ni don général, ni sort de niveau 3, ni sous-classe");
  assert.deepEqual(couche.records.feat["tome:feat:en:lantern-bearer"].data, { name: "Lantern Bearer", ligne: "tome", category: "origin", prerequisite: "Elf" });
  assert.deepEqual(couche.records.spell["tome:spell:en:candle"].data, { name: "Candle", ligne: "tome", level: 0, class_keys: ["Wizard"], classes: ["Wizard"], cantrip: true });
});
test("C2 — ⛔ UNE DESCRIPTION REÇUE PAR ERREUR N'ENTRE PAS DANS LA COUCHE", () => {
  const octets = T.octetsDuLivre({ ...LIVRE, lines: LIGNES.map((l) => ({ ...l, description: "secret prose", data: { description: "secret prose" } })) });
  assert.doesNotMatch(new TextDecoder().decode(octets), /secret prose/);
});
test("C3 — 🔒 LA MÊME VERSION REND LES MÊMES OCTETS, dans quelque ordre que les noms arrivent ; sans rien pour le niveau 1, pas de couche", () => {
  assert.deepEqual(T.octetsDuLivre({ ...LIVRE, lines: [...LIGNES].reverse() }), T.octetsDuLivre(LIVRE));
  assert.equal(T.octetsDuLivre({ ...LIVRE, lines: [LIGNES[2], LIGNES[4], LIGNES[6]] }), null);
});

/* ══ L — LES LIGNES ═════════════════════════════════════════════════ */
const vues = lireCouche(AU_RAYON.octets).records;
const query = ({ kind, id }) => { const l = Object.entries(vues[kind] || {}).map(([k, record]) => ({ kind, id: k, record })); return id ? l.find((v) => v.id === id) || null : l; };
test("L1 — ⭐ UNE LIGNE REÇUE COMPLÈTE LE RECORD À LA LECTURE, une à une, et la liste rend la même vue que l'id", () => {
  const lignes = new Map(), lu = T.avecLesLignes({ query, flags: () => [] }, lignes), id = "tome:feat:en:lantern-bearer";
  assert.equal(lu({ kind: "feat", id }).record.data.ligne, "tome");
  lignes.set(id, DON);
  assert.equal(lu({ kind: "feat", id }).record.data.description, DON.description);
  assert.equal(lu({ kind: "feat" }).filter((v) => v.record.data.ligne).length, 1, "l'autre don n'a pas bougé");
  assert.equal(lu({ kind: "feat", id: "tome:feat:en:nobody" }), null);
});
test("L3 — 🏷️ UN SORT DU LIVRE A SON NOM COURT, ligne reçue ou pas : sans lui, la dérivation l'écarte de la fiche (lot 411)", () => {
  const id = "tome:spell:en:candle", vue = query({ kind: "spell", id }), lignes = new Map(), lu = T.avecLesLignes({ query: () => vue, flags: () => [] }, lignes), avant = lu({ kind: "spell", id });
  assert.deepEqual([avant.record.slug, avant.record.data.ligne], ["candle", "tome"]);
  assert.equal(lu({ kind: "spell", id }), avant, "la même vue tant que rien n'arrive");
  lignes.set(id, { name: "Candle", level: 0, description: "A small flame." });
  assert.deepEqual([lu({ kind: "spell", id }).record.slug, lu({ kind: "spell", id }).record.data.description], ["candle", "A small flame."]);
  assert.doesNotMatch(new TextDecoder().decode(AU_RAYON.octets), /slug/, "la couche garde ses octets d'avant");
});
test("L2 — 📋 LES LIGNES À PRENDRE : celles que le personnage a choisies, et le don que son arrière-plan lui impose", () => {
  const lignes = new Map(), lu = T.avecLesLignes({ query, flags: () => [] }, lignes), fond = "tome:background:en:librarian", don = "tome:feat:en:lantern-bearer";
  const doc = { build: { choices: [{ path: "level", value: 1 }, { path: "background", ref: { kind: "background", id: fond } }, { path: "class", ref: { kind: "class", id: "srd:class:en:wizard" } }] } };
  assert.deepEqual(T.lignesAPrendre(doc, lu), [{ id: fond, livre: "tome" }]);
  lignes.set(fond, { name: "Librarian", feat_id: don });
  assert.deepEqual(T.lignesAPrendre(doc, lu), [{ id: don, livre: "tome" }], "l'arrière-plan lu dit son don");
  lignes.set(don, DON);
  assert.deepEqual(T.lignesAPrendre(doc, lu), []);
  assert.deepEqual(T.lignesAPrendre(null, lu), []);
});

/* ══ R — LE RAYON ═══════════════════════════════════════════════════ */
test("R1 — 📥 LES NOMS SE DEMANDENT UNE FOIS PAR VERSION ; une version neuve jette les lignes d'avant", async () => {
  const base = rayon(), s = serveur({ "/books/tome": { status: 200, corps: LIVRE } });
  const demande = async (version) => T.demanderLesLivres({ base, porte: s.porte, livres: [{ id: "tome", name: "Tome", version }], ici: await T.lireLesLivresDeLaTable(base) });
  assert.deepEqual(await demande("1"), ["table.tome"]);
  assert.deepEqual(await demande("1"), [], "déjà là");
  await base.echanger("", "table.tome", (v) => ({ ...v, lignes: { x: DON } }));
  assert.deepEqual(await demande("2"), ["table.tome"]);
  assert.deepEqual([s.appels.length, base.m.get("table.tome").version, base.m.get("table.tome").lignes], [2, "2", {}]);
});
test("R2 — ⛔ UN LIVRE FERMÉ OU UN SERVEUR MUET NE CASSE RIEN ; un livre sans rien pour le niveau 1 garde son nom, pas de couche", async () => {
  const base = rayon(), s = serveur({ "/books/items": { status: 200, corps: { id: "items", name: "Items", lines: [{ id: "items:item:en:cup", kind: "item", name: "Cup" }] } }, "/books/mute": { status: 0, corps: null } });
  assert.deepEqual(await T.demanderLesLivres({ base, porte: s.porte, livres: [{ id: "ferme", name: "F", version: "1" }, { id: "mute", name: "M", version: "1" }, { id: "items", name: "Items", version: "1" }], ici: [] }), ["table.items"]);
  assert.deepEqual([base.m.size, base.m.get("table.items").octets, base.m.get("table.items").prefixes], [1, null, ["items"]]);
});
test("R3 — ✉️ UNE LIGNE SE DEMANDE SEULE, et entre au rayon ; ⛔ une réponse d'un autre id, ou un livre refermé, n'y entre pas", async () => {
  const id = "tome:feat:en:lantern-bearer", chemin = `/books/tome/${encodeURIComponent(id)}`, base = rayon();
  await base.ecrire("", "table.tome", { ...AU_RAYON, lignes: {} });
  const s = serveur({ [chemin]: { status: 200, corps: { id, kind: "feat", name: "Lantern Bearer", data: DON } } });
  assert.deepEqual(await T.demanderUneLigne({ base, porte: s.porte, livre: "tome", id }), DON);
  assert.deepEqual([s.appels, base.m.get("table.tome").lignes], [[`GET ${chemin}`], { [id]: DON }]);
  assert.equal(await T.demanderUneLigne({ base, porte: serveur({}).porte, livre: "tome", id }), null);
  assert.equal(await T.demanderUneLigne({ base, porte: serveur({ [chemin]: { status: 200, corps: { id: "autre", data: {} } } }).porte, livre: "tome", id }), null);
});

/* ══ M — LE MOTEUR ══════════════════════════════════════════════════ */
test("M1 — 🔌 LE LIVRE SE MONTE ÉTEINT ; allumé, ses dons et ses sorts se proposent ; ⛔ à Fate's Hand, pas ses arrière-plans", async () => {
  const engine = await moteur([AU_RAYON]), v = engine.layers.verbs, a = (kind) => v.query({ kind }).some((x) => x.id.startsWith("tome:"));
  assert.equal(v.stack().find((c) => c.id === "table.tome").enabled, false);
  assert.equal(a("feat"), false);
  v.enable({ id: "table.tome" });
  assert.deepEqual([a("feat"), a("spell"), a("background")], [true, true, false]);
  assert.equal(v.query({ kind: "background" }).length, 1, "l'Inheritance, livrée, seule de son genre (resolvedRef)");
  assert.equal(v.query({ kind: "background", id: "tome:background:en:librarian" }), null);
  for (const c of v.stack().filter((x) => x.enabled && x.id.startsWith("fh-")).reverse()) v.disable({ id: c.id });
  assert.equal(a("background"), true, "au SRD, ils se proposent");
  assert.deepEqual(engine.livresDeLaTable.map((l) => [l.id, l.nom, l.version]), [["table.tome", "Tome", "1"]]);
});

/* ══ A — L'ACCORD ═══════════════════════════════════════════════════ */
test("A1 — ⚖️ LA CAMPAGNE DÉCIDE : elle allume ses livres, éteint les autres ; ⛔ un livre ouvert mais pas encore reçu reste déclaré", () => {
  const pile = [{ id: "srd-5.2.1-en", enabled: true }, { id: "table.a", enabled: false }, { id: "table.b", enabled: true }];
  assert.deepEqual(T.accordDesLivres({ pile, declares: ["srd-5.2.1-en", "table.b", "table.c", "table.d"], livres: [{ id: "a" }, { id: "c" }] }),
    { allumer: ["table.a"], eteindre: ["table.b"], oublies: ["table.d"] });
});
test("A2 — 🔒 L'ID D'UN LIVRE DE LA TABLE NE PEUT ÊTRE NI CELUI D'UN CATALOG NI CELUI D'UN FICHIER DE LIVRE", async () => {
  const { validerUnLivre } = await import("../ui/builder/magasin.mjs");
  assert.equal(I.estUnLivreDeLaTable("table.tome"), true);
  assert.equal(I.estUnLivreDeLaTable("tome"), false);
  assert.equal(validerUnLivre(AU_RAYON.octets).etat, "refus", "la porte des livres du joueur ne le prend pas");
});

/* ══ U — L'ÉCRAN ════════════════════════════════════════════════════ */
test("U1 — 🔤 UNE LISTE OÙ UN LIVRE MÊLE SES NOMS SE RANGE PAR NOM ; ⛔ sans livre, elle ne bouge pas", () => {
  const ids = ["fh:feat:en:zeal", "srd:feat:en:alert", "tome:feat:en:lantern-bearer"];
  I.connaitreLesLivresDeLaTable([]);
  assert.equal(I.rangesParNom(ids), ids);
  I.connaitreLesLivresDeLaTable([{ prefixes: ["tome"], nom: "Tome" }]);
  assert.deepEqual(I.rangesParNom(ids), ["srd:feat:en:alert", "tome:feat:en:lantern-bearer", "fh:feat:en:zeal"]);
  assert.deepEqual(I.rangesParNom(ids, (id) => (id.startsWith("fh") ? "A" : id)), ["fh:feat:en:zeal", "srd:feat:en:alert", "tome:feat:en:lantern-bearer"]);
});
test("U2 — 🪟 TOUCHER UN DON DU LIVRE demande SA ligne ; lue, la fenêtre dit ce qu'il exige et d'où il vient", () => {
  const id = "tome:feat:en:lantern-bearer", lignes = new Map(), lu = T.avecLesLignes({ query, flags: () => [] }, lignes);
  const avant = featInfo(lu, id);
  assert.deepEqual([avant.kind, avant.titre, avant.ligne.id, avant.ligne.livre], ["popup", "Lantern Bearer", id, "tome"]);
  lignes.set(id, DON);
  const apres = avant.ligne.relire();
  assert.equal(apres.ligne, undefined);
  assert.equal(apres.texte, "Prerequisite: Elf\n\nYour light reaches twice as far.\n\nTome");
  assert.equal(infoALire({ record: { data: { name: "x" } } }), null);
  assert.equal(avecSonLivre("srd:feat:en:alert", { prerequisite: "x" }, "Texte"), "Texte", "un record du SRD ne change pas d'un mot");
});
test("U3 — 🏷️ UN LIVRE SE CITE EN TROIS LETTRES, au Menu, dans la fenêtre d'un choix et dans son refus ; un livre sans code se dit par son nom", async () => {
  assert.equal(I.motCourtDeLaTable({ id: "phb-2024", name: "Player's Handbook (2024)" }), "PHB");
  assert.equal(I.motCourtDeLaTable({ id: "table.phb-2024", name: "Player's Handbook (2024)" }), "PHB");
  assert.equal(I.motCourtDeLaTable({ id: "tome", name: "Tome" }), "Tome");
  for (const [id, code] of [["dmg-2024", "DMG"], ["xgte", "XGE"], ["frhof", "HOF"], ["efota", "EFA"], ["exeb", "EXE"], ["valda-gunslinger", "GUN"]]) assert.equal(I.motCourtDeLaTable({ id, name: "Its full name" }), code);
  const { motDuRefus } = await import("../ui/builder/mot-du-choix.mjs");
  I.connaitreLesLivresDeLaTable([{ id: "frhof", prefixes: ["frhof"], nom: "Forgotten Realms: Heroes of Faerûn" }]);
  assert.match(avecSonLivre("frhof:feat:en:harper-agent", {}, "Its line."), /^Its line\.\n\nHOF$/);
  assert.match(motDuRefus("frhof:feat:en:harper-agent"), /^comes with HOF — /);
});
test("U4 — 🗑️ UN CHOIX DONT LE LIVRE EST REFERMÉ se nomme, et n'envoie pas à un interrupteur qui n'existe pas", async () => {
  const { motDuRefus } = await import("../ui/builder/mot-du-choix.mjs");
  I.connaitreLesLivresDeLaTable([{ prefixes: ["tome"], nom: "Tome" }]);
  assert.match(motDuRefus("tome:feat:en:lantern-bearer"), /^comes with Tome/);
  assert.doesNotMatch(motDuRefus("tome:feat:en:lantern-bearer"), /Layers/);
});

/* ══ D — LE DON D'ORIGINE ═══════════════════════════════════════════ */
test("D1 — 🐉 UNE MARQUE DU DRAGON PREND LA PLACE DU DON D'ORIGINE de l'arrière-plan", async () => {
  const engine = await moteur([AU_RAYON]), v = engine.layers.verbs;
  v.enable({ id: "table.tome" });
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "examples/personnage-fh-en-niveau1.fh-char.json"), "utf8"));
  const { projectDecisions } = await import("../src/build/decisions.mjs");
  const plan = [projectDecisions({ query: v.query, choices: doc.build.choices })].flat().flatMap((r) => (Array.isArray(r) ? r : r.decisions || r)).find((p) => p.path === "background.originFeat[0]");
  assert.ok(plan.options.includes("tome:feat:en:lantern-bearer") && plan.options.includes("tome:feat:en:mark-of-ink"));
  assert.ok(!plan.options.includes("tome:feat:en:great-reader"));
});

test("un personnage qui vient de naître suit la campagne d'aujourd'hui : le MJ ferme un livre, il se ferme", () => {
  const compte = { campagnes: [{ code: "C1", books: [{ id: "a" }] }], livres: [{ id: "a" }, { id: "c" }] };
  const ids = (naissance) => T.livresDUneNaissance(compte, naissance).map((l) => l.id);
  assert.deepEqual(ids({ campaign: "C1", books: [{ id: "a" }, { id: "b" }] }), ["a"]);
  assert.deepEqual(ids({ campaign: null, books: [{ id: "b" }, { id: "c" }] }), ["c"], "hors campagne : ce qu'il a choisi, tant que c'est ouvert");
  assert.deepEqual(ids({ campaign: "PARTIE", books: [{ id: "b" }] }), [], "la campagne n'existe plus");
});
