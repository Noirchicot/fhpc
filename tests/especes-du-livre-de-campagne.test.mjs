/* 🧬 UNE ESPÈCE DU LIVRE DE CAMPAGNE, DANS LE BUILDER ET DANS SON PONT ═══════════════════════════════════════
   ⚖️ Eric, 29/12 : *« Le firbolg existe ou ? Je le crée pour le mettre dans le livre de campagne ? Idem pour Shadar-kai »*.
   Ce fichier garde : une espèce dont la ligne n'est qu'un NOM se propose ; prise avec sa ligne, elle donne ses traits, ses
   compteurs, sa vision et sa Base de Destinée, comme une espèce de la maison. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";
globalThis.document = createTestDocument();
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = await import("../ui/builder/livres-de-la-table.mjs");
const { creerLePontDeCreation } = await import("../ui/builder/creation-pont.mjs");
const ESPECES = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/fixture-especes-campagne.json"), "utf8"));
const LIVRE = { id: "campaign-fh2", name: "Campaign book", version: "46", lines: Object.entries(ESPECES).map(([id, l]) => ({ id, kind: l.kind, name: l.name, line: "complete", origin: l.data.origin })) };
const AU_RAYON = { id: "table.campaign-fh2", nom: LIVRE.name, version: LIVRE.version, prefixes: ["campaign-fh2"], octets: T.octetsDuLivre(LIVRE) };
const FIRBOLG = "campaign-fh2:species:en:firbolg", SHADAR = "campaign-fh2:species:en:shadar-kai";

async function pont(exemple) {
  const vrai = globalThis.fetch, lignes = new Map();
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const { bootEngine } = await import("../ui/builder/engine.mjs");
    const engine = await bootEngine({ root: ROOT, livresDeLaTable: async () => [AU_RAYON], completer: (verbs) => T.avecLesLignes(verbs, lignes) });
    engine.layers.verbs.enable({ id: AU_RAYON.id });
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "examples", exemple), "utf8"));
    const pile = engine.layers.verbs.stack().filter((c) => c.enabled && (doc.build.layers.some((l) => l.id === c.id) || c.id === AU_RAYON.id));
    doc.build.layers = pile.map((c) => ({ id: c.id, version: c.version, hash: c.hash }));
    return { P: creerLePontDeCreation({ engine, lignes }), doc };
  } finally { globalThis.fetch = vrai; }
}
const prend = async (exemple, id) => { const { P, doc } = await pont(exemple); return { P, doc, r: P.repond({ doc, gestes: [{ quoi: "espece", id }], lignes: [{ id, data: ESPECES[id].data }] }) }; };

test("E1 — elle se propose par son nom, et la ligne manquante se demande avant tout calcul", async () => {
  const { P, doc } = await pont("personnage-fh-en-niveau1.fh-char.json");
  const noms = P.repond({ doc }).vue.especes.map((e) => e.nom);
  assert.ok(noms.includes("Firbolg") && noms.includes("Shadar-kai"), noms.join(", "));
  assert.deepEqual(P.repond({ doc, gestes: [{ quoi: "espece", id: FIRBOLG }] }).manque, [{ id: FIRBOLG, livre: "campaign-fh2" }]);
});
test("E2 — le Firbolg pris : cinq traits, trois compteurs, Base de Destinée 2, rien à choisir", async () => {
  const { r } = await prend("personnage-fh-en-niveau1.fh-char.json", FIRBOLG), v = r.doc.resolved;
  assert.equal(r.mot, undefined);
  assert.equal(v.identity.species, "Firbolg");
  assert.equal(v.traits.filter((t) => t.source === "Firbolg").length, 5);
  assert.deepEqual(v.resources.filter((x) => /firbolg|hidden/.test(x.id)).map((x) => [x.id, x.max, x.recharge]), [["firbolg-magic-detect-magic", 1, "long"], ["firbolg-magic-disguise-self", 1, "long"], ["hidden-step", 2, "long"]]);
  assert.equal(r.vue.lignes.filter((l) => l.racine === "species").length, 0);
  const sien = r.vue.especes.find((e) => e.id === FIRBOLG);
  assert.equal(sien.origine.code, "MPM");
  assert.match(sien.x, /Hidden Step\. As a Bonus Action/);
});
test("E3 — le Shadar-kai pris : vision à 120 pieds, ses 2 points de compétence à placer, sa téléportation comptée", async () => {
  const { r } = await prend("personnage-fh-en-niveau1.fh-char.json", SHADAR), v = r.doc.resolved;
  assert.equal(v.identity.species, "Shadar-kai");
  assert.match(JSON.stringify(v.senses), /120/);
  assert.deepEqual(r.vue.lignes.filter((l) => l.racine === "species").map((l) => [l.path, l.attendu]), [["species.skillBudget", 2]]);
  assert.ok(v.resources.some((x) => x.id === "blessing-of-the-raven-queen" && x.max === 2));
});
test("E4 — au SRD, les deux se prennent aussi, sans une faute", async () => {
  for (const id of [FIRBOLG, SHADAR]) {
    const { r } = await prend("personnage-srd-en-niveau1.fh-char.json", id);
    assert.equal(r.refus, undefined, r.refus); assert.equal(r.mot, undefined);
    assert.equal(r.doc.resolved.identity.species, ESPECES[id].name);
  }
});
