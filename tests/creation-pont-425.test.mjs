/* ══ LOT 425 — LA PREMIÈRE CLASSE ET LES CARACTÉRISTIQUES, DEPUIS LE MANAGE ═════════════════════════════════════
   ⚖️ Eric, 31/12 : *« Pouvoir changer la classe du lvl 1 serait bien aussi »* ; *« Serait bien de pouvoir retirer les dés
   si besoin : interface builder parfaite pour le refaire »*. Ce que ces gardes tiennent : rien de neuf n'arrive à une fiche
   qui ne l'a pas demandé ; changer de classe n'emporte que la classe ; chaque choix de la nouvelle se répond ; les dés
   rendent un geste et n'écrivent rien ; et l'écran est celui du builder, pas une copie. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";

globalThis.document = createTestDocument();
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const { creerLePontDeCreation, creerLePontDeLaPage } = await import("../ui/builder/creation-pont.mjs");
const { etatDesDes, gesteDesDes, avanceDesDes } = await import("../ui/builder/creation-des.mjs");
const { CHEMIN_TRAIT_TARDIF } = await import("../ui/builder/abilities-step.mjs");

const vrai = globalThis.fetch;
globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
  const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength), json: async () => JSON.parse(o.toString("utf8")) }; };
const { bootEngine } = await import("../ui/builder/engine.mjs");
const engine = await bootEngine({ root: ROOT });
globalThis.fetch = vrai;
const P = creerLePontDeCreation({ engine });
const FH = () => JSON.parse(lire("examples/personnage-fh-en-niveau1.fh-char.json"));
const TOUT = ["classe", "caracs"];
const hors = (doc, racine) => JSON.stringify(doc.build.choices.filter((c) => c.path !== racine && !c.path.startsWith(`${racine}.`) && !c.path.startsWith(`${racine}[`)));
const val = (doc, chemin) => (doc.build.choices.find((c) => c.path === chemin) || {}).value;
const SIX = { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 };

test("425 · la fiche en ligne ne reçoit rien de neuf : la classe et les caractéristiques se demandent", () => {
  const r = P.repond({ doc: FH() }), d = P.repond({ doc: FH(), avec: TOUT });
  assert.equal(r.vue.classe, undefined); assert.equal(r.vue.caracs, undefined);
  assert.ok(r.vue.lignes.every((l) => l.racine !== "class"));
  const { classe, caracs, ...reste } = d.vue;
  assert.deepEqual(reste, r.vue, "ce qui se disait déjà se dit pareil");
  assert.equal(classe.classes.length, 12); assert.equal(classe.reste, 0);
  assert.ok(classe.classes.every((c) => c.sous && c.x), "chaque classe dit ce qu'elle est");
  assert.ok(classe.lignes.length > 0 && classe.lignes.every((l) => l.racine === "class"));
  assert.deepEqual(caracs.scores.map((s) => s.id), ["str", "dex", "con", "int", "wis", "cha"]);
  for (const s of caracs.scores) { assert.equal(s.base, val(FH(), `abilities.${s.id}`)); assert.equal(s.base + s.hausse, s.score); }
});

test("425 · changer de classe n'emporte que la classe ; la même, touchée de nouveau, garde ses choix", () => {
  const doc = FH(), tenue = P.repond({ doc, avec: TOUT }).vue.classe.prise.id;
  const autre = tenue === "srd:class:en:cleric" ? "srd:class:en:wizard" : "srd:class:en:cleric";
  const r = P.repond({ doc, gestes: [{ quoi: "classe", id: autre }], avec: TOUT });
  assert.equal(r.mot, undefined);
  assert.equal(r.vue.classe.prise.id, autre);
  assert.deepEqual(r.doc.build.choices.filter((c) => /^class\b/.test(c.path)).map((c) => c.path), ["class"]);
  assert.equal(hors(r.doc, "class"), hors(doc, "class"));
  assert.ok(r.vue.classe.reste > 0);
  const meme = P.repond({ doc, gestes: [{ quoi: "classe", id: tenue }], avec: TOUT });
  assert.equal(JSON.stringify(meme.doc.build.choices), JSON.stringify(P.repond({ doc }).doc.build.choices));
  assert.ok(P.repond({ doc, gestes: [{ quoi: "classe", id: "srd:class:en:nobody" }], avec: TOUT }).mot);
});

test("425 · les douze classes se répondent jusqu'au bout, à Fate's Hand comme au SRD", () => {
  const srd = JSON.parse(lire("examples/" + fs.readdirSync(path.join(ROOT, "examples")).find((f) => /srd.*\.fh-char\.json$/.test(f))));
  for (const depart of [FH(), srd]) for (const { id, nom } of P.repond({ doc: depart, avec: TOUT }).vue.classe.classes) {
    let r = P.repond({ doc: P.repond({ doc: depart, gestes: [{ quoi: "classe", id }] }).doc, avec: TOUT });
    for (let tour = 0; tour < 60; tour += 1) {
      const due = r.vue.classe.lignes.find((l) => l.genre === "un" && l.etat !== "answered");
      if (!due) break;
      assert.ok(due.titre, `${nom} ${due.path} a un titre`);
      assert.ok(due.options.every((o) => o.nom && !/^[a-z-]+:/.test(o.nom)), `${nom} ${due.path} : des noms, pas des ids`);
      const suite = due.options.map((o) => P.repond({ doc: r.doc, gestes: [{ quoi: "pose", path: due.path, id: o.id }], avec: TOUT })).find((s) => !s.mot && s.vue.classe.lignes.find((l) => l.path === due.path && l.etat === "answered"));
      assert.ok(suite, `${nom} : « ${due.titre} » se répond`);
      r = suite;
    }
    assert.equal(r.vue.classe.lignes.filter((l) => l.genre === "un" && l.etat !== "answered").length, 0, nom);
    assert.deepEqual(r.vue.ailleurs, [], nom);
  }
});

test("425 · les six scores d'un geste ; un seul mauvais et rien ne bouge ; Late Bloomer suit les dés", () => {
  const doc = FH(), geste = (g) => P.repond({ doc, gestes: [{ quoi: "caracs", methode: "standard", valeurs: SIX, ...g }], avec: TOUT });
  const r = geste({ tardif: true });
  assert.equal(r.vue.caracs.methode, "standard"); assert.equal(r.vue.caracs.tardif, true);
  assert.deepEqual(Object.fromEntries(r.vue.caracs.scores.map((s) => [s.id, s.base])), SIX);
  assert.equal(val(r.doc, CHEMIN_TRAIT_TARDIF), true, "le chemin du trait est celui de l'écran des dés");
  assert.equal(P.repond({ doc: r.doc, gestes: [{ quoi: "caracs", methode: "free", valeurs: SIX }], avec: TOUT }).vue.caracs.tardif, false);
  const avant = JSON.stringify(P.repond({ doc }).doc.build.choices);
  for (const faux of [{ methode: "18s" }, { valeurs: { ...SIX, str: 19 } }, { valeurs: { ...SIX, cha: undefined } }, { valeurs: null }]) {
    const f = geste(faux);
    assert.ok(f.mot); assert.equal(JSON.stringify(f.doc.build.choices), avant);
  }
});

test("425 · un moteur qui redémarre ne relit pas ses couches, et monte la même pile ; une lecture ratée se retente", async () => {
  const lus = [], disque = globalThis.fetch, octets = new Map();
  let panne = true;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; lus.push(c); if (panne) throw new Error("hors ligne");
    if (!fs.existsSync(c)) return { ok: false, status: 404 };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) }; };
  try {
    await assert.rejects(bootEngine({ root: ROOT, octets }));
    await new Promise((r) => setImmediate(r));
    assert.equal(octets.size, 0); panne = false; lus.length = 0;
    const pile = (e) => JSON.stringify(e.layers.verbs.stack());
    const un = await bootEngine({ root: ROOT, octets }), couches = () => lus.filter((c) => /\/layers\//.test(c)).length, dabord = couches();
    const deux = await bootEngine({ root: ROOT, octets });
    assert.ok(dabord > 5); assert.equal(couches(), dabord, "rien de relu");
    assert.equal(pile(un), pile(engine)); assert.equal(pile(deux), pile(engine));
  } finally { globalThis.fetch = disque; }
});

test("430 · chaque lignée dit ce qu'elle donne, le Dragonborn aussi, à Fate's Hand comme au SRD", () => {
  for (const depart of [FH(), JSON.parse(lire("examples/personnage-srd-en-niveau1.fh-char.json"))]) {
    for (const { id, nom } of P.repond({ doc: depart }).vue.especes) {
      const l = P.repond({ doc: depart, gestes: [{ quoi: "espece", id }] }).vue.lignes.find((x) => x.path === "species.lineage[0]");
      if (!l) { assert.notEqual(nom, "Dragonborn"); continue; }
      for (const o of l.options) assert.ok(o.sous && !/\[\[|undefined/.test(o.sous), `${nom} · ${o.nom}`);
      if (nom === "Dragonborn") assert.equal(l.options.find((o) => o.id === "gold").sous, "Fire breath — Resistance to Fire.");
    }
  }
});

test("431 · le livre de la campagne s'offre à qui ne le déclare pas, et n'entre au document que s'il y prend quelque chose", async () => {
  const F = JSON.parse(lire("tests/fixture-artificier-campagne.json")), ART = "campaign-fh2:class:en:artificer", COUCHE = "table.campaign-fh2";
  const LIVRE = { id: "campaign-fh2", name: "Campaign book", version: "49", lines: Object.entries(F).map(([id, l]) => ({ id, kind: l.kind, name: l.name, line: "complete", origin: l.data.origin })) };
  const { avecLesLignes } = await import("../ui/builder/livres-de-la-table.mjs"), { livresAMonter } = await import("../ui/builder/creation-pont.mjs");
  const lignes = new Map(), disque = globalThis.fetch;
  const Q = creerLePontDeLaPage({ lignes, demarre: async (apportes) => { globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404 };
      const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) }; };
    try { return await bootEngine({ root: ROOT, livresDeLaTable: async () => livresAMonter([], apportes), completer: (v) => avecLesLignes(v, lignes) }); } finally { globalThis.fetch = disque; } } });
  const avec = ["classe"], ouverts = ["campaign-fh2"], livres = [LIVRE], couches = (d) => d.build.layers.map((c) => c.id), sansHeure = (d) => { const x = structuredClone(d); delete x.modified; if (x.resolved.derivation) delete x.resolved.derivation.at; return x; };
  for (const depart of [FH(), JSON.parse(lire("examples/personnage-srd-en-niveau1.fh-char.json"))]) {
    lignes.clear();   // la page garde les lignes lues : chaque départ redemande la sienne
    const avant = await Q.repond({ doc: depart, avec }), r = await Q.repond({ doc: depart, avec, livres, ouverts });
    assert.equal(avant.vue.classe.classes.length, 12); assert.equal(r.vue.classe.classes.length, 13);
    assert.ok(r.vue.especes.length > avant.vue.especes.length, "ses espèces aussi");
    assert.deepEqual(sansHeure(r.doc), sansHeure(avant.doc), "rien pris : le document est celui d'avant");
    assert.equal((await Q.repond({ doc: r.doc, avec })).refus, undefined, "et il se relit sans le livre");
    const monte = structuredClone(depart); monte.build.choices.push({ path: "levels.2.class", ref: { kind: "class", id: ART } });
    const rendu = await Q.repond({ doc: monte, avec, livres, ouverts, lignes: [{ id: ART, data: F[ART].data }] });
    assert.equal(rendu.refus, undefined); assert.ok(!couches(rendu.doc).includes(COUCHE), "une ligne de niveau est à la fiche : elle ne fait pas déclarer le livre");
    lignes.clear();
    const demande = await Q.repond({ doc: depart, avec, ouverts, gestes: [{ quoi: "classe", id: ART }] });
    assert.deepEqual(demande.manque, [{ id: ART, livre: "campaign-fh2" }]);
    const pris = await Q.repond({ doc: depart, avec, ouverts, gestes: [{ quoi: "classe", id: ART }], lignes: [{ id: ART, data: F[ART].data }] });
    assert.equal(pris.vue.classe.prise.id, ART); assert.ok(couches(pris.doc).includes(COUCHE));
    assert.deepEqual(couches(pris.doc), pris.doc.resolved.derivation.stack.map((c) => c.id));
    const relu = await Q.repond({ doc: pris.doc, avec });
    assert.equal(relu.refus, undefined); assert.equal(relu.vue.classe.prise.id, ART);
    assert.ok((await Q.pourLesDes({ doc: depart, ouverts })).document, "les dés s'ouvrent");
    const des = await Q.pourLesDes({ doc: depart }); await Q.repond({ doc: depart, avec, ouverts });
    assert.equal(val(des.poser(des.document, "abilities.str", 15), "abilities.str"), 15, "une question entre deux dés ne les casse pas");
  }
  assert.equal((await Q.repond({ doc: FH(), avec, ouverts: ["ailleurs"] })).refus, undefined, "un livre que la page n'a pas s'ignore");
});

/* ── L'ÉCRAN DES DÉS ─────────────────────────────────────────────────────────────────────────────────────────── */
const atelier = (doc = FH()) => P.pourLesDes({ doc });
const jouer = (etat, a, ...actions) => actions.reduce((e, action) => gesteDesDes(e, action, a.poser), etat);

test("425 · l'array : six poses, un échange, le bilan, et un seul geste que le pont accepte", () => {
  const doc = FH(), a = atelier(doc), fige = JSON.stringify(a.document);
  let e = jouer(etatDesDes(a.document, a), a, { kind: "abilityMethod", value: "standard" });
  assert.deepEqual(avanceDesDes(e), { etat: e }, "rien n'est posé : on n'avance pas");
  const dans = (key, i) => ({ kind: "assignAbilityRoll", key, rollIndex: i, value: e.lot.rolls[i].total });
  e = jouer(e, a, ...["str", "dex", "con", "int", "wis", "cha"].map(dans));
  e = jouer(e, a, dans("str", 5));                        // le 8 de Charisma va en Strength : les deux échangent
  e = avanceDesDes(e).etat;
  assert.equal(e.bilan, true); assert.equal(e.palier, 1);
  const { geste } = avanceDesDes(e);
  assert.deepEqual(geste, { quoi: "caracs", methode: "standard", valeurs: { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 }, tardif: false });
  assert.equal(JSON.stringify(a.document), fige, "le personnage reçu n'a pas bougé");
  assert.equal(P.repond({ doc, gestes: [geste], avec: TOUT }).mot, undefined);
});

test("425 · un dé repris retient la porte ; changer de méthode jette le lot, rouvrir la même le garde ; Cancel l'efface", () => {
  const a = atelier();
  let e = jouer(etatDesDes(a.document, a), a, { kind: "abilityMethod", value: "free" });
  e = jouer(e, a, ...["str", "dex", "con", "int", "wis", "cha"].map((key) => ({ kind: "abilityFreeDirect", key, value: 12 })));
  assert.ok(avanceDesDes(e).etat.bilan);
  const repris = jouer(e, a, { kind: "unassignAbilityRoll", key: "wis" });
  assert.equal(avanceDesDes(repris).etat.bilan, false);
  assert.equal(jouer({ ...e, palier: 1 }, a, { kind: "abilityMethod", value: "free" }).lot, e.lot);
  assert.equal(jouer(e, a, { kind: "abilityMethod", value: "fh3d6" }).lot, null);
  const rolls = [0, 1, 2, 3, 4, 5].map((index) => ({ index, total: 10 + index, dice: [], kept: true, ...(index === 5 ? { ajuste: "haut" } : {}) }));
  let d = jouer(etatDesDes(a.document, a), a, { kind: "abilityMethod", value: "fh3d6" }, { kind: "abilityLot", lot: { rolls, method: "fh3d6" } });
  d = jouer(d, a, { kind: "abilityPodium", rollIndex: 0, slotOf: 5, key: null });
  assert.deepEqual(d.lot.podium, [5, 1, 2, 3, 4, 0]);
  d = jouer(d, a, ...["str", "dex", "con", "int", "wis", "cha"].map((key, i) => ({ kind: "assignAbilityRoll", key, rollIndex: i, value: 10 + i })));
  assert.equal(avanceDesDes(avanceDesDes(d).etat).geste.tardif, true, "le plancher haut est intervenu : le trait suit");
  assert.equal(jouer(d, a, { kind: "abilityClear" }).lot, null);
});

test("425 · un personnage qu'on ne peut pas ouvrir le dit ; la page le passe au même moteur", async () => {
  assert.ok(P.pourLesDes({ doc: null }).raison);
  const page = creerLePontDeLaPage({ demarre: async () => engine });
  assert.equal((await page.pourLesDes({ doc: FH() })).document.id, FH().id);
});

test("425 · l'écran est celui du builder : il importe l'étape, prend ses feuilles dans index.html, et n'écrit nulle part", () => {
  const source = lire("ui/builder/creation-des.mjs").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(source, /import \{ renderAbilitiesStep,[^}]*\} from "\.\/abilities-step\.mjs/);
  assert.match(source, /fetch\(`\.\/index\.html\$\{versionQuery/);
  assert.doesNotMatch(source, /localStorage|indexedDB|\.ecrire\(|magasin|memoire|shell\.mjs|postMessage|\.style\b/);
  const page = lire("ui/builder/creation-pont.mjs");
  assert.doesNotMatch(page, /^import .*creation-des/m, "l'écran ne se charge qu'à la première ouverture : le Manage n'en paie rien");
});
