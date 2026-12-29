/* ══ LOT 415 — LA CRÉATION, POUR LE MANAGE DE LA FICHE (`ui/builder/creation-pont.mjs`) ═══════════════════════════
   ⚖️ Eric, 29/12 : *« On doit pouvoir changer la species dans modify »*. La fiche du site interroge une page du
   builder, sans écran ; ces gardes tiennent ce qu'elle promet : le moteur seul décide, rien n'est écrit, la pile du
   personnage est suivie (et recalée), un livre absent se refuse au lieu de se deviner. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const { creerLePontDeCreation, MOT_PAS_NE_ICI, MOT_LIVRE_AILLEURS } = await import("../ui/builder/creation-pont.mjs");

async function pont() {
  const vrai = globalThis.fetch;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const { bootEngine } = await import("../ui/builder/engine.mjs");
    return creerLePontDeCreation({ engine: await bootEngine({ root: ROOT }) });
  } finally { globalThis.fetch = vrai; }
}
const exemple = () => JSON.parse(lire("examples/personnage-fh-en-niveau1.fh-char.json"));
const P = await pont();
const ligne = (r, chemin) => r.vue.lignes.find((l) => l.path === chemin);
const horsEspece = (doc) => JSON.stringify(doc.build.choices.filter((c) => c.path !== "species" && !c.path.startsWith("species.")));

test("415 · l'exemple se lit : son espèce, les douze qui s'offrent, ses choix répondus", () => {
  const r = P.repond({ doc: exemple() });
  assert.equal(r.refus, undefined);
  assert.equal(r.vue.espece.nom, "Elf");
  assert.equal(r.vue.especes.length, 12);
  assert.deepEqual(r.vue.especes.map((e) => e.nom), [...r.vue.especes.map((e) => e.nom)].sort(), "les espèces arrivent dans l'ordre des noms");
  assert.ok(r.vue.especes.every((e) => e.sous.length > 0), "chacune dit ses traits");
  assert.equal(ligne(r, "species.lineage[0]").pris[0].nom, "High Elf");
  assert.equal(ligne(r, "species.lineage[0].ability[0]").pris[0].nom, "Intelligence");
  assert.equal(ligne(r, "species.skillBudget").genre, "bourse");
  assert.equal(r.vue.reste, 0);
});

test("415 · changer d'espèce emporte ce qui vivait sous l'ancienne, et rien d'autre", () => {
  const doc = exemple(), r = P.repond({ doc, gestes: [{ quoi: "espece", id: "srd:species:en:dwarf" }] });
  assert.equal(r.vue.espece.nom, "Dwarf");
  assert.equal(r.doc.resolved.identity.species, "Dwarf");
  assert.deepEqual(r.doc.build.choices.filter((c) => c.path.startsWith("species")).map((c) => c.path), ["species"]);
  assert.equal(horsEspece(r.doc), horsEspece(doc), "la classe, les caractéristiques, le sac : intacts");
  assert.equal(r.vue.reste, 0);
  assert.equal(doc.build.choices.find((c) => c.path === "species").ref.id, "srd:species:en:elf", "le document reçu n'est pas touché");
});

test("415 · ce que la nouvelle espèce demande arrive en lignes à répondre, et se répond", () => {
  let r = P.repond({ doc: exemple(), gestes: [{ quoi: "espece", id: "srd:species:en:human" }] });
  assert.deepEqual(r.vue.lignes.map((l) => [l.path, l.etat]), [["species.originFeat[0]", "pending"], ["species.size[0]", "pending"]]);
  assert.equal(r.vue.reste, 2);
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "species.originFeat[0]", id: "srd:feat:en:alert" }, { quoi: "pose", path: "species.size[0]", id: "medium" }] });
  assert.equal(r.vue.reste, 0);
  assert.deepEqual(r.doc.build.choices.find((c) => c.path === "species.originFeat[0]").ref, { kind: "feat", id: "srd:feat:en:alert" }, "un record se pose par `choose`");
  assert.equal(r.doc.build.choices.find((c) => c.path === "species.size[0]").value, "medium", "une valeur par `set`");
});

test("415 · au SRD seul aussi : la pile suit le document, et ce que l'espèce doit encore n'est pas compté « ailleurs »", () => {
  const srd = JSON.parse(lire("examples/personnage-srd-en-niveau1.fh-char.json"));
  let r = P.repond({ doc: srd });
  assert.equal(r.refus, undefined);
  assert.equal(r.vue.especes.length, 9, "les neuf espèces du SRD, sans celles de Fate's Hand");
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "espece", id: "srd:species:en:human" }] });
  assert.ok(r.vue.reste > 0);
  assert.deepEqual(r.vue.ailleurs, []);
  assert.equal(P.repond({ doc: exemple() }).vue.especes.length, 12, "et la pile revient à celle du personnage suivant");
});

test("415 · une lignée qui change emporte sa caractéristique ; une bourse dit ce qu'elle permet encore", () => {
  let r = P.repond({ doc: exemple(), gestes: [{ quoi: "pose", path: "species.lineage[0]", id: "drow" }] });
  assert.equal(ligne(r, "species.lineage[0]").pris[0].nom, "Drow");
  assert.equal(ligne(r, "species.lineage[0].ability[0]").etat, "pending");
  r = P.repond({ doc: exemple(), gestes: [{ quoi: "ote", path: "species.skillBudget.vigilance" }] });
  const b = ligne(r, "species.skillBudget"), ouverts = (id) => b.competences.find((c) => c.id === id).rangs.filter((x) => x.ouvert).map((x) => x.id);
  assert.deepEqual([b.pris, b.attendu, b.etat], [1, 2, "pending"]);
  assert.deepEqual(ouverts("vigilance"), ["novice"], "un point reste : Novice, pas plus");
  assert.deepEqual(ouverts("survival"), ["novice", "adept"], "celle qu'on tient peut monter d'un cran avec ce point");
});

test("415 · il ne touche qu'à l'espèce : un geste ailleurs se refuse d'un mot, le document ne bouge pas", () => {
  const doc = exemple(), r = P.repond({ doc, gestes: [{ quoi: "pose", path: "class", id: "srd:class:en:bard" }, { quoi: "invente" }] });
  assert.match(r.mot, /cannot be done here|Only the species/);
  assert.equal(JSON.stringify(r.doc.build.choices), JSON.stringify(doc.build.choices));
});

test("415 · un personnage sauvé avant une mise à jour se recale ; un livre absent se refuse ; une copie aussi", () => {
  const vieux = exemple(); vieux.build.layers[4] = { ...vieux.build.layers[4], hash: "0".repeat(64) };
  const r = P.repond({ doc: vieux });
  assert.equal(r.refus, undefined);
  assert.equal(JSON.stringify(r.doc.build.layers), JSON.stringify(exemple().build.layers), "la pile montée est adoptée");
  const table = exemple(); table.build.layers.splice(3, 0, { id: "table.tome", version: "1", hash: "1".repeat(64) });
  assert.equal(P.repond({ doc: table }).refus, MOT_LIVRE_AILLEURS);
  assert.equal(P.repond({ doc: { ...exemple(), fiche: {} } }).refus, MOT_PAS_NE_ICI);
  assert.equal(P.repond({ doc: null }).refus, MOT_PAS_NE_ICI);
});

test("415 · la page ne porte aucune version à elle : elle lit la carte et le <N> d'index.html ; le module n'écrit nulle part et ne parle qu'à sa propre origine", () => {
  const page = lire("ui/builder/creation-pont.html").replace(/<!--[\s\S]*?-->/g, " ");
  assert.deepEqual([...page.matchAll(/(?:src|href)\s*=/g)].length, 0, "aucune ligne `src`/`href` : rien que le garde des versions aurait à suivre");
  assert.doesNotMatch(page, /\?v=\d/, "aucun <N> en dur : un second décideur du graphe divergerait du premier");
  assert.match(page, /fetch\("\.\/index\.html"\)/);
  assert.match(page, /bloc\.type = "importmap"/);
  assert.match(page, /import\("\.\/creation-pont\.mjs\?v=" \+ version\[1\]\)/);
  /* ce que la page lit dans index.html s'y trouve bien, sous la forme qu'elle attend */
  const index = lire("ui/builder/index.html");
  assert.ok(/<script type="importmap">([\s\S]*?)<\/script>/.test(index) && /shell\.mjs\?v=(\d+)/.test(index));
  assert.doesNotThrow(() => JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(index)[1]));
  const source = lire("ui/builder/creation-pont.mjs").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(source, /\.ecrire\(|localStorage|\.sauver|fetch\(|appelerLeServeur/, "ni l'appareil, ni la campagne");
  assert.match(source, /e\.origin !== fenetre\.location\.origin/);
  assert.match(source, /postMessage\(\{[^}]*\}, fenetre\.location\.origin\)/);
});
