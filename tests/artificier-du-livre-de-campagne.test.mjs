/* 🛠️ UNE CLASSE DU LIVRE DE CAMPAGNE, DANS LE BUILDER ══════════════════════════════════════════════════════════
   ⚖️ Eric, 2026-12-30 : *« manque artificier, uniquement si Eberron, mets-le dans le campaign book »*, puis *« Et le forgelier je
   le veux »*. Le serveur ne donne la ligne que si la campagne ouvre EFA ; ce fichier garde ce que le builder en fait : la classe se
   propose par son nom, sa ligne apporte sa table et sa liste de sorts, et ses nombres de Fate's Hand n'entrent qu'à Fate's Hand. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";
globalThis.document = createTestDocument();
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await import("../ui/builder/livres-de-la-table.mjs");
const { bootEngine } = await import("../ui/builder/engine.mjs");
const LIGNES = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/fixture-artificier-campagne.json"), "utf8"));
/* 🛠️ Et une classe que le DM écrit à la main sur le site (Eric, 2026-12-30 : *« Pouvoir enrichir livre de campagne à la main »*) : le builder la lit de même. */
Object.assign(LIGNES, JSON.parse(fs.readFileSync(path.join(ROOT, "tests/fixture-classe-ecrite-a-la-main.json"), "utf8")));
const LIVRE = { id: "campaign-fh2", name: "Campaign book", version: "49+efota", lines: Object.entries(LIGNES).map(([id, l]) => ({ id, kind: l.kind, name: l.name, line: "complete", origin: l.data.origin })) };
const ARTIFICER = "campaign-fh2:class:en:artificer", WARDEN = "campaign-fh2:class:en:warden", AASIMAR = "campaign-fh2:species:en:aasimar", FORGELIER = "campaign-fh2:species:en:warforged";
const FH = "personnage-fh-en-niveau1.fh-char.json", SRD = "personnage-srd-en-niveau1.fh-char.json";

async function table(exemple, tenues = Object.keys(LIGNES)) {
  const vrai = globalThis.fetch, lignes = new Map(tenues.map((id) => [id, LIGNES[id].data]));
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const engine = await bootEngine({ root: ROOT, livresDeLaTable: async () => [{ id: "table.campaign-fh2", nom: LIVRE.name, version: LIVRE.version, prefixes: ["campaign-fh2"], octets: T.octetsDuLivre(LIVRE) }], completer: (verbs) => T.avecLesLignes(verbs, lignes) });
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "examples", exemple), "utf8")), V = engine.layers.verbs;
    for (const c of [...V.stack()].reverse()) { const voulu = c.id === "table.campaign-fh2" || doc.build.layers.some((l) => l.id === c.id); if (voulu !== c.enabled) V[voulu ? "enable" : "disable"]({ id: c.id }); }
    doc.build.layers = V.stack().filter((c) => c.enabled).map((c) => ({ id: c.id, version: c.version, hash: c.hash }));
    return { V, doc, joue: (choix, espece = FORGELIER, classe = ARTIFICER) => { const d = structuredClone(doc);
      d.build.choices = [...d.build.choices.filter((c) => !/^(class|species|gear)\b/.test(c.path)), { path: "class", ref: { kind: "class", id: classe } }, { path: "species", ref: { kind: "species", id: espece } }, ...choix];
      d.build.overrides = [];
      return engine.build.verbs.rebuild({ document: d }); } };
  } finally { globalThis.fetch = vrai; }
}
const sort = (path, nom) => ({ path, ref: { kind: "spell", id: `srd:spell:en:${nom}` } });
const SORTS = [sort("class.cantrips[0]", "light"), sort("class.cantrips[1]", "acid-splash"), sort("class.prepared[0]", "cure-wounds"), sort("class.prepared[1]", "grease")];

const plan = (r, chemin) => r.decisions.find((d) => d.path === chemin);

test("A1 — sans sa ligne, l'Artificier n'est qu'un nom qui se propose ; un livre fermé (rien reçu) ne montre rien", async () => {
  const { V } = await table(FH, []), vue = V.query({ kind: "class", id: ARTIFICER });
  assert.equal(V.query({ kind: "class" }).length, 14); assert.equal(vue.record.name, "Artificer"); assert.equal(vue.record.data.ligne, "campaign-fh2"); assert.equal(vue.record.data.fiche_stats, undefined);
  assert.ok(V.query({ kind: "spell" }).every((v) => !(v.record.data.classes || []).includes("Artificer")));
  assert.deepEqual(T.lignesAPrendre({ build: { choices: [{ path: "class", ref: { kind: "class", id: ARTIFICER } }] } }, V.query), [{ id: ARTIFICER, livre: "campaign-fh2" }]);
  assert.equal(T.octetsDuLivre({ ...LIVRE, lines: [] }), null);
});
test("A2 — à Fate's Hand : ses sorts à choisir, 2 points sur sa liste (Delve avec Vigilance), 10 libres et 3 d'outils, ses compteurs", async () => {
  const { V, joue } = await table(FH), r = joue(SORTS), v = r.resolved, data = V.query({ kind: "class", id: ARTIFICER }).record.data;
  for (const [chemin, combien] of [["class.cantrips", 2], ["class.prepared", 2], ["class.skillBudget", 2]]) assert.equal(plan(r, chemin).expected, combien, chemin);
  assert.deepEqual(r.decisions.filter((d) => /^class/.test(d.path) && d.lock), []);
  assert.ok(plan(r, "class.prepared").options.every((id) => LIGNES[ARTIFICER].data.spell_list.includes(V.query({ kind: "spell", id }).record.name)));
  assert.ok(["fh:skill:en:delve", "srd:skill:en:perception"].every((id) => data.skill_choice.from.includes(id)));
  assert.equal(plan(r, "class.skills"), undefined, "la bourse remplace le choix du SRD");
  assert.deepEqual([data.fh_skill_pool.free_point_pool, data.fh_skill_pool.bound_skill_points, data.fh_skill_pool.bound_tool_points], [10, 2, 3]);
  assert.deepEqual(v.stats.find((x) => x.id === "fh:skill-points").breakdown.map((l) => l.value), [10, 3], "la classe, puis le Forgelier");
  assert.deepEqual([v.spellcasting.ability, v.spellcasting.slots["1"].max, v.spellcasting.spells.length], ["int", 2, 4]);
  assert.deepEqual([v.saves.con.proficient, v.saves.int.proficient, v.saves.wis.proficient], [true, true, false]);
  assert.deepEqual(v.resources.filter((x) => x.id !== "hit-point-dice").map((x) => x.id), ["tinker-s-magic"], "Flash of Genius attend le niveau 7");
  assert.ok(data.blurb.text && data.lore.text && data.fiche_stats.every((s) => s.value.length <= 14));
});
test("A3 — au SRD : le choix de deux compétences et d'un outil d'artisan, aucun nombre de Fate's Hand", async () => {
  const { V, joue } = await table(SRD), r = joue(SORTS), data = V.query({ kind: "class", id: ARTIFICER }).record.data;
  assert.deepEqual([plan(r, "class.skills").expected, plan(r, "class.skills").options.length, plan(r, "class.skillBudget")], [2, 7, undefined]);
  assert.equal(plan(r, "class.tool").options.length, 16);
  assert.deepEqual([data.fh, data.fh_skill_pool, data.fiche_stats], [undefined, undefined, undefined]);
  assert.deepEqual(r.resolved.tools.map((t) => t.name).filter((n) => /Thieves|Tinker/.test(n)).length, 2);
});
test("A4 — le Forgelier : +1 à la CA, sa taille à choisir ; l'Aasimar : sa révélation attend le niveau 3", async () => {
  const { joue } = await table(FH), f = joue([]), a = joue([], AASIMAR);
  assert.equal(f.resolved.ac, a.resolved.ac + 1);
  for (const r of [f, a]) assert.deepEqual(plan(r, "species.size").options, ["medium", "small"]);
  assert.deepEqual(a.resolved.traits.filter((t) => t.source === "Aasimar").map((t) => t.name), ["Celestial Resistance", "Darkvision", "Healing Hands", "Light Bearer"]);
  assert.deepEqual(a.resolved.resources.filter((x) => /healing|celestial/.test(x.id)).map((x) => x.id), ["healing-hands"]);
});
test("A5 — les douze autres classes et leurs sorts se lisent exactement comme avant", async () => {
  const { V } = await table(FH), { V: nu } = await table(FH, []);
  for (const id of nu.query({ kind: "class" }).map((v) => v.id).filter((id) => ![ARTIFICER, WARDEN].includes(id))) assert.deepEqual(V.query({ kind: "class", id }), nu.query({ kind: "class", id }));
  const sans = (l) => l.map((v) => [v.id, (v.record.data.classes || []).filter((c) => !["Artificer", "Warden"].includes(c))]);
  assert.deepEqual(sans(V.query({ kind: "spell" })), sans(nu.query({ kind: "spell" })));
});
test("A6 — une classe écrite à la main : ses sorts, ses points, son dé, son compteur, et aucun mot pour des sous-classes qu'elle n'a pas", async () => {
  const { V, joue } = await table(FH), r = joue([], AASIMAR, WARDEN), v = r.resolved, data = V.query({ kind: "class", id: WARDEN }).record.data;
  assert.deepEqual(r.decisions.filter((d) => /^class/.test(d.path) && d.lock), []);
  assert.deepEqual([plan(r, "class.prepared").expected, plan(r, "class.cantrips"), plan(r, "class.skillBudget").expected], [2, undefined, 2]);
  assert.deepEqual([v.spellcasting.ability, v.spellcasting.slots["1"].max, v.saves.str.proficient, v.saves.wis.proficient], ["wis", 2, true, true]);
  assert.ok(v.resources.some((x) => x.id === "green-oath")); assert.ok(data.blurb.text); assert.equal(data.fiche_infos, undefined);
});
test("A7 — un nom dans deux livres : la chaîne montre celui de la campagne, sauf si l'autre est déjà pris", async () => {
  const { sansDoublons } = await import("../ui/builder/catalogue.mjs"), PHB = "xphb:species:en:aasimar", ELFE = "srd:species:en:elf";
  assert.deepEqual(sansDoublons([PHB, ELFE, AASIMAR], [ELFE]), [ELFE, AASIMAR]); assert.deepEqual(sansDoublons([PHB, ELFE, AASIMAR], [PHB]), [PHB, ELFE, AASIMAR]); assert.deepEqual(sansDoublons([PHB, ELFE], []), [PHB, ELFE]);
});
