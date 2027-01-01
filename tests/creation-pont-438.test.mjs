/* ══ LOT 438 — UN PERSONNAGE ENTIER DEPUIS LE MANAGE : LA NAISSANCE, LES POINTS LIBRES, L'ÉQUIPEMENT DE DÉPART ═════════
   ⚖️ Eric, 1/1/2027 : *« Je devrais théoriquement être capable de créer un perso avec l’expert (Modify) à partir du lvl 1 »*.
   Ce que ces gardes tiennent : rien de neuf n'arrive à une fiche qui ne l'a pas demandé ; les choix se font dans n'importe quel
   ordre ; ce qui s'annonce ouvert se prend ; et le kit posé est celui du builder, repris seulement quand il est intact. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";

globalThis.document = createTestDocument();
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const { creerLePontDeLaPage, livresAMonter, MOT_SANS_CLASSE } = await import("../ui/builder/creation-pont.mjs");
const { butinDuDepart, appliquerLeButin } = await import("../ui/builder/equipment-step.mjs");
const { avecLesLignes } = await import("../ui/builder/livres-de-la-table.mjs");
const { bootEngine } = await import("../ui/builder/engine.mjs");
let moteur = null;
const monte = (lignes = new Map()) => creerLePontDeLaPage({ lignes, schema: async () => JSON.parse(lire("schemas/fh-char.schema.json")), demarre: async (apportes) => {
  const disque = globalThis.fetch;
  globalThis.fetch = async (url) => { const c = String(url).split("?")[0]; if (!fs.existsSync(c)) return { ok: false, status: 404 };
    const o = fs.readFileSync(c); return { ok: true, status: 200, arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) }; };
  try { moteur = await bootEngine({ root: ROOT, livresDeLaTable: async () => livresAMonter([], apportes, lignes), completer: (v) => avecLesLignes(v, lignes) }); return moteur; } finally { globalThis.fetch = disque; } } });
const P = monte(), avec = ["classe", "caracs", "points", "depart", "inacheve"];
const dit = (m) => P.repond({ avec, ...m });
const fait = async (doc, ...gestes) => { const r = await dit({ doc, gestes }); assert.equal(r.mot, undefined, JSON.stringify(gestes)); assert.ok(r.doc, r.refus); return r; };
const SIX = { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 }, CARACS = { quoi: "caracs", methode: "standard", valeurs: SIX };
const BARDE = { quoi: "classe", id: "srd:class:en:bard" }, GUERRIER = { quoi: "classe", id: "srd:class:en:fighter" };
const naitre = async (regles = "fh", plus = {}) => (await dit({ neuf: { nom: "Zed", regles, livres: [], campagne: "Table", ...plus } }));
const sac = (doc) => doc.build.choices.filter((c) => /^(gear|currency|backpack|depart)/.test(c.path)).map((c) => [c.path, c.ref ? c.ref.id : c.value]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
const ligne = (r, racine) => r.vue.depart.lignes.find((l) => l.racine === racine);

test("438 · la fiche en ligne ne reçoit rien de neuf, et un personnage sans classe lui est toujours refusé", async () => {
  const doc = JSON.parse(lire("examples/personnage-fh-en-niveau1.fh-char.json")), r = await P.repond({ doc, avec: ["classe", "caracs"] });
  for (const mot of ["points", "depart", "inacheve"]) assert.equal(r.vue[mot], undefined);
  const { points, depart, inacheve, ...reste } = (await dit({ doc })).vue;
  assert.deepEqual(reste, r.vue, "ce qui se disait déjà se dit pareil"); assert.deepEqual(inacheve, []); assert.ok(points && depart);
  assert.equal((await P.repond({ doc: (await naitre()).doc, avec: ["classe"] })).refus, MOT_SANS_CLASSE);
});

test("438 · un personnage naît, sous ses règles, et dit tout ce qui lui manque", async () => {
  const fh = await naitre("fh"), srd = await naitre("srd", { nom: "  " });
  assert.equal(fh.doc.name, "Zed"); assert.equal(fh.doc.campaign, "Table"); assert.equal(srd.doc.name, "Name character");
  assert.notEqual(fh.doc.id, srd.doc.id); assert.equal(fh.doc.resolved, undefined);
  for (const [r, f] of [[fh, "examples/personnage-fh-en-niveau1.fh-char.json"], [srd, "examples/personnage-srd-en-niveau1.fh-char.json"]]) assert.deepEqual(r.doc.build.layers.map((c) => c.id), JSON.parse(lire(f)).build.layers.map((c) => c.id));
  assert.deepEqual(fh.vue.inacheve, ["espece", "classe", "caracs"]); assert.deepEqual(srd.vue.inacheve, ["espece", "fond", "classe", "caracs"]);
  assert.deepEqual(fh.vue.ailleurs, []); assert.equal(fh.vue.points, null); assert.ok(fh.vue.especes.length && fh.vue.classe.classes.length === 12);
  assert.match((await dit({ doc: fh.doc, gestes: [{ quoi: "point", id: "athletics", rang: "novice" }] })).mot, /class first/);
  assert.match((await dit({ doc: fh.doc, gestes: [{ quoi: "depart", racine: "class", id: "A" }] })).mot, /class first/);
});

test("438 · dans n'importe quel ordre, un geste à la fois, le même personnage", async () => {
  for (const regles of ["fh", "srd"]) {
    const ne = await naitre(regles), gestes = [{ quoi: "espece", id: ne.vue.especes[0].id }, BARDE, CARACS, ...(regles === "srd" ? [{ quoi: "fond", id: ne.vue.fonds[0].id }] : [])];
    const ordres = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => ordres([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
    const faits = new Set();
    for (const ordre of ordres(gestes)) { let doc = ne.doc, r; for (const g of ordre) { r = await fait(doc, g); doc = r.doc; } assert.deepEqual(r.vue.inacheve, []); assert.ok(doc.resolved);
      faits.add(JSON.stringify(doc.build.choices.map((c) => [c.path, c.ref ? c.ref.id : c.value]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))); }
    assert.equal(faits.size, 1, regles);
  }
});

test("438 · les points libres : pris, rendus, jamais au-delà, jamais sous le droit ; sans scores comme avec", async () => {
  let r = await fait((await naitre()).doc, BARDE);
  const de = (id) => r.vue.points.lignes.find((l) => l.id === id), plein = r.vue.points.attendu;
  assert.ok(plein > 0); assert.equal(r.vue.points.reste, plein);
  assert.deepEqual((await fait(r.doc, CARACS)).vue.points, r.vue.points, "les scores d'attente ne changent rien aux points");
  r = await fait(r.doc, { quoi: "point", id: "athletics", rang: "novice" }); const un = r.vue.points.pris; assert.ok(un > 0); assert.equal(de("athletics").rang, "novice");
  assert.ok(!r.doc.build.choices.some((c) => /^abilities/.test(c.path)), "aucun score d'attente ne sort de l'essai");
  r = await fait(r.doc, { quoi: "point", id: "athletics", rang: null }); assert.equal(r.vue.points.pris, 0); assert.equal(de("athletics").ecrit, false);
  assert.match((await dit({ doc: r.doc, gestes: [{ quoi: "point", id: "athletics", rang: "expert" }] })).mot, /Expertise unlocks/);
  for (let k = 0; k < 40; k += 1) { const l = r.vue.points.lignes.find((x) => x.genre !== "training" && !x.rang && x.rangs.some((y) => y.ouvert)); if (!l) break; r = await fait(r.doc, { quoi: "point", id: l.id, rang: l.rangs.filter((y) => y.ouvert).pop().id }); }
  assert.equal(r.vue.points.reste, 0); assert.match((await dit({ doc: r.doc, gestes: [{ quoi: "point", id: r.vue.points.lignes.find((l) => l.genre === "tool" && !l.rang).id, rang: "novice" }] })).mot, /Not enough/);
  const bourse = r.vue.classe.lignes.find((l) => l.genre === "bourse"), lie = bourse && bourse.competences.find((c) => c.rangs.some((y) => y.ouvert));
  if (lie) { r = await fait(r.doc, { quoi: "pose", path: `${bourse.path}.${lie.id}`, id: "novice" }); if (!de(lie.id).ecrit) { assert.equal(de(lie.id).droit, "novice"); assert.equal(de(lie.id).rangs[0].ouvert, true); } }
  const t = r.vue.points.lignes.find((l) => l.genre === "training" && !l.droit); assert.match(t.mot, /Unlocks at level/); assert.equal(t.rangs[0].ouvert, false);
  assert.equal((await fait((await naitre("srd")).doc, BARDE)).vue.points, null);
});

test("438 · demandé ligne à ligne, chaque rang répond ce que la vue annonce", async () => {
  let r = await fait((await naitre()).doc, { quoi: "classe", id: "srd:class:en:rogue" }, CARACS);
  for (const [id, rang] of [["athletics", "adept"], ["stealth", "novice"], ["herbalism-kit", "novice"]]) r = await fait(r.doc, { quoi: "point", id, rang });
  for (const l of r.vue.points.lignes) for (const x of l.rangs) { if (x.id === l.rang || (l.genre === "training" && l.droit)) continue;
    assert.equal(!(await dit({ doc: r.doc, avec: ["inacheve"], gestes: [{ quoi: "point", id: l.id, rang: x.id }] })).mot, x.ouvert, `${l.id} ${x.id}`); }
});

test("438 · l'équipement de départ est celui du builder, pour chaque classe et chaque option", async () => {
  for (const regles of ["fh", "srd"]) { const ne = await naitre(regles), base = regles === "srd" ? (await fait(ne.doc, { quoi: "fond", id: ne.vue.fonds[0].id })).doc : ne.doc;
    for (const { id } of ne.vue.classe.classes) { const r = await fait(base, { quoi: "classe", id }, CARACS);
      for (const o of ligne(r, "class").options) {
        let pris = await fait(r.doc, { quoi: "depart", racine: "class", id: o.id });
        assert.equal(ligne(pris, "class").pris, o.id);
        const reponses = { class: o.id };
        if (regles === "srd") { reponses.background = "A"; pris = await fait(pris.doc, { quoi: "depart", racine: "background", id: "A" }); }
        const q = moteur.layers.verbs.query, butin = butinDuDepart({ query: q, document: r.doc, reponses });
        assert.deepEqual(sac(pris.doc), sac(appliquerLeButin({ document: r.doc, verbs: moteur.build.verbs, query: q, butin })), `${id} ${o.id}`);
        assert.ok(o.sous && o.nom);
      } } }
});

test("438 · changer d'avis reprend le kit intact : un autre choix, une autre classe, un outil pris après ; un sac touché reste", async () => {
  const nu = await fait((await naitre()).doc, BARDE, CARACS), A = { quoi: "depart", racine: "class", id: "A" }, B = { ...A, id: "B" };
  const a = await fait(nu.doc, A);
  assert.deepEqual(sac((await fait(a.doc, B)).doc), sac((await fait(nu.doc, B)).doc)); assert.deepEqual(sac((await fait(a.doc, { ...A, id: null })).doc), sac(nu.doc));
  const g = await fait(a.doc, GUERRIER); assert.deepEqual(sac(g.doc), sac(nu.doc)); assert.equal(ligne(g, "class").pris, null); assert.equal(g.vue.depart.reste, 1);
  const outils = a.vue.points.lignes.filter((l) => /^instrument/.test(l.id)), un = { quoi: "point", id: outils[0].id, rang: "novice" }, deux = { quoi: "point", id: outils[1].id, rang: "novice" };
  const avecUn = await fait(a.doc, un); assert.deepEqual(sac(avecUn.doc), sac((await fait(nu.doc, un, A)).doc));
  const avecDeux = await fait(avecUn.doc, deux), q = ligne(avecDeux, "class-tool"); assert.equal(q.pris, null); assert.equal(q.options.length, 2); assert.equal(avecDeux.vue.depart.reste, 1);
  const choisi = await fait(avecDeux.doc, { quoi: "depart", racine: "class-tool", id: q.options[1].id }); assert.equal(choisi.vue.depart.reste, 0);
  assert.equal(choisi.doc.build.choices.filter((c) => c.ref && c.ref.id === q.options[1].id && /^gear/.test(c.path)).length, 1);
  const touche = structuredClone(a.doc); touche.build.choices.find((c) => c.path === "currency.gp").value -= 1;
  const t = await dit({ doc: touche, gestes: [B] }); assert.match(t.mot, /gear changed/); assert.equal(t.vue.depart.touche, true); assert.deepEqual(sac(t.doc), sac(touche));
  assert.deepEqual(sac((await fait(touche, GUERRIER)).doc), sac(touche), "et changer de classe ne le reprend pas");
  const sansDemander = await P.repond({ doc: a.doc, avec: ["classe"], gestes: [GUERRIER] }); assert.deepEqual(sac(sansDemander.doc), sac(a.doc), "qui ne demande pas `depart` garde le geste d'avant");
});

test("438 · né dans une campagne : son livre s'offre, et se déclare si on le nomme", async () => {
  const F = JSON.parse(lire("tests/fixture-artificier-campagne.json")), ART = "campaign-fh2:class:en:artificer", Q = monte();
  const livres = [{ id: "campaign-fh2", name: "Campaign book", version: "49", lines: Object.entries(F).map(([id, l]) => ({ id, kind: l.kind, name: l.name, line: "complete", origin: l.data.origin })) }];
  const couches = (r) => r.doc.build.layers.map((c) => c.id);
  assert.deepEqual((await Q.repond({ neuf: { nom: "Z", regles: "fh", livres: ["campaign-fh2"] }, avec })).livres, ["campaign-fh2"]);
  const nomme = await Q.repond({ neuf: { nom: "Z", regles: "fh", livres: ["campaign-fh2"] }, avec, livres }); assert.ok(couches(nomme).includes("table.campaign-fh2"));
  const ouvert = await Q.repond({ neuf: { nom: "Z", regles: "fh" }, avec, livres, ouverts: ["campaign-fh2"] }); assert.ok(!couches(ouvert).includes("table.campaign-fh2"));
  for (const r of [nomme, ouvert]) { assert.equal(r.vue.classe.classes.length, 13);
    const pris = await Q.repond({ doc: r.doc, avec, ouverts: ["campaign-fh2"], gestes: [{ quoi: "classe", id: ART }], lignes: [{ id: ART, data: F[ART].data }] });
    assert.equal(pris.vue.classe.prise.id, ART); assert.ok(couches(pris).includes("table.campaign-fh2")); assert.deepEqual(pris.vue.inacheve, ["espece", "caracs"]); assert.ok(pris.vue.points.attendu > 0); assert.ok(pris.vue.depart.lignes.length); }
});
