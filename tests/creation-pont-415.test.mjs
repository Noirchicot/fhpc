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
const { creerLePontDeCreation, creerLePontDeLaPage, livresAMonter, MOT_PAS_NE_ICI, MOT_LIVRE_AILLEURS, MOT_LIGNE_ABSENTE } = await import("../ui/builder/creation-pont.mjs");
const { avecLesLignes } = await import("../ui/builder/livres-de-la-table.mjs");

async function pont(lignes) {
  const vrai = globalThis.fetch;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
  try {
    const { bootEngine } = await import("../ui/builder/engine.mjs");
    return lignes ? creerLePontDeCreation({ engine: await bootEngine({ root: ROOT, completer: (verbs) => avecLesLignes(verbs, lignes) }), lignes })
      : creerLePontDeCreation({ engine: await bootEngine({ root: ROOT }) });
  } finally { globalThis.fetch = vrai; }
}
const exemple = () => JSON.parse(lire("examples/personnage-fh-en-niveau1.fh-char.json"));
const P = await pont();
const ligne = (r, chemin) => r.vue.lignes.find((l) => l.path === chemin);
const sousLa = (r, racine) => r.vue.lignes.filter((l) => l.racine === racine);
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
  assert.deepEqual(sousLa(r, "species").map((l) => [l.path, l.etat]), [["species.originFeat[0]", "pending"], ["species.size[0]", "pending"]]);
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

test("415 · l'Inheritance : trois points de boost comptés par le carnet, un don d'origine, deux langues", () => {
  let r = P.repond({ doc: exemple() });
  assert.deepEqual(sousLa(r, "background").map((l) => [l.path, l.genre, l.etat]), [["background.boost", "hausses", "answered"], ["background.languages[0]", "un", "answered"],
    ["background.languages[1]", "un", "answered"], ["background.originFeat[0]", "un", "answered"]]);
  assert.deepEqual(r.vue.fonds, [], "l'Inheritance est livrée, non choisie : aucune liste d'arrière-plans");
  const valeurs = (x) => Object.fromEntries(ligne(x, "background.boost").caracs.map((c) => [c.id, [c.valeur, c.ouverts.join("")]]));
  assert.deepEqual(valeurs(r).int, [2, "12"]); assert.deepEqual(valeurs(r).con, [1, "1"]); assert.deepEqual(valeurs(r).wis, [0, ""], "les trois points sont posés : rien d'autre ne s'ouvre");
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "ote", path: "background.boost.con" }] });
  assert.deepEqual([ligne(r, "background.boost").etat, ligne(r, "background.boost").reste, valeurs(r).wis], ["pending", 1, [0, "1"]]);
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "background.boost.wis", id: 1 }] });
  assert.equal(ligne(r, "background.boost").etat, "answered");
  assert.deepEqual(r.doc.build.choices.find((c) => c.path === "background.boost.wis"), { path: "background.boost.wis", value: 1 }, "une valeur comptée, sans étiquette");
  assert.equal(r.doc.resolved.abilities.wis.score, exemple().resolved.abilities.wis.score + 1, "et la fiche dérivée suit");
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "background.originFeat[0]", id: "srd:feat:en:magic-initiate" }] });
  assert.equal(ligne(r, "background.originFeat[0]").pris[0].nom, "Magic Initiate");
  assert.ok(sousLa(r, "background").some((l) => l.path.startsWith("background.originFeat[0].") && l.etat === "pending"), "ce que le don demande arrive en lignes");
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "background.originFeat[0]", id: "srd:feat:en:alert" }] });
  assert.ok(!r.doc.build.choices.some((c) => c.path.startsWith("background.originFeat[0].")), "et tombe avec lui");
});

test("415 · au SRD, l'arrière-plan se choisit : en changer rend ses boosts et ses langues", () => {
  let r = P.repond({ doc: JSON.parse(lire("examples/personnage-srd-en-niveau1.fh-char.json")) });
  assert.equal(r.vue.fonds.length, 4);
  assert.ok(r.vue.fonds.every((f) => f.sous.includes(" · ")), "chacun dit ses compétences, son outil, son don");
  const autre = r.vue.fonds.find((f) => f.id !== r.vue.fond.id);
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "fond", id: autre.id }] });
  assert.equal(r.vue.fond.id, autre.id);
  assert.equal(ligne(r, "background.boost").etat, "pending");
  assert.deepEqual(r.doc.build.choices.filter((c) => c.path.startsWith("background")).map((c) => c.path), ["background"]);
  assert.match(P.repond({ doc: exemple(), gestes: [{ quoi: "fond", id: "srd:background:en:soldier" }] }).mot || "", /./, "à Fate's Hand, un arrière-plan du SRD n'existe pas : refusé d'un mot");
});

test("415 · il ne touche qu'à l'espèce et à l'arrière-plan : un geste ailleurs se refuse d'un mot, le document ne bouge pas", () => {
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
  assert.doesNotMatch(source, /localStorage|\.sauver|fetch\(|appelerLeServeur/, "ni la campagne, ni une mémoire à côté de l'organe");
  /* ⭐ UNE SEULE ÉCRITURE, ET ELLE EST NOMMÉE (Eric, 30/12 : les niveaux quittent le builder) : `range`, le Save du Manage
     pour un personnage gardé sur cet appareil seul. Elle passe par l'organe (`stockage.ecrire`, révision exigée), dans
     `creerLeRangement` et nulle part ailleurs ; ses gardes sont dans creation-pont-range.test.mjs. */
  assert.deepEqual([...source.matchAll(/\.ecrire\(/g)].length, 1, "une seule écriture dans ce module");
  const rangement = source.slice(source.indexOf("export function creerLeRangement"), source.indexOf("export async function servirLaCreation"));
  assert.match(rangement, /stockage\.ecrire\(canonicalText\(/, "elle est dans le rangement, par l'organe, en texte canonique");
  assert.match(rangement, /revision: demande\.revision/, "sur la révision que la fiche a lue");
  assert.match(source, /e\.origin !== fenetre\.location\.origin/);
  assert.match(source, /postMessage\(\{[^}]*\}, fenetre\.location\.origin\)/);
  /* 🔴 WebKit ne dit pas toujours qui a posté (`e.source` vaut la fenêtre de la fiche hors d'un gestionnaire synchrone) :
     la page et la fiche se reconnaissent au jeton de l'adresse, que chaque message porte, la page de secours comprise */
  assert.doesNotMatch(source, /e\.source/, "`e.source` ne reconnaît personne sous WebKit");
  assert.match(source, /e\.data\.jeton !== jeton/);
  assert.match(source, /postMessage\(\{ fh: "creation", jeton, /);
  assert.match(page, /postMessage\(\{ fh: "creation", jeton: window\.location\.hash\.slice\(1\), /);
});

/* ══ LE SECOND APPAREIL — trouvé à l'essai avec le vrai serveur (29/12) : le livre de campagne se déclare dans tout
   personnage né au builder, et l'appareil où le builder ne l'a jamais ouvert ne l'a pas. La fiche apporte les noms des
   livres ouverts et les lignes prises ; le pont les monte pour la vie de la page, et n'écrit toujours nulle part. ═══ */
const TOME = { id: "tome", name: "Tome", version: "1", lines: [
  { id: "tome:feat:en:lantern-bearer", kind: "feat", name: "Lantern Bearer", line: "complete", category: "origin" },
  { id: "tome:spell:en:candle", kind: "spell", name: "Candle", line: "complete", level: 0, class_keys: ["Wizard"] }
] };
const DON = { name: "Lantern Bearer", category: "origin", description: "Your light reaches twice as far." };
const avecLeTome = () => { const d = exemple(); d.build.layers.push({ id: "table.tome", version: "1", hash: "1".repeat(64), name: "Tome" }); return d; };
/** Le pont d'une page, comme `servirLaCreation` le monte : `duRayon` = ce que l'appareil garde déjà. */
function page(duRayon = []) {
  const lignes = new Map(), demarrages = [];
  const demarre = async (apportes) => {
    demarrages.push(apportes.map((l) => l.id));
    const vrai = globalThis.fetch;
    globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
      const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
    try {
      const { bootEngine } = await import("../ui/builder/engine.mjs");
      return await bootEngine({ root: ROOT, livresDeLaTable: async () => livresAMonter(duRayon, apportes), completer: (verbs) => avecLesLignes(verbs, lignes) });
    } finally { globalThis.fetch = vrai; }
  };
  return { pont: creerLePontDeLaPage({ demarre, lignes }), demarrages };
}
const ordre = (doc) => doc.build.layers.map((c) => c.id);

test("415 · le second appareil : le livre de la table qui manque se nomme, la fiche l'apporte, le moteur redémarre avec lui À SA PLACE", async () => {
  const { pont: Q, demarrages } = page();
  let r = await Q.repond({ doc: avecLeTome() });
  assert.equal(r.refus, MOT_LIVRE_AILLEURS);
  assert.deepEqual(r.livres, ["tome"], "il dit lequel demander");
  r = await Q.repond({ doc: avecLeTome(), livres: [TOME] });
  assert.equal(r.refus, undefined);
  assert.deepEqual(demarrages, [[], ["tome"]], "un redémarrage, pas un montage tardif");
  const couche = r.doc.build.layers.find((c) => c.id === "table.tome");
  assert.ok(couche && couche.version === "1" && couche.hash !== "1".repeat(64), "la couche montée est adoptée, sous sa vraie empreinte");
  assert.equal(ordre(r.doc).indexOf("table.tome"), ordre(r.doc).indexOf("srfh-mecaniques-en") + 1, "sous Fate's Hand, juste au-dessus de srfh : la place que le builder lui donne");
  /* le premier appareil, où le builder tient ce livre à son rayon : le même document, couche pour couche (rien à recaler) */
  const premier = page(livresAMonter([], [TOME])), relu = await premier.pont.repond({ doc: r.doc });
  assert.equal(relu.refus, undefined);
  assert.equal(JSON.stringify(relu.doc.build.layers), JSON.stringify(r.doc.build.layers), "même ordre et mêmes empreintes sur les deux appareils");
  assert.deepEqual(premier.demarrages, [[]], "et là rien ne redémarre");
  const offert = ligne(r, "background.originFeat[0]").options.find((o) => o.nom === "Lantern Bearer");
  assert.ok(offert && offert.livre === "tome", "son don d'origine s'offre, et dit de quel livre il vient");
  assert.equal((await Q.repond({ doc: r.doc, livres: [TOME] })).refus, undefined, "apporté deux fois : rien ne casse");
  assert.deepEqual(demarrages, [[], ["tome"]], "ni ne redémarre");
  assert.ok(!ligne(await Q.repond({ doc: exemple() }), "background.originFeat[0]").options.some((o) => o.nom === "Lantern Bearer"), "un personnage qui ne déclare pas ce livre ne le voit pas");
  const duJoueur = exemple(); duJoueur.build.layers.push({ id: "phb-2024", version: "1", hash: "2".repeat(64), name: "PHB" });
  const non = await Q.repond({ doc: duJoueur });
  assert.equal(non.refus, MOT_LIVRE_AILLEURS);
  assert.equal(non.livres, undefined, "le livre du joueur ne se demande pas à la fiche");
  assert.equal((await Q.repond({ doc: avecLeTome(), livres: [{ id: "tome" }, null, "tome"] })).refus, undefined, "un livre mal dit s'ignore");
});

test("415 · une ligne prise et pas lue : rien n'est re-dérivé tant qu'elle manque ; la fiche l'apporte, le don se pose et garde sa source", async () => {
  const { pont: Q } = page();
  const base = (await Q.repond({ doc: avecLeTome(), livres: [TOME] })).doc, id = "tome:feat:en:lantern-bearer";
  const gestes = [{ quoi: "pose", path: "background.originFeat[0]", id }];
  let r = await Q.repond({ doc: base, gestes });
  assert.deepEqual(r.manque, [{ id, livre: "tome" }]);
  assert.equal(r.refus, MOT_LIGNE_ABSENTE);
  assert.equal(r.doc, undefined, "aucun document à moitié dérivé ne sort");
  assert.equal(r.vue, undefined);
  r = await Q.repond({ doc: base, gestes, lignes: [{ id, data: DON }, { id: 3 }, null] });
  assert.equal(r.refus, undefined);
  assert.equal(r.manque, undefined);
  const pris = ligne(r, "background.originFeat[0]").pris[0];
  assert.equal(pris.nom, "Lantern Bearer");
  assert.equal(pris.livre, "tome", "la ligne lue remplace `data` : la source se lit dans la couche, elle ne se perd pas");
  assert.ok(JSON.stringify(r.doc.resolved).includes("Lantern Bearer"), "la fiche de départ porte le don");
  assert.equal((await Q.repond({ doc: r.doc })).refus, undefined, "relu sans rien apporter : la page tient la ligne tant qu'elle vit");
  /* une ligne du livre de campagne nomme elle-même son origine : elle passe telle quelle */
  const origine = { code: "HOF", name: "Heroes of Faerûn", adapted: false };
  r = await Q.repond({ doc: r.doc, lignes: [{ id, data: { ...DON, origin: origine } }] });
  assert.deepEqual(ligne(r, "background.originFeat[0]").pris[0].origine, origine);
});

test("415 · au SRD, l'outil au choix de Soldier est une ligne : il reste dû tant qu'il n'est pas pris, puis se prend", () => {
  let r = P.repond({ doc: JSON.parse(lire("examples/personnage-srd-en-niveau1.fh-char.json")), gestes: [{ quoi: "fond", id: "srd:background:en:soldier" }] });
  const outil = ligne(r, "background.tool");
  assert.ok(outil, "une question sans places a sa ligne");
  assert.equal(outil.genre, "un");
  assert.equal(outil.titre, "Tool");
  assert.equal(outil.etat, "pending");
  assert.ok(outil.options.length >= 1 && outil.options.every((o) => o.nom));
  assert.ok(!ligne(r, "background.standardLanguages"), "un plan qui a des places ne fait pas de ligne à lui");
  r = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "background.tool", id: outil.options[0].id }] });
  assert.equal(r.mot, undefined);
  assert.equal(ligne(r, "background.tool").etat, "answered");
  assert.equal(ligne(r, "background.tool").pris[0].nom, outil.options[0].nom);
});

test("415 · le Hoddon porte l'id du Gnome : c'est la provenance qui le dit de la maison, pas son id", () => {
  const r = P.repond({ doc: exemple() }), de = (nom) => r.vue.especes.find((e) => e.nom === nom);
  assert.equal(de("Hoddon").id, "srd:species:en:gnome");
  assert.equal(de("Hoddon").maison, true);
  assert.equal(de("Araag").maison, true);
  assert.equal(de("Elf").maison, undefined, "une espèce du SRD que Fate's Hand complète sans la renommer reste du SRD");
  const dons = ligne(r, "background.originFeat[0]").options;
  assert.equal(dons.find((o) => /^fh:/.test(o.id)).maison, true);
  assert.equal(dons.find((o) => o.nom === "Alert").maison, undefined);
});

test("415 · la même langue deux fois : la place sœur ne l'offre pas ; forcé, le geste se refuse d'un mot et le personnage reste", () => {
  const r = P.repond({ doc: exemple() }), l0 = ligne(r, "background.languages[0]"), l1 = ligne(r, "background.languages[1]");
  assert.ok(!l1.options.some((o) => o.id === l0.pris[0].id), "ce que tient languages[0] ne s'offre pas à languages[1]");
  assert.ok(l1.options.some((o) => o.id === l1.pris[0].id), "ce qu'elle tient elle-même reste dans sa liste");
  const force = P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: "background.languages[1]", id: l0.pris[0].id }] });
  assert.equal(force.refus, undefined, "un geste refusé par le moteur n'est pas un personnage refusé");
  assert.match(force.mot || "", /cannot be made/);
  assert.equal(JSON.stringify(force.doc.build.choices), JSON.stringify(r.doc.build.choices), "rien n'a bougé");
  assert.equal(force.vue.reste, 0);
});

/* ── LOT 416 — LE TEXTE DE CHAQUE OPTION, POUR LE BOUTON « i » DE LA FICHE ──────────────────────────────────────────
   ⚖️ Eric, 29/12, 13:00 UTC : *« dans modif perso, il faut avoir une logique idem aux sorts, select et info. »*
   Le résumé (`sous`) reste court ; le texte entier (`x`) suit, lu là où le moteur le tient, sans rien y ajouter. */
test("416 · chaque espèce porte son texte : sa présentation, puis ses traits avec leurs mots", () => {
  const r = P.repond({ doc: exemple() });
  for (const e of r.vue.especes) {
    assert.ok(typeof e.x === "string" && e.x.length > e.sous.length, `${e.nom} a un texte plus long que son résumé`);
    for (const nom of e.sous.split(", ")) assert.ok(e.x.includes(`${nom}. `), `${e.nom} : le trait ${nom} y est dit`);
  }
  const nain = r.vue.especes.find((e) => e.nom === "Dwarf");
  assert.match(nain.x, /Dwarven Toughness\. Your Hit Point maximum increases by 1/);
});

test("416 · un don d'origine dont le résumé est coupé porte son texte entier, les autres n'en portent pas un second", () => {
  const r = P.repond({ doc: exemple(), gestes: [{ quoi: "espece", id: r0Humain() }] });
  const dons = ligne(r, "species.originFeat[0]").options;
  assert.ok(dons.length > 3);
  for (const o of dons) {
    if (o.x !== undefined) { assert.ok(o.x.length > o.sous.length, `${o.nom} : le texte entier est plus long`); assert.ok(o.x.startsWith(o.sous.replace(/…$/, "").slice(0, 60)), `${o.nom} : c'est bien le même texte`); }
    else assert.ok(o.sous.length <= 220, `${o.nom} : son résumé est déjà tout son texte`);
  }
  assert.ok(dons.some((o) => o.x !== undefined), "au moins un don est assez long pour porter son texte");
});
function r0Humain() { return P.repond({ doc: exemple() }).vue.especes.find((e) => e.nom === "Human").id; }

