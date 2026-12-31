/* ══ LES GARDES DES CARTES SOWLREACH DANS LE BUILDER, ET DE SA DERNIÈRE ÉTAPE — lot 417 ═══════════════════
   ⚖️ Eric, 2026-12-30, mot pour mot : *« Le builder lvl 1 (pas l'expert) va garder son identité propre, les popups explicatifs,
   notamment dans Gear, désormais seront les cartes. Pour les classes et races garde les images et le résumé rapide »* · *« Les feats
   et spell aussi »* · *« Le petit livre où l'image ouvre la carte class species Arcana »* · *« Utiliser les nouveaux symboles de
   compétences »* · *« Retire du builder lvl 1 tout ce qui a été rajouté pour monter en lvl. Par contre mets une dernière étape dans le
   fil qui explique que pour monter plus haut en niveau il faut aller dans l'expert »* · *« Attention à garder l'identité graphique du
   builder intacte, boutons homogénéité etc »*.

   CE QUE CES GARDES TIENNENT :
   1. `ui/cartes/` est la copie du module du site, à l'octet près une fois défaits les deux gestes du graphe versionné ;
   2. chaque record qu'un écran peut désigner donne une carte entière (une famille, un nom, une source, rien d'indéfini) — une langue
      n'en a pas ;
   3. un producteur de popup DÉSIGNE sa carte, il ne la compose pas ; le texte d'avant voyage toujours ;
   4. sous une carte du builder, ce qui agit est un bouton du builder, et la carte prend la largeur de son panneau ;
   5. les paliers de compétence sont les phases de lune d'Eric : plus aucun glyphe ;
   6. le builder ne monte plus de niveau, et sa dernière étape mène à `Manage character` ;
   7. (30/12, 04:18) *« pas d'images pour les backgrounds même en SRD. On va utiliser les cartes qu'on fera défiler comme on fait
      défiler les classes mais sans image »* · *« Pour les d'autres species si ça arrive tu te tourne vers le format carte par défaut »* :
      la fiche sans image est la carte, avec les boutons du builder, et elle ne défile pas en elle-même ;
   8. *« Drag and drop de qualité au niveau des dés, la sélection de destination de drag and drop pourrie au choix des dés »* : le dé
      va à la caractéristique la plus proche, et la colonne visée se distingue des autres ;
   9. (03:28 UTC) *« Je ne vois pas le livre FHD dans le choix des livres »* : chaque ligne de livre de `Layers` dit son code ;
   10. les images des espèces et de la classe du livre de campagne sont posées sous le nom que le builder déduit. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import { createTestDocument } from "./dom-stub.mjs";
import { makeHarness, PILE_SRD } from "./build-harness.mjs";
import { stripComments } from "./source-scan.mjs";
globalThis.document = createTestDocument();

const lis = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), "utf8");
const source = (nom) => stripComments(lis(`ui/builder/${nom}`));
const C = await import("../ui/builder/cartes.mjs");
const { FAMILLES } = await import("../ui/cartes/familles.mjs");
const { STEPS, ceinture } = await import("../ui/builder/etapes.mjs");
const { renderSuiteStep, MOTS_DE_LA_SUITE } = await import("../ui/builder/suite-step.mjs");

const FH = ["fh-species-en", "fh-arcana-en", "fh-feats-en", "fh-spells-en", "fh-trainings-en", "fh-inheritance-en", "fh-skills-en", "fh-soulforging-en", "fh-gems-en", "fh-munitions-en", "fh-fiche-en", "fh-lore-en"].map((x) => `layers/${x}.layer.json`);
const pile = (fh) => makeHarness({ layers: [...PILE_SRD, ...(fh ? FH : [])] }).layers.verbs.query;

test("1 — 📦 `ui/cartes/` est la copie du module du site : `.mjs` et `?v=` défaits, les empreintes sont celles de l'origine", () => {
  const origine = JSON.parse(lis("ui/cartes/origine.json"));
  assert.ok(Object.keys(origine).length >= 9, "l'origine nomme ses fichiers");
  for (const [nom, attendue] of Object.entries(origine)) {
    const pose = fs.readFileSync(new URL(`../ui/cartes/${nom.replace(/\.js$/, ".mjs")}`, import.meta.url));
    const rendu = /\.(js|css)$/.test(nom)
      ? pose.toString("utf8").replace(/(from\s+")(\.\/[\w-]+)\.mjs\?v=\d+"/g, '$1$2.js"').replace(/url\(\.\/(fonts\/[^)?]+)\?v=\d+\)/g, "url($1)")
      : pose;
    assert.equal(crypto.createHash("sha256").update(rendu).digest("hex"), attendue,
      `⛔ ${nom} a été retouché ici : un défaut de carte se corrige dans le module du site, puis \`node bin/prendre-les-cartes.mjs\``);
  }
});

const GENRES = ["spell", "feat", "class", "species", "background", "arcana", "skill", "tool", "training", "class-option", "weapon", "armor", "gear", "item"];
for (const fh of [true, false]) {
  test(`2 — 🃏 pile ${fh ? "Fate's Hand" : "SRD"} : chaque record désigné donne une carte entière`, () => {
    const query = pile(fh), fautes = [];
    let cartes = 0;
    for (const kind of GENRES) for (const vue of query({ kind }) || []) {
      const m = C.modeleDeCarte(query, { kind, id: vue.id });
      if (!m) { if (!(kind === "training" && vue.record.data.category === "language")) fautes.push(`${vue.id} : pas de carte`); continue; }
      cartes += 1;
      if (!FAMILLES[m.fam]) fautes.push(`${vue.id} : famille « ${m.fam} » inconnue`);
      if (!m.name) fautes.push(`${vue.id} : sans nom`);
      if (!m.src) fautes.push(`${vue.id} : sans source`);
      if (/undefined|NaN|\[object/.test(JSON.stringify(m))) fautes.push(`${vue.id} : une valeur indéfinie`);
    }
    assert.deepEqual(fautes.slice(0, 12), []);
    assert.ok(cartes > 700, `${cartes} cartes`);
  });
}

test("2 bis — la source est en trois lettres (Eric, 28/12), une langue n'a pas de carte (30/12), un Impact de zéro s'écrit", () => {
  const query = pile(true);
  const un = (kind, nom) => (query({ kind }) || []).find((v) => v.record.name === nom);
  assert.equal(C.modeleDeCarte(query, { kind: "weapon", id: un("weapon", "Dagger").id }).src, "SRD");
  const arcane = (query({ kind: "arcana" }) || [])[0];
  assert.equal(C.modeleDeCarte(query, { kind: "arcana", id: arcane.id }).src, "FHD");
  const langue = (query({ kind: "training" }) || []).find((v) => v.record.data.category === "language");
  assert.equal(C.modeleDeCarte(query, { kind: "training", id: langue.id }), null, "⛔ une langue se nomme, elle n'a pas de carte");
  const nul = (query({ kind: "arcana" }) || []).find((v) => ((v.record.data.destiny || {}).impact) === 0);
  if (nul) assert.equal(C.modeleDeCarte(query, { kind: "arcana", id: nul.id }).facts["Destiny Impact"], "0", "⛔ un tiret : zéro est une valeur");
  /* ce qui est au personnage suit le texte du record */
  const m = C.modeleDeCarte(query, { kind: "skill", id: (query({ kind: "skill" }) || [])[0].id, plus: ["**Your tier.** Novice."] });
  assert.equal(m.body.at(-1), "**Your tier.** Novice.");
});

test("3 — 👉 un producteur DÉSIGNE sa carte : `carte:` à côté du texte d'avant, et la coquille seule la montre", () => {
  const attendus = { "class-step.mjs": 6, "skills-step.mjs": 4, "inheritance-step.mjs": 2, "background-step.mjs": 1, "species-step.mjs": 3, "destiny-step.mjs": 2, "catalogue.mjs": 1 };
  for (const [nom, n] of Object.entries(attendus)) {
    const src = source(nom);
    assert.ok((src.match(/\bcarte: /g) || []).length >= n, `${nom} désigne au moins ${n} carte(s)`);
    assert.doesNotMatch(src, /from "\.\/cartes\.mjs|from "\.\.\/cartes\//, `⛔ ${nom} importe le module de carte : un écran désigne, il ne dessine pas`);
  }
  const shell = source("shell.mjs");
  assert.match(shell, /if \(montrerLePopupEnCarte\(\)\) \{ frame\.popupLayer\.hide\(\); return; \}/, "le popup qui désigne une carte s'ouvre en carte");
  assert.match(shell, /popup\.modele = modeleDeCarte\(/, "…et sans carte pour lui, le popup d'avant s'ouvre avec son texte");
  /* Gear, Pack, Wares : la carte est PRÊTÉE par la coquille ; sans elle, la fiche se dessine comme avant (les bancs, ces tests) */
  assert.match(source("equipment-step.mjs"), /const carteDObjet = ctx\.carteDObjet \|\| null/);
  assert.match(source("equipment-step.mjs"), /if \(!carteDObjet\) return noeud;/);
  assert.match(shell, /if \(cartesPossibles\(\)\) ctx\.carteDObjet = carteDObjetPour\(ctx\.query\);/);
});

test("4 — 🎛️ l'identité du builder : ses boutons sous la carte, et la largeur de son panneau", () => {
  const src = source("cartes.mjs");
  assert.match(src, /b\.className = "fiche-action popup-action"/, "le bouton d'une action est celui des popups du builder");
  assert.doesNotMatch(src, /ouvrirCarte\(modele, \{[^}]*\bactes:/, "⛔ une action passe par les boutons de la carte : deux boutons différents dans le même écran");
  assert.doesNotMatch(src, /\bselect:/, "⛔ le Select de la carte n'est pas un bouton du builder");
  const css = stripComments(lis("ui/builder/cartes.css"));
  assert.match(css, /\.fc-voile > \.fc-boite \{ width: min\(375px, 100%\); \}/, "la carte a la largeur du panneau du builder");
  assert.match(css, /:root \{ --kp: var\(--echelle\); \}/, "…et son échelle");
  /* 🔄 30/12, 04:18 — la carte se pose aussi dans la chaîne des fiches (un arrière-plan, une espèce sans image) : la feuille du builder
     lui dit quelle PLACE prendre et ce qui défile, ⛔ jamais une couleur, une police, un cadre ou un fond. */
  const PLACE = new Set(["width", "inline-size", "block-size", "min-height", "max-height", "overflow", "touch-action", "cursor", "display", "z-index"]);
  for (const [, selecteur, corps] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/\.fc-/.test(selecteur)) continue;
    for (const d of corps.split(";").map((x) => x.trim()).filter(Boolean)) {
      const [prop, valeur] = d.split(":").map((x) => x.trim());
      assert.ok(PLACE.has(prop) || (["margin", "padding"].includes(prop) && valeur === "0"),
        `⛔ « ${selecteur.trim()} { ${d} } » redessine la carte : son dessin est verrouillé (Eric, 30/12) et vit dans le module`);
    }
  }
});

test("5 — 🌙 les paliers sont les phases de lune : un signe par palier, plus un glyphe", () => {
  const src = source("skills-step.mjs"), css = lis("ui/builder/cartes.css");
  assert.doesNotMatch(src, /TIER_GLYPH|[◐◉]/, "⛔ les glyphes d'avant sont revenus");
  assert.match(src, /s\.dataset\.signe = palier/);
  for (const palier of ["novice", "adept", "expert"]) {
    assert.match(css, new RegExp(`\\[data-signe="${palier}"\\] \\{ --signe: url\\("\\./assets/paliers/ico-${palier}\\.webp\\?v=\\d+"\\); \\}`), palier);
    assert.ok(fs.existsSync(new URL(`../ui/builder/assets/paliers/ico-${palier}.webp`, import.meta.url)), `l'image de ${palier}`);
  }
});

test("6 — ⬆️ le builder ne monte plus de niveau : sa dernière étape le dit et mène à Manage character", () => {
  for (const parti of ["niveaux.mjs", "niveaux-ecran.mjs"]) assert.equal(fs.existsSync(new URL(`../ui/builder/${parti}`, import.meta.url)), false, `⛔ ${parti} est revenu`);
  const shell = source("shell.mjs");
  assert.doesNotMatch(shell, /state\.niveaux|niveaux\.(ouvrir|suivre|faire)|ecranDesNiveaux/, "⛔ la coquille conduit de nouveau des niveaux");
  assert.doesNotMatch(lis("ui/builder/shell.css"), /\.niveau-[a-z]/, "⛔ une règle des écrans de niveau est restée");
  /* le pont de création, dont Manage se sert, n'a pas bougé */
  assert.ok(fs.existsSync(new URL("../ui/builder/creation-pont.mjs", import.meta.url)) && fs.existsSync(new URL("../ui/builder/creation-pont.html", import.meta.url)));
  /* l'étape : la dernière avant Sheet, sur toutes les piles */
  for (const drapeaux of [[], ["fh.destiny", "fh.skills", "fh.inheritance"]]) assert.deepEqual(ceinture(drapeaux).slice(-2).map((c) => c.id), ["levels", "review"]);
  assert.equal(STEPS.some((e) => e.id === "complete"), false, "⛔ le cran du level up est revenu");
  /* son écran : il nomme Manage character, sa porte n'agit que si la fiche existe */
  const vus = [], pret = renderSuiteStep({ pret: true }, (a) => vus.push(a)), tot = renderSuiteStep({ pret: false }, (a) => vus.push(a));
  assert.match(pret.textContent, /level 1/); assert.match(pret.textContent, /Manage character/);
  const porte = pret.querySelector(".suite-porte");
  assert.equal(porte.textContent, MOTS_DE_LA_SUITE.porte); assert.equal(porte.className, "fiche-action suite-porte", "un bouton du builder");
  porte.click(); assert.deepEqual(vus, [{ kind: "versManage" }]);
  assert.equal(tot.querySelector(".suite-porte").disabled, true); assert.match(tot.textContent, /finish the steps before/);
  /* `#level=…` ne monte plus rien ici : il ouvre la fiche sur Manage ; `#modify=…` rouvre la création */
  assert.match(shell, /if \(arrivee\.geste === "monter"\) \{ versLeManage\(arrivee\.id\); return; \}/);
  assert.match(shell, /adresseDeLaFiche\(id, \{ enclume: true \}\)/);
});

test("7 — 🃏 la fiche sans image est la carte : boutons du builder au pied, Choose et livre câblés, pas un second défileur", async () => {
  const { renderCatalogueCards } = await import("../ui/builder/catalogue.mjs");
  const options = ["srd:background:en:acolyte", "srd:background:en:sage"], demandes = [], vus = [];
  const ctx = { decisions: [], query: () => ({ record: { name: "Acolyte", data: {} } }), path: "background", kind: "background", label: "Background", fiche: true, options,
    carteDeFiche: (kind, id, pied) => { demandes.push([kind, id]); const b = document.createElement("div"); b.className = "fc-boite carte-en-fiche"; const c = document.createElement("article"); c.className = "fc-carte"; c.append(pied); b.append(c); return b; } };
  const corps = () => { throw new Error("⛔ le corps à image a été rendu alors que l'écran demandait la carte"); };
  const cartes = renderCatalogueCards(ctx, corps, (a) => vus.push(a));
  assert.deepEqual(demandes, options.map((id) => ["background", id]), "la coquille est interrogée pour chaque fiche");
  const rangees = cartes.querySelectorAll("[data-snap]");
  assert.equal(rangees.length, 2, "une rangée d'aimant par carte : elles défilent comme les classes");
  rangees.forEach((r, i) => {
    const dalle = r.querySelector(".fiche-dalle");
    assert.match(dalle.className, /\bfiche-en-carte\b/); assert.equal(dalle.querySelectorAll(".fiche-image").length, 0, "⛔ une image");
    assert.equal(dalle.querySelectorAll(".catalogue-card-name").length, 0, "le nom est celui de la carte, pas un second titre");
    const choisir = r.querySelector('[data-action="choose"]'), livre = r.querySelector('[data-action="lore"]');
    assert.equal(choisir.disabled, false); assert.equal(livre.disabled, false);
    choisir.click(); assert.deepEqual(vus.pop(), { kind: "ficheChoose", index: i });
    livre.click(); assert.equal(vus.pop().carte.id, options[i], "le petit livre ouvre la carte en grand");
  });
  /* sans la clef (Node, un navigateur sans <dialog>) : la fiche d'avant, octet pour octet */
  const avant = renderCatalogueCards({ ...ctx, carteDeFiche: null }, () => [], () => {});
  assert.equal(avant.querySelectorAll(".fiche-en-carte").length, 0);
  /* la coquille : un arrière-plan toujours, une espèce ou une classe seulement quand son image manque */
  assert.match(source("shell.mjs"), /kind === "background" \|\| estAbsente\(imageDeFiche\(id\)\) \? carteEnFiche\(/);
  /* un seul défileur : la chaîne */
  assert.match(stripComments(lis("ui/builder/cartes.css")), /\.fiche-en-carte \.fc-texte \{ min-height: 0; overflow: hidden; touch-action: pan-y; \}/);
});

test("8 — 🧲 un dé lâché près d'une caractéristique y va, et la colonne visée se distingue", async () => {
  const { creneauProche } = await import("../ui/builder/glisser.mjs");
  const boite = (creneau, l, t, w = 54, h = 96) => ({ dataset: { creneau }, getBoundingClientRect: () => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }) });
  const colonnes = [boite("str", 12, 480), boite("dex", 75, 480), boite("vivier", 4, 312, 382, 57)];
  const racine = { querySelectorAll: () => colonnes }, jeton = { closest: (s) => (s === ".app" ? racine : null) };
  const aimant = { rayon: 32, vers: (c) => ["str", "dex"].includes(c.dataset.creneau) };
  const nom = (x, y) => { const c = creneauProche(x, y, aimant, jeton); return c ? c.dataset.creneau : null; };
  assert.equal(nom(70, 520), "str", "entre deux colonnes (8 px d'écart) : la plus proche");
  assert.equal(nom(73, 520), "dex");
  assert.equal(nom(100, 468), "dex", "12 px au-dessus");
  assert.equal(nom(100, 590), "dex", "14 px au-dessous");
  assert.equal(nom(100, 420), null, "⛔ trop loin : le lâcher dans le vide reste un lâcher dans le vide");
  assert.equal(nom(100, 380), null, "⛔ le podium n'aimante pas : il se touche");
  const des = source("abilities-step.mjs"), geste = source("glisser.mjs");
  assert.match(des, /aimant: \{ rayon: 32, vers: \(c\) => ABILITY_KEYS\.includes\(c\.dataset\.creneau\) \}/);
  assert.match(geste, /creneauSous\(\.\.\.p\) \|\| \(aimant \? creneauProche\(p\[0\], p\[1\], aimant, jeton\) : null\)/, "⛔ l'aimant passe devant un créneau touché, ou n'est plus branché");
  const css = stripComments(lis("ui/builder/shell.css"));
  /* 🔄 LOT 426 — Eric, 31/12 : *« Juste remplir le fond du collecteur en bleu pas un gros rectangle bleu qui dépasse »*.
     Le fond plus franc de la visée tient ; il ne se pose plus sur la COLONNE (nom, dé, bonus) mais dans sa dépression
     (tests/retours-3112.test.mjs, C1 et C2). */
  assert.match(css, /\.ability-creneau\[data-vise="true"\] \.glisse-cible-vide::before \{ background: var\(--destination-visee\); \}/, "la case visée a son fond, plus franc — jamais un contour");
  assert.match(stripComments(lis("ui/builder/tokens.css")), /--destination-visee: color-mix\(in srgb, var\(--info\) 48%, transparent\);/);
});

test("9 — 📚 Layers dit le code de chaque livre, et Fate's Hand se range juste sous le SRD", async () => {
  const { renderUniverseStep } = await import("../ui/builder/universe-step.mjs");
  const { exempleFhEn } = await import("../src/tools/exemple-fh-en.mjs");
  const doc = exempleFhEn(), pile = [{ id: "xphb-en", version: "1.0.0", hash: "l".repeat(64), name: "Player's Handbook (2024)", enabled: false, records: 9 }];
  const ecran = renderUniverseStep({ document: doc, query: () => null, fieldErrors: {}, ecran: "layers", pile }, () => {});
  const mots = [...ecran.querySelectorAll(".interrupteur, [data-socle], [data-maitre], [data-livre]")].map((n) => n.textContent);
  const lignes = ecran.textContent;
  assert.match(lignes, /FHD Fate's Hand/, "Eric, 30/12 : « Je ne vois pas le livre FHD dans le choix des livres »");
  assert.match(lignes, /PHB Player's Handbook \(2024\)/);
  assert.ok(lignes.indexOf("FHD Fate's Hand") < lignes.indexOf("PHB Player's Handbook"), "Fate's Hand avant les livres du joueur : " + mots.join(" | "));
});

test("10 — 🖼️ les images du livre de campagne sont là, au gabarit des fiches", () => {
  for (const nom of ["firbolg", "shadar-kai", "aasimar", "artificer", "warforged"]) {
    const f = new URL(`../ui/builder/assets/fiches/${nom}.webp`, import.meta.url);
    assert.ok(fs.existsSync(f), `${nom}.webp`);
    assert.ok(fs.statSync(f).size < 260 * 1024, `${nom}.webp pèse plus qu'une image de fiche`);
  }
});
