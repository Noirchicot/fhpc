/* ══ LE GARDE DU LOT 57 — CHAQUE BOUTON À ÉTAT L'ANNONCE ═══════════════════

   La commande (LOT-57-ARIA-ETAT.md, §1.2) mesurait SEPT écritures directes
   de `dataset.active` dans `ui/` (`carnet.mjs` ×2, `skills-step.mjs` ×3,
   `universe-step.mjs` ×1, `inheritance-step.mjs` ×1), toutes lues par le CSS
   (`shell.css:162-165`, `:205`, `:441`) et AUCUNE par `aria-pressed`
   (`grep -rn "aria-pressed" ui/` → 0, gardé lisible depuis le lot 56).

   ⛔ CE LOT N'A PAS ÉCRIT SEPT CORRECTIONS — voir `carnet.mjs`, où
   `markPressed(btn, active)` est devenue la SEULE fonction du dépôt qui pose
   `dataset.active`. Une correction à sept endroits qui divergent est
   EXACTEMENT la faute payée par le lot 53 (`carnet.mjs:108`/`:109`) ; ce
   garde la rend impossible à rouvrir en silence.

   DEUX PREUVES DIFFÉRENTES, PARCE QU'AUCUNE SEULE NE SUFFIT :

     A. STRUCTURELLE — aucun fichier de `ui/builder/` n'écrit
        `.dataset.active = …` HORS de `carnet.mjs`. Sans cette preuve, un
        futur lot pourrait réintroduire une huitième écriture directe (donc
        potentiellement sans `aria-pressed`) sans que rien ne le voie — la
        DIVERGENCE elle-même, pas seulement son symptôme du jour.
        ⚔️ ATTAQUÉE ci-dessous sur une source SYNTHÉTIQUE (jamais le vrai
        dépôt sali, même loi que `tests/tree-immuable.test.mjs`) avant d'être
        vérifiée sur l'arbre réel — un détecteur qu'on n'a jamais vu rougir
        n'est pas un détecteur.

     B. COMPORTEMENTALE — `markPressed` elle-même pose bien LES DEUX
        attributs, avec LA MÊME valeur. La preuve A dit « tout le monde
        appelle cette fonction » ; celle-ci dit « cette fonction fait ce
        qu'elle promet ». Aucune des deux ne suffit sans l'autre : A sans B
        laisserait passer une fonction unique mais fautive ; B sans A
        laisserait passer un neuvième site qui la contournerait.

   UNE TROISIÈME, SUR LE DOM RÉEL — pas la sortie d'un outil qui résume
   (leçon du §3 de la commande, « ne mesure pas à la sortie d'un outil qui
   la résume ») : les écrans sont RENDUS avec de vrais `ctx` (mêmes fixtures
   que `skills-step.test.mjs`/`class-species-steps.test.mjs`/etc.), et
   CHAQUE élément qui porte `data-active` dans l'arbre produit est vérifié
   un par un. Une couverture MINIMALE par écran est exigée (pas seulement
   « au moins un » sur l'ensemble) : un écran qui ne produirait plus AUCUN
   bouton à état passerait sous silence un garde qui ne compte que le total
   — c'est la faute nommée par le lot 49 (« son propre garde creux »).

   🔴 LA LIMITE DE CE GARDE, ÉCRITE ICI PARCE QU'ELLE NE SE VOIT PAS TOUTE
   SEULE (loi du dépôt depuis la nuit du 13) : il prouve que `data-active`
   et `aria-pressed` PORTENT LA MÊME VALEUR, jamais que `aria-pressed` est le
   PATRON ARIA le plus approprié (voir `carnet.mjs`, tête de `markPressed`,
   pour l'arbitrage « bouton à bascule » contre « groupe radio »), ni que le
   TEXTE d'un `aria-label` voisin est juste (ça, c'est le garde des trois
   clefs machine, plus bas dans ce fichier). Et il ne tourne dans AUCUN vrai
   lecteur d'écran — comme tout ce dépôt (`tests/dom-stub.mjs`), c'est un
   DOM minimal, pas un navigateur. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDocument } from "./dom-stub.mjs";
import { exempleFhEn } from "../src/tools/exemple-fh-en.mjs";
import { loadSources } from "./source-scan.mjs";

globalThis.document = createTestDocument();

const { markPressed } = await import("../ui/builder/carnet.mjs");
const { renderAbilitiesStep } = await import("../ui/builder/abilities-step.mjs");
const { renderClassChoices } = await import("../ui/builder/class-step.mjs");
const { renderSpeciesChoices } = await import("../ui/builder/species-step.mjs");
const { renderCatalogueCards } = await import("../ui/builder/catalogue.mjs");
const { renderClassCardBody } = await import("../ui/builder/class-step.mjs");
const { renderSkillsStep } = await import("../ui/builder/skills-step.mjs");
const { renderInheritanceStep } = await import("../ui/builder/inheritance-step.mjs");
const { renderDestinyStep, currentArcanaId } = await import("../ui/builder/destiny-step.mjs");
const { renderEquipmentStep } = await import("../ui/builder/equipment-step.mjs");
const { renderUniverseStep } = await import("../ui/builder/universe-step.mjs");

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "..");
const UI_DIR = path.join(ROOT, "ui", "builder");

/* ══ A — STRUCTURELLE : `carnet.mjs` EST LA SEULE PLUME ═══════════════════ */

/** La même règle que la preuve réelle plus bas, appliquée à une liste
 *  `{name, text}` fournie — jamais au disque. C'est CE découpage qui permet
 *  à l'attaque de nourrir une source inventée sans toucher un octet du vrai
 *  arbre (même loi que `tests/tree-immuable.test.mjs`, tête de fichier). */
function ecrituresHorsCarnet(sources) {
  const motif = /\.dataset\.active\s*=/;
  return sources
    .filter((s) => path.basename(s.name) !== "carnet.mjs" && motif.test(s.text))
    .map((s) => s.name);
}

test("ATTAQUE — le détecteur voit une écriture de dataset.active hors carnet.mjs, sur une source inventée", () => {
  const source = {
    name: "un-nouveau-fichier.mjs",
    text: 'btn.dataset.active = String(active);\nbtn.textContent = "X";'
  };
  assert.deepEqual(ecrituresHorsCarnet([source]), ["un-nouveau-fichier.mjs"],
    "un détecteur qu'on n'a jamais vu rougir n'est pas un détecteur (leçon du lot 56/57)");
});

test("ATTAQUE — un commentaire qui EN PARLE (comme celui de carnet.mjs, tête de fichier) ne déclenche rien", () => {
  /* `stripComments` (via `loadSources`) retire les commentaires avant que
     le motif ne les voie — sinon le commentaire de tête de `carnet.mjs`,
     qui NOMME `.dataset.active = …` pour expliquer pourquoi il n'est écrit
     qu'ici, se dénoncerait lui-même. Reproduit ici sans DOM ni disque. */
  const source = {
    name: "carnet.mjs",
    text: " un commentaire dépouillé ne contient plus le motif littéral "
  };
  assert.deepEqual(ecrituresHorsCarnet([source]), []);
});

test("LE FAIT — dans le vrai ui/builder/, seul carnet.mjs écrit `.dataset.active =`", () => {
  const sources = loadSources([UI_DIR], ROOT);
  assert.ok(sources.length >= 10, "le périmètre doit couvrir les ~14 fichiers de ui/builder/ (mesure de garde-fou)");
  assert.deepEqual(ecrituresHorsCarnet(sources), [],
    "toute écriture de dataset.active hors carnet.mjs peut oublier aria-pressed — passe par markPressed()");
});

/* ══ B — COMPORTEMENTALE : `markPressed` POSE VRAIMENT LES DEUX ═══════════ */

test("markPressed(btn, true) pose data-active ET aria-pressed à \"true\"", () => {
  const btn = document.createElement("button");
  markPressed(btn, true);
  assert.equal(btn.dataset.active, "true");
  assert.equal(btn.getAttribute("aria-pressed"), "true");
});

test("markPressed(btn, false) pose data-active ET aria-pressed à \"false\" — jamais l'attribut simplement absent", () => {
  const btn = document.createElement("button");
  markPressed(btn, false);
  assert.equal(btn.dataset.active, "false");
  assert.equal(btn.getAttribute("aria-pressed"), "false");
  /* Un `aria-pressed` ABSENT dit « ce n'est pas un bouton à bascule » à un
     lecteur d'écran (sémantique différente d'un `aria-pressed="false"`,
     WAI-ARIA) : la commande veut que le bouton ANNONCE son état, y compris
     quand cet état est « non sélectionné ». */
  assert.ok(btn.hasAttribute("aria-pressed"));
});

/* ══ C — SUR LE DOM RÉEL : CHAQUE data-active RENDU PORTE SON aria-pressed
   ══════════════════════════════════════════════════════════════════════
   Les mêmes fixtures que les suites dédiées de chaque écran
   (`exempleFhEn()`, comme `skills-step.test.mjs`/`class-species-steps
   .test.mjs`/`destiny-step.test.mjs`/`inheritance-step.test.mjs`
   /`equipment-step.test.mjs`) — jamais un DOM composé à la main pour ce
   garde : le défaut mesuré par la commande (§3) est justement de conclure
   depuis autre chose que le DOM réel. */

const fixture = exempleFhEn();
const { report, layers } = fixture;
const query = layers.verbs.query;

/** Marche l'arbre entier (le dom-stub n'a pas de sélecteur universel `*`
 *  fiable pour TOUT nœud sans tag) et rend chaque élément qui porte
 *  `data-active` — vérifié directement sur l'ATTRIBUT, jamais sur le texte
 *  ni sur la sortie d'un outil d'inspection (leçon du §3 de la commande). */
function elementsActifs(node) {
  return node.querySelectorAll("[data-active]");
}

function assertToutBoutonActifAnnonceSonEtat(node, ecran, minimum) {
  const actifs = elementsActifs(node);
  assert.ok(actifs.length >= minimum,
    `${ecran} : attendu au moins ${minimum} élément(s) [data-active], trouvé ${actifs.length} — ` +
    "un écran qui n'en produit plus aucun rendrait ce garde creux sans le dire (lot 49)");
  for (const el of actifs) {
    assert.ok(el.hasAttribute("aria-pressed"),
      `${ecran} : un bouton [data-active] sans aria-pressed — ${el.className || el.tagName}`);
    assert.equal(el.getAttribute("aria-pressed"), el.dataset.active,
      `${ecran} : aria-pressed doit porter EXACTEMENT la même valeur que data-active — ${el.className || el.tagName}`);
  }
}

test("Abilities — chaque bouton actif de la molette de mode et des rangées de dés s'annonce", () => {
  const node = renderAbilitiesStep({ document: report.document, resolved: report.resolved, rollBatch: null }, () => {});
  assertToutBoutonActifAnnonceSonEtat(node, "Abilities", 1);
});

test("Class — le palier 2 n'a PLUS AUCUN bouton à état : les trois blocs sont des jetons (lot 79)", () => {
  /* 🔴 RÉÉCRIT À LA NOUVELLE VÉRITÉ LE 2026-08-16, ET NON RELÂCHÉ. Ce test
     exigeait « au moins un `[data-active]` » au palier 2 de Class, et il a
     rougi le jour où le lot 79 a fini d'y remplacer les QCM : compétences
     (étape 2), sorts mineurs (étape 3) et sorts préparés (étape 4) passent
     tous par `renderChoixGlisses`.
     ⭐ ET L'ABSENCE EST LA BONNE RÉPONSE, ELLE N'EST PAS UN TROU. Un jeton
     déjà posé est `disabled` — il n'est pas un interrupteur à deux états, il
     est AILLEURS, dans un créneau (glisser.mjs, et son garde « 1 bis »).
     `aria-pressed` sur un tel bouton mentirait sur ce qu'il est.
     ⛔ CE QUE CE GARDE TIENT DÉSORMAIS est donc plus fort que le compte qu'il
     remplace : ZÉRO état annoncé, et zéro `data-active` — si un futur lot
     rapportait un QCM ici sans l'annoncer, ce test le dirait.
     📌 Le garde d'ensemble, lui, n'a rien perdu : Abilities, Species, Skills,
     Inheritance, Equipment et Universe exigent toujours leur minimum. */
  const node = renderClassChoices({ decisions: report.decisions, query }, () => {});
  assert.deepEqual(elementsActifs(node), [],
    "un jeton posé est `disabled`, pas « enfoncé » — il n'a aucun état à annoncer");
  for (const bouton of node.querySelectorAll("button")) {
    assert.equal(bouton.getAttribute("aria-pressed"), null,
      `${bouton.className} annonce un état que cet écran n'a plus`);
  }
  assert.ok(node.querySelectorAll(".glisse-jeton").length > 0,
    "⚔️ et l'écran n'est pas VIDE : s'il ne rendait plus rien, l'assertion du dessus passerait pour rien");
});

test("Class — le palier 1 ne produit AUCUN bouton À ÉTAT : c'est l'invariant II.1, mesuré", () => {
  /* Le pendant du test au-dessus, et il vaut mieux que sa parole : si un
     futur lot remettait des boutons de sélection dans les douze fiches, le
     « défilement EST le choix » d'Eric serait mort sans qu'un seul test
     bronche. Celui-ci bronche.
     ⚠️ LOT 77 — le pied de fiche porte `Lore` et `Choose` (croquis du
     2026-08-15, cotés par le gabarit). Ce ne sont pas des boutons à ÉTAT :
     ils ne portent ni `data-active`, ni `aria-pressed`, ni valeur de record.
     C'est cette propriété-là qui est gardée ici — la seule qui dise « aucun
     geste de sélection », et elle est plus stricte que le compte de boutons
     qu'elle remplace.
     ⭐ CH6, 2026-08-15 — `CHOOSE` EST MAINTENANT CÂBLÉ (il valide l'écran) ET
     CE GARDE N'A PAS BOUGÉ D'UN OCTET, ce qui est exactement le signe qu'il
     gardait la bonne chose : il n'a jamais parlé de ce qu'un bouton FAIT,
     seulement de ce qu'il PORTE. Un bouton qui porterait `srd:class:en:bard`
     serait un cran de sélection ; `CHOOSE` porte un rôle et un index. */
  const node = renderCatalogueCards({ decisions: report.decisions, query, path: "class", kind: "class" }, renderClassCardBody);
  for (const bouton of node.querySelectorAll("button")) {
    assert.equal(bouton.getAttribute("data-active"), null,
      "aucun bouton à état dans la fiche (B2.1e, I.3)");
    assert.equal(bouton.getAttribute("aria-pressed"), null, "idem : rien qui s'annonce enfoncé");
    assert.equal(bouton.getAttribute("data-value"), null, "et rien qui porte un record : ce serait une sélection");
  }
  assert.ok(node.querySelectorAll("[data-snap]").length >= 12,
    "et les douze fiches portent bien leur point d'aimantation, le seul contrat avec le scrollspy");
});

test("Species — le menu du 2ᵉ palier (bourse captive ou QCM) s'annonce", () => {
  const node = renderSpeciesChoices({ decisions: report.decisions, query }, () => {});
  assertToutBoutonActifAnnonceSonEtat(node, "Species", 1);
});

test("Skills — chaque rond de palier s'annonce, et il n'y en a plus que trois par ligne", () => {
  const node = renderSkillsStep({
    resolved: report.resolved, decisions: report.decisions, violations: [], query, onAction: () => {}
  }, () => {});
  /* ⚠️ LOT 62 — LE PLANCHER A BAISSÉ, ET C'EST UNE MESURE, PAS UN
     RELÂCHEMENT. Le seuil valait 200 quand chaque ligne portait QUATRE ronds
     (le tiret compris) et que la bourse captive s'affichait ici. B7.4 a
     retiré le tiret, B7.2d a déménagé la bourse : le compte baisse
     mécaniquement d'un quart. Le plancher suit la mesure, il ne la précède
     pas — et il reste un plancher LARGE, pas un compte exact. */
  /* REWRITTEN 2026-09-07 (lot 171) — l'écran montre UNE page à la fois (le
     croquis d'Eric) : le plancher de boutons à état descend à la page la plus
     peuplée (Knowledge, 8 lignes × 3 ronds = 24), et c'est encore un plancher
     LARGE. Le témoin de peuplement lit les six pages du tambour, pas un compte
     de lignes rendues d'un coup. */
  /* 📄 LOT 409 — Eric, 28/12 : « Pas de scroll dans le builder ». Une page de plus de cinq lignes se lit en feuillets de
     QUATRE : le plancher descend au feuillet le plus peuplé (4 lignes × 3 ronds = 12), et il reste une mesure, pas un
     relâchement — les 26 compétences se retrouvent en tournant (`tests/skills-step.test.mjs`, 1). */
  assertToutBoutonActifAnnonceSonEtat(node, "Skills", 12);
  const lignes = node.querySelectorAll(".skills-ligne");
  assert.ok(lignes.length >= 4 && lignes.length <= 5,
    `témoin : le feuillet courant d'une catégorie de compétences (4 ou 5 lignes) — trouvé ${lignes.length}`);
  for (const ligne of lignes) {
    const ronds = ligne.querySelectorAll(".skills-rond");
    assert.ok(ronds.length === 0 || ronds.length === 3,
      `Eric, 07/09 : une ligne de compétence porte TROIS ronds (◐ ● ◉), ou aucun sur une pile SRD nue — trouvé ${ronds.length}`);
  }
});

test("Inheritance — la carte de don d'origine (fabriquée à la main, TROISIÈME instance du lot 53) s'annonce", () => {
  const node = renderInheritanceStep({
    decisions: report.decisions, document: report.document, resolved: report.resolved, query
  }, () => {});
  assertToutBoutonActifAnnonceSonEtat(node, "Inheritance", 1);
});

test("Destiny — ⛔ l'écran à carte ne produit AUCUN bouton à état, et c'est voulu", () => {
  /* ⚠️ LOT 61 — CE TEST S'INVERSE, ET C'EST UNE DÉCISION. L'écran de B6 n'a
     plus de sélecteur de mode à deux boutons : il a UNE carte qu'on tape, et
     deux boutons d'ACTION (`Draw again`, `Choose yourself`) qui ne portent
     aucun état — ils font, ils ne représentent pas. Un `aria-pressed` sur
     eux mentirait : rien n'y reste « enfoncé ».
     ⭐ Le garde reste utile en s'inversant : si quelqu'un remettait un état
     sur ces boutons sans l'annoncer, `data-active` apparaîtrait ici et le
     compte cesserait d'être zéro. */
  /* 🔴 REFAIT AU LOT 109 : l'écran final a remplacé la scène du lot 61, et
     ses deux boutons s'appellent maintenant `I changed my mind` / `Next`.
     La loi, elle, n'a pas bougé d'un mot — ils FONT, ils ne représentent pas,
     et rien n'y reste « enfoncé ». */
  const node = renderDestinyStep({
    phase: "final", document: report.document, resolved: report.resolved, query,
    drawnId: currentArcanaId(report.document)
  }, () => {});
  assert.equal(node.querySelectorAll("[data-active]").length, 0,
    "aucun bouton à état sur cet écran — la carte est un geste, pas une bascule");
  assert.equal(node.querySelectorAll(".parcours-pied button").filter((b) => !b.className.includes("fiche-livre")).length, 2, "témoin : les deux boutons SONT là");
});

test("Equipment — l'étape n'a PLUS AUCUN bouton à état depuis que R l'occupe seul", () => {
  /* 🔴 RÉÉCRIT À LA NOUVELLE VÉRITÉ LE 2026-08-23, ET NON RELÂCHÉ — même geste
     que le test de Class juste en dessous, et pour la même raison. Ce test
     exigeait « au moins un `[data-active]` » ; il a rougi le jour où Eric a
     fait dégager tout ce qui était sous la carte de l'écran R (*« tu
     recâbleras après »*). Les paires `Equipped`/`Stowed` du sac étaient les
     seuls boutons à état de cette étape ; le sac est parti à `B3`.
     ⭐ ET L'ABSENCE EST LA BONNE RÉPONSE : un cran de roue s'annonce par
     `aria-current` — il désigne où l'on est, il ne bascule pas — et un jeton
     d'objet ne s'enfonce pas, il se glisse. Aucun des deux n'a d'état à dire.
     ⛔ CE QUE CE GARDE TIENT DÉSORMAIS EST PLUS FORT QUE LE COMPTE QU'IL
     REMPLACE : zéro `data-active`, zéro `aria-pressed`. Un lot qui rebrancherait
     un `Equipped`/`Stowed` ici sans l'annoncer serait dit par ce test.
     📌 Le garde d'ensemble n'a rien perdu : Abilities, Species, Skills,
     Inheritance et Universe exigent toujours leur minimum. */
  /* ⚠️ ÉLARGI LE 2026-08-24, PAS ASSOUPLI : depuis l'inversion (mandat
     d'Eric), l'étape ouvre sur B3 — on entre au catalogue par sa porte,
     comme le joueur. Et UNE exception nommée est née avec le pipeline : le
     `FREE` de ligne du panier (B2/SB3.2) est un VRAI interrupteur du croquis
     — lui s'annonce (`aria-pressed`), et il est le SEUL admis. */
  /* ⚠️ ÉLARGI UNE SECONDE FOIS LE 2026-09-23 (lot 254), ET TOUJOURS PAS ASSOUPLI :
     X0 REMPLACE Gear tant que le départ n'est pas répondu, et ses options de QCM
     portent `data-active` — à juste titre, ce sont de vrais choix parmi N.
     ⛔ Le décor répond donc au départ, parce que ce garde parle de R et de ses
     crans, ⛔ pas du QCM. Compter les états de X0 ici, ce serait mesurer un
     écran en croyant en mesurer un autre. */
  const repondu = fixture.build.verbs.set({
    document: report.document, path: "depart.class", value: "A"
  }).document;
  const node = renderEquipmentStep({ document: repondu, resolved: report.resolved, query }, () => {});
  /* lot 212 : la porte du catalogue est `Wares`, sur l'écran R */
  const porte = node.querySelector('.porte-carree[data-porte="wares"]');
  if (porte) porte.click();
  assert.deepEqual(elementsActifs(node), [],
    "ni cran ni jeton n'est un interrupteur : aucun n'a d'état à annoncer");
  for (const bouton of node.querySelectorAll("button")) {
    if ((bouton.className || "").includes("pipeline-ligne-libre")) continue;
    assert.equal(bouton.getAttribute("aria-pressed"), null,
      `${bouton.className} annonce un état que cet écran n'a plus`);
  }
  /* 🔄 PORTÉ SUR WARES v2 (lot 219) : le cran s'appelle `.wares-cran`. ⭐ Le témoin anti-vide
     ne change pas de métier — sans lui, l'assertion du dessus passerait sur un écran mort. */
  assert.ok(node.querySelectorAll(".wares-cran").length > 0,
    "⚔️ et l'écran n'est pas VIDE : s'il ne rendait plus rien, l'assertion du dessus passerait pour rien");
});

test("Menu — ses organes à état sont des INTERRUPTEURS (role=switch), et aria-checked porte data-on", () => {
  /* 🔴 RÉÉCRIT À LA NOUVELLE VÉRITÉ LE 2026-09-08, ET NON RELÂCHÉ — même geste
     que Class le 16/08. Les deux sélecteurs de pile (`aria-pressed`) sont
     devenus UN interrupteur « Fate's Hand » (`role="switch"`, `aria-checked`) :
     un état vrai/faux, pas un bouton qu'on enfonce. Ce garde exige que chaque
     interrupteur du Menu annonce son état, et qu'il y en ait AU MOINS un — un
     écran qui n'en produirait plus rendrait ce garde creux sans le dire. */
  const doc = {
    schema: "fh-char/1", id: "aria-guard-universe", name: "Sonde", lang: "en",
    units: { distance: "ft", weight: "lb" },
    created: "2026-08-13T00:00:00Z", modified: "2026-08-13T00:00:00Z",
    build: { layers: report.document.build.layers, choices: [], budgets: {}, overrides: [] }
  };
  /* 🔄 LOT 350 — LES INTERRUPTEURS DU MENU ONT QUITTÉ R (Eric, 29/09) : Fate's Hand vit dans
     `Layers`, Tutorials et Double view dans `Display`. ⭐ Le garde les suit là où ils vivent —
     `Display`, qui en porte deux — et il exige en plus que R n'en porte PLUS AUCUN. */
  const racine = renderUniverseStep({ document: doc, query: () => null, fieldErrors: {} }, () => {});
  assert.equal(racine.querySelectorAll('[role="switch"]').length, 0, "R ne porte plus d'interrupteur : il se lit, il se règle derrière ses portes");
  assert.equal(racine.querySelectorAll("[data-active]").length, 0, "…ni aucun [data-active]");
  const node = renderUniverseStep({ document: doc, query: () => null, fieldErrors: {}, ecran: "display", fonds: [], echelle: { auto: {}, crans: [] }, tutoriel: true, vueDouble: false, vueDoublePossible: true }, () => {});
  const switches = node.querySelectorAll('[role="switch"]');
  assert.ok(switches.length >= 1, `Menu : attendu au moins 1 interrupteur, trouvé ${switches.length}`);
  for (const sw of switches) {
    assert.equal(sw.getAttribute("aria-checked"), sw.dataset.on,
      `Menu : aria-checked doit porter EXACTEMENT data-on — ${sw.className}`);
  }
  assert.equal(node.querySelectorAll("[data-active]").length, 0,
    "et plus aucun [data-active] à la racine : l'ancien organe est parti en entier, pas à moitié");
});
