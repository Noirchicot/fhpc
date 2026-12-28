/* ══ LE GARDE DES SORTS CHANGÉS HORS DES NIVEAUX — lot 410 ═══════════════════════════════════════
   ⚖️ Eric, 28/12 : *« également pour plus tard (notamment montée de niveaux), je ne vois pas de "manage spells" »*. La fiche a son
   bouton `Manage spells` ; `Change a spell` y ouvre Modify my character sur Class, où chaque classe qui lance des sorts a sa porte.

   ── CE QUE CES GARDES TIENNENT ─────────────────────────────────────────────
   1. L'ARRIVÉE — `#modify=<id>&spells` ouvre Modify sur Class ; sans `&spells`, sur Identity comme avant.
   2. LA CEINTURE — pendant un échange, la première tuile dit `Spells`, pas `Feat`.
   3. CLASS — une porte `Change spells` par classe qui a de quoi échanger, `Change cantrips` si elle n'échange que ses tours ;
      `Undo last change` défait le dernier échange de cette classe, après avoir demandé.
   4. LE BILAN — une porte par ce qui peut partir ; ⛔ ni `What changes` ni `Optional` ; `Confirm` attend un échange.
   5. DEUX PAGES — ce qui part, `Next`, ce qui prend sa place : ⛔ jamais les deux sur la même page, qui défilait sur un téléphone.
      Vrai aussi de l'échange permis d'un level up. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();
const N = await import("../ui/builder/niveaux.mjs");
const E = await import("../ui/builder/niveaux-ecran.mjs");
const { ceinture, STEPS, DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DU_DON, DRAPEAU_DE_L_ECHANGE, drapeauDeLEtapeDuNiveau } = await import("../ui/builder/etapes.mjs");
const { lireLArrivee } = await import("../ui/builder/campagne.mjs");
const lis = (f) => fs.readFileSync(new URL(`../ui/builder/${f}`, import.meta.url), "utf8");
const shell = stripComments(lis("shell.mjs"));

const vue = (plus = {}) => ({ nom: "Maren Oak", lvl: 6, cls: "Sorcerer 4, Warlock 2", sub: "", rules: "fh", vers: 7, cours: false, hors: false, echange: null, classe: null,
  classes: { siennes: [{ nom: "Sorcerer", n: 4, sous: "", plein: false, moins: null }, { nom: "Warlock", n: 2, sous: "", plein: false, moins: null }, { nom: "Fighter", n: 1, sous: "", plein: false, moins: null }], autres: [] },
  etapes: [], attend: [], pret: false, resume: null, base: 6, fait: 0, niveaux: [], suite: false, creation: {}, prochains: [], espece: "Elf", destin: null, caracs: [], dons: [], retires: [],
  echangeables: [{ classe: "Sorcerer", quoi: ["Swap a cantrip", "Swap a spell"] }, { classe: "Warlock", quoi: ["Swap a cantrip"] }], echanges: [], ...plus });
const mode = (plus = {}) => ({ id: "a", tenu: false, monte: false, vue: vue(), attente: false, panne: null, item: null, creation: false, autres: false, neufDe: false, volet: null, rang: null, ...plus });
const ORDRE = ["concept", "species", "background", "destiny", "class", "abilities", "skills", "equipment", "complete", "review"];
const mots = (n) => n.textContent;
const tous = (n, classe) => { const l = []; (function va(x) { for (const e of x.childNodes || []) { if (typeof e.className === "string" && e.className.split(" ").includes(classe)) l.push(e); va(e); } })(n); return l; };
const rends = (n, e) => { const actes = []; return { ecran: E.renderNiveaux(n, e, (a) => actes.push(a)), actes, clic(x) { x.dispatchEvent({ type: "click" }); return actes.at(-1); } }; };
const options = (noms, rang) => noms.map((nom) => ({ nom, ...(rang === undefined ? {} : { rang }) }));
/* les deux étapes d'un échange, telles que la page du site les dit (rejoue.js, `dit`) */
const TOURS = (part = [], vient = []) => ({ id: "tours", ou: "class", titre: "Cantrips", mot: "From the Sorcerer list.", genre: "liste", n: part.length, bon: vient.length === part.length, attend: vient.length !== part.length, facultatif: true, pris: vient,
  options: options(["Light", "Mending", "Message"], 0), oubli: { id: "oubli:tours", titre: "Swap a cantrip", pris: part, options: options(["Fire Bolt", "Mage Hand"]) } });
const SORTS = (part = [], vient = []) => ({ id: "sorts", ou: "class", titre: "Spells", mot: "Up to level 2, from the Sorcerer list.", genre: "liste", n: part.length, bon: vient.length === part.length, attend: vient.length !== part.length, facultatif: true, pris: vient,
  options: [...options(["Sleep", "Shield"], 1), ...options(["Blur", "Web"], 2)], oubli: { id: "oubli:sorts", titre: "Swap a spell", pris: part, options: options(["Detect Magic", "Magic Missile"]) } });
const enEchange = (sorts = SORTS(), plus = {}) => mode({ monte: true, vue: vue({ cours: true, hors: true, echange: "Sorcerer", vers: 6, echangeables: [], etapes: [TOURS(), sorts], pret: sorts.oubli.pris.length > 0 && sorts.bon }), ...plus });

test("1 — 🚪 l'arrivée : #modify=<id>&spells ouvre Modify sur Class", () => {
  assert.deepEqual(lireLArrivee({ hash: "#modify=s%201&spells" }), { geste: "modifier", id: "s 1", vers: "sorts" });
  assert.deepEqual(lireLArrivee({ hash: "#modify=s%201" }), { geste: "modifier", id: "s 1" }, "sans &spells : comme avant");
  for (const hash of ["#modify=", "#modify=a&spell", "#modify=a&spells&x", "#level=a&spells"]) assert.equal(lireLArrivee({ hash }), null, hash);
  assert.match(shell, /modifierLePersonnage\(arrivee\.id, arrivee\.vers\)/);
  assert.match(shell, /if \(vers === "sorts"\) \{ const classe = STEPS\.findIndex\(\(s\) => s\.id === "class"\); if \(state\.step === classe\) openSurface\(\); else goToStep\(classe\); return; \}/, "Class, et non Identity");
});

test("2 — 🧭 la ceinture : pendant un échange, la première tuile dit Spells", () => {
  const noms = (drapeaux) => ceinture(drapeaux).map((s) => s.mot);
  assert.deepEqual(noms([DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DE_L_ECHANGE, drapeauDeLEtapeDuNiveau("class")]), ["Menu", "Spells", "Class", "Sheet"]);
  assert.equal(noms([DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DU_DON])[1], "Feat", "un don dit toujours Feat"); assert.equal(STEPS.find((s) => s.id === "complete").label, "Level up");
  assert.match(shell, /donEnCours\(state\.niveaux\) === null \? \[\] : \[echangeEnCours\(state\.niveaux\) \? DRAPEAU_DE_L_ECHANGE : DRAPEAU_DU_DON\]/, "la coquille lève l'un ou l'autre");
  assert.equal(N.echangeEnCours(enEchange()), "Sorcerer"); assert.equal(N.echangeEnCours(mode()), null); assert.equal(N.donEnCours(enEchange()), "", "rien à lire : l'échange est tout ce qui change"); assert.equal(N.resteAVoir(enEchange()), false);
  assert.equal(N.motDeLaTuile(enEchange(), "complete"), "Sorcerer", "la tuile dit de quelle classe"); assert.equal(N.motDeLaTuile(enEchange(), "class"), "Optional");
});

test("3 — 🎓 Class : Change spells par classe, Change cantrips, Undo last change", () => {
  const { ecran, clic } = rends(mode(), "class"), rangs = tous(ecran, "niveau-rang");
  assert.deepEqual(rangs.map(mots), ["Levels 1 to 6", "Change spells", "Change cantrips"], "le guerrier n'a pas de porte, le sorcier n'échange que ses tours");
  assert.deepEqual(clic(rangs[1]), { kind: "niveau", quoi: "sorts", classe: "Sorcerer" }); assert.deepEqual(clic(rangs[2]), { kind: "niveau", quoi: "sorts", classe: "Warlock" });
  assert.match(mots(ecran), /Change spells: one you know for another, outside of a level up\./, "la boîte bleue le dit");
  const sans = rends(mode({ vue: vue({ echangeables: [] }) }), "class"); assert.ok(!/Change spells/.test(mots(sans.ecran)), "sans sort à changer : ni porte ni phrase");
  const faits = [{ k: 0, classe: "Sorcerer", n: 6, part: ["Sleep"], vient: ["Shield"] }, { k: 2, classe: "Sorcerer", n: 6, part: ["Detect Magic"], vient: ["Blur"] }, { k: 3, classe: "Warlock", n: 6, part: ["Hex"], vient: ["Armor of Agathys"] }];
  const apres = rends(mode({ vue: vue({ echanges: faits }) }), "class"), defaire = tous(apres.ecran, "niveau-rang").filter((b) => mots(b) === "Undo last change");
  assert.equal(defaire.length, 2, "une par classe qui a changé quelque chose");
  assert.deepEqual(apres.clic(defaire[0]), { kind: "niveau", quoi: "defaitEchange", k: 2, part: "Detect Magic", vient: "Blur" }, "le DERNIER échange de cette classe");
  const src = stripComments(lis("niveaux.mjs")); assert.match(src, /defaitEchange: \(a\) => dire\(\{ titre: "Undo this change\?"/, "défaire demande d'abord"); assert.match(src, /async sorts\(a\) \{\s*const r = await envoyer\(\[\{ quoi: "sorts", classe: a\.classe \}\]\)/);
  assert.match(src, /v\.echange \? "Drop this change\?" : "Drop this feat\?"/); assert.match(src, /v\.echange \? "Leave this change\?"/);
});

test("4 — 📋 le bilan de l'échange : une porte par ce qui peut partir, Confirm attend un échange", () => {
  const n = enEchange(), { ecran, clic } = rends(n, "complete"), portes = tous(ecran, "niveau-porte");
  assert.equal(mots(tous(ecran, "guide-titre")[0]), "Sorcerer spells"); assert.deepEqual(portes.map(mots), ["Swap a cantrip", "Swap a spell"], "⛔ ni What changes ni Optional");
  assert.equal(tous(ecran, "parcours-voyant").length, 0, "rien n'attend tant que rien ne part");
  assert.deepEqual(clic(portes[1]), { kind: "niveau", quoi: "choix", id: "sorts", etape: "class", volet: "oubli" }, "la porte ouvre ce qui part");
  assert.equal(E.sortieDesNiveaux(n, "complete", ORDRE).done.pret, false, "Confirm attend"); assert.equal(E.sortieDesNiveaux(n, "complete", ORDRE).retour.mot, "Cancel");
  const parti = enEchange(SORTS(["Detect Magic"], [])), b = rends(parti, "complete");
  assert.equal(tous(b.ecran, "parcours-voyant").length, 1); assert.match(mots(b.ecran), /Still to do: choose what takes its place\./); assert.equal(E.sortieDesNiveaux(parti, "complete", ORDRE).done.pret, false);
  const fait = enEchange(SORTS(["Detect Magic"], ["Blur"])), c = rends(fait, "complete");
  assert.equal(tous(c.ecran, "parcours-item").filter((x) => x.dataset.allume === "true").length, 1, "le voyant s'allume"); assert.match(mots(c.ecran), /Detect Magic leaves, Blur comes/); assert.match(mots(c.ecran), /Confirm, and the sheet has this change\./);
  assert.equal(E.sortieDesNiveaux(fait, "complete", ORDRE).done.pret, true, "Confirm s'ouvre");
});

test("5 — 📄 deux pages : ce qui part, Next, ce qui prend sa place ; jamais les deux ensemble", () => {
  /* page 1, rien ne part encore : les sorts qu'il sait, une place Leaves, Done ne signe rien */
  const vide = enEchange(SORTS(), { item: "sorts", volet: "oubli", duBilan: true }), p1 = rends(vide, "class");
  assert.equal(mots(tous(p1.ecran, "parcours-item-titre")[0] || tous(p1.ecran, "guide-titre")[0] || p1.ecran).includes("Swap a spell"), true); assert.equal(tous(p1.ecran, "choix-glisse").length, 1, "une seule liste : ce qui part");
  assert.ok(/Detect Magic/.test(mots(p1.ecran)) && !/Blur/.test(mots(p1.ecran)), "ce qui vient n'est pas sur cette page");
  assert.deepEqual(E.sortieDesNiveaux(vide, "class", ORDRE).done, { mot: "Done", pret: true, act: { kind: "niveau", quoi: "signe", id: "sorts", etape: "class", garde: false } });
  /* page 1, un sort est parti : Next */
  const parti = enEchange(SORTS(["Detect Magic"], []), { item: "sorts", volet: "oubli", duBilan: true });
  assert.deepEqual(E.sortieDesNiveaux(parti, "class", ORDRE).done, { mot: "Next", pret: true, act: { kind: "niveau", quoi: "place" } }); assert.match(mots(rends(parti, "class").ecran), /Detect Magic leaves: Next shows what can take its place/);
  /* page 2 : les niveaux de sort en onglets, le plus haut ouvert, son titre ; Back revient à ce qui part */
  const place = { ...parti, volet: null }, p2 = rends(place, "class");
  assert.equal(tous(p2.ecran, "choix-glisse").length, 1, "une seule liste : ce qui vient"); assert.ok(/Level 2 spells/.test(mots(p2.ecran)) && /Blur/.test(mots(p2.ecran)) && !/Magic Missile/.test(mots(p2.ecran)));
  assert.equal(tous(p2.ecran, "skills-onglet").length, 2, "un onglet par niveau de sort"); assert.match(mots(p2.ecran), /Detect Magic leaves: choose what takes its place\./);
  const s2 = E.sortieDesNiveaux(place, "class", ORDRE); assert.deepEqual(s2.retour, { act: { kind: "niveau", quoi: "part" } }); assert.equal(s2.done.pret, false, "Done attend ce qui prend la place");
  assert.equal(E.sortieDesNiveaux({ ...enEchange(SORTS(["Detect Magic"], ["Blur"]), { item: "sorts", duBilan: true }) }, "class", ORDRE).done.pret, true);
  /* tant que rien ne part, il n'y a pas de seconde page, même ouverte sans volet */
  assert.equal(E.sortieDesNiveaux(enEchange(SORTS(), { item: "sorts" }), "class", ORDRE).done.mot, "Done"); assert.equal(tous(rends(enEchange(SORTS(), { item: "sorts" }), "class").ecran, "choix-glisse").length, 1);
  /* le menu de l'étape ouvre lui aussi par ce qui part */
  const guide = rends(enEchange(), "class"), porte = tous(guide.ecran, "niveau-porte").find((b) => mots(b) === "Swap a spell"); assert.deepEqual(guide.clic(porte), { kind: "niveau", quoi: "ouvre", id: "sorts", volet: "oubli" });
  assert.equal(mots(tous(guide.ecran, "guide-titre")[0]), "Sorcerer spells");
  /* l'échange PERMIS d'un level up a les mêmes deux pages (lot 406 : une seule, qui défilait) */
  const niveau = mode({ monte: true, item: "sorts", volet: "oubli", vue: vue({ cours: true, vers: 7, classe: { nom: "Sorcerer", n: 5, sous: "" }, etapes: [SORTS(["Detect Magic"], [])] }) });
  assert.equal(E.sortieDesNiveaux(niveau, "class", ORDRE).done.mot, "Next"); assert.equal(tous(rends(niveau, "class").ecran, "choix-glisse").length, 1);
  const src = stripComments(lis("niveaux.mjs")); assert.match(src, /place: \(\) => \{ Object\.assign\(state\.niveaux, \{ volet: null, rang: null, onglet: 0 \}\)/); assert.match(src, /part: \(\) => \{ Object\.assign\(state\.niveaux, \{ volet: VOLET_DE_L_ECHANGE \}\)/);
  assert.equal(E.VOLET_DE_L_ECHANGE, "oubli"); assert.equal(N.VOLET_DE_L_ECHANGE, "oubli");
});

test("6 — 🎨 une porte de Class garde l'encre de l'organe bouton : `.niveau-rang` ne dit l'encre qu'au titre d'un rang", () => {
  /* 📏 MESURÉ de jour, sur un téléphone : `Levels 1 to 6`, `Change spells` et `Undo last change` étaient un mot sombre sur une
     porte sombre. Les portes de Class portent `niveau-rang` comme les titres de `What changes` ; l'encre des titres les couvrait. */
  const css = lis("shell.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const regles = [...css.matchAll(/(?<=\})\s*([^{}]*\.niveau-rang(?![\w-])[^{}]*)\{([^}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
  assert.ok(regles.length >= 2, "les règles de .niveau-rang sont là");
  for (const [selecteur, corps] of regles) if (/(^|;)\s*color\s*:/.test(corps)) assert.match(selecteur, /\.niveau-sous-titre\.niveau-rang/, `l'encre n'est dite qu'au titre : ${selecteur}`);
  assert.match(stripComments(lis("niveaux-ecran.mjs")), /bouton\("parcours-item-porte niveau-porte niveau-rang"/, "les portes de Class sont des boutons de l'organe");
});
