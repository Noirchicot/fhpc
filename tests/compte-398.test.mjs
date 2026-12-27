/* ══ LOT 398 — LE COMPTE ═══════════════════════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12 : *« le DM décide du nom du joueur et du code perso »* · *« Le joueur peut choisir une campagne (dans ce cas
   livres et règles imposés) · Choisir les règles les livres et creee un perso hors campagne · Un fois cela validé on va
   dans le builder »* · *« Et connecte au builder »*. Règle : `menu-r-compte` (NORMES.md).

   🔴 CE QUE CE FICHIER GARDE, CONTRE UN FAUX COMPTE (la surface HTTP que `compte.mjs` appelle, et rien de plus ; le trajet
   entier est rejoué au navigateur contre le vrai serveur, fh-worker `src/accounts.js`) :
     N. CE QUE LE SITE TEND — lu une fois, vieux d'un jour au plus, ⛔ jamais une valeur inventée.
     P. LA PORTE — nom et code en en-têtes, ⛔ jamais dans une adresse ; un code accentué est refusé, il ne fait rien jeter.
     A. L'ADAPTATEUR — naître à sa place, remplacer sur sa révision, ⛔ ne pas écraser une fiche montée sur le site.
     S. LA SYNCHRO — ⛔ une fiche montée ailleurs ne se détache pas ; elle se dit. */

import test from "node:test";
import assert from "node:assert/strict";

import { createTestDocument } from "./dom-stub.mjs";
globalThis.document = createTestDocument();

const C = await import("../ui/builder/compte.mjs");
const { synchroniserLaCampagne, rattacher, estRattache, lireLesRattaches } = await import("../ui/builder/campagne.mjs");
const { creerStockage, adaptateurAppareil } = await import("../ui/builder/magasin.mjs");
const { canonicalText } = await import("../src/doc/canonical.mjs");

const memoire = (o = {}) => {
  const m = new Map(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
};
const perso = (id, name) => ({ schema: "fh-char/1", id, name, lang: "en", units: { distance: "ft", weight: "lb" },
  created: "2026-12-27T04:00:00Z", modified: "2026-12-27T05:00:00Z", build: { layers: [], choices: [], budgets: {}, overrides: [] } });
const QUI = { name: "Player 1", code: "MOON-22" };

function fauxCompte() {
  const requetes = [], fiches = [], campaigns = [{ code: "ROAD", title: "The Long Road", rules: "srd", books: [{ id: "tome", name: "Tome" }] }];
  const rep = (status, corps) => ({ status, ok: status < 300, json: async () => JSON.parse(JSON.stringify(corps)) });
  const vue = () => ({ role: "player", name: "Player 1", max: 10, campaigns, available: [{ id: "tome", name: "Tome" }],
    sheets: fiches.map((f) => ({ id: f.numero, doc: f.document.id, name: f.document.name, buildRevision: f.revision, classes: f.classes, copied: Boolean(f.copied), campaign: f.campaign, books: f.books })) });
  return {
    requetes, fiches,
    http: async (url, init) => {
      requetes.push({ url, ...init });
      const chemin = new URL(url).pathname.split("/").slice(2), corps = init.body ? JSON.parse(init.body) : null;
      if (init.headers.Authorization !== `Bearer ${QUI.code}`) return rep(401, { error: "this name and this code do not go together" });
      if (chemin.length === 0) return rep(200, vue());
      if (init.method === "POST") {
        fiches.push({ numero: fiches.length + 1, document: corps.document, revision: 1, classes: null, copied: false, campaign: corps.campaign, books: corps.books || [] });
        return rep(201, vue());
      }
      const f = fiches.find((x) => String(x.numero) === chemin[1]);
      if (!f) return rep(404, { error: "no such character" });
      if (init.method === "GET") return rep(200, { sheet: { build: f.document, buildRevision: f.revision } });
      if (corps.revision !== f.revision) return rep(409, { error: "conflict", current: { buildRevision: f.revision } });
      Object.assign(f, { document: corps.document, revision: f.revision + 1 });
      return rep(200, { ok: true, buildRevision: f.revision });
    }
  };
}
const adaptateur = (s, place = null) => C.adaptateurDuCompte({ http: s.http, qui: QUI, placeDe: async () => place });

test("N1 — 🌱 CE QUI A ÉTÉ CHOISI SUR LE SITE se lit UNE fois, et vaut un jour", () => {
  const at = 1000000000, choix = { campaign: "ROAD", title: "The Long Road", rules: "srd", books: [{ id: "tome", name: "Tome", x: 1 }, { id: 3 }], player: null, at };
  const m = memoire({ [C.CLEF_NAISSANCE]: choix });
  assert.deepEqual(C.prendreLaNaissance(m, at + 5), { campaign: "ROAD", title: "The Long Road", rules: "srd", books: [{ id: "tome", name: "Tome" }], player: null });
  assert.equal(C.prendreLaNaissance(m, at + 6), null, "⛔ le personnage d'après ne naît pas là aussi");
  assert.equal(C.prendreLaNaissance(memoire({ [C.CLEF_NAISSANCE]: choix }), at + 2 * 86400000), null);
  assert.equal(C.prendreLaNaissance(memoire({ [C.CLEF_NAISSANCE]: { ...choix, rules: "both" } }), at), null, "⛔ des règles inconnues ne se devinent pas");
  assert.equal(C.prendreLaNaissance(memoire({ [C.CLEF_NAISSANCE]: "{abîmé" }), at), null);
});

test("N2 — 🤝 QUI EST CONNECTÉ : la même clé que le site ; un navigateur qui refuse la mémoire ne casse rien", () => {
  const m = memoire();
  assert.equal(C.lireLeCompte(m), null);
  C.retenirLeCompte(m, { ...QUI, role: "player" });
  assert.equal(m.getItem("fh-compte"), JSON.stringify({ ...QUI, role: "player" }), "⛔ CONTRAT avec `carnet.js` du site");
  assert.deepEqual(C.lireLeCompte(m), { ...QUI, role: "player" });
  C.oublierLeCompte(m);
  assert.equal(C.lireLeCompte(m), null);
  const refuse = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); }, removeItem() { throw new Error("no"); } };
  C.retenirLeCompte(refuse, QUI); C.oublierLeCompte(refuse);
  assert.deepEqual([C.lireLeCompte(refuse), C.prendreLaNaissance(refuse)], [null, null]);
});

test("P1 — 🔐 LE NOM ET LE CODE VOYAGENT EN EN-TÊTES ; un refus se dit avec les mots du serveur", async () => {
  const s = fauxCompte();
  const vue = await C.ouvrirLeCompte({ http: s.http, qui: QUI });
  assert.deepEqual([vue.etat, vue.role, vue.name, vue.campagnes[0].rules], ["ouvert", "player", "Player 1", "srd"]);
  for (const r of s.requetes) assert.equal(/MOON|Player/i.test(r.url), false, "⛔ une adresse finit dans un journal");
  assert.equal(s.requetes[0].headers["X-FH-Player"], "Player%201");
  const non = await C.ouvrirLeCompte({ http: s.http, qui: { name: "Élan", code: "lune à moi" } });
  assert.deepEqual([non.etat, non.inconnu, non.raison], ["refus", true, "this name and this code do not go together"]);
  assert.ok(/^[ -~]*$/.test(s.requetes.at(-1).headers.Authorization), "⛔ un en-tête accentué ferait jeter `fetch`");
  const coupe = await C.ouvrirLeCompte({ http: async () => { throw new TypeError("Failed to fetch"); }, qui: QUI });
  assert.deepEqual([coupe.etat, coupe.horsLigne], ["refus", true]);
  const avant = await C.ouvrirLeCompte({ http: async () => ({ status: 404, json: async () => { throw new Error(); } }), qui: QUI });
  assert.equal(avant.absent, true, "un serveur d'avant les comptes : la coquille essaie l'ancienne porte");
});

test("A1 — 🏰 NAÎTRE À SA PLACE : dans une campagne, elle seule ; hors campagne, les livres choisis", async () => {
  const s = fauxCompte();
  const texte = (d) => canonicalText(d);
  let d = perso("a", "Sorrel");
  assert.deepEqual(await adaptateur(s, { campaign: "ROAD", rules: "srd", books: [{ id: "tome", name: "Tome" }], player: 7 }).ecrire("a", texte(d), null, d), { ok: true, revision: "1" });
  assert.deepEqual(JSON.parse(s.requetes.at(-1).body), { document: d, campaign: "ROAD", player: 7 }, "⛔ les livres d'une campagne sont les siens : on ne les envoie pas");
  d = perso("b", "Maren");
  await adaptateur(s, { campaign: null, books: [{ id: "tome", name: "Tome" }] }).ecrire("b", texte(d), null, d);
  assert.deepEqual(JSON.parse(s.requetes.at(-1).body), { document: d, campaign: null, books: ["tome"] });
  const vue = await C.ouvrirLeCompte({ http: s.http, qui: QUI });
  assert.deepEqual(vue.fiches.map((f) => [f.id, f.place.title, f.place.rules, f.place.books.map((b) => b.name).join()]), [["a", "The Long Road", "srd", "Tome"], ["b", null, null, "Tome"]]);
});

test("A2 — REMPLACER SUR SA RÉVISION : un conflit n'écrase rien", async () => {
  const s = fauxCompte(), a = adaptateur(s), d = perso("a", "Sorrel");
  await a.ecrire("a", canonicalText(d), null, d);
  assert.equal((await a.ecrire("a", canonicalText(d), null, d)).conflit, true, "déjà là : ce n'est pas une naissance");
  assert.deepEqual(await a.ecrire("a", canonicalText(d), "1", { ...d, name: "Sorrel Vey" }), { ok: true, revision: "2" });
  assert.deepEqual(await a.ecrire("a", canonicalText(d), "1", d), { ok: false, conflit: true, revision: "2" });
  assert.equal(s.fiches[0].document.name, "Sorrel Vey");
  assert.equal((await a.lire("a")).revision, "2");
  assert.equal(await a.lire("inconnu"), null);
});

test("A3 — 🔴 UNE FICHE RECOPIÉE D'UNE AUTRE ne s'écrase pas, ne se montre pas, et se dit", async () => {
  const s = fauxCompte(), a = adaptateur(s), d = perso("a", "Sorrel");
  await a.ecrire("a", canonicalText(d), null, d);
  s.fiches[0].copied = true;
  assert.deepEqual(await a.index(), []);
  assert.equal(await a.lire("a"), null);
  assert.deepEqual(await a.ecrire("a", canonicalText(d), "1", d), { ok: false, raison: C.MOT_D_UNE_FICHE_RECOPIEE });
  assert.equal(s.fiches[0].revision, 1);
});

test("S1 — 🔴 …ET LA SYNCHRO NE LA DÉTACHE PAS (lot 399 : un niveau, lui, reste dans le document et ne la met plus à part)", async () => {
  const rayons = new Map(), rayon = (n) => rayons.get(n) || rayons.set(n, new Map()).get(n), clone = (v) => (v == null ? null : structuredClone(v));
  const base = {
    lire: async (n, k) => clone(rayon(n).get(k)), ecrire: async (n, k, v) => { rayon(n).set(k, clone(v)); }, effacer: async (n, k) => { rayon(n).delete(k); },
    tout: async (n) => [...rayon(n)].map(([clef, valeur]) => ({ clef, valeur: clone(valeur) })),
    echanger: async (n, k, f) => { const v = f(clone(rayon(n).get(k))); if (v !== undefined) rayon(n).set(k, clone(v)); }
  };
  const s = fauxCompte(), appareil = creerStockage(adaptateurAppareil(base)), loin = creerStockage(adaptateur(s)), d = perso("a", "Sorrel");
  assert.equal((await appareil.ecrire(canonicalText(d), { revision: null })).ok, true);
  await rattacher(base, "a", { code: C.CODE_DU_COMPTE });
  const passe = () => synchroniserLaCampagne({ appareil, loin, base, code: C.CODE_DU_COMPTE, role: "player", aPart: (id) => s.fiches.some((f) => f.document.id === id && f.copied) });
  await passe();
  assert.equal(s.fiches.length, 1, "né dans l'app, rangé au compte");
  s.fiches[0].copied = true;
  await passe();
  assert.equal(estRattache(await lireLesRattaches(base), "a", C.CODE_DU_COMPTE), true);
  assert.equal((await appareil.lire("a")).etat, "lu", "elle reste dans l'app");
  s.fiches[0].copied = false;
  await passe();
  assert.equal(s.fiches[0].revision, 1, "rien n'avait changé : rien ne se réécrit");
});
