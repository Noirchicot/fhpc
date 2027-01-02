/* ══ LE GARDE DES PORTES CARRÉES — lot 311, 2026-09-27 ═════════════════════════════════════════
   ⚖️ Eric, 27/09, mot pour mot : « Parfait je valide les 3. Dans les 3 écrans. Tu gardes le bouton
   send toujours centré. Tu dégages le livre qui n'a pas d'utilité dans équipement. Tu places les 3
   carrés répartis équitablement à gauche de send », puis « Quand on est sur l'écran en question le
   bouton est grisé » — amendé le soir : « Plutôt que de griser on essaye le halo autour de la fenêtre
   active » et « Modifie l'ordre de gauche à droite Gear/pack/ wares ». NORMES `equipement-portes-carrees`.

   🔄 30/12, LOT 421 — Eric, 10:50 UTC : « Drop here centré, destination à gauche […] send à droite / Navigation interne
   sous drop here ». Les points 1 et 2 ci-dessous se lisent désormais ainsi : les carrés dans leur boîte (`PORTES`),
   centrée SOUS le collecteur ; Send à droite du collecteur ; la rangée du pied ne porte plus que la borne.

   🔴 CE QU'IL DÉFEND, SUR LES TROIS ÉCRANS À LA FOIS — et c'est pour ça qu'il est un fichier à part :
   une loi qui vaut pour trois écrans ne se garde pas dans le test d'un seul.
     1. LE PLAN : trois carrés Gear · Pack · Wares, dans cet ordre, à gauche de Send ; Send centré
        sur la dalle ; quatre gouttières ÉGALES entre les DESSINS ; plus de livre ; cibles ≥ 44,
        dans la dalle, sans chevauchement.
     2. LE DOM : l'organe partagé posé dans le groupe, AVANT Send ; le carré de l'écran où l'on est
        désigné par `aria-current="page"` (⛔ pas `disabled`), cerné du halo, et muet ; les deux autres armés et qui publient
        la même porte que l'ancien bouton à mot ; plus de livre.
     3. LA MATIÈRE : les images, leurs tailles, le mot et son cran sont ceux du banc 310.
   ⛔ SA LIMITE : il lit des plans, un DOM de stub et des feuilles. Le rendu (centre de Send, pas des
   gouttières au navigateur) se mesure à l'écran — c'est dans le rapport du lot. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTestDocument } from "./dom-stub.mjs";
import { stripComments } from "./source-scan.mjs";

globalThis.document = createTestDocument();
const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "builder");
const lire = (f) => fs.readFileSync(path.join(UI, f), "utf8");
const SHELL = stripComments(lire("shell.css"));
const TOKENS = stripComments(lire("tokens.css"));
const BANC = lire("banc-portes-imagees.html");

const { PORTES_CARREES, portesCarrees, carreAMenu } = await import("../ui/builder/porte-carree.mjs");
const G = await import("../ui/builder/gear-disposition.mjs");
const S = await import("../ui/builder/sac-disposition.mjs");
const W = await import("../ui/builder/wares-disposition.mjs");
const { construireLEcranGear, CLEF_DE: CLEF_G } = await import("../ui/builder/gear-ecran.mjs");
const { construireLeSac, CLEF_DE: CLEF_S } = await import("../ui/builder/sac-ecran.mjs");
const { construireLesWares } = await import("../ui/builder/wares-ecran.mjs");

/* les trois plans, avec ce qui les distingue : leur dalle, leur clef, et l'écran que chacun EST */
const PLANS = [
  { ecran: "Gear", courant: "gear", ORGANES: G.ORGANES, dalle: G.DALLE, marge: G.MARGE, clef: CLEF_G },
  { ecran: "sac", courant: "backpack", ORGANES: S.ORGANES, dalle: S.DALLE, marge: S.MARGE, clef: CLEF_S },
  { ecran: "Wares", courant: "wares", ORGANES: W.ORGANES, dalle: W.DALLE, marge: W.REMBOURRAGE, clef: W.CLEF_DE },
];
const ORDRE = ["gear", "backpack", "wares"];

/* ══ 1 · LE PLAN ═══════════════════════════════════════════════════════════════════════════════ */

/* 🔄 30/12, LOT 421 — LE PIED REDICTÉ PAR ERIC, 10:50 UTC : « Drop here centré, destination à gauche […] send à droite /
   Navigation interne sous drop here » (NORMES `equipement-pied-drop-here-centre`). Les trois carrés gardent leur ordre,
   leur taille et leur répartition (lot 311) ; c'est leur boîte (`PORTES`) qui se centre SOUS le collecteur, et `Send`
   passe à sa droite. 🗄️ Jusque-là : « Tu gardes le bouton send toujours centré […] Tu places les 3 carrés répartis
   équitablement à gauche de send » (Eric, 27/09). */
test("1 · les trois plans : Gear · Pack · Wares dans leur boîte, centrée sous le collecteur ; la destination à gauche, Send à droite", () => {
  assert.deepEqual(PORTES_CARREES.map((p) => p.id), ORDRE, "⛔ l'ordre de l'organe : Gear, Pack, Wares");
  assert.deepEqual(PORTES_CARREES.map((p) => p.mot), ["Gear", "Pack", "Wares"], "⛔ les mots du banc");
  for (const P of PLANS) {
    const carres = P.ORGANES.filter((o) => o.sorte === "porte-carree").sort((a, b) => a.x - b.x);
    const parClef = (clef) => P.ORGANES.find((o) => P.clef[o.nom] === clef);
    const send = parClef("send"), collecteur = parClef("collecteur"), boite = parClef("portes");
    const destination = parClef("send-to") || parClef("send-vers");
    assert.ok(send && collecteur && boite && destination, `${P.ecran} : Send, le collecteur, la destination ou la boîte des carrés manque au plan`);
    assert.deepEqual(carres.map((o) => P.clef[o.nom]), ORDRE, `${P.ecran} : trois carrés, dans l'ordre Gear · Pack · Wares`);
    assert.deepEqual(carres.map((o) => o.mot), PORTES_CARREES.map((p) => p.mot), `${P.ecran} : les mots du plan sont ceux de l'organe`);
    assert.ok(carres.every((o) => o.cran === "T0/600"), `${P.ecran} : le mot des carrés est en T0/600`);
    /* ⭐ « Drop here centré » : le collecteur sur l'axe de la dalle ; Send à sa droite, la destination à sa gauche,
       tous trois sur le même axe horizontal */
    const milieu = (o) => (o.cible || o).y + (o.cible || o).h / 2;
    assert.equal(collecteur.x + collecteur.l / 2, P.dalle.l / 2, `${P.ecran} : ⛔ le collecteur n'est pas centré sur la dalle`);
    assert.equal(send.l, 77, `${P.ecran} : Send garde sa cote (77)`);
    assert.ok(send.x >= collecteur.x + collecteur.l + 8, `${P.ecran} : ⛔ Send n'est pas à droite du collecteur, à 8 au moins`);
    assert.ok(destination.x + destination.l <= collecteur.x - 8, `${P.ecran} : ⛔ la destination n'est pas à gauche du collecteur, à 8 au moins`);
    assert.equal(milieu(send), milieu(collecteur), `${P.ecran} : Send sur l'axe du collecteur`);
    assert.equal(milieu(destination), milieu(collecteur), `${P.ecran} : la destination sur l'axe du collecteur`);
    assert.ok(Math.abs(collecteur.x - (destination.x + destination.l) - (send.x - (collecteur.x + collecteur.l))) < 0.001,
      `${P.ecran} : le même écart de chaque côté du collecteur`);
    /* ⭐ « Navigation interne sous drop here » : la boîte des trois, centrée sur le même axe, au rang suivant */
    assert.equal(boite.x + boite.l / 2, P.dalle.l / 2, `${P.ecran} : ⛔ les carrés ne sont pas centrés sous le collecteur`);
    assert.ok(boite.y >= collecteur.y + collecteur.h, `${P.ecran} : ⛔ les carrés ne sont pas SOUS le collecteur`);
    /* les carrés : un dessin de 40 dans une cible de 44, tous dans leur boîte */
    for (const o of carres) {
      assert.deepEqual([o.l, o.h], [40, 40], `${P.ecran} : ${o.nom} dessin 40 × 40`);
      assert.ok(o.cible && o.cible.l === 44 && o.cible.h === 44, `${P.ecran} : ${o.nom} cible 44 × 44`);
      assert.equal(o.cible.x, o.x - 2, `${P.ecran} : ${o.nom} cible centrée sur le dessin`);
      assert.equal(o.dans, "PORTES", `${P.ecran} : ${o.nom} vit dans la boîte des trois`);
      assert.ok(o.cible.x >= boite.x && o.cible.x + o.cible.l <= boite.x + boite.l && o.cible.y === boite.y && o.cible.h === boite.h,
        `${P.ecran} : ⛔ ${o.nom} sort de sa boîte`);
    }
    /* ⭐ QUATRE GOUTTIÈRES ÉGALES, ENTRE LES DESSINS : bord → Gear, Gear → Pack, Pack → Wares, Wares → bord */
    const bords = [boite.x, ...carres.flatMap((o) => [o.x, o.x + o.l]), boite.x + boite.l];
    const gouttieres = [];
    for (let i = 0; i < bords.length; i += 2) gouttieres.push(Math.round((bords[i + 1] - bords[i]) * 1000) / 1000);
    assert.equal(gouttieres.length, 4);
    assert.equal(new Set(gouttieres).size, 1, `${P.ecran} : ⛔ gouttières inégales entre les dessins : ${gouttieres.join(" · ")}`);
    /* plus de livre */
    assert.ok(!P.ORGANES.some((o) => /^livre$/i.test(o.nom)), `${P.ecran} : ⛔ le livre est encore au plan`);
    assert.ok(!Object.values(P.clef).includes("livre"), `${P.ecran} : ⛔ le livre a encore sa clef`);
  }
});

test("2 · les cibles du pied : au moins 44, dans la dalle, et aucune ne mord sa voisine", () => {
  for (const P of PLANS) {
    const pied = P.ORGANES.filter((o) => ["porte", "porte-carree", "rond"].includes(o.sorte));
    const cibles = pied.map((o) => ({ nom: o.nom, ...(o.cible || o) }));
    for (const c of cibles) {
      assert.ok(c.l >= 44 && c.h >= 44, `${P.ecran} : ${c.nom} sous le plancher 44`);
      assert.ok(c.x >= 0 && c.x + c.l <= P.dalle.l, `${P.ecran} : ${c.nom} sort de la dalle`);
    }
    for (let i = 0; i < cibles.length; i++) for (let j = i + 1; j < cibles.length; j++) {
      const a = cibles[i], b = cibles[j];
      const secants = a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;
      assert.ok(!secants, `${P.ecran} : ⛔ ${a.nom} et ${b.nom} se chevauchent`);
    }
  }
});

/* ══ 2 · LE DOM ════════════════════════════════════════════════════════════════════════════════ */

const ECRANS = [
  { ecran: "Gear", courant: "gear", monter: (surPorte) => construireLEcranGear({ surPorte }).noeud },
  { ecran: "sac", courant: "backpack", monter: (surPorte) => construireLeSac({
      sections: [{ nom: "Potions" }], section: 0, objets: [], poids: {}, destinations: [], surPorte }).noeud },
  { ecran: "Wares", courant: "wares", monter: (surPorte) => construireLesWares({
      categories: [{ nom: "Armory" }], categorie: 0, sousCategories: [{ nom: "Rings" }], sousCategorie: 0,
      objets: [], compte: 0, page: 0, pages: 1, sections: [{ valeur: "backpack", mot: "Backpack" }],
      destination: "backpack", surPorte }).noeud },
];

/* 🔄 30/12, LOT 421 — la rangée du pied ne porte plus que la borne ; les carrés et `Send` sont des organes du plan.
   🗄️ Jusque-là : un groupe `rangee-majeurs` dans la rangée, les carrés AVANT Send. */
test("3 · les trois écrans posent l'organe partagé dans sa boîte du plan, Send à part, la rangée du pied vide — et plus de livre", () => {
  for (const E of ECRANS) {
    const n = E.monter(() => {});
    const rangee = n.querySelector('[data-pied="equipement"]');
    assert.ok(rangee && rangee.dataset.rangee, `${E.ecran} : la rangée du pied déclare data-rangee ET data-pied="equipement"`);
    assert.equal(rangee.children.length, 0, `${E.ecran} : la rangée ne porte que la borne, que la coquille y pose`);
    const boites = n.querySelectorAll(".portes-carrees");
    assert.equal(boites.length, 1, `${E.ecran} : une seule boîte de carrés`);
    assert.equal(boites[0].dataset.organe, "portes", `${E.ecran} : elle porte sa clef du plan`);
    const sends = n.querySelectorAll('[data-porte="send"]');
    assert.equal(sends.length, 1, `${E.ecran} : un seul Send`);
    assert.equal(sends[0].dataset.organe, "send", `${E.ecran} : Send porte sa clef du plan`);
    assert.equal(sends[0].parentNode, boites[0].parentNode, `${E.ecran} : Send et la boîte des carrés sont posés au même niveau`);
    const carres = [...boites[0].children];
    assert.deepEqual(carres.map((b) => b.dataset.porte), ORDRE, `${E.ecran} : Gear · Pack · Wares`);
    assert.ok(carres.every((b) => b.className === "porte-carree"), `${E.ecran} : la classe de l'organe, et elle seule`);
    assert.equal(n.querySelectorAll(".fiche-livre").length, 0, `${E.ecran} : ⛔ le livre est revenu`);
  }
});

test("4 · ⚖️ le carré de l'écran où l'on est est DÉSIGNÉ (aria-current, pas disabled) et muet ; les deux autres publient leur porte", () => {
  for (const E of ECRANS) {
    const vus = [];
    const n = E.monter((id) => vus.push(id));
    const carres = n.querySelectorAll(".porte-carree");
    for (const b of carres) {
      const courant = b.dataset.porte === E.courant;
      /* ⚖️ « Plutôt que de griser on essaye le halo » : plus AUCUN carré n'est `disabled` */
      assert.equal(b.disabled, false, `${E.ecran} : ${b.dataset.porte} ⛔ n'est plus grisé — le halo le désigne`);
      assert.equal(b.getAttribute("aria-current"), courant ? "page" : null,
        `${E.ecran} : ${b.dataset.porte} — aria-current="page" sur le courant, et sur lui seul`);
      /* ⛔ `dispatchEvent` et non `click()` : ce garde doit prouver qu'il n'y a AUCUN écouteur. */
      b.dispatchEvent({ type: "click", target: b, preventDefault() {} });
    }
    assert.deepEqual(vus, ORDRE.filter((id) => id !== E.courant),
      `${E.ecran} : ⛔ le carré courant publie un geste, ou un carré armé est muet`);
  }
});

test("5 · l'organe partagé seul fabrique la porte carrée — aucun écran ne la recopie", () => {
  for (const f of fs.readdirSync(UI).filter((x) => x.endsWith(".mjs") && x !== "porte-carree.mjs")) {
    const src = stripComments(lire(f));
    /* ⭐ on cherche la FABRICATION (une classe posée sur un nœud), ⛔ pas le mot : la sorte
       `porte-carree` du plan et l'import du module ont le droit de le dire */
    assert.ok(!/(?:\b(?:el|eld|bouton)\(\s*(?:"button"\s*,\s*)?|className\s*=\s*|classList\.add\()["'`][^"'`]*\bporte-carree\b/.test(src),
      `${f} fabrique une porte carrée à la main : l'organe vit dans porte-carree.mjs`);
  }
  /* et l'organe, seul, désigne le carré courant — sans le griser */
  const g = portesCarrees({ courant: "wares" });
  assert.deepEqual([...g.children].map((b) => b.getAttribute("aria-current")), [null, null, "page"]);
  assert.deepEqual([...g.children].map((b) => b.disabled), [false, false, false]);
});

/* 🔄 30/12, LOT 424 — LE CARRÉ À MENU (NORMES `equipement-double-ecran-carre`). Eric : *« Le double screen va être à gauche des
   bouton de navigation interne il devient carré, trouve une icône appropriée, couleur de fond du bouton légèrement
   différente »*. ⭐ TÉMOIN : c'est l'organe partagé qui le fabrique — même classe, même image en masque, même mot — et c'est
   une BOÎTE, ⛔ pas un bouton : elle porte le contrôle natif qu'on lui donne, posé en dernier (donc au-dessus). */
test("5 bis · 🪟 le carré à menu : la famille des trois, une boîte qui porte un contrôle natif", () => {
  const menu = document.createElement("select");
  const c = carreAMenu({ id: "double", mot: "Double" }, menu);
  assert.equal(c.tagName, "DIV", "⛔ pas un `<button>` : un contrôle dans un bouton ne reçoit pas le doigt");
  assert.equal(c.className, "porte-carree porte-double");
  assert.equal(c.dataset.porte, "double");
  assert.equal(c.dataset.actif, undefined, "au repos : pas de halo");
  assert.deepEqual([...c.children].map((e) => e.className || e.tagName), ["porte-carree-image", "porte-carree-mot", "SELECT"],
    "l'image, le mot, puis le menu — en dernier, donc par-dessus");
  assert.equal(c.children[2], menu);
  assert.deepEqual([c.children[0].getAttribute("aria-hidden"), c.children[1].getAttribute("aria-hidden")], ["true", "true"],
    "le menu porte le nom ; l'image et le mot sont des dessins");
  assert.equal(c.children[1].textContent, "Double");
  assert.equal(carreAMenu({ id: "double", mot: "Double" }, document.createElement("select"), { actif: true }).dataset.actif, "true");
  /* et la boîte des trois le reçoit EN TÊTE (`avant`) : quatre carrés, répartis par la même règle */
  const g4 = portesCarrees({ courant: "gear", avant: c });
  assert.deepEqual([...g4.children].map((b) => b.dataset.porte), ["double", "gear", "backpack", "wares"]);
  assert.equal(portesCarrees({ courant: "gear" }).children.length, 3, "⛔ sans lui : trois, comme avant");
  assert.match(SHELL, /\.portes-carrees > \.porte-carree \{ margin-inline: calc\(-1 \* var\(--bouton-retrait-v\)\); \}/,
    "la marge qui rend au flex la boîte du DESSIN vaut pour les quatre (par la classe, ⛔ pas par `button`)");
  /* la matière : les MÊMES cotes que le bouton carré, par les mêmes règles ; seule la teinte du corps est à lui */
  assert.match(SHELL, /\.porte-carree\.porte-double,\s*button\.porte-carree\s*\{[^}]*inline-size:\s*var\(--touch\);/);
  assert.match(SHELL, /\.porte-carree\.porte-double::before,\s*button\.porte-carree::before\s*\{\s*inset:\s*var\(--bouton-retrait-v\);/);
  assert.match(SHELL, /\.porte-carree\.porte-double\[data-actif="true"\]::before,\s*button\.porte-carree\[aria-current="page"\]::before,/,
    "le halo de l'actif est CELUI des portes carrées — un écrivain");
  assert.match(SHELL, /\.porte-carree\.porte-double\s*\{[^}]*--bouton-corps:\s*linear-gradient\(to bottom, var\(--double-haut\), var\(--double-bas\)\);/);
  assert.match(SHELL, /\.porte-carree\[data-porte="double"\]\s*\{\s*--porte-image:\s*var\(--porte-image-double\);/);
  assert.match(SHELL, /\.porte-double-choix\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*opacity:\s*0;/, "le menu couvre le carré, invisible");
  /* la teinte : quatre jetons, et leurs jumelles de nuit */
  for (const j of ["--double-haut", "--double-bas", "--double-arete-haut", "--double-arete-bas"]) {
    assert.equal((TOKENS.match(new RegExp(`${j}:\\s*#[0-9a-f]{6};`, "g")) || []).length, 2, `${j} : le jour et la nuit`);
  }
  assert.match(TOKENS, /--porte-image-double:\s*url\("data:image\/svg\+xml,/);
});

/* ══ 3 · LA MATIÈRE ════════════════════════════════════════════════════════════════════════════ */

test("6 · les images, leurs tailles et le mot sont ceux du banc 310", () => {
  /* les trois images : le fichier du banc, déclaré une fois dans tokens.css */
  for (const [id, fichier] of [["pack", "porte-pack.png"], ["wares", "porte-wares.png"], ["gear", "porte-gear.png"]]) {
    assert.ok(BANC.includes(`./assets/${fichier}`), `le banc peint ${fichier}`);
    assert.match(TOKENS, new RegExp(`--porte-image-${id}:\\s*url\\("\\./assets/${fichier.replace(".", "\\.")}\\?v=\\d+"\\)`),
      `--porte-image-${id} est l'image du banc`);
    assert.ok(fs.existsSync(path.join(UI, "assets", fichier)), `${fichier} est au dépôt`);
  }
  /* les tailles : relues DANS le banc, comparées à la feuille */
  const taille = (re) => { const m = re.exec(BANC); assert.ok(m, `le banc ne dit plus ${re}`); return m[1].trim(); };
  const pack = taille(/\.img-backpack\s*\{[^}]*--taille:\s*([^;]+);/);
  const gear = taille(/\.img-gear\s*\{[^}]*--taille:\s*([^;]+);/);
  const wares = taille(/\.img-wares\s*\{[^}]*mask-size:\s*([^;]+);/);
  assert.match(SHELL, new RegExp(`\\.porte-carree\\[data-porte="backpack"\\]\\s*\\{[^}]*--porte-image:\\s*var\\(--porte-image-pack\\);[^}]*--porte-image-taille:\\s*${pack.replace(/[.%]/g, "\\$&")};`),
    `Pack : ${pack}`);
  assert.match(SHELL, new RegExp(`\\.porte-carree\\[data-porte="gear"\\]\\s*\\{[^}]*--porte-image:\\s*var\\(--porte-image-gear\\);[^}]*--porte-image-taille:\\s*${gear.replace(/[.%]/g, "\\$&")};`),
    `Gear : ${gear}`);
  assert.match(SHELL, new RegExp(`\\.porte-carree\\[data-porte="wares"\\]\\s*\\{[^}]*--porte-image:\\s*var\\(--porte-image-wares\\);[^}]*--porte-image-taille:\\s*${wares.replace(/[.%]/g, "\\$&")};`),
    `Wares : ${wares}`);
  /* l'image : un masque sur l'encre FIXE du bouton (ivoire mêlé au corps) — 🔴 pas `--text-soft`, qui
     bascule avec le thème alors que le corps du bouton ne bascule pas (silhouettes perdues en clair) */
  assert.match(SHELL, /\.porte-carree-image\s*\{[^}]*background:\s*color-mix\(in srgb, var\(--bouton-encre\)[^;]*var\(--bouton-face\)\);[^}]*mask:\s*var\(--porte-image\)/);
  assert.doesNotMatch(SHELL.slice(SHELL.indexOf(".porte-carree-image {"), SHELL.indexOf(".porte-carree-image {") + 900), /--text-soft\)/,
    "⛔ l'encre des silhouettes ne suit pas le thème");
  /* le mot : T0, italique, 600, centré, détaché par un halo du fond */
  const mot = /\.porte-carree-mot\s*\{([^}]*)\}/.exec(SHELL);
  assert.ok(mot, "la règle du mot existe");
  for (const d of [/font-style:\s*italic/, /font-weight:\s*600/, /font-size:\s*var\(--t0\)/, /text-align:\s*center/,
                   /text-shadow:\s*0 0 3px var\(--bouton-face\)/]) {
    assert.match(mot[1], d, `le mot : ${d}`);
  }
  /* le carré : 44 de cible, 40 peints — le retrait sur les QUATRE côtés */
  assert.match(SHELL, /button\.porte-carree\s*\{[^}]*inline-size:\s*var\(--touch\);[^}]*block-size:\s*var\(--touch\)/);
  assert.match(SHELL, /button\.porte-carree::before\s*\{\s*inset:\s*var\(--bouton-retrait-v\);\s*\}/);
  assert.match(SHELL, /button\.porte-carree::after\s*\{\s*inset:\s*calc\(var\(--bouton-retrait-v\) \+ var\(--bouton-lisere-marge\)\);\s*\}/);
  assert.match(SHELL, /button\.porte-carree\s*\{[^}]*--bouton-fond:\s*var\(--info\)/, "liseré bleu : on navigue");
});

test("7 · ⚖️ le carré de l'écran courant porte le HALO de l'actif — ⛔ plus de gris, ⛔ pas de box-shadow", () => {
  /* ⚖️ Eric, 27/09 au soir : « Plutôt que de griser on essaye le halo autour de la fenêtre active ». */
  /* 🔄 LOT 376 — le lieu choisi de Vault porte LE MÊME halo : la règle se partage par une liste de
     sélecteurs (un écrivain), jamais par une copie (`tests/vault-376.test.mjs`, P3). */
  const m = SHELL.match(/button\.porte-carree\[aria-current="page"\]::before(?:,\s*[^{},]+)*\s*\{([^}]*)\}/);
  assert.ok(m, "⛔ le carré courant n'a pas de halo");
  /* ⭐ le halo de la maison : `--belt-halo` (la tuile dominante), l'épais repassé TROIS fois —
     regardé le 27/09 : `--spy-halo` se perdait en thème clair */
  const passes = [...m[1].matchAll(/drop-shadow\(0 0 var\(--halo-epais\) var\(--belt-halo\)\)/g)].length;
  assert.equal(passes, 3, `le halo repasse ${passes} fois, pas 3`);
  assert.match(m[1], /^\s*filter:/);
  /* 🔴 un `box-shadow` écraserait les arêtes du relief (`--bouton-aretes`, sur le même pseudo) */
  assert.ok(!/box-shadow/.test(m[1]), "⛔ halo en box-shadow : il effacerait le relief");
  /* ⛔ et plus aucun gris : ni `:disabled` du carré, ni voile éteint */
  assert.ok(!/\.porte-carree[^{}]*:disabled/.test(SHELL), "⛔ le gris du carré est revenu");
});

/* 🔄 30/12, LOT 421 — la rangée du pied n'a plus qu'une colonne (la borne) ; la répartition des carrés, elle, reste.
   🗄️ Jusque-là : `1fr | --pied-centre | 1fr`, un groupe qui enjambait deux colonnes. */
test("8 · 📐 la rangée du pied : une colonne, la borne ; les carrés répartis sur leur DESSIN dans leur boîte", () => {
  const rangee = /\[data-rangee\]\[data-pied="equipement"\]\s*\{([^}]*)\}/.exec(SHELL);
  assert.ok(rangee, "la rangée du pied d'Équipement a sa grille");
  assert.match(rangee[1], /grid-template-columns:\s*minmax\(0, 1fr\)\s*;/, "une seule colonne : la cible du `?`");
  assert.ok(!/--pied-centre/.test(SHELL), "⛔ la colonne de Send est partie avec lui");
  assert.ok(!/\[data-pied="equipement"\] > \.rangee-majeurs/.test(SHELL), "⛔ plus de groupe dans cette rangée");
  const borne = /\[data-rangee\]\[data-pied="equipement"\] > \.tuto-point\s*\{([^}]*)\}/.exec(SHELL);
  assert.ok(borne && /grid-column:\s*1/.test(borne[1]), "le `?` est dans cette colonne");
  assert.match(SHELL, /\.portes-carrees\s*\{[^}]*justify-content:\s*space-evenly/, "répartis équitablement");
  assert.match(SHELL, /\.portes-carrees > \.porte-carree\s*\{\s*margin-inline:\s*calc\(-1 \* var\(--bouton-retrait-v\)\);\s*\}/,
    "⛔ sans la marge négative, la répartition se ferait sur les CIBLES, pas sur les dessins");
});
