/* ══ LOT 396 — LE CODE DE CAMPAGNE EST VIVANT ═════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« Connecte le builder on peut mettre le code de campagne et créer un perso dans la campagne »* ;
   *« Code de campagne FH2, nom du personnage = accès à la fiche · Code de campagne FH2, nom du DM Eric = accès à
   toutes les fiches »*. Règle : `menu-r-compte` (NORMES.md), qui a remplacé `menu-r-code-de-campagne-ouvre` au lot 398.

   🔴 CE QUE CE FICHIER GARDE, CONTRE UNE FAUSSE CAMPAGNE (`fausse-campagne.mjs`, la surface HTTP exacte) :
     C. LE CARNET — partagé avec le site ; un navigateur qui refuse la mémoire ne casse rien.
     P. LA PORTE — le code, le nom et la clé en en-têtes, ⛔ jamais dans une adresse ; la clé demandée, refusée ;
        un refus et le hors-ligne se DISENT.
     A. L'ADAPTATEUR — naître, remplacer sur sa révision, un conflit n'écrase rien, une seule fiche par joueur.
     S. LA SYNCHRO BORNÉE — ⛔ un personnage qui n'est pas de la campagne n'y part jamais ; la fiche du joueur arrive
        sur un second appareil ; celle que le MJ retire se détache sans quitter l'app.
     F. LES FENÊTRES — la clé masquée, le refus dit, « New character » qui dit où il ira.
     L. L'ARRIVÉE DEPUIS LE SITE — `#open=`, `#new`, et rien d'autre.
     Q. LA COQUILLE — le code tapé puis `New character` : la question du code ne se perd pas. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";
import { fausseCampagne } from "./fausse-campagne.mjs";

globalThis.document = createTestDocument();

const {
  CLEF_CARNET, CLEF_CAMPAGNE, creerCarnet, porteDeLaCampagne, ouvrirLaCampagne, adaptateurCampagne, faiteAuBuilder,
  rattacher, lireLesRattaches, estRattache, synchroniserLaCampagne, popupRejoindre, popupBienvenue, popupApporter, motDuNouveau,
  nomPropre, lireLArrivee
} = await import("../ui/builder/campagne.mjs");
const { creerStockage, adaptateurAppareil } = await import("../ui/builder/magasin.mjs");
const { canonicalText } = await import("../src/doc/canonical.mjs");

/* ── LES FIXTURES ──────────────────────────────────────────────────────────────────────────────── */

function memoireDeFixture() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}
function baseDeFixture() {
  const rayons = new Map();
  const rayon = (nom) => { if (!rayons.has(nom)) rayons.set(nom, new Map()); return rayons.get(nom); };
  const clone = (v) => (v === null || v === undefined ? v : structuredClone(v));
  return {
    lire: async (nom, clef) => (rayon(nom).has(clef) ? clone(rayon(nom).get(clef)) : null),
    ecrire: async (nom, clef, valeur) => { rayon(nom).set(clef, clone(valeur)); },
    effacer: async (nom, clef) => { rayon(nom).delete(clef); },
    tout: async (nom) => [...rayon(nom).entries()].map(([clef, valeur]) => ({ clef, valeur: clone(valeur) })),
    echanger: async (nom, clef, decider) => {
      const suivante = decider(rayon(nom).has(clef) ? clone(rayon(nom).get(clef)) : null);
      if (suivante !== undefined) rayon(nom).set(clef, clone(suivante));
    }
  };
}
const perso = (id, name, modified = "2026-12-27T05:00:00Z") => ({
  schema: "fh-char/1", id, name, lang: "en", units: { distance: "ft", weight: "lb" },
  created: "2026-12-27T04:00:00Z", modified,
  build: { layers: [], choices: [], budgets: {}, overrides: [] }
});
const SORREL = { role: "player", code: "FH2", name: "Sorrel" };
const ERIC = { role: "dm", code: "FH2", name: "Eric", key: "clef-fausse" };

/** UN APPAREIL dans la campagne : sa base, son app, et la campagne vue par `qui`. */
function appareil(campagne, qui = SORREL) {
  const base = baseDeFixture();
  const app = creerStockage(adaptateurAppareil(base));
  const loin = creerStockage(adaptateurCampagne({ http: campagne.http, qui, titre: "Fate's Hand" }));
  return {
    base, app, loin,
    ranger: async (doc) => {
      const tenu = (await app.lister()).personnages.find((p) => p.id === doc.id);
      const r = await app.ecrire(canonicalText(doc), { revision: tenu ? tenu.revision : null });
      assert.equal(r.ok, true, JSON.stringify(r));
    },
    sync: () => synchroniserLaCampagne({ appareil: app, loin, base, code: qui.code, role: qui.role }),
    noms: async () => (await app.lister()).personnages.map((p) => p.id).sort()
  };
}

/* ══ C — LE CARNET ════════════════════════════════════════════════════════════════════════════════ */

test("C1 — 🤝 LE CARNET EST UN CONTRAT AVEC LE SITE : deux clés, une forme, et ce que le site y a mis survit", () => {
  assert.deepEqual([CLEF_CARNET, CLEF_CAMPAGNE], ["fh-carnet", "fh-campagne"], "« My characters » (fh-phb) lit ces deux clés-là");
  const memoire = memoireDeFixture();
  memoire.setItem("fh-carnet", JSON.stringify([
    { role: "player", code: "FH2", name: "Sorrel", title: "Fate's Hand", sheet: { id: "s1", name: "Sorrel", portrait: "p.webp" } },
    { n: "importe quoi" }
  ]));
  const carnet = creerCarnet(memoire);
  assert.equal(carnet.lignes().length, 1, "une ligne illisible s'ignore");
  assert.equal(carnet.courante(), null, "un carnet n'est pas une campagne ouverte");
  carnet.retenir({ ...SORREL, title: "Fate's Hand", sheet: { id: "s1", name: "Sorrel Vey" } });
  assert.deepEqual(carnet.lignes()[0].sheet, { id: "s1", name: "Sorrel Vey", portrait: "p.webp" });
  carnet.retenir({ role: "player", code: "FH2", name: "sorrel", title: "Fate's Hand", sheet: { id: "s1", name: "Sorrel Moss" } });
  assert.deepEqual(carnet.lignes().map((l) => [l.name, l.sheet.name]), [["sorrel", "Sorrel Moss"]], "renommé, il garde sa ligne : jamais deux tuiles pour un personnage");
  carnet.retenir({ ...ERIC, title: "Fate's Hand" });
  carnet.entrer(ERIC);
  assert.equal(memoire.getItem("fh-campagne").includes("clef-fausse"), false, "la clé ne se recopie pas dans la campagne courante");
  assert.deepEqual(carnet.courante(), { ...ERIC, title: "Fate's Hand" });
  carnet.quitter();
  assert.equal(carnet.courante(), null);
  assert.equal(carnet.lignes().length, 2, "partir n'oublie pas où l'on a joué");
});

test("C2 — un navigateur qui refuse la mémoire (navigation privée) ne casse rien : on redemande le code", () => {
  const jette = () => { throw new Error("SecurityError"); };
  for (const memoire of [null, { getItem: jette, setItem: jette, removeItem: jette }]) {
    const carnet = creerCarnet(memoire);
    carnet.retenir({ ...SORREL }); carnet.entrer(SORREL);
    assert.deepEqual(carnet.lignes(), []);
    assert.equal(carnet.courante(), null);
    carnet.quitter();
  }
});

/* ══ P — LA PORTE ═════════════════════════════════════════════════════════════════════════════════ */

test("P1 — 🔐 LE CODE, LE NOM ET LA CLÉ VOYAGENT EN EN-TÊTES : aucune adresse ne les porte", async () => {
  const campagne = fausseCampagne();
  await ouvrirLaCampagne({ http: campagne.http, qui: { ...ERIC, name: "Éric" } });
  await ouvrirLaCampagne({ http: campagne.http, qui: ERIC });
  for (const r of campagne.requetes) {
    assert.equal(r.url, "https://fh-builds.noirchicot.workers.dev/campaign");
    assert.equal(r.headers["X-FH-Code"], "FH2");
    assert.equal(r.headers.Authorization, "Bearer clef-fausse");
    assert.equal(r.cache, "no-store");
  }
  assert.equal(campagne.requetes[0].headers["X-FH-Name"], "%C3%89ric", "un en-tête HTTP ne porte pas d'accent : le nom est encodé");
});

test("P2 — QUI ENTRE : le joueur attendu sans fiche, le joueur et la sienne, le MJ avec sa clé", async () => {
  const campagne = fausseCampagne({ livres: ["Player's Handbook (2024)"] });
  const entrer = (qui) => ouvrirLaCampagne({ http: campagne.http, qui });
  assert.deepEqual(await entrer(SORREL), { etat: "ouverte", role: "player", libre: true, titre: "Fate's Hand", livres: ["Player's Handbook (2024)"], fiche: null });
  campagne.poser(perso("s1", "Sorrel Vey"));
  assert.deepEqual((await entrer(SORREL)).fiche, { id: "s1", nom: "Sorrel Vey", auBuilder: true });
  assert.equal((await entrer(SORREL)).libre, false);
  assert.deepEqual(await entrer({ ...ERIC, key: undefined }), { etat: "clef" }, "sans clé : elle se demande");
  assert.equal((await entrer(ERIC)).role, "dm");
});

test("P3 — UN REFUS SE DIT, avec les mots du serveur ; le hors-ligne et un serveur pas encore en ligne aussi", async () => {
  const campagne = fausseCampagne();
  const entrer = (qui) => ouvrirLaCampagne({ http: campagne.http, qui });
  assert.deepEqual(await entrer({ ...SORREL, code: "FH9" }), { etat: "refus", raison: "unknown campaign code", horsLigne: false });
  assert.deepEqual(await entrer({ ...ERIC, key: "fausse" }), { etat: "refus", raison: "this is not the DM's key", horsLigne: false });
  assert.match((await entrer({ ...SORREL, name: "Inconnu" })).raison, /not in the campaign/);
  campagne.couper(true);
  const coupee = await entrer(SORREL);
  assert.deepEqual([coupee.etat, coupee.horsLigne, coupee.raison.length > 0], ["refus", true, true]);
  const pasEnLigne = await ouvrirLaCampagne({ http: async () => ({ status: 404, json: async () => { throw new SyntaxError("<html>"); } }), qui: SORREL });
  assert.equal(pasEnLigne.etat, "refus");
  assert.equal(/404/.test(pasEnLigne.raison), false, "un numéro d'erreur n'est pas une raison pour un joueur");
  const dAvant = await ouvrirLaCampagne({ http: async () => ({ status: 404, json: async () => ({ error: "not found" }) }), qui: SORREL });
  assert.equal(dAvant.raison, pasEnLigne.raison, "le serveur d'avant les campagnes répond en JSON : même mot");
});

test("P4 — `keepalive` : l'adieu de la page part avec, sous son plafond seulement", async () => {
  const campagne = fausseCampagne();
  const porte = porteDeLaCampagne({ http: campagne.http, qui: SORREL });
  await porte("POST", "/sheets", { document: perso("s1", "Sorrel") }, { urgent: true });
  await porte("PUT", "/sheets/Sorrel/build", { document: { ...perso("s1", "Sorrel"), lest: "x".repeat(70000) }, revision: 1 }, { urgent: true });
  await porte("GET", "", undefined, { urgent: true });
  assert.deepEqual(campagne.requetes.map((r) => Boolean(r.keepalive)), [true, false, false]);
});

/* ══ A — L'ADAPTATEUR ═════════════════════════════════════════════════════════════════════════════ */

test("A1 — NAÎTRE PUIS REMPLACER : la révision monte, et un conflit n'écrase rien", async () => {
  const campagne = fausseCampagne();
  const { loin } = appareil(campagne);
  const ecrire = (doc, revision) => loin.ecrire(canonicalText(doc), { revision });
  assert.deepEqual(await ecrire(perso("s1", "Sorrel"), null).then((r) => [r.ok, r.revision]), [true, "1"]);
  assert.deepEqual(await ecrire(perso("s1", "Sorrel Vey"), "1").then((r) => [r.ok, r.revision]), [true, "2"]);
  const tard = await ecrire(perso("s1", "Sorrel Moss"), "1");
  assert.deepEqual([tard.ok, tard.conflit, tard.revision], [false, true, "2"]);
  assert.equal(campagne.fiches[0].nom, "Sorrel Vey", "⛔ rien n'est écrasé");
  assert.equal((await loin.lire("s1")).document.name, "Sorrel Vey");
});

test("A2 — UN JOUEUR, UNE FICHE : la seconde est refusée avec sa raison, et rien ne bouge", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("s1", "Sorrel Vey"));
  const { loin } = appareil(campagne);
  const seconde = await loin.ecrire(canonicalText(perso("s2", "Sorrel")), { revision: null });
  assert.deepEqual([seconde.ok, Boolean(seconde.conflit)], [false, false]);
  assert.match(seconde.raison, /already has a sheet/);
  assert.equal(campagne.fiches.length, 1);
});

test("A3 — LE MJ ÉCRIT SOUS LE NOM QUE LA FICHE PORTE LÀ-BAS : un personnage renommé ici s'y retrouve", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("a1", "Maren"));
  const { loin } = appareil(campagne, ERIC);
  const r = await loin.ecrire(canonicalText(perso("a1", "Maren Le Grand")), { revision: "1" });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(campagne.requetes.at(-1).url.endsWith("/campaign/sheets/Maren/build"), true);
  assert.equal(campagne.fiches[0].nom, "Maren Le Grand");
});

test("A4 — ⛔ LA CAMPAGNE N'EFFACE PAS : seul le MJ retire une fiche, et ailleurs", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("s1", "Sorrel"));
  const { loin } = appareil(campagne);
  assert.equal(loin.capacites.efface, false);
  assert.equal(campagne.requetes.some((r) => r.method === "DELETE"), false);
});

test("A5 — UNE FICHE DESSINÉE AILLEURS (bloc `fiche`) ne se montre pas au builder : l'y réécrire la perdrait", async () => {
  const campagne = fausseCampagne();
  campagne.poser({ ...perso("s1", "Sorrel"), fiche: { pv: 9 } });
  const { loin, sync, noms } = appareil(campagne);
  assert.equal(faiteAuBuilder(campagne.fiches[0].document), false);
  assert.deepEqual((await loin.revisions()).entrees, []);
  assert.equal((await sync()).etat, "fait");
  assert.deepEqual(await noms(), []);
});

/* ══ S — LA SYNCHRO, BORNÉE ═══════════════════════════════════════════════════════════════════════ */

test("S1 — 🔴 SEULS LES PERSONNAGES RATTACHÉS PARTENT : les autres ne quittent jamais l'app", async () => {
  const campagne = fausseCampagne();
  const d = appareil(campagne);
  await d.ranger(perso("s1", "Sorrel")); await d.ranger(perso("x1", "Prive"));
  await rattacher(d.base, "s1", { code: "FH2" });
  assert.equal((await d.sync()).etat, "fait");
  assert.deepEqual(campagne.fiches.map((f) => f.document.id), ["s1"]);
  assert.equal(campagne.requetes.some((r) => (r.body || "").includes("Prive")), false, "⛔ aucun envoi ne porte l'autre personnage");
  assert.deepEqual(await d.noms(), ["s1", "x1"]);
});

test("S2 — UN SECOND APPAREIL REÇOIT LA FICHE DU JOUEUR, et la suite repart de là", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("s1", "Sorrel"));
  const ipad = appareil(campagne);
  const issue = await ipad.sync();
  assert.deepEqual(issue.faits.map((f) => [f.id, f.geste, f.ok]), [["s1", "recevoir", true]]);
  assert.equal(estRattache(await lireLesRattaches(ipad.base), "s1", "FH2"), true);
  await ipad.ranger(perso("s1", "Sorrel Vey", "2026-12-27T06:00:00Z"));
  await ipad.sync();
  assert.deepEqual([campagne.fiches[0].nom, campagne.fiches[0].revision], ["Sorrel Vey", 2]);
});

test("S3 — LE MJ NE REÇOIT PAS LES FICHES DE LA TABLE : My characters n'est pas son classeur", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("s1", "Sorrel")); campagne.poser(perso("a1", "Maren"));
  const d = appareil(campagne, ERIC);
  assert.equal((await d.sync()).etat, "fait");
  assert.deepEqual(await d.noms(), []);
});

test("S4 — 🔴 UNE FICHE RETIRÉE PAR LE MJ SE DÉTACHE, elle reste dans l'app — changée ici ou non", async () => {
  for (const change of [false, true]) {
    const campagne = fausseCampagne();
    const d = appareil(campagne);
    await d.ranger(perso("s1", "Sorrel"));
    await rattacher(d.base, "s1", { code: "FH2" });
    await d.sync();
    campagne.retirer("s1");
    if (change) await d.ranger(perso("s1", "Sorrel Vey", "2026-12-27T06:00:00Z"));
    const issue = await d.sync();
    assert.deepEqual([issue.etat, issue.partis, issue.questions], ["fait", ["s1"], []], `changé ici : ${change}`);
    assert.deepEqual(await d.noms(), ["s1"], "⛔ jamais effacée de l'app");
    await d.sync();
    assert.equal(campagne.fiches.length, 0, "elle ne revient pas toute seule dans la campagne");
  }
});

test("S5 — LA POUBELLE D'ICI NE FAIT PAS REVENIR LA FICHE, et ne touche pas la campagne", async () => {
  const campagne = fausseCampagne();
  campagne.poser(perso("s1", "Sorrel"));
  const d = appareil(campagne);
  await rattacher(d.base, "s1", { code: "FH2", parti: true });
  await d.sync();
  assert.deepEqual(await d.noms(), []);
  assert.equal(campagne.fiches.length, 1);
});

test("S6 — CHANGÉE DES DEUX CÔTÉS : la question se pose, rien n'est écrasé ; HORS LIGNE : la raison se dit", async () => {
  const campagne = fausseCampagne();
  const mac = appareil(campagne), ipad = appareil(campagne);
  await mac.ranger(perso("s1", "Sorrel"));
  await rattacher(mac.base, "s1", { code: "FH2" });
  await mac.sync(); await ipad.sync();
  await mac.ranger(perso("s1", "Sorrel Mac", "2026-12-27T06:00:00Z")); await mac.sync();
  await ipad.ranger(perso("s1", "Sorrel Ipad", "2026-12-27T06:05:00Z"));
  const issue = await ipad.sync();
  assert.deepEqual(issue.questions.map((q) => q.id), ["s1"]);
  assert.equal(campagne.fiches[0].nom, "Sorrel Mac");
  campagne.couper(true);
  const coupee = await ipad.sync();
  assert.equal(coupee.etat, "refus");
  assert.ok(coupee.raison.length > 0);
});

/* ══ F — LES FENÊTRES ═════════════════════════════════════════════════════════════════════════════ */

test("F1 — « SIGN IN » : le nom, puis le code, masqué ; un refus se lit", () => {
  /* 🔄 LOT 398 — la fenêtre du compte. 🗄️ « Join a campaign » demandait le code de la table et le nom, puis la clé du MJ
     dans un troisième champ : elle se tape là où tout le monde tape son code. */
  const nue = popupRejoindre({ ouvrir() {}, annuler() {} });
  assert.deepEqual(nue.champs.map((c) => [c.id, c.valeur, Boolean(c.secret)]), [["name", "", false], ["code", "", true]]);
  const refusee = popupRejoindre({ code: "nope", name: "Maren", refus: "this name and this code do not go together", ouvrir() {}, annuler() {} });
  assert.deepEqual([refusee.role, refusee.texte], ["gendarme", "This name and this code do not go together."]);
  assert.equal(refusee.champs[0].valeur, "Maren", "le nom tapé reste");
});

test("F2 — LA BIENVENUE ET `New character` DISENT OÙ IRA LE PERSONNAGE", () => {
  const mots = (p) => p.actions.map((a) => a.mot);
  const vue = { role: "player", fiche: null };
  assert.deepEqual(mots(popupBienvenue({ titre: "T", vue, name: "Sorrel", enCours: false, faire() {} })), ["Later", "New character"]);
  assert.deepEqual(mots(popupBienvenue({ titre: "T", vue, name: "Sorrel", enCours: true, faire() {} })), ["Later", "Bring it", "New character"]);
  const voies = [];
  const apporter = popupApporter({ titre: "T", nom: "Ilyra", faire: (v) => voies.push(v) });
  assert.match(apporter.texte, /^Ilyra is not in this campaign/);
  assert.deepEqual(mots(apporter), ["Only open it", "Bring it"]);
  for (const a of apporter.actions) a.faire();
  assert.deepEqual(voies, ["a-part", "apporter"]);
  assert.equal(motDuNouveau(null), null);
  const c = { etat: "ouverte", titre: "Fate's Hand", name: "sorrel", role: "player" };
  assert.match(motDuNouveau({ ...c, libre: true }), /this is Sorrel/);
  assert.match(motDuNouveau({ ...c, libre: false, fiche: { nom: "Sorrel Vey" } }), /stays apart/);
  assert.deepEqual(["maren vel-doran", "élan", "McCoy"].map(nomPropre), ["Maren Vel-Doran", "Élan", "McCoy"]);
});

/* ══ L — L'ARRIVÉE DEPUIS LE SITE ═════════════════════════════════════════════════════════════════ */

test("L1 — `#open=<id>` ET `#new`, rien d'autre : un fragment inconnu ou abîmé n'ouvre rien", () => {
  assert.deepEqual(lireLArrivee({ hash: "#open=s%201" }), { geste: "ouvrir", id: "s 1" });
  assert.deepEqual(lireLArrivee({ hash: "#new" }), { geste: "nouveau" });
  for (const hash of ["", "#", "#newer", "#open=", "#open=%E0%A4%A", "#x=1"]) assert.equal(lireLArrivee({ hash }), null, hash);
});

/* ══ Q — LA COQUILLE ══════════════════════════════════════════════════════════════════════════════ */

test("Q1 — 🔴 LE CODE TAPÉ PUIS `New character` : la fenêtre du code reste, sinon le personnage naît hors de la campagne", () => {
  /* Mesuré au navigateur (27/12, souris et doigt) : le `change` du champ ouvre « Join a campaign », et le clic qui l'a
     provoqué arrivait ensuite sur `New character`, dont la fenêtre la remplaçait. Le code était perdu sans un mot. */
  const shell = stripComments(fs.readFileSync(new URL("../ui/builder/shell.mjs", import.meta.url), "utf8"));
  const debut = shell.indexOf('if (action.kind === "ouvrirNouveauPersonnage") {');
  assert.ok(debut > 0);
  assert.match(shell.slice(debut, debut + 400), /^[^{]*\{\s*if \(state\.popup && state\.popup\.exigeUneReponse\) \{ refresh\(\); return; \}/);
  assert.equal(popupRejoindre({ ouvrir() {}, annuler() {} }).exigeUneReponse, true, "elle se déclare ainsi");
});
