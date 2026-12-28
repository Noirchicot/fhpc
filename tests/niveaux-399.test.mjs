/* ══ LE GARDE DES NIVEAUX — monter un personnage avec le builder — lot 399 ═════════════════════════
   ⚖️ Eric, 27/12 : *« Je voudrais qu'on utilise le builder pour faire monter le perso en niveau »* · « Toutes les étapes » ·
   *« tu as un highlight sur les étapes du builder ou il y a quelque chose à modifier »* · *« Tout joueur à accès au builder
   (pas le cheat) et refaire son perso de A à Z »* · *« Une petite fiche de résumé de level up les listera »* · *« Monter et
   descendre de niveau doit pouvoir être commandé dans class »* · *« un onglet de complétion en 9 »*.

   ── CE QUE CES GARDES TIENNENT ─────────────────────────────────────────────
   1. L'ADRESSE — `#level=<id>&class=<Class>` arrive, la page de coulisse s'ouvre avec `&levels` : ⛔ le contrat du site.
   2. QUEL ÉCRAN — la création reste où aucun niveau ne demande rien ; un personnage recopié ne la rouvre pas, il la montre.
   3. LA CEINTURE — les étapes à choisir s'allument, le vert revient quand c'est réglé, `Done` mène à la suivante ; l'onglet
      de complétion n'est là que pendant une montée, et Inheritance s'appelle Evolution au-dessus du niveau 1.
   4. LA CONDUITE — le document part, ses lignes `levels…` reviennent ; ⛔ une réponse tardive ne s'écrit nulle part.
   5. LES ÉCRANS — un item par choix, ⛔ aucun bouton de sortie posé ici : la coquille les fabrique ; les étapes de rappel
      (Species, Evolution, Destiny, Abilities) disent ce que la création a donné, puis ce que les niveaux y ajoutent.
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
const { ceinture, STEPS, DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS } = await import("../ui/builder/etapes.mjs");
const shell = stripComments(fs.readFileSync(new URL("../ui/builder/shell.mjs", import.meta.url), "utf8"));

/* ── LES VUES, telles que la page du site les rend ── */
const PV = { id: "pv", ou: "class", titre: "Hit Points", genre: "pv", n: 1, bon: false, attend: true, pris: [], de: 6, con: 2, fixe: 4, jet: null };
const SORTS = { id: "livre", ou: "class", titre: "Your spellbook", genre: "liste", n: 2, bon: true, attend: false, pris: ["Alarm", "Sleep"], options: [{ nom: "Alarm" }, { nom: "Sleep" }, { nom: "Shield" }, { nom: "Wish", non: "Level 17" }] };
const POINTS = { id: "points", ou: "skills", titre: "Skill points", genre: "points", n: 1, bon: true, attend: true, pris: [], libre: 2, lie: 0, reste: 2, resteLie: 0, parmi: [], venus: [["Wizard 2", 2]], groupes: [["Knowledge", [{ nom: "Arcana", ab: "INT", genre: "skill", r: 1, plus: 0, monte: true }]]] };
const vue = (plus = {}) => ({ nom: "Maren Oak", lvl: 1, cls: "Wizard 1", sub: "", rules: "fh", vers: 2, cours: true, classe: { nom: "Wizard", n: 2, sous: "" }, classes: { siennes: [{ nom: "Wizard", n: 1, sous: "", plein: false, moins: null }], autres: [{ nom: "Bard", non: "Charisma 13", donne: "" }] },
  etapes: [SORTS, PV, POINTS], attend: ["class", "skills"], pret: false, resume: null, base: 1, fait: 1, niveaux: [], suite: false, creation: { background: [["Feats", "Lucky"]], species: [["Traits", "Trance"]] },
  prochains: [{ classe: "Wizard", n: 4 }], espece: "Elf", destin: DESTIN, caracs: CARACS, ...plus });
const palier = (n, pb, score) => ({ n, pb, score, puissance: score > 8 ? 4 : 3, des: score > 8 ? [4, 6, 8] : [4, 6], vibs: score > 8 ? ["Dawn", "Ember"] : ["Dawn"] });
const DESTIN = { nom: "The Sun", clef: "XIX", carac: "Charisma", impact: 2, autre: 2, eveils: 0, cartes: [], depart: { clef: "XIX", nom: "The Sun", eveils: 0 }, pouvoir: null, ici: palier(4, 2, 8), vers: palier(5, 3, 9), paliers: [palier(1, 2, 8), palier(5, 3, 9)] };
const CARACS = [{ clef: "STR", nom: "Strength", depart: 8, niveaux: [{ n: 4, plus: 1 }], evenements: [{ k: 0, n: 4, plus: 2, note: "Old gauntlets" }], score: 11, mod: 0, porte: 11 }];
const mode = (plus = {}) => ({ id: "a", tenu: true, monte: true, vue: vue(), attente: false, panne: null, item: null, creation: false, autres: false, neufDe: false, ...plus });
const SOUS = { id: "sous", ou: "class", titre: "Wizard subclass", genre: "liste", n: 1, bon: false, attend: true, pris: [], options: [{ nom: "Evoker" }, { nom: "Diviner" }] };
const ORDRE = ["concept", "species", "background", "destiny", "class", "abilities", "skills", "equipment", "complete", "review"];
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
  assert.deepEqual(ecran(mode()), [null, "espece", "evolution", "arcanes", "guide", "caracs", "guide", null, "bilan", null]);
  assert.deepEqual(ecran(mode({ tenu: false })), ["identite", "espece", "evolution", "arcanes", "guide", "caracs", "guide", "acquis", "bilan", "fiche"]);
  const libre = vue({ cours: false, etapes: [], attend: [], classe: null });
  /* 🔄 LOT 406 — Eric, 28/12 : *« Create et modify sont juste différents dans le sens où pour l'un on part de zéro »* : au niveau 1,
     une création faite a déjà les écrans de Modify (les dons sur Evolution, la carte et les éveils sur Destiny, les scores sur
     Abilities) ; l'espèce reste celle de la création. Et l'étape du bilan, sans niveau en cours, attend. */
  assert.deepEqual(ecran(mode({ vue: libre, monte: false })), [null, null, "evolution", "arcanes", "depart", "caracs", null, null, "attente", null], "au niveau 1, la création, et ce que Modify permet");
  const monte = { ...libre, lvl: 5 };
  assert.deepEqual(ecran(mode({ vue: monte, monte: false })), [null, "espece", "evolution", "arcanes", "depart", "caracs", null, null, "attente", null]);
  assert.equal(N.ecranDesNiveaux(mode({ vue: { ...monte, destin: null } }), "destiny"), null, "sans arcane, rien à rappeler");
  for (const e of ["class", "species", "background", "destiny", "abilities"]) assert.equal(N.ecranDesNiveaux(mode({ creation: true, vue: monte }), e), null, `« Level 1 » rouvre l'écran de création de toujours : ${e}`);
  const lachee = mode({ vue: monte, cree: (e) => e !== "species" });
  assert.equal(N.ecranDesNiveaux(lachee, "species"), null, "⛔ une espèce lâchée n'a rien à rappeler : son catalogue revient");
  assert.equal(N.ecranDesNiveaux(lachee, "background"), "evolution");
  assert.equal(N.ecranDesNiveaux(mode({ vue: libre, catalogue: true }), "class"), "classes", "Choose another class : le catalogue de toujours");
  assert.equal(N.ecranDesNiveaux(mode({ item: "pv" }), "class"), "item");
  assert.equal(N.ecranDesNiveaux(mode({ item: "sous", vue: vue({ etapes: [SOUS] }) }), "class"), "sousclasses", "une sous-classe se prend dans le même catalogue");
  assert.equal(N.ecranDesNiveaux(mode({ item: "evenement" }), "abilities"), "evenement");
  assert.equal(N.ecranDesNiveaux(mode({ item: "pv" }), "skills"), "guide", "un item d'une autre étape n'ouvre rien ici");
  for (const n of [null, mode(), mode({ tenu: false })]) assert.equal(N.ecranDesNiveaux(n, "universe"), null, "le Menu reste le Menu");
  assert.equal(N.ecranDesNiveaux(mode({ vue: null, attente: true, monte: false }), "species"), null, "en attendant, la création");
  assert.equal(N.ecranDesNiveaux(mode({ vue: null, attente: true }), "class"), "attente");
});

test("3 — 💡 les étapes allumées, le vert, et où mène Done", () => {
  assert.deepEqual(N.etapesAllumees(mode()), ["class", "skills"]);
  assert.deepEqual(N.etapesAllumees(null), []);
  assert.deepEqual(N.etapesAllumees(mode({ vue: vue({ cours: false, attend: [], etapes: [] }) })), ["class"], "Level up touché, aucune classe choisie : c'est elle qui attend");
  assert.equal(N.etapeRegleeParLesNiveaux(mode(), "class"), false);
  /* 🔄 LOT 406 — une étape est réglée quand plus AUCUN de ses choix n'attend : c'est chaque choix qui le dit */
  assert.equal(N.etapeRegleeParLesNiveaux(mode({ vue: vue({ attend: ["skills"], etapes: [SORTS, { ...PV, attend: false, bon: true }, POINTS] }) }), "class"), true);
  assert.equal(N.etapeRegleeParLesNiveaux(mode(), "species"), null, "la création répond pour elle-même");
  assert.equal(N.etapeRegleeParLesNiveaux(mode({ tenu: false }), "species"), true, "ce qui est recopié est fait");
  /* 🗄️ LOT 406 — `etapeSuivante` n'existe plus : `Done` ne mène plus à l'étape allumée suivante, il ramène au bilan (Eric, 28/12 :
     *« quand j'ai validé mon choix je reviens à l'étape bilan »*). */
  assert.equal(N.etapeSuivante, undefined);
  const plusRien = mode({ vue: vue({ attend: [], etapes: [SORTS, { ...PV, attend: false, bon: true }, { ...POINTS, attend: false }] }) });
  assert.deepEqual(N.etapesAllumees(plusRien), ["complete"], "plus rien à choisir : c'est l'onglet de complétion qui attend");
  assert.equal(N.motDeLaTuile(mode(), "class"), "Level 2");
  assert.equal(N.motDeLaTuile(mode({ creation: true }), "class"), "Level 1");
  assert.deepEqual(N.drapeauxDuRecopie(mode({ tenu: false, vue: vue({ rules: "srd" }) })), []);
  assert.ok(N.drapeauxDuRecopie(mode({ tenu: false })).includes("fh.skills"));
  assert.equal(N.drapeauxDuRecopie(mode()), null, "un personnage tenu garde SA pile");
  const belt = shell.slice(shell.indexOf("function paintBelt"), shell.indexOf("\n}\n", shell.indexOf("function paintBelt")));
  assert.match(belt, /etapesAllumees\(state\.niveaux\)\.includes\(racine\)\) item\.dataset\.appel = "true"/);
  assert.match(belt, /else delete item\.dataset\.appel/, "⛔ une étape réglée s'éteint");
});

test("3 ter — 🏁 la ceinture d'une montée : Complete en 9, Evolution au-dessus du niveau 1", () => {
  const fh = ["fh.inheritance", "fh.destiny", "fh.skills"], mots = (l) => ceinture(l).map((c) => c.mot);
  assert.ok(!mots(fh).includes("Complete") && mots(fh).includes("Inheritance"), "la création est celle de toujours");
  assert.ok(mots([...fh, DRAPEAU_DES_NIVEAUX]).includes("Evolution"));
  const cours = ceinture([...fh, DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS]);
  /* 🔄 LOT 406 — Eric, 28/12 : *« on raccourcit le carrousel, on enlève les étapes inutiles. Étape 1 fiche de résumé »*. Le bilan
     (`Level up`) est la PREMIÈRE étape, et la ceinture d'un niveau ne garde que les étapes où ce niveau a quelque chose.
     🗄️ Lot 399 : `Complete`, en 9, au bout de toute la ceinture. */
  assert.deepEqual(cours.map((c) => c.mot), ["Menu", "Level up", "Sheet"], "sans étape levée, le bilan seul entre les deux bouts");
  assert.deepEqual(ceinture([...fh, DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, "niveaux.ici.class", "niveaux.ici.skills"]).map((c) => `${c.numero} ${c.mot}`), ["0 Menu", "1 Level up", "2 Class", "3 Skills", "4 Sheet"]);
  assert.equal(ceinture([...fh, DRAPEAU_DU_COURS, "niveaux.hors"])[1].mot, "Feat", "un don posé hors des niveaux le dit sur le premier cran");
  assert.ok(STEPS.findIndex((s) => s.id === "complete") < STEPS.findIndex((s) => s.id === "concept"));
  assert.match(shell, /\.\.\.\(evolue\(state\.niveaux\) \? \[DRAPEAU_DES_NIVEAUX\] : \[\]\), \.\.\.duNiveau\]/);
  assert.match(shell, /const duNiveau = niveauEnCours\(state\.niveaux\) \? \[DRAPEAU_DU_COURS, /, "et, pendant un niveau, les drapeaux de ses seules étapes");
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
  /* 🔄 LOT 406 — un niveau rendu (`Drop level 2`) n'est plus une montée en cours : `monte` retombe ; le refus, lui, se dit toujours */
  assert.equal(b.log.popups.at(-1).texte, "Something is still to choose."); assert.equal(b.etat.niveaux.monte, false);
  b.reponds(() => ({ vue: vue({ cours: false, etapes: [], attend: [], classe: null, lvl: 2, vers: 3 }) })); await b.c.faire({ quoi: "confirme" });
  assert.equal(b.log.alle.at(-1), "review", "la fiche"); assert.equal(N.ecranDesNiveaux(b.etat.niveaux, "review"), null);
  b.reponds(() => ({ vue: null, mot: "" })); const c = banc(doc("c")); c.reponds(() => ({ vue: null })); await c.c.ouvrir({ id: "c", tenu: true, monte: true });
  assert.equal(c.etat.niveaux.panne, N.MOTS_DES_NIVEAUX.sansBase, "un personnage inachevé le dit");
});

test("4 quater — ➖ descendre rend le dernier niveau de CETTE classe, après la question ; la création ne se rend pas", async () => {
  const b = banc(doc("a")); await b.c.ouvrir({ id: "a", tenu: true });
  b.c.faire({ quoi: "descend", classe: "Wizard", rang: 3, n: 4 });
  const p = b.log.popups.at(-1); assert.equal(b.dits.length, 1); assert.deepEqual(p.actions.map((a) => a.mot), ["Keep it", "Drop Wizard 3"]);
  p.actions[1].faire(); await calme(); assert.deepEqual(b.dits.at(-1).gestes, [{ quoi: "retire", classe: "Wizard" }]);
  b.c.faire({ quoi: "pourquoi" }); assert.equal(b.log.popups.at(-1).texte, N.MOTS_DES_NIVEAUX.cree);
  assert.equal(N.motDuMoins(mode({ tenu: false })), N.MOTS_DES_NIVEAUX.recopie);
  b.c.faire({ quoi: "classe", classe: "Bard", non: "Charisma 13" });
  assert.equal(b.log.popups.at(-1).texte, "Charisma 13."); assert.equal(b.dits.length, 2, "⛔ une classe fermée dit pourquoi, rien ne part");
});

test("4 quinquies — ✍️ Done signe ; une hausse exceptionnelle demande d'où elle vient", async () => {
  const b = banc(doc("a")); await b.c.ouvrir({ id: "a", tenu: true, monte: true });
  await b.c.faire({ quoi: "valide", id: "destin", etape: "destiny" });
  assert.deepEqual(b.dits.at(-1).gestes, [{ quoi: "signe", id: "destin" }]); assert.equal(b.log.alle.at(-1), "complete", "🔄 lot 406 : puis le bilan, où l'on voit ce qui reste");
  await b.c.faire({ quoi: "choisit", id: "sous", nom: "Evoker" });
  assert.deepEqual(b.dits.at(-1).gestes, [{ quoi: "pose", id: "sous", noms: ["Evoker"] }, { quoi: "signe", id: "sous" }], "Choose prend et signe");
  b.c.faire({ quoi: "hausse", ab: "STR", nom: "Strength", score: 9 }); b.c.faire({ quoi: "combien", plus: 2 });
  b.reponds(() => ({ vue: vue(), mot: "Say what gave it." })); await b.c.faire({ quoi: "evenement" });
  assert.equal(b.etat.niveaux.item, "evenement", "sans note, l'écran reste"); assert.equal(b.log.popups.at(-1).titre, "Strength");
  b.reponds(() => ({ vue: vue() })); b.c.faire({ quoi: "note", texte: "Old gauntlets" }); await b.c.faire({ quoi: "evenement" });
  assert.deepEqual(b.dits.at(-1).gestes, [{ quoi: "evenement", ab: "STR", plus: 2, note: "Old gauntlets" }]); assert.equal(b.etat.niveaux.item, null);
});

test("5 — 🎨 les écrans : un item par choix, et la paire de sortie vient de la coquille", () => {
  const actes = [], rend = (n, e) => E.renderNiveaux(n, e, (a) => actes.push(a));
  const g = rend(mode(), "class"), items = tous(g, "parcours-item");
  /* 🔄 LOT 406 — l'étape ne montre que SES choix : ce qui attend ailleurs se voit au bilan, où `Done` ramène */
  assert.deepEqual(items.map((x) => x.dataset.allume), ["true", "false"], "les deux choix d'ici, et eux seuls");
  /* 🔄 LOT 406 (Eric, 28/12) — la porte ne porte que son nom ; ce qu'on y a pris se lit dans la boîte bleue */
  assert.equal(mots(items[0]), "Your spellbook"); assert.match(mots(tous(g, "niveau-notes")[0]), /Your spellbook.*Alarm, Sleep.*Hit Points.*d6/);
  tous(items[1], "niveau-porte")[0].dispatchEvent({ type: "click" });
  assert.deepEqual(actes.at(-1), { kind: "niveau", quoi: "ouvre", id: "pv" });
  assert.match(mots(g), /Done takes you back to Level up, where you see what is left/, "le pied dit où mène Done");
  for (const [n, e] of [[mode(), "class"], [mode({ item: "pv" }), "class"], [mode({ item: "livre" }), "class"], [mode({ item: "points" }), "skills"], [mode({ tenu: false }), "species"], [mode({ tenu: false }), "equipment"], [mode(), "background"], [mode(), "destiny"], [mode(), "abilities"], [mode(), "complete"], [mode({ item: "vu" }), "complete"], [mode({ item: "evenement", saisie: { ab: "STR", nom: "Strength", score: 9, plus: 1, note: "" } }), "abilities"]]) {
    const ecran = rend(n, e);
    const hotes = tous(ecran, "parcours-pied").filter((x) => "sortieIci" in x.dataset);
    assert.equal(hotes.length, 1, `${e} : un hôte de sortie`);
    assert.equal(tous(ecran, "sortie-bouton").length, 0, `${e} : ⛔ aucun bouton de sortie posé ici`);
    assert.ok(E.sortieDesNiveaux(n, e, ORDRE), `${e} : la paire est dite`);
  }
  assert.equal(rend(mode(), "equipment"), null);
  assert.equal(E.sortieDesNiveaux(mode(), "equipment", ORDRE), null);
  assert.equal(E.sortieDesNiveaux(mode(), "class", ORDRE).done.pret, false, "⛔ Done attend que l'étape soit réglée");
  const liste = rend(mode({ item: "livre" }), "class");
  assert.doesNotMatch(mots(liste), /Wish/, "ce qui n'est pas ouvert à ce personnage ne se glisse pas"); assert.match(mots(liste), /1 more ask/);
  const { act } = E.sortieDesNiveaux(mode({ item: "points" }), "skills", ORDRE).done;
  assert.deepEqual(act, { kind: "niveau", quoi: "signe", id: "points", etape: "skills", garde: true }, "des points gardés se signent, et l'étape dit d'où revenir");
});

test("5 bis — 📜 le bilan dit ce qui manque, et What changes se lit en feuillets", () => {
  const resume = { lvl: 2, cls: "Wizard 2", sous: "", lignes: [["Hit Points", "9", "15"], ["Arcane Recovery", "", "1"]], traits: [{ nom: "Scholar", sous: "Wizard 2", x: "Two points.", choisi: false }], sorts: [{ nom: "Alarm", choisi: true, rang: 1 }, { nom: "Detect Magic", choisi: false, rang: 1 }], partis: [], jour: false };
  const fait = [SORTS, { ...PV, attend: false, bon: true, pris: ["4"] }, { ...POINTS, attend: false }];
  const fini = mode({ vue: vue({ pret: true, attend: [], resume, etapes: fait, vu: false }) }), b = E.renderNiveaux(fini, "complete", () => {});
  /* 🔄 LOT 406 — le bilan est une liste de portes : What changes, puis une porte par étape à choix, avec ce qui y est pris */
  for (const m of [/Level 2, Wizard 2/, /What changes.*Arcane Recovery, Scholar/, /Class.*Alarm, Sleep/, /Still to do: What changes/]) assert.match(mots(b), m);
  assert.equal(E.sortieDesNiveaux(fini, "complete", ORDRE).done.pret, false, "⛔ Confirm attend que What changes soit lu");
  const lu = mode({ vue: { ...fini.vue, vu: true } });
  assert.deepEqual([E.sortieDesNiveaux(lu, "complete", ORDRE).done.mot, E.sortieDesNiveaux(lu, "complete", ORDRE).done.pret], ["Confirm", true]);
  /* trois feuillets, aucun ne défile : les chiffres, les sorts sous leur niveau, ce qui est nouveau */
  assert.deepEqual(E.feuilletsDeCeQuiChange(fini).map((f) => f.mot), ["Numbers", "Spells", "New"]);
  const page = (i) => mode({ item: "vu", feuillet: i, vue: fini.vue }), dit = (i) => mots(E.renderNiveaux(page(i), "complete", () => {})), sort = (i) => E.sortieDesNiveaux(page(i), "complete", ORDRE);
  assert.match(dit(0), /What level 2 changes.*Hit Points9→15.*Arcane Recovery1/); assert.doesNotMatch(dit(0), /Detect Magic|Scholar/);
  assert.match(dit(1), /Level 1 spells.*Detect Magic/); assert.doesNotMatch(dit(1), /Alarm/, "un sort choisi n'est pas une nouveauté à lire");
  assert.match(dit(2), /New on the sheet.*Scholar/);
  assert.deepEqual([0, 1, 2].map((i) => sort(i).done.mot), ["Next", "Next", "Done"]);
  assert.deepEqual(sort(0).done.act, { kind: "niveau", quoi: "feuillet", i: 1 }); assert.deepEqual(sort(0).retour.act, { kind: "niveau", quoi: "ferme" });
  assert.deepEqual(sort(1).retour.act, { kind: "niveau", quoi: "feuillet", i: 0 }, "Back tourne la page en arrière"); assert.deepEqual(sort(2).done.act, { kind: "niveau", quoi: "vu" });
  assert.match(mots(E.renderNiveaux(mode(), "complete", () => {})), /Class.*Hit Points.*Skills/, "il manque des choix : il dit où");
  assert.equal(E.sortieDesNiveaux(mode(), "complete", ORDRE).done.pret, false);
  assert.equal(E.sortieDesNiveaux(mode({ vue: vue({ pret: true, attend: ["destiny"], resume }) }), "complete", ORDRE).done.pret, false, "⛔ ce qui attend d'être lu attend aussi Confirm");
});

test("5 ter — 🪜 Class : une ligne par classe, − et +, et le catalogue pour une autre", () => {
  const actes = [], siennes = [{ nom: "Wizard", n: 3, sous: "Evoker", plein: false, moins: 4 }, { nom: "Fighter", n: 1, sous: "", plein: true, moins: null }];
  const f = E.renderNiveaux(mode({ vue: vue({ lvl: 4, cours: false, etapes: [], attend: [], classe: null, classes: { siennes, autres: [] }, niveaux: [{ n: 4, classe: "Wizard" }] }) }), "class", (a) => actes.push(a));
  assert.equal(f.dataset.objet, "carte"); assert.equal(tous(f, "niveau-classe").length, 2);
  const [moins, plus, moins2, plus2] = tous(f, "niveau-cran"), clic = (x) => { x.dispatchEvent({ type: "click" }); return actes.at(-1); };
  assert.deepEqual(clic(moins), { kind: "niveau", quoi: "descend", classe: "Wizard", rang: 3, n: 4 });
  assert.deepEqual(clic(plus), { kind: "niveau", quoi: "classe", classe: "Wizard" });
  assert.deepEqual(clic(moins2), { kind: "niveau", quoi: "pourquoi" }, "rien à rendre : il dit pourquoi"); assert.equal(plus2.disabled, true);
  assert.match(mots(f), /Level 1.*Level 4.*Choose another class/);
});

test("5 quater — 🌱 les étapes de rappel : la création d'abord, puis ce que les niveaux ajoutent", () => {
  const lit = (n, e) => mots(E.renderNiveaux(n, e, () => {})), libre = (plus) => mode({ vue: vue({ lvl: 5, cours: false, etapes: [], attend: [], ...plus }) });
  assert.match(lit(libre({ niveaux: [{ n: 4, classe: "Wizard", don: "Strength +1, Dexterity +1" }] }), "background"), /Evolution.*Inheritance.*Lucky.*Level 4.*Strength \+1, Dexterity \+1, Wizard/);
  assert.match(lit(libre(), "background"), /Next: Wizard 4/); assert.match(lit(libre(), "species"), /Elf.*Trance/);
  const lus = [{ id: "destin", ou: "destiny", titre: "Destiny Score", genre: "destin", attend: true, bon: true, pris: [] }, { id: "espece", ou: "species", titre: "Elf", genre: "espece", attend: true, bon: true, pris: [], lignes: [{ nom: "Misty Step", x: "Once per Long Rest" }] }];
  const n = mode({ vue: vue({ etapes: lus, attend: ["species", "destiny"] }) });
  assert.match(lit(n, "destiny"), /Proficiency Bonus from \+2 to \+3, so your Destiny Score goes from 8 to 9\. It opens Potency 4, the d8, Ember\./);
  assert.match(lit(n, "species"), /gives this to your Elf.*Misty Step/);
  for (const [e, id] of [["destiny", "destin"], ["species", "espece"]]) assert.deepEqual(E.sortieDesNiveaux(n, e, ORDRE).done, { mot: "Done", pret: true, act: { kind: "niveau", quoi: "valide", id } });
  assert.match(lit(libre(), "abilities"), /Strength.*Creation 8, level 4 \+1.*11.*Old gauntlets.*At level 4/);
  assert.match(lit(mode({ item: "evenement", saisie: { ab: "STR", nom: "Strength", score: 9, plus: 2, note: "" } }), "abilities"), /Strength goes from 9 to 11/);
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
