/* ══ LE GARDE DES NIVEAUX — monter un personnage avec le builder — lot 399 ═════════════════════════
   ⚖️ Eric, 27/12 : *« Je voudrais qu'on utilise le builder pour faire monter le perso en niveau »* · « Toutes les étapes » ·
   *« tu as un highlight sur les étapes du builder ou il y a quelque chose à modifier »* · *« Tout joueur à accès au builder
   (pas le cheat) et refaire son perso de A à Z »* · *« Une petite fiche de résumé de level up les listera »*.

   ── CE QUE CES GARDES TIENNENT ─────────────────────────────────────────────
   1. L'ADRESSE — `#level=<id>&class=<Class>` arrive, la page de coulisse s'ouvre avec `&levels` : ⛔ le contrat du site.
   2. QUEL ÉCRAN — la création reste où aucun niveau ne demande rien ; un personnage recopié ne la rouvre pas, il la montre.
   3. LA CEINTURE — les étapes à choisir s'allument, le vert revient quand c'est réglé, `Done` mène à la suivante.
   4. LA CONDUITE — le document part, ses lignes `levels…` reviennent ; ⛔ une réponse tardive ne s'écrit nulle part.
   5. LES ÉCRANS — un item par choix, ⛔ aucun bouton de sortie posé ici : la coquille les fabrique.
   6. LE MOTEUR — les lignes `levels…` sont un souvenir déclaré : gardées telles quelles, jamais accusées. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";
import { acceptanceDocument, makeHarness } from "./build-harness.mjs";

globalThis.document = createTestDocument();
const N = await import("../ui/builder/niveaux.mjs");
const E = await import("../ui/builder/niveaux-ecran.mjs");
const { lireLArrivee } = await import("../ui/builder/campagne.mjs");
const { adresseDeLaFiche } = await import("../ui/builder/sheet-hub.mjs");
const shell = stripComments(fs.readFileSync(new URL("../ui/builder/shell.mjs", import.meta.url), "utf8"));

/* ── LES VUES, telles que la page du site les rend ── */
const PV = { id: "pv", ou: "class", titre: "Hit Points", genre: "pv", n: 1, bon: false, attend: true, pris: [], de: 6, con: 2, fixe: 4, jet: null };
const SORTS = { id: "livre", ou: "class", titre: "Your spellbook", genre: "liste", n: 2, bon: true, attend: false, pris: ["Alarm", "Sleep"], options: [{ nom: "Alarm" }, { nom: "Sleep" }, { nom: "Shield" }, { nom: "Wish", non: "Level 17" }] };
const POINTS = { id: "points", ou: "skills", titre: "Skill points", genre: "points", n: 1, bon: true, attend: true, pris: [], libre: 2, lie: 0, reste: 2, resteLie: 0, parmi: [], groupes: [["Knowledge", [{ nom: "Arcana", ab: "INT", genre: "skill", r: 1, plus: 0, monte: true }]]] };
const vue = (plus = {}) => ({ nom: "Maren Oak", lvl: 1, cls: "Wizard 1", sub: "", rules: "fh", vers: 2, cours: true, classe: { nom: "Wizard", n: 2, sous: "" }, classes: { siennes: [{ nom: "Wizard", n: 1, sous: "", plein: false }], autres: [{ nom: "Bard", non: "Charisma 13", donne: "" }] },
  etapes: [SORTS, PV, POINTS], attend: ["class", "skills"], pret: false, resume: null, base: 1, fait: 1, niveaux: [], suite: false, ...plus });
const mode = (plus = {}) => ({ id: "a", tenu: true, monte: true, vue: vue(), attente: false, panne: null, item: null, creation: false, autres: false, neufDe: false, ...plus });
const ORDRE = ["concept", "species", "background", "destiny", "class", "abilities", "skills", "equipment", "review"];
const mots = (n) => n.textContent;
const tous = (n, classe) => { const l = []; (function va(x) { for (const e of x.childNodes || []) { if (typeof e.className === "string" && e.className.split(" ").includes(classe)) l.push(e); va(e); } })(n); return l; };

test("1 — 🔗 l'adresse qui fait monter, et la page de coulisse", () => {
  assert.deepEqual(lireLArrivee({ hash: "#level=s%201&class=Wizard" }), { geste: "monter", id: "s 1", classe: "Wizard" });
  assert.deepEqual(lireLArrivee({ hash: "#level=s1" }), { geste: "monter", id: "s1", classe: null });
  for (const hash of ["#level=", "#level=a&class=", "#level=a&class=wizard<", "#level=%E0%A4%A"]) assert.equal(lireLArrivee({ hash }), null, hash);
  assert.equal(adresseDeLaFiche("a b", { dedans: true, niveaux: true }), "/fh-phb/characters/#open=a%20b&builder&levels");
  assert.equal(adresseDeLaFiche("a", { dedans: true }), "/fh-phb/characters/#open=a&builder", "la fiche, elle, n'est pas en coulisse");
});

test("2 — 🪟 la création reste où le niveau ne demande rien ; un personnage recopié la montre", () => {
  const ecran = (n) => ORDRE.map((e) => N.ecranDesNiveaux(n, e));
  assert.deepEqual(ecran(mode()), [null, null, null, null, "guide", null, "guide", null, "bilan"]);
  assert.deepEqual(ecran(mode({ tenu: false })), ["acquis", "acquis", "acquis", "acquis", "guide", "acquis", "guide", "acquis", "bilan"]);
  const libre = vue({ cours: false, etapes: [], attend: [], classe: null });
  assert.deepEqual(ecran(mode({ vue: libre, monte: false })), [null, null, null, null, "depart", null, null, null, null]);
  assert.equal(N.ecranDesNiveaux(mode({ tenu: false, vue: libre }), "review"), "fiche");
  assert.equal(N.ecranDesNiveaux(mode({ creation: true }), "class"), null, "« Level 1 » rouvre les écrans de création de toujours");
  assert.equal(N.ecranDesNiveaux(mode({ item: "pv" }), "class"), "item");
  assert.equal(N.ecranDesNiveaux(mode({ item: "pv" }), "skills"), "guide", "un item d'une autre étape n'ouvre rien ici");
  assert.equal(N.ecranDesNiveaux(mode({ monte: false }), "review"), null, "un niveau laissé de côté ne barre pas la fiche");
  for (const n of [null, mode(), mode({ tenu: false })]) assert.equal(N.ecranDesNiveaux(n, "universe"), null, "le Menu reste le Menu");
  assert.equal(N.ecranDesNiveaux(mode({ vue: null, attente: true, monte: false }), "class"), null, "en attendant, la création");
  assert.equal(N.ecranDesNiveaux(mode({ vue: null, attente: true }), "class"), "attente");
});

test("3 — 💡 les étapes allumées, le vert, et où mène Done", () => {
  assert.deepEqual(N.etapesAllumees(mode()), ["class", "skills"]);
  assert.deepEqual(N.etapesAllumees(null), []);
  assert.deepEqual(N.etapesAllumees(mode({ vue: vue({ cours: false, attend: [], etapes: [] }) })), ["class"], "Level up touché, aucune classe choisie : c'est elle qui attend");
  assert.equal(N.etapeRegleeParLesNiveaux(mode(), "class"), false);
  assert.equal(N.etapeRegleeParLesNiveaux(mode({ vue: vue({ attend: ["skills"] }) }), "class"), true);
  assert.equal(N.etapeRegleeParLesNiveaux(mode(), "species"), null, "la création répond pour elle-même");
  assert.equal(N.etapeRegleeParLesNiveaux(mode({ tenu: false }), "species"), true, "ce qui est recopié est fait");
  assert.equal(N.etapeSuivante(mode(), "class", ORDRE), "skills");
  assert.equal(N.etapeSuivante(mode(), "skills", ORDRE), "class", "elle tourne : ce qui reste derrière compte aussi");
  assert.equal(N.etapeSuivante(mode({ vue: vue({ attend: [] }) }), "class", ORDRE), "review");
  assert.equal(N.motDeLaTuile(mode(), "class"), "Level 2");
  assert.equal(N.motDeLaTuile(mode({ creation: true }), "class"), "Level 1");
  assert.deepEqual(N.drapeauxDuRecopie(mode({ tenu: false, vue: vue({ rules: "srd" }) })), []);
  assert.ok(N.drapeauxDuRecopie(mode({ tenu: false })).includes("fh.skills"));
  assert.equal(N.drapeauxDuRecopie(mode()), null, "un personnage tenu garde SA pile");
  const belt = shell.slice(shell.indexOf("function paintBelt"), shell.indexOf("\n}\n", shell.indexOf("function paintBelt")));
  assert.match(belt, /etapesAllumees\(state\.niveaux\)\.includes\(racine\)\) item\.dataset\.appel = "true"/);
  assert.match(belt, /else delete item\.dataset\.appel/, "⛔ une étape réglée s'éteint");
});

test("3 bis — ⭕ un rond à la fois, et ce qui est gagné ne se rend pas", () => {
  const o = { r: 1, plus: 1, monte: true };
  assert.equal(N.rangsDemandes(o, 1), null, "déjà à lui");
  assert.equal(N.rangsDemandes(o, 2), 0, "le dernier posé se reprend");
  assert.equal(N.rangsDemandes(o, 3), 2);
  assert.equal(N.rangsDemandes({ r: 0, plus: 0, monte: true }, 3), null, "⛔ on ne saute pas un palier");
  assert.equal(N.rangsDemandes({ r: 1, plus: 0, monte: false }, 2), null);
});

/* ── un faux pont : il note ce qu'on lui dit, on répond quand on veut ── */
function banc(document) {
  const dits = [], etat = { niveaux: null, document, engine: {}, stockage: {} }, log = { ecrits: [], repeints: 0, alle: [], popups: [], fermes: 0 };
  let repond = () => ({ vue: vue() });
  const c = N.creerLesNiveaux({ state: etat, fenetre: { clearTimeout, setTimeout: (f) => { log.plusTard = f; return 1; } }, texteDe: (d) => JSON.stringify(d),
    pont: (p) => ({ async dire(corps) { dits.push({ id: p.id, ...corps }); return repond(corps); }, fermer: () => { log.fermes += 1; } }),
    ecrire: (choix) => { log.ecrits.push(choix); etat.document = { ...etat.document, build: { choices: choix } }; }, repeindre: () => { log.repeints += 1; }, aller: (e) => log.alle.push(e), ordre: () => ORDRE, dire: (p) => log.popups.push(p) });
  return { c, etat, log, dits, reponds: (f) => { repond = f; } };
}
const doc = (id, choices = []) => ({ id, name: "Maren Oak", build: { choices } });
const calme = () => new Promise((ok) => setImmediate(ok));

test("4 — 📬 le document part, ses lignes reviennent, et rien ne s'écrit chez un autre", async () => {
  const b = banc(doc("a"));
  await b.c.ouvrir({ id: "a", tenu: true, monte: true, classe: "Wizard" });
  assert.deepEqual(b.dits[0].gestes, [{ quoi: "classe", classe: "Wizard" }]);
  assert.equal(b.dits[0].doc.id, "a");
  assert.ok(b.etat.niveaux.vue && b.log.repeints === 1);
  const lignes = [{ path: "levels[2].class", value: "Wizard" }];
  b.reponds(() => ({ vue: vue(), choix: lignes }));
  await b.c.faire({ quoi: "pose", id: "livre", noms: ["Alarm"] });
  assert.deepEqual(b.log.ecrits, [lignes]);
  /* la réponse arrive après que le joueur a ouvert quelqu'un d'autre */
  let lache; b.reponds(() => new Promise((ok) => { lache = () => ok({ vue: vue(), choix: [{ path: "levels[9].class", value: "Bard" }] }); }));
  const attente = b.c.faire({ quoi: "pv", pv: "fixed" }); await calme();
  b.etat.document = doc("autre"); b.c.suivre("class"); lache(); await attente;
  assert.equal(b.etat.niveaux, null, "un autre personnage : les niveaux se ferment");
  assert.equal(b.log.fermes >= 1, true); assert.equal(b.log.ecrits.length, 1, "⛔ rien chez l'autre");
});

test("4 bis — 👁️ une création qui change rejoue les niveaux ; un document déjà monté s'ouvre seul ; le Menu ferme un recopié", async () => {
  const b = banc(doc("a", [{ path: "levels.done", value: 2 }]));
  b.c.suivre("concept"); await calme(); await calme();
  assert.equal(b.etat.niveaux && b.etat.niveaux.monte, false, "ouvert, sans monter");
  const avant = b.dits.length;
  b.c.suivre("concept"); assert.equal(b.log.plusTard, undefined, "rien n'a changé, rien ne part");
  b.etat.document = { ...b.etat.document, name: "Maren Ash" }; b.c.suivre("concept"); b.log.plusTard(); await calme();
  assert.equal(b.dits.length, avant + 1); assert.equal(b.dits.at(-1).doc.name, "Maren Ash");
  const r = banc(doc("b")); await r.c.ouvrir({ id: "copie", tenu: false, monte: true });
  assert.equal(r.dits[0].doc, undefined, "⛔ le document d'à côté n'est pas le sien");
  r.c.suivre("species"); assert.ok(r.etat.niveaux); r.c.suivre("universe"); assert.equal(r.etat.niveaux, null);
});

test("4 ter — 🛑 défaire se demande ; un refus se dit ; un niveau confirmé rend la fiche", async () => {
  const b = banc(doc("a")); await b.c.ouvrir({ id: "a", tenu: true, monte: true });
  b.c.faire({ quoi: "demandeDefait", n: 2 });
  assert.equal(b.dits.length, 1, "⛔ rien ne part avant la réponse");
  const p = b.log.popups.at(-1); assert.equal(p.exigeUneReponse, true); assert.deepEqual(p.actions.map((a) => a.mot), ["Keep it", "Drop level 2"]);
  p.actions[1].faire(); await calme(); assert.deepEqual(b.dits.at(-1).gestes, [{ quoi: "defait", n: 2 }]);
  b.reponds(() => ({ vue: vue(), mot: "Something is still to choose." })); await b.c.faire({ quoi: "confirme" });
  assert.equal(b.log.popups.at(-1).texte, "Something is still to choose."); assert.equal(b.etat.niveaux.monte, true);
  b.reponds(() => ({ vue: vue({ cours: false, etapes: [], attend: [], classe: null, lvl: 2, vers: 3 }) })); await b.c.faire({ quoi: "confirme" });
  assert.equal(N.ecranDesNiveaux(b.etat.niveaux, "review"), null, "la fiche");
  b.reponds(() => ({ vue: null, mot: "" })); const c = banc(doc("c")); c.reponds(() => ({ vue: null })); await c.c.ouvrir({ id: "c", tenu: true, monte: true });
  assert.equal(c.etat.niveaux.panne, N.MOTS_DES_NIVEAUX.sansBase, "un personnage inachevé le dit");
});

test("5 — 🎨 les écrans : un item par choix, et la paire de sortie vient de la coquille", () => {
  const actes = [], rend = (n, e) => E.renderNiveaux(n, e, (a) => actes.push(a));
  const g = rend(mode(), "class"), items = tous(g, "parcours-item");
  assert.deepEqual(items.map((x) => x.dataset.allume), ["true", "false"]);
  assert.match(mots(items[0]), /Your spellbook.*Alarm, Sleep/);
  tous(items[1], "niveau-porte")[0].dispatchEvent({ type: "click" });
  assert.deepEqual(actes.at(-1), { kind: "niveau", quoi: "ouvre", id: "pv" });
  assert.match(mots(g), /Also to choose for this level: Skills/, "ce qui attend ailleurs est nommé");
  for (const [n, e] of [[mode(), "class"], [mode({ item: "pv" }), "class"], [mode({ item: "livre" }), "class"], [mode({ item: "points" }), "skills"], [mode({ tenu: false }), "species"], [mode(), "review"], [mode({ vue: vue({ cours: false, etapes: [], attend: [] }) }), "class"]]) {
    const ecran = rend(n, e);
    const hotes = tous(ecran, "parcours-pied").filter((x) => "sortieIci" in x.dataset);
    assert.equal(hotes.length, 1, `${e} : un hôte de sortie`);
    assert.equal(tous(ecran, "sortie-bouton").length, 0, `${e} : ⛔ aucun bouton de sortie posé ici`);
    assert.ok(E.sortieDesNiveaux(n, e, ORDRE), `${e} : la paire est dite`);
  }
  assert.equal(rend(mode(), "species"), null);
  assert.equal(E.sortieDesNiveaux(mode(), "species", ORDRE), null);
  assert.equal(E.sortieDesNiveaux(mode(), "class", ORDRE).done.pret, false, "⛔ Done attend que l'étape soit réglée");
  const liste = rend(mode({ item: "livre" }), "class");
  assert.doesNotMatch(mots(liste), /Wish/, "ce qui n'est pas ouvert à ce personnage ne se glisse pas"); assert.match(mots(liste), /1 more ask/);
  const { act } = E.sortieDesNiveaux(mode({ item: "points" }), "skills", ORDRE).done;
  assert.deepEqual(act, { kind: "niveau", quoi: "signe", id: "points", garde: true }, "des points gardés se signent");
});

test("5 bis — 📜 le résumé liste ce qui change sans qu'on y touche", () => {
  const resume = { lvl: 2, cls: "Wizard 2", sous: "", lignes: [["Hit Points", "9", "15"], ["Arcane Recovery", "", "1"]], traits: [{ nom: "Scholar", sous: "Wizard 2", x: "Two points.", choisi: false }], sorts: [{ nom: "Alarm", choisi: true }, { nom: "Detect Magic", choisi: false }], partis: [], jour: false };
  const b = E.renderNiveaux(mode({ vue: vue({ pret: true, attend: [], resume }) }), "review", () => {});
  for (const m of [/Your spellbook.*Alarm, Sleep/, /Hit Points.*9 → 15/, /Arcane Recovery.*1/, /Detect Magic/, /Scholar/]) assert.match(mots(b), m);
  assert.equal(E.sortieDesNiveaux(mode({ vue: vue({ pret: true, attend: [], resume }) }), "review", ORDRE).done.mot, "Confirm");
  assert.match(mots(E.renderNiveaux(mode(), "review", () => {})), /Class.*Hit Points.*Skills/, "il manque des choix : il dit où");
});

test("6 — 🧠 le moteur garde les lignes `levels…` et ne les accuse pas", () => {
  const h = makeHarness(), d = acceptanceDocument(h.layers), lignes = [{ path: "levels.done", value: 7 }, { path: "levels[7].class", value: "Wizard" }, { path: "levels[7].pick[0]", value: "livre|Alarm" }, { path: "levels[7].d8", value: 5 }];
  d.build.choices.push(...lignes);
  const r = h.verbs.rebuild({ document: d });
  for (const { path } of lignes) { assert.ok(!r.unconsumed.includes(path), path); assert.ok(r.memos.some((m) => m.path === path && m.raison.length > 40), path); }
  assert.ok(lignes.every((l) => r.document.build.choices.some((c) => c.path === l.path && c.value === l.value)), "écrites, elles restent écrites");
  const ecrire = shell.slice(shell.indexOf("function ecrireLesNiveaux"), shell.indexOf("\n}\n", shell.indexOf("function ecrireLesNiveaux")));
  assert.match(ecrire, /filter\(\(c\) => !RACINE_DES_NIVEAUX\.test\(c\.path\)\)/, "la création n'est pas touchée");
  assert.match(ecrire, /choix\.filter\(\(c\) => c && RACINE_DES_NIVEAUX\.test\(c\.path\)\)/, "⛔ et rien d'autre qu'un niveau n'entre par là");
});
