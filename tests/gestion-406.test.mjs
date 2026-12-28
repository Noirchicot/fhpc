/* ══ LE GARDE DE LA GESTION DU PERSONNAGE — Level up refait, Modify my character — lot 406 ═══════
   ⚖️ Eric, 28/12 : *« Etape 1 fiche de résumé dans le builder »* · *« quand j'ai validé mon choix je reviens à l'étape bilan »* ·
   *« Modify my character. Je peux refaire mon perso de A à Z. Changer mon arcane, changer mon nombre d'awakenings (+1 à mon
   score) etc. Ajouter enlever des feats »* · *« Create et modify : sont juste différent dans le sens où pour l'un on part de
   zéro et pour l'autre d'un perso déjà créé »* · *« Pas de scroll dans le builder »* · *« Sheet ne sert plus à rien, on devrait
   directement aller à la vraie fiche »* · *« Ce menu est moche, je préfère avoir une page […] pas besoin du soleil et de la lune là »*.

   ── CE QUE CES GARDES TIENNENT ─────────────────────────────────────────────
   1. LA CEINTURE D'UN NIVEAU — `Level up` d'abord, puis les seules étapes où l'on choisit ; pendant un don, la tuile dit `Feat`.
   2. EVOLUTION — hors d'un niveau : `Add a feat`, `−` retire un don, `+` rend un don retiré.
   3. DESTINY — la carte se change, les Awakenings se comptent, et le Score dit de quoi il est fait.
   4. ABILITIES — une valeur monte ET descend, et ce qui l'a changée se défait.
   5. SKILLS — cinq lignes par page, des chevrons : ⛔ rien ne défile.
   6. CREATE = MODIFY — au niveau 1, la création faite, les mêmes écrans.
   7. SHEET — la lune mène à la fiche du site, ⛔ plus de fiche encadrée ; le Menu est une page, sans ceinture. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();
const N = await import("../ui/builder/niveaux.mjs");
const E = await import("../ui/builder/niveaux-ecran.mjs");
const { ceinture, STEPS, DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DU_DON, drapeauDeLEtapeDuNiveau } = await import("../ui/builder/etapes.mjs");
const lis = (f) => fs.readFileSync(new URL(`../ui/builder/${f}`, import.meta.url), "utf8");
const shell = stripComments(lis("shell.mjs")), css = lis("shell.css"), jetons = lis("tokens.css");

const palier = (n, pb, score) => ({ n, pb, score, puissance: 3, des: [4, 6], vibs: ["Dawn"] });
const DESTIN = { nom: "The Sun", clef: "XIX", carac: "Charisma", impact: 2, autre: 3, eveils: 1, cartes: [{ clef: "XVIII", nom: "The Moon" }], depart: { clef: "XIX", nom: "The Sun", eveils: 0 }, pouvoir: null, ici: palier(5, 3, 10), vers: null, paliers: [palier(1, 2, 9), palier(5, 3, 10)] };
const CARACS = [{ clef: "STR", nom: "Strength", depart: 8, niveaux: [], evenements: [{ k: 0, n: 4, plus: -2, note: "A curse" }], score: 6, mod: -2, porte: 6 }];
const lignesDe = (k) => Array.from({ length: k }, (_, i) => ({ nom: `Skill ${i + 1}`, ab: "INT", genre: "skill", r: 1, plus: 0, monte: true }));
const POINTS = { id: "points", ou: "skills", titre: "Skill points", genre: "points", n: 1, bon: true, attend: true, pris: [], libre: 2, lie: 0, reste: 2, resteLie: 0, parmi: [], venus: [["Wizard 5", 2]], groupes: [["Knowledge", lignesDe(12)]] };
const vue = (plus = {}) => ({ nom: "Maren Oak", lvl: 5, cls: "Wizard 5", sub: "", rules: "fh", vers: 6, cours: false, hors: false, classe: null, classes: { siennes: [{ nom: "Wizard", n: 5, sous: "", plein: false, moins: 5 }], autres: [] },
  etapes: [], attend: [], pret: false, resume: null, base: 1, fait: 5, niveaux: [], suite: false, creation: { background: [["Feats", "Lucky"]], species: [["Traits", "Trance"]] },
  prochains: [{ classe: "Wizard", n: 8 }], espece: "Elf", destin: DESTIN, caracs: CARACS, dons: [{ nom: "Lucky", base: true }, { nom: "Tough", k: 1, sous: "A boon" }, { nom: "Alert", n: 4 }], retires: [{ nom: "Skilled", k: 2 }], ...plus });
const mode = (plus = {}) => ({ id: "a", tenu: true, monte: false, vue: vue(), attente: false, panne: null, item: null, creation: false, autres: false, neufDe: false, ...plus });
const ORDRE = ["concept", "species", "background", "destiny", "class", "abilities", "skills", "equipment", "complete", "review"];
const mots = (n) => n.textContent;
const tous = (n, classe) => { const l = []; (function va(x) { for (const e of x.childNodes || []) { if (typeof e.className === "string" && e.className.split(" ").includes(classe)) l.push(e); va(e); } })(n); return l; };
const rends = (n, e) => { const actes = []; return { ecran: E.renderNiveaux(n, e, (a) => actes.push(a)), actes, clic(x) { x.dispatchEvent({ type: "click" }); return actes.at(-1); } }; };
const parLEtiquette = (racine, classe, mot) => tous(racine, classe).find((b) => b.getAttribute("aria-label") === mot);

test("1 — 🧭 la ceinture d'un niveau : Level up d'abord, les seules étapes à choix, et Feat pendant un don", () => {
  assert.equal(STEPS.find((s) => s.id === "complete").label, "Level up");
  const noms = (drapeaux) => ceinture(drapeaux).map((s) => s.mot);
  const niveau = noms(["fh.skills", DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, drapeauDeLEtapeDuNiveau("class"), drapeauDeLEtapeDuNiveau("skills")]);
  assert.equal(niveau[1], "Level up", "le bilan est la première étape"); assert.deepEqual(niveau, ["Menu", "Level up", "Class", "Skills", "Sheet"]);
  for (const absente of ["Species", "Destiny", "Abilities"]) assert.ok(!niveau.includes(absente), `⛔ ${absente} n'a rien à choisir : elle sort de la ceinture`);
  const don = noms([DRAPEAU_DES_NIVEAUX, DRAPEAU_DU_COURS, DRAPEAU_DU_DON]);
  assert.equal(don[1], "Feat", "pendant un don, la tuile dit ce qu'on prend"); assert.equal(DRAPEAU_DU_DON, "niveaux.hors");
  assert.match(shell, /donEnCours\(state\.niveaux\) === null \? \[\] : \[echangeEnCours\(state\.niveaux\) \? DRAPEAU_DE_L_ECHANGE : DRAPEAU_DU_DON\]/, "la coquille lève le drapeau du don, ou celui d'un échange de sorts (lot 410)");
  const enDon = mode({ monte: true, vue: vue({ cours: true, hors: true, etapes: [{ id: "hausse", ou: "background", titre: "Feat", genre: "liste", n: 1, bon: true, attend: false, pris: ["Tough"], options: [{ nom: "Tough" }] }] }) });
  assert.equal(N.donEnCours(enDon), "Tough"); assert.equal(N.donEnCours(mode()), null, "hors d'un don : rien");
  assert.equal(N.donEnCours(mode({ monte: true, vue: vue({ cours: true, hors: true, etapes: [] }) })), "", "un don pas encore nommé");
});

test("2 — 🌱 Evolution : Add a feat, − retire un don, + rend un don retiré", () => {
  const { ecran, clic } = rends(mode(), "background");
  assert.match(mots(ecran), /Evolution.*Add a feat.*Feats.*Lucky.*Came with the sheet.*Tough.*A boon.*Skilled.*Removed/);
  /* ⚖️ Eric, 28/12 : « le texte explicatif dans les boutons dégage. Mets l'explication dans la boîte bleue » */
  for (const p of tous(ecran, "niveau-porte")) assert.equal(tous(p, "parcours-item-sous").length, 0, "⛔ une porte ne porte que son nom");
  assert.match(mots(tous(ecran, "niveau-notes")[0]), /Add a feat.*A gift, a boon, a reward outside of your levels/, "l'explication est dans la boîte bleue");
  const dons = tous(ecran, "niveau-dons")[0]; assert.ok(dons, "les dons ont leur section");
  assert.doesNotMatch(mots(dons), /Alert/, "⛔ un don venu d'un niveau se rend en rendant le niveau, pas ici");
  assert.equal(clic(parLEtiquette(ecran, "niveau-cran", "Remove Tough")).quoi, "retireDon");
  assert.deepEqual(clic(parLEtiquette(ecran, "niveau-cran", "Give Skilled back")), { kind: "niveau", quoi: "rendDon", k: 2 });
  const porte = tous(ecran, "niveau-porte").find((p) => /Add a feat/.test(mots(p)));
  assert.deepEqual(clic(porte), { kind: "niveau", quoi: "don" });
  const enNiveau = rends(mode({ monte: true, vue: vue({ cours: true }) }), "background").ecran;
  assert.doesNotMatch(mots(enNiveau), /Add a feat/, "⛔ pendant un niveau, on ne prend pas un don à côté");
});

test("3 — 🃏 Destiny : la carte se change, les Awakenings se comptent, le Score dit de quoi il est fait", () => {
  const { ecran, clic } = rends(mode(), "destiny");
  assert.match(mots(ecran), /The Sun.*Signature.*Charisma.*Destiny Score.*10.*Change card.*Arcane Awakenings.*Each Awakening adds 1\./);
  assert.match(mots(ecran), /Score 10: Proficiency \+3, base \+2, Impact \+2, Awakenings \+1\./, "le compte du Score, sans ligne « Other » quand tout est dit");
  assert.deepEqual(clic(parLEtiquette(ecran, "niveau-cran", "One Arcane Awakening more")), { kind: "niveau", quoi: "eveils", n: 2 });
  assert.deepEqual(clic(parLEtiquette(ecran, "niveau-cran", "One Arcane Awakening less")), { kind: "niveau", quoi: "eveils", n: 0 });
  const change = tous(ecran, "niveau-lien").find((l) => mots(l) === "Change card");
  assert.deepEqual(clic(change), { kind: "niveau", quoi: "carte" });
  const sans = rends(mode({ vue: vue({ destin: { ...DESTIN, eveils: 0, autre: 2 } }) }), "destiny").ecran;
  assert.equal(parLEtiquette(sans, "niveau-cran", "One Arcane Awakening less").disabled, true, "⛔ pas d'Awakening en dessous de zéro");
});

test("4 — 💪 Abilities : une valeur monte et descend, et ce qui l'a changée se défait", () => {
  const { ecran, clic } = rends(mode(), "abilities");
  assert.match(mots(ecran), /Strength.*A curse.*Undo/);
  assert.equal(clic(parLEtiquette(ecran, "niveau-cran", "Raise Strength") || tous(tous(ecran, "niveau-crans")[0], "niveau-cran")[1]).plus, 1);
  const baisse = clic(tous(tous(ecran, "niveau-crans")[0], "niveau-cran")[0]);
  assert.equal(baisse.quoi, "hausse"); assert.equal(baisse.plus, -1, "le − ouvre une baisse"); assert.equal(baisse.ab, "STR");
  const saisie = rends(mode({ item: "evenement", saisie: { ab: "STR", nom: "Strength", score: 9, plus: -2, note: "" } }), "abilities").ecran;
  assert.match(mots(saisie), /Strength goes from 9 to 7/);
  assert.ok(tous(ecran, "niveau-oublie").length >= 1, "chaque évènement a son Undo");
});

test("5 — 📚 Skills : cinq lignes par page et des chevrons, rien ne défile", () => {
  const n = (suite) => mode({ monte: true, item: "points", suite, vue: vue({ cours: true, etapes: [POINTS], attend: ["skills"] }) });
  const p1 = rends(n(0), "skills"), p3 = rends(n(2), "skills");
  assert.match(mots(tous(p1.ecran, "niveau-pager")[0]), /1\/3/); assert.match(mots(p1.ecran), /Skill 5/); assert.doesNotMatch(mots(p1.ecran), /Skill 6\b/);
  assert.match(mots(p3.ecran), /Skill 11.*Skill 12/); assert.doesNotMatch(mots(p3.ecran), /Skill 10\b/);
  const [avant, apres] = tous(p1.ecran, "grille-fleche");
  assert.equal(avant.disabled, true, "pas de page avant la première"); assert.deepEqual(p1.clic(apres), { kind: "niveau", quoi: "suite", i: 1 });
  assert.equal(tous(p3.ecran, "grille-fleche")[1].disabled, true, "pas de page après la dernière");
});

test("6 — 🪄 Create = Modify : au niveau 1, la création faite, les mêmes écrans", () => {
  const un = mode({ vue: vue({ lvl: 1, cls: "Wizard 1", fait: 1, vers: 2, classes: { siennes: [{ nom: "Wizard", n: 1, sous: "", plein: false, moins: null }], autres: [] } }) });
  assert.deepEqual(["destiny", "background", "abilities"].map((e) => N.ecranDesNiveaux(un, e)), ["arcanes", "evolution", "caracs"]);
  assert.deepEqual(["species", "skills", "equipment"].map((e) => N.ecranDesNiveaux(un, e)), [null, null, null], "le reste de la création garde ses écrans");
  assert.equal(N.ecranDesNiveaux({ ...un, tenu: false }, "destiny"), "arcanes", "une fiche recopiée a les mêmes");
  assert.match(mots(E.renderNiveaux(un, "destiny", () => {})), /Open level 1/, "et la création se rouvre d'un lien");
});

test("7 — 🌙 Sheet mène à la fiche du site, le Menu est une page", () => {
  assert.match(shell, /window\.location\.replace\(new URL\(adresseDeLaFiche\(/, "la lune remplace la page par la fiche : Retour ne revient pas sur un écran d'attente");
  for (const mort of ["poserLaFiche(", "construireLeHubSheet(", "state.sheetVue"]) assert.ok(!shell.includes(mort), `⛔ ${mort} : plus de fiche encadrée dans le builder`);
  assert.match(shell, /belt\.racine\.hidden = belt\.racine\.dataset\.seuil === "true"/, "la ceinture, soleil et lune compris, s'efface sur le Menu");
  assert.match(css, /\.belt:not\(\[hidden\]\)\s*\{\s*display:\s*flex/, "⛔ sans cette règle, `hidden` ne masquerait rien");
  assert.match(css, /LE MENU EST UNE PAGE/); assert.match(css, /\.tdc-r > \.tdc-tete\b/);
  for (const j of ["--menu-encre", "--menu-or", "--menu-clair"]) assert.match(jetons, new RegExp(`${j}:`), `${j} est un jeton`);
});

test("8 — 📏 le Menu ne défile pas : Books sur deux lignes, le retour entier à droite du titre, la gouttière des panneaux", () => {
  const menu = css.slice(css.indexOf("LE MENU EST UNE PAGE"));
  assert.match(menu, /\.tdc-r > \.tdc-ligne-lue \.tdc-ligne-valeur \{[^}]*line-clamp: 1;/, "Campaign et Rules : une ligne, puis une ellipse");
  assert.match(menu, /\.tdc-r > \.tdc-ligne-lue:has\(\+ :not\(\.tdc-ligne-lue\)\) \.tdc-ligne-valeur \{[^}]*line-clamp: 2;/, "Books, la dernière ligne lue : deux lignes (sept livres en demandaient six, et la page défilait)");
  assert.match(menu, /\.tdc-r:has\(> \.doc-field-error\) > \.tdc-ligne-lue \.tdc-ligne-valeur \{[^}]*line-clamp: 1;/, "une ligne rouge sous Books lui reprend sa seconde ligne");
  const retour = /\.tdc-r \.tdc-retour \{([^}]*)\}/.exec(menu)[1];
  assert.match(retour, /translate: none/, "⛔ le `translate` de la règle d'origine le remontait de moitié : coupé par le bord de la fenêtre");
  assert.ok(!/margin[^;]*calc\(-1/.test(retour), "⛔ aucune marge négative sur le lien de retour");
  const lue = /\.tdc-r > \.tdc-ligne-lue \{([^}]*)\}/.exec(menu)[1];
  assert.ok(/margin-block: 0/.test(lue) && !/margin: 0/.test(lue), "⛔ `margin: 0` effaçait la gouttière : le bloc Campaign · Rules · Books allait d'un bord à l'autre");
});
