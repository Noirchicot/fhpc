/* ══ LA DÉRIVATION — LE PLI DES COUCHES ET DES CHOIX VERS `resolved` ═══
   Lot 9-bloc-build, §L9. Deuxième maillon du chemin critique du M2 :
   `layers` → `build` → MCP v0.

   FONCTION PURE. Elle ne connaît ni le noyau, ni le bus, ni le disque, ni
   l'horloge : on lui passe un `query`, une pile, des choix, un instant, et
   elle rend une tranche `resolved` et la LISTE DE CE QU'ELLE N'A PAS PU
   DÉRIVER. C'est cette liste qui fait la différence entre une fiche
   incomplète et une fiche silencieusement fausse.

   ── LES QUATRE RÈGLES DE REFUS, ET POURQUOI ELLES DIFFÈRENT ─────────────

   1. **Un NOMBRE qu'on ne sait pas calculer est ABSENT**, jamais nul, jamais
      zéro. `vitals.hpMax` sans `hit_die` ne vaut pas 0 : il n'existe pas, et
      `underived` le dit avec la raison. Un zéro consolant se joue sans que
      personne le remarque ; une absence saute aux yeux.
   2. **Une COLLECTION que la pile ne sait pas nourrir est VIDE — et la
      déclaration est OBLIGATOIRE.** Le schéma `fh-char/1` exige la présence
      des vingt clefs de `resolved` : omettre `senses` rendrait le document
      invalide, donc injouable, alors qu'une fiche sans sens est parfaitement
      jouable. La règle est donc : liste vide + entrée `underived`, jamais
      l'une sans l'autre. ⚠️ **Invariant testé** (`build-derive`) : aucune
      collection vide n'est rendue sans sa déclaration. ⚠️ Question 1 à
      l'architecte : cette ligne entre nombre et collection est la mienne.
   3. **Une STRUCTURE dont un champ obligatoire manque n'est pas émise à
      moitié.** Une entrée `tools` sans `ability` ne passe pas le schéma : on
      ne la met pas, et on nomme l'outil sauté.
   4. **Ce qui est STRUCTUREL jette.** Sans niveau et sans classe, il n'y a
      pas de personnage à dériver : ce n'est pas une dérivation incomplète,
      c'est une dérivation impossible. Elle jette en nommant le choix qui
      manque.

   ── CE QUI N'EST PAS RECALCULÉ : L'ÉTAT DE JEU ──────────────────────────
   Une reconstruction ne remet pas les points de vie au maximum. `hpCurrent`,
   `tempHp`, `conditions` et le `current` des emplacements sont REPRIS de la
   tranche précédente quand elle existe. Un MJ qui corrige une compétence en
   pleine séance ne soigne pas la table (leçon `fix-panel-persistence` n°4).
   🗡️ LOT 383 — ⛔ CETTE PHRASE PROMETTAIT AUSSI LE `current` DES RESSOURCES, et le
   code ne l'a jamais fait. Il vaut `max` à chaque dérivation, et c'est voulu tant
   qu'Eric n'a pas dit où vit l'état de jeu — dans le personnage, ou à la table
   (question 2 de `FHPC fiche questions a Eric.md` ; ARCHI 35 : « Aucun écrivain de
   `current` »). ⚠️ Rien ne décrémente non plus les emplacements : les « reprendre »
   rend aujourd'hui leur `max`.

   ── §0.13 : LE MOTEUR PRODUIT DES IDENTIFIANTS ──────────────────────────
   Aucun mot affichable n'est écrit ici. Tous ceux qui atterrissent dans
   `resolved` — « Magicien », « Perception », « Élfe » — sont le `name` d'un
   RECORD, recopié tel quel. Aucune table `"Sagesse" → wis` : les clefs de
   caractéristique arrivent par les champs `*_key` du contrat
   `contracts/DERIVATION-FIELDS.md`, et si elles n'y sont pas, le champ est
   déclaré non dérivé. Un garde structurel interdit le vocabulaire français
   de jeu dans ce répertoire. */

import { BuildError } from "./errors.mjs";
import { lireLeBonus, nomCrafte, nomDUneVariante, nomDUnParchemin } from "./objet-crafte.mjs";
import { pieceDuPlan, nomDUnePiece } from "./soulforge.mjs";
import { ancresDesLignes, lignesDuCarnet } from "./ancre-de-ligne.mjs";
import { parseChoicePath } from "./paths.mjs";
import { ABILITY_KEYS, allowedSlugs, assertAbilityKey, indexSkills } from "./skills.mjs";
import { REPONSE_DE_LIGNEE, optionDeLignee, effetsDeLaLignee, sortsDeLaLignee, caracteristiquesOffertes, bourseDeLEspece } from "./lignee.mjs";
import { CHEMIN_LANGUES_DE_CREATION, languesAccordees, languesDeCreation, optionsValeurs } from "./acquis.mjs";
/* LOT 289 — les effets des objets magiques : le plan, le registre, et le plafond SRD. */
import { planDesEffets, creerRegistre, PLAFOND_HARMONISATION } from "./effets-objets.mjs";
import { buildViolation } from "./validate.mjs";
/* LOT 41 — le mécanisme des mots (lot 27), réemployé pour `underived`. Import
   du RACINE de `src/`, jamais de `src/modules/fh/` : c'est la frontière que
   §0.12 garde sur les octets, commentaires compris. */
import { createLabels, underivedEntry, renderUnderived, FR_UNDERIVED } from "../labels.mjs";

export { ABILITY_KEYS };

const ABILITY_SET = new Set(ABILITY_KEYS);
const frUnderivedGeneric = createLabels(FR_UNDERIVED);

/** Les quatre dénominations de `$defs/currency`. */
export const CURRENCY_KEYS = ["cp", "sp", "gp", "pp"];

/** `$defs/resolved.spellcasting.spells[].text.maxLength`. Recopié ici parce
 *  que la dérivation doit DÉCIDER (porter ou déclarer) et non seulement
 *  valider ; un test compare les deux nombres. */
export const SPELL_TEXT_MAX = 4000;

/* ── LES MODULES DE STATISTIQUE, ET LA FRONTIÈRE QU'ILS TIENNENT ──────
   Lot 19. Une statistique dérivée est produite par un MODULE MOTEUR activé
   par un drapeau de couche (décision Q4) — jamais par le pli lui-même. Ce
   fichier ne connaît donc AUCUN module : il reçoit une liste par injection,
   il lit les drapeaux que la pile lève, et il n'appelle que ceux dont le
   drapeau est levé. Le garde de frontière du bloc interdit déjà nommément un
   import de `src/modules/` ici (`tests/build-block.test.mjs`).

   Un module déclare `{flag, id, contribute(input)}` et rend
   `{stat, underived}`. Ce qu'il reçoit est ce que le pli a DÉJÀ su lire — le
   NIVEAU, la maîtrise, le record d'espèce, ses propres choix — et rien du
   document.

   ⚠️ REWRITTEN 2026-08-09 (lot 23) — « la maîtrise, le record d'espèce » était
   la liste complète, et elle est devenue insuffisante. Le NIVEAU s'y ajoute,
   parce que la maîtrise ne le dit pas : les niveaux 5 à 8 la donnent tous à 3.
   Une statistique qui s'accumule par niveau n'était donc pas dérivable, et le
   module n'avait qu'une issue — une table de niveaux EN DUR.

   ── DEUX AJOUTS DU LOT 20, ET ILS SONT DÉLIBÉRÉMENT GÉNÉRIQUES ────────
   Ce fichier ne nomme AUCUNE mécanique de couche (§0.12) : il ouvre un
   chemin, il ne s'en sert pas.

   1. `records` — LE MÊME CHEMIN DE LECTURE QUE LE PLI, pas un second.
      Un module qui recevait un `ref` dans un de ses choix ne pouvait rien en
      faire : il tenait un identifiant et n'avait aucun moyen d'atteindre le
      record. Sa seule issue aurait été d'écrire la valeur EN DUR dans le
      module — très exactement ce que la collection `stats[]` existe pour
      éviter. Il rend la vue APLATIE (`{id, name, slug, data}`), comme
      `species`, pour que la forme interne des couches reste au bloc `layers`.
      ⚠️ SANS `id`, IL REND LA LISTE DU GENRE, et ce n'est pas un confort :
      c'est ce qui distingue « le genre répond VIDE » (le contenu n'est pas
      monté — à DÉCLARER) de « le genre est peuplé et ce record n'y est pas »
      (un `ref` mort — à REFUSER). Un simple `null` confondrait les deux, et
      un contenu manquant se lirait comme un document faux.

   2. `refs` — TOUS les records que le personnage désigne par un `ref` HORS du
      namespace du module, dans l'ordre du document, chacun avec le chemin qui
      l'a nommé et son `kind`. Le module filtre sur le genre qui l'intéresse.

      ⚠️ GÉNÉRALISÉ PAR L'ARCHITECTE LE 2026-08-08, et c'était sa dette, pas
      une amélioration de confort. Le lot 20 avait dû ouvrir un canal
      `feats` — la seule forme que sa section autorisait — parce qu'un don
      d'origine vit sous `background.originFeat[0]`, hors de tout namespace,
      donc invisible à tout module. Il avait raison sur le besoin et il l'a
      signalé. Mais `feats` était le PREMIER d'une série : le chapitre 4 a
      exactement le même besoin pour la CLASSE (le pool vient d'elle) et pour
      l'ARRIÈRE-PLAN (les choix imposés viennent de lui), et on aurait ouvert
      `classes`, `backgrounds`… un champ par genre, à chaque lot.

      L'autre issue — faire déclarer le même don DEUX FOIS au personnage, une
      fois comme don et une fois dans le namespace du module — reste exclue :
      deux places pour un seul fait, et la dérive garantie.

      📌 Un `ref` mort JETTE ici, comme partout ailleurs dans le pli (`class`,
      `species`, `gear[n]`, les sorts passent déjà par `must`). Ce n'est pas ce
      canal qui invente cette règle, c'est lui qui cesse d'y échapper.

   ── ET CE QU'UN MODULE PEUT RÉCLAMER EN RETOUR ───────────────────────
   `consumed` : les chemins que le module a RÉELLEMENT lus hors de son
   namespace. Sans lui, un don qui compte dans une statistique ressortirait
   `unconsumed`, et `validate` dirait de lui « il ne change rien à la fiche »
   — un faux témoignage, pas une omission. Un module ne peut réclamer QUE ce
   que la dérivation lui a tendu : le garde est vérifié en le violant.

   ⚠️ UN DRAPEAU LEVÉ QUE PERSONNE NE SERT SE DÉCLARE. Une couche qui demande
   une capacité qu'aucun module ne fournit produirait sinon une fiche muette
   sur ce qui lui manque. */
function statOwnsPath(flag, path) {
  return path === flag || path.startsWith(`${flag}.`) || path.startsWith(`${flag}[`);
}

/** La vue d'une couche, APLATIE pour un module : il lit un record, il n'a pas
 *  à connaître la forme interne du bloc `layers`. C'est la même forme que le
 *  pli donne déjà à `input.species`. */
function flatView(view) {
  return { id: view.id, name: view.record.name, slug: view.record.slug, data: view.record.data || {} };
}

/** Les racines de choix qui FONT CHOISIR une compétence. L'arrière-plan n'y
 *  est pas : le contrat §3 lui donne `skill_ids` (il ACCORDE, il ne fait pas
 *  choisir), et fabriquer ici la branche d'un `granted_skill_choice`
 *  d'arrière-plan serait du code sans besoin (loi §0.6). */
const GRANT_ROOTS = ["species", "class"];

/* ══ LES SOUVENIRS DÉCLARÉS — ce qu'aucune règle ne lit, et c'est VOULU ══════
   ⚖️ Eric, 2026-09-08, en choisissant la route ③ : un chemin gardé exprès cesse
   d'être annoncé comme un défaut.

   🔴 LE DÉFAUT QUE ÇA RÉPARE, ET IL A COÛTÉ SIX SEMAINES. `unconsumed` n'avait
   qu'UN sens — « aucune règle ne t'a lu » — et faisait donc sortir par la MÊME
   PORTE deux choses contraires :
     · un SOUVENIR voulu — `abilities.mode`, la méthode de tirage : rien n'en
       dérive, et c'est normal ;
     · un ORPHELIN — `depart` (kit ou bourse), un choix qui DEVAIT avoir un effet
       et n'en avait pas, faute d'une règle tranchée (`A-TRANCHER §C22`, ouverte
       du 24/08 au 08/09).
   ⛔ Le second s'est caché derrière le premier tout ce temps : ils se
   ressemblaient à l'écran. ⭐ UNE LISTE QUI MÊLE L'ACCIDENT ET L'INTENTION NE
   PEUT PLUS ACCUSER — c'est le témoin qui ne rougit jamais.

   📏 ET LA DÉMONSTRATION EST ARRIVÉE PENDANT L'ÉCRITURE DE CE LOT : un troisième
   chemin, `species.lineage[0]`, est apparu dans la même liste. Il N'EST PAS un
   souvenir — c'est un orphelin CACHÉ PAR UN DÉFAUT DE FORME : le moteur teste
   `picked.byPath.has("species.lineage")` (sans indice) pour déclarer
   `underived.lineage-not-composed`, et l'écran écrit `species.lineage[0]` (avec
   indice). La clef ne correspond pas, la déclaration ne part jamais.
   ⛔ Il n'entre donc PAS dans cette table. Sa réparation dépend d'une règle
   qu'Eric n'a pas tranchée : le lignage compose-t-il l'identité, ou reste-t-il
   un trait à part ?

   ⚖️ LE CRITÈRE D'ENTRÉE, ET IL EST ÉTROIT : « aucune règle ne DOIT le lire ».
   ⛔ PAS « la règle reste à écrire » — ça, c'est un orphelin, et l'inscrire ici
   reviendrait à FAIRE TAIRE L'ALARME AU LIEU DE RÉPARER.
   📌 Cette table est minuscule exprès. Si elle grandit, ce n'est pas qu'il y a
   plus de souvenirs : c'est qu'on s'en sert pour se taire. */
export const SOUVENIRS_DECLARES = new Map([
  ["abilities.mode",
    "la méthode de tirage (FH 3D6 · 4D6 · ARRAY · FREE). Le moteur ne garde que les " +
    "six scores finaux ; la façon de les obtenir n'a AUCUN effet sur la fiche. Le champ " +
    "existe pour que l'écran se restaure sur un personnage rouvert — un souvenir, pas un effet."],
  ["levels",
    "les niveaux gagnés après la création (lot 399) : une classe, des choix et un dé par niveau, sous " +
    "`levels[n]`. Ce pli fait un personnage de NIVEAU 1 ; la fiche du site rejoue ces lignes par-dessus. " +
    "Aucune règle d'ici ne doit les lire : elles se gardent telles quelles."]
]);
/** Le souvenir dont ce chemin relève : lui-même, ou son espace entier (`levels[7].class` est du ressort de `levels`). */
const souvenirDe = (chemin) => (SOUVENIRS_DECLARES.has(chemin) ? chemin
  : /^levels[.[]/.test(chemin) ? "levels" : null);

function fail(what) {
  throw new BuildError(`fhpc/build: ${what}`);
}

/* ⛔ `abilityModOf` A ÉTÉ PUBLIÉ PUIS RETIRÉ LE MÊME JOUR (lot 80), et c'est
   la loi §0.6 appliquée à sa propre nouveauté. Il servait le modificateur
   BRUT que le vivier des caractéristiques affichait sous chaque dé ; Eric a
   tranché contre (*« aucun intérêt de mettre les bonus sous chaque dé,
   seulement en bas dans le collecteur »*), et l'export s'est retrouvé sans un
   seul appelant.
   ⭐ Le seul modificateur qui compte à l'écran est celui d'un score POSÉ,
   donc DÉRIVÉ (boosts d'espèce et d'héritage compris) : il se lit dans
   `resolved.abilities[clef].mod`, jamais recalculé — la loi du lot 46, et
   `modOf` la sert déjà de l'intérieur. Publier un second chemin vers la même
   règle n'aurait servi qu'à les laisser diverger. */
function modOf(score) {
  return Math.floor((score - 10) / 2);
}

/* ── LE CARNET DES NON-DÉRIVÉS ───────────────────────────────────────
   Il n'accumule pas des chaînes libres : chaque entrée porte le CHAMP visé et
   une RAISON KEYÉE. Une liste de phrases sans champ obligerait à relire le
   code pour savoir quoi réparer — et une phrase nue, avant le lot 41, forçait
   le français jusque dans un personnage anglais (loi §0.13, lot 41).

   `declare(field, key, params)` pousse `{field, key, params}` — la même forme
   que `buildViolation` (lot 27), à ceci près que `field` reste le premier
   champ (invariant de ce carnet depuis le lot 9) et que `path` n'existe pas
   ici : `underived` n'accuse jamais un chemin de choix, il déclare un champ
   du document. Le `toString` non énumérable est lié à la table FRANÇAISE
   GÉNÉRIQUE de `src/labels.mjs` par défaut — jamais à celle d'un module FH,
   pour que `src/build/` ne compile contre aucun mot de couche (§0.12).

   ⚠️ LE QUATRIÈME ARGUMENT, ET POURQUOI IL EXISTE. Un module FH construit
   déjà ses propres entrées avec SON `toString` (lié à SA table, dans
   `src/modules/fh/labels.mjs`) — voir la boucle de recopie, plus bas
   (§ « STATISTIQUES DÉRIVÉES »). Sans ce paramètre, `declare()` les
   RECONSTRUIRAIT en écrasant leur `toString` par la table générique, qui ne
   connaît pas les clefs FH : `renderUnderived` jetterait « no label for » sur
   le premier personnage FH venu. `render` est donc TOUJOURS fourni par
   l'appelant qui sait d'où vient l'entrée ; ce fichier ne choisit une table
   par défaut que pour ses PROPRES déclarations. */
class Underived {
  constructor() { this.entries = []; }
  declare(field, key, params, render) {
    const rendu = typeof render === "function" ? render : (entry) => renderUnderived(entry, frUnderivedGeneric);
    this.entries.push(underivedEntry(field, key, params || {}, rendu));
    return undefined;
  }
  has(field) { return this.entries.some((entry) => entry.field === field); }
  list() {
    return this.entries.slice().sort((a, b) => (a.field < b.field ? -1 : a.field > b.field ? 1 : 0));
  }
}

/* ── L'INDEX DES CHOIX ───────────────────────────────────────────────
   Les choix arrivent en liste ordonnée ; la dérivation en a besoin par chemin
   ET par racine. L'ordre de la liste est CONSERVÉ dans les groupes : c'est lui
   qui ordonne les sorts d'un même niveau et les lignes d'équipement. */
function indexChoices(choices) {
  const byPath = new Map();
  const byRoot = new Map();
  const order = [];
  for (const choice of choices) {
    if (!choice || typeof choice !== "object") {
      fail("build.choices contient une entrée qui n'est pas un choix.");
    }
    const parsed = parseChoicePath(choice.path);
    const hasRef = choice.ref !== undefined;
    const hasValue = choice.value !== undefined;
    if (hasRef === hasValue) {
      fail(`le choix « ${choice.path} » porte ${hasRef ? "à la fois `ref` et `value`" : "ni `ref` ni `value`"} — ` +
        "le schéma en exige exactement un : un choix vide est un rejet, pas un défaut silencieux.");
    }
    if (byPath.has(choice.path)) {
      fail(`deux choix portent le chemin « ${choice.path} » — ambigu, aucun ne gagne par défaut.`);
    }
    const entry = { choice, parsed, consumed: false };
    byPath.set(choice.path, entry);
    if (!byRoot.has(parsed.root)) byRoot.set(parsed.root, []);
    byRoot.get(parsed.root).push(entry);
    order.push(entry);
  }
  return { byPath, byRoot, order };
}

/* ── LE LECTEUR DE COUCHES ───────────────────────────────────────────
   `query` est le SEUL chemin de lecture du contenu (contrat `layers`). Ces
   deux fonctions en sont les deux usages, et la différence entre elles est la
   différence entre « structurel » et « dégradable ». */
function makeReader(query) {
  return {
    /** Le record ou `null`. L'appelant déclare l'absence. */
    maybe(kind, id) {
      return query({ kind, id });
    },
    /** Le record, ou une erreur qui NOMME la couche disparue sous le
     *  personnage — un `null` avalé ici donnerait une fiche vide sans un mot. */
    must(kind, id, why) {
      const view = query({ kind, id });
      if (!view) {
        fail(`${why} : la pile ne porte aucun ${kind} « ${id} ». ` +
          "Le personnage a été construit avec une couche qui n'est pas montée, " +
          "ou avec un record qu'une couche plus haute a désactivé.");
      }
      return view;
    },
    all(kind) {
      return query({ kind });
    }
  };
}

/* ── LES COMPÉTENCES DE LA PILE ──────────────────────────────────────
   L'index et la liste des options légales vivent dans `skills.mjs`, partagés
   avec la projection publique. */
/**
 * Le pli.
 *
 * @param {object} input
 * @param {(payload:{kind:string,id?:string}) => any} input.query  le verbe `layers.query`, seul chemin de lecture
 * @param {Array}  input.stack     `build.layers`, recopié tel quel dans `resolved.derivation.stack`
 * @param {Array}  input.choices   `build.choices`
 * @param {string} input.at        l'horodatage de la dérivation
 * @param {object} [input.units]   les unités du document (`{distance}`)
 * @param {object} [input.previous] la tranche `resolved` précédente — l'état de jeu en est REPRIS
 * @param {string[]} [input.flags] les drapeaux de capacité que la pile lève (`layers.flags`)
 * @param {Array}  [input.modules] les modules de statistique injectés, `{flag, id, contribute}`
 * @returns {{resolved:object, underived:Array<{field:string,key:string,params:object}>, unconsumed:string[]}}
 */
export function derive({ query, stack, choices, at, units, previous, flags, modules }) {
  if (typeof query !== "function") fail("la dérivation a besoin du verbe `layers.query` — c'est son seul chemin de lecture.");
  const reader = makeReader(query);
  const underived = new Underived();
  const picked = indexChoices(Array.isArray(choices) ? choices : []);
  const before = (previous && typeof previous === "object") ? previous : {};

  const take = (path) => {
    const entry = picked.byPath.get(path);
    if (!entry) return undefined;
    entry.consumed = true;
    return entry.choice;
  };
  const takeValue = (path) => {
    const choice = take(path);
    return choice === undefined ? undefined : choice.value;
  };
  const takeRef = (path) => {
    const choice = take(path);
    return choice === undefined ? undefined : choice.ref;
  };

  /* ── STRUCTUREL : le niveau et la classe ────────────────────────── */

  const level = takeValue("level");
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    fail("aucun choix `level` entier entre 1 et 20 — le niveau n'est dérivable de rien " +
      "(ni le bonus de maîtrise, ni les emplacements, ni les points de vie ne s'en passent). " +
      `Reçu : ${JSON.stringify(level)}.`);
  }

  const classRef = takeRef("class");
  if (!classRef) fail("aucun choix `class` — un personnage sans classe n'est pas une dérivation incomplète, c'est une dérivation impossible.");
  const classView = reader.must(classRef.kind, classRef.id, "le choix `class`");
  const classData = classView.record.data || {};

  /* ⚠️ LOT 191 — `maybe`, PAS `must`, POUR L'ESPÈCE ET L'ARRIÈRE-PLAN, ET C'EST
     MESURÉ : un Araag (`fh:species:en:araag`) dont on éteint Fate's Hand depuis
     `Layers` faisait JETER toute la dérivation (« la pile ne porte aucun
     species »), donc `validate` ne tournait jamais et le manque n'était nommé
     nulle part — l'écran Species affichait l'id nu et « This step is settled ».
     ⭐ Le personnage SANS espèce est un état que ce pli porte DÉJÀ (chaque
     lecture de `speciesView` est gardée, et `underived` déclare le manque :
     « speeds », « senses », les traits) — un ref mort n'est pas un record à
     tendre, il n'existe pas pour le pli, comme le choix n'existerait pas. Le
     manque reste dit par `validate` (`choice.ref-missing`), à sa place, et le
     personnage ne se DISSOCIE pas : rien n'est effacé de `build.choices`, tout
     revient quand la couche se rallume (Eric, 09/09 : *« que le personnage ne
     se dissocie pas, pas trop grave »*). Même règle que le lot 188 pour les
     refs tendus aux modules. ⛔ La classe reste `must` : *« there is no sheet
     without a class »* (`ecran-mort.mjs`, mot du 2026-08-20). */
  const speciesRef = takeRef("species");
  const speciesView = speciesRef ? reader.maybe(speciesRef.kind, speciesRef.id) : null;
  const speciesData = speciesView ? (speciesView.record.data || {}) : {};

  /* ══ 🧬 LOT 373 — LA LIGNÉE CHOISIE, ET CE QU'ELLE DONNE ═════════════════════════════
     ARCHI 35, 30/09 : « les lignées prennent leurs effets ». L'option se lit UNE fois
     (`lignee.mjs`, le lecteur que le carnet partage) ; ses effets DÉCLARÉS s'appliquent plus
     bas, chacun à sa rubrique : la vitesse (`speed`), la vision (`darkvision`), les sorts
     (`resolved.spellSources`), la bourse captive (`granted_skill_budget`), et le TRAIT que la
     lignée réalise (`data.lineage_trait`) prend son nom et son texte de niveau 1.
     ⛔ Aucun nom d'espèce ni de lignée ici : la donnée seule. */
  const reponseDeLignee = picked.order.find((entry) => typeof entry.choice.path === "string" &&
    REPONSE_DE_LIGNEE.test(entry.choice.path)) || null;
  const optionLignee = speciesView && reponseDeLignee ? optionDeLignee(speciesData, reponseDeLignee.choice.value) : null;
  const traitDeLignee = optionLignee && typeof speciesData.lineage_trait === "string" && Array.isArray(speciesData.traits)
    ? speciesData.traits.find((trait) => trait && trait.id === speciesData.lineage_trait) || null : null;
  /* Le nom, sur le patron des choix de capacité du lot 372 (« Primal Order: Warden ») :
     « Elven Lineage: Drow » — les deux mots recopiés de la pile. */
  const effetsLignee = effetsDeLaLignee(speciesData, optionLignee);
  const nomDeLignee = optionLignee
    ? (traitDeLignee ? `${traitDeLignee.name}: ${optionLignee.name}` : optionLignee.name) : null;
  /* ⛔ LA RÉPONSE N'EST CONSOMMÉE QUE SI ELLE PRODUIT QUELQUE CHOSE (un trait, un effet, un type de
     dégâts nommé) : une pile qui ne déclare rien pour cette lignée (la couche FR) la laisse
     `unconsumed`, et `validate` dit qu'elle ne change rien à la fiche — jamais un effet tu. */
  if (optionLignee && (traitDeLignee || Object.keys(effetsLignee).length > 0 ||
    (typeof optionLignee.damage === "string" && speciesData.lineage_damage) ||
    (Array.isArray(speciesData.species_cantrips) && speciesData.species_cantrips.length > 0))) {
    reponseDeLignee.consumed = true;
  }

  const backgroundRef = takeRef("background");
  const backgroundView = backgroundRef ? reader.maybe(backgroundRef.kind, backgroundRef.id) : null;
  const backgroundData = backgroundView ? (backgroundView.record.data || {}) : {};

  /* ── LA PROGRESSION DE CLASSE ───────────────────────────────────────
     Le genre `class-progression` pointe SA classe (`data.class`) ; on cherche
     donc par ce lien, jamais par une convention de nommage d'identifiant. */
  let progression = null;
  for (const view of reader.all("class-progression")) {
    if (view.record.data && view.record.data.class === classView.id) { progression = view; break; }
  }
  const levelRow = progression && Array.isArray(progression.record.data.levels)
    ? progression.record.data.levels.find((row) => row && row.level === level) || null
    : null;

  /* ── IDENTITÉ ──────────────────────────────────────────────────────
     Les mots viennent des records. Le LIGNAGE n'est PAS recollé au nom de
     l'espèce : composer « Elfe (haut-elfe) » serait fabriquer une chaîne
     affichable dans le moteur (loi §0.13), et le lignage est un choix, pas un
     record. Il est déclaré. */
  const identity = { level, classes: [{ name: classView.record.name, level }] };
  if (speciesView) {
    identity.species = speciesView.record.name;
    /* ⛔ LES DEUX FORMES, ET LA SECONDE MANQUAIT — mesuré le 2026-09-08.
       Ce test ne lisait que `species.lineage` (sans indice). L'écran, lui,
       écrit `species.lineage[0]`. La clef ne correspondait pas, la déclaration
       ne partait JAMAIS, et le choix tombait en `unconsumed` — c'est-à-dire
       dans la liste des défauts, sans sa raison.
       ⭐ Le signal existait, il visait à côté : un garde qui cherche la mauvaise
       clef est plus dangereux qu'un garde absent, parce qu'il a l'air de veiller. */
    if ([...picked.byPath.keys()].some((chemin) =>
      chemin === "species.lineage" || chemin.startsWith("species.lineage["))) {
      underived.declare("identity.species (lignage)", "underived.lineage-not-composed", {});
    }
    /* 🧬 LOT 373 — « chosen when you select this species » (Human, Tiefling) : la taille est une
       RÉPONSE (`species.size[0]`), parmi les options que la déclaration extrait du texte. */
    const choixDeTaille = speciesData.size_choice;
    if (choixDeTaille && Array.isArray(choixDeTaille.options)) {
      const reponse = picked.order.find((entry) => typeof entry.choice.path === "string" &&
        /^species\.size\[[0-9]+\]$/.test(entry.choice.path));
      const legale = reponse && choixDeTaille.options.some((o) => o && o.id === reponse.choice.value);
      if (legale) {
        reponse.consumed = true;
        identity.size = reponse.choice.value;
      } else {
        underived.declare("identity.size", "underived.size-not-chosen", {});
      }
    } else {
      const sizeKey = speciesData.size_key;
      if (typeof sizeKey === "string") identity.size = sizeKey;
      else underived.declare("identity.size", "underived.species-missing-size-key", {});
    }
  } else {
    underived.declare("identity.species", "underived.no-choice", { root: "species" });
    underived.declare("identity.size", "underived.no-choice", { root: "species" });
  }
  if (backgroundView) identity.background = backgroundView.record.name;
  else underived.declare("identity.background", "underived.no-choice", { root: "background" });

  /* ── ÉQUIPEMENT ET BOURSE ──────────────────────────────────────────
     Décision d'architecte (contrat §6) : l'équipement de départ NE SE DÉRIVE
     PAS au M2 — la source le donne en phrases (« Choisissez A ou B : … »).
     `resolved.gear` et `resolved.currency` sont nourris par des choix qui
     nomment directement des records et des montants. */
  /* ⚠️ LOT 289 — CE BLOC EST REMONTÉ AVANT LES CARACTÉRISTIQUES, ET C'EST TOUT LE LOT.
     Un objet magique porté change un SCORE (Ioun Stone : +2 en INT), et
     `abilities[k].mod` est lu par tout ce qui suit — sauvegardes, compétences, outils,
     sorts, points de vie, CA. Lu APRÈS, l'équipement aurait laissé ces chiffres faux EN
     SILENCE (le score juste, la sauvegarde fausse). ⭐ Ce bloc ne lit que les choix et la
     pile : le remonter ne change rien à ce qu'il produit, et il reste le SEUL lecteur des
     lignes `gear` — les effets partent de `lignesDesEffets`, jamais d'une seconde lecture. */
  const gear = [];
  const armorPieces = [];
  const lignesDesEffets = [];
  /* 🗡️ LOT 383 — les armes ÉQUIPÉES, pour les attaques (`resolved.actions`, plus bas) : la ligne,
     son record, sa quantité, et si elle porte un effet d'objet (un plan, un pouvoir, un +N). */
  const armesEquipees = [];
  const gearChoices = (picked.byRoot.get("gear") || [])
    .filter((entry) => entry.parsed.segments.length === 2 && entry.parsed.segments[1].kind === "index");
  /* ⭐ LOT 296 — L'ANCRE DE CHAQUE LIGNE, TRANCHÉE AVANT LA BOUCLE ET PAR UNE SEULE FONCTION
     (`ancre-de-ligne.mjs`) : la première ligne d'un record garde l'id nu (`dagger`), les
     suivantes prennent `dagger:gear-N`. ⛔ Elle se calcule sur TOUTES les lignes qui nomment
     un record, complètes ou non : l'identité d'une ligne ne dépend pas de ce qu'elle a déjà
     reçu sa quantité — sinon une ligne incomplète volerait, puis rendrait, l'id nu. */
  /* ⭐ LOT 306 — les lignes sortent de `lignesDuCarnet`, le MÊME lecteur que le retrait d'une
     ligne (`retirerLaLigne`) : l'ancre que le retrait ré-ancre est celle que la fiche donne. */
  const ancres = ancresDesLignes(lignesDuCarnet(gearChoices.map((entry) => entry.choice),
    (ref, path) => reader.must(ref.kind, ref.id, `le choix « ${path} »`).record));
  for (const entry of gearChoices) {
    const index = entry.parsed.segments[1].value;
    entry.consumed = true;
    const ref = entry.choice.ref;
    if (!ref) {
      underived.declare(`gear[${index}]`, "underived.choice-not-ref", { path: entry.choice.path });
      continue;
    }
    const view = reader.must(ref.kind, ref.id, `le choix « ${entry.choice.path} »`);
    const quantity = takeValue(`gear[${index}].quantity`);
    const equipped = takeValue(`gear[${index}].equipped`);
    const missing = [];
    if (!Number.isInteger(quantity)) missing.push(`gear[${index}].quantity`);
    if (typeof equipped !== "boolean") missing.push(`gear[${index}].equipped`);
    if (missing.length > 0) {
      underived.declare(`gear[${ancres.get(index)}]`, "underived.gear-line-incomplete", { missing: missing.join(" et ") });
      continue;
    }
    /* ⭐ LOT 265 — L'OBJET CRAFTÉ : la ligne porte sa RECETTE (`objet-crafte.mjs`),
       et le nom se recompose ici, par la même fonction que l'écran. ⛔ Un pouvoir
       dont la couche est absente garde son id — le personnage s'ouvre quand même. */
    const bonus = takeValue(`gear[${index}].bonus`);
    const pouvoirs = [];
    /* LOT 289 — les records qui DÉCRIVENT l'objet : lui-même s'il est un objet magique,
       son plan, ses pouvoirs. Ce sont eux qui portent des effets. */
    const objetsDeLaLigne = [];
    /* 💍 LOT 394 — chaque record porte aussi les effets qu'il DÉCLARE (`data.effects`, un livre du joueur) :
       `effetsDeLaLigne` ne les lit que si l'inventaire du SRD ne connaît pas l'objet. */
    const declares = (v) => (v && v.record.data && Array.isArray(v.record.data.effects) ? v.record.data.effects : undefined);
    if (ref.kind === "item") objetsDeLaLigne.push({ id: view.id, name: view.record.name, role: "ref", effetsDeclares: declares(view) });
    for (let k = 0; ; k += 1) {
      const p = takeRef(`gear[${index}].powers[${k}]`);
      if (p === undefined) break;
      const pv = p ? reader.maybe(p.kind, p.id) : null;
      pouvoirs.push(pv ? pv.record.name : (p && p.id) || "");
      if (pv) objetsDeLaLigne.push({ id: pv.id, name: pv.record.name, role: "power", effetsDeclares: declares(pv) });
    }
    const plan = takeRef(`gear[${index}].plan`);
    const vueDuPlan = plan ? reader.maybe(plan.kind, plan.id) : null;
    if (vueDuPlan) objetsDeLaLigne.push({ id: vueDuPlan.id, name: vueDuPlan.record.name, role: "plan", effetsDeclares: declares(vueDuPlan) });
    /* ⭐ LOT 289 — L'HARMONISATION, ÉCRITE PAR LA FICHE X1 depuis le lot 213 (l'interrupteur
       « Attune »). ⚖️ Eric, 26/09 : *« le joueur le coche dans la fiche X1 »*. Le moteur la
       LIT enfin : absente, ou autre chose que `true`, veut dire NON harmonisé — ⛔ ce n'est
       pas une donnée manquante (elle n'entre pas dans `missing`), c'est l'état par défaut. */
    const attuned = takeValue(`gear[${index}].attuned`) === true;
    const note = takeValue(`gear[${index}].note`);
    /* ⭐ LOT 277 — un plan à variante (`Ioun Stone` + « Awareness ») se nomme par sa
       variante, lue dans le record du plan : « Ioun Stone (Awareness) ». */
    const variante = takeValue(`gear[${index}].variant`);
    /* ⭐ LOT 285 — un parchemin (`Spell Scroll` + le sort) se nomme par son sort : « Spell Scroll
       (Fireball) ». ⛔ Un sort dont la couche est absente garde son id, comme un pouvoir. */
    const sort = takeRef(`gear[${index}].spell`);
    const vueDuSort = sort ? reader.maybe(sort.kind, sort.id) : null;
    /* ⭐ LOT 402 — une pièce du Soulforge se nomme par sa créature ou par sa part : « Soulgem
       (Ogre) ». La gemme est lue ici pour que son choix soit consommé, et vérifié dans la pile. */
    const source = takeRef(`gear[${index}].creature`) || takeRef(`gear[${index}].catalyst`);
    const vueDeLaSource = source ? reader.maybe(source.kind, source.id) : null;
    const gemme = takeRef(`gear[${index}].gem`);
    if (gemme) reader.maybe(gemme.kind, gemme.id);
    const nom = source && pieceDuPlan(view.record.data)
      ? nomDUnePiece(view.record.name, vueDeLaSource ? vueDeLaSource.record.name : source.id)
      : typeof variante === "string" && variante.trim()
      ? nomDUneVariante({ ...(view.record.data || {}), name: (view.record.data && view.record.data.name) || view.record.name }, variante.trim())
      : sort ? nomDUnParchemin(view.record.name, vueDuSort ? vueDuSort.record.name : sort.id)
      : nomCrafte({ base: view.record.name, bonus, pouvoirs });
    const ligne = { id: ancres.get(index), name: nom, quantity, equipped };
    /* ⛔ posé SEULEMENT quand il est vrai : une fiche sans objet harmonisé reste identique
       à celle d'avant ce lot, octet pour octet */
    if (attuned) ligne.attuned = true;
    if (typeof note === "string" && note.trim()) ligne.note = note.trim().slice(0, 500);
    gear.push(ligne);
    if (ref.kind === "weapon" && equipped) {
      armesEquipees.push({ id: ligne.id, name: nom, view, quantity,
        magique: objetsDeLaLigne.length > 0 || (bonus !== undefined && bonus !== null && bonus !== "") });
    }
    lignesDesEffets.push({ index, name: nom, equipped, attuned, refKind: ref.kind, variante, bonus,
      objets: objetsDeLaLigne });
    /* ⚖️ « You have a bonus to Armor Class while wearing this armor » — le +N d'une
       armure craftée entre dans la CA. ⛔ Un bonus illisible n'ajoute rien. */
    if (ref.kind === "armor" && equipped) {
      armorPieces.push({ view, plus: lireLeBonus(bonus) || 0, index, nom, plan: vueDuPlan ? vueDuPlan.record.name : null });
    }
  }
  if (gear.length === 0) {
    underived.declare("gear", "underived.no-gear-choices", {});
  } else {
    underived.declare("gear[].weight", "underived.weight-is-phrase", {});
  }

  /* ── LES EFFETS DES OBJETS MAGIQUES — lot 289 ──────────────────────
     Le plan range chaque effet (appliqué · à part · en attente) ; le REGISTRE note ce
     qui est appliqué, à chaque endroit où un chiffre naît, plus bas. Voir
     `effets-objets.mjs` pour les règles d'Eric et l'ordre base → bonus → fixe → plancher. */
  const planEffets = planDesEffets({ lignes: lignesDesEffets, level });
  const effets = creerRegistre(planEffets);
  /* ⚖️ PLUS DE TROIS HARMONISATIONS : l'écran l'empêche (X1), un document écrit à la main
     peut le porter. ⛔ Le moteur ne CHOISIT PAS lesquelles garder à la place du joueur : il
     n'en applique AUCUNE (`pending`, raison `attunement-cap`) et le nomme — une violation,
     le canal des choix illégaux jugés sans jeter (loi §0.5). */
  const violationsDuPli = [];
  if (planEffets.depasse) {
    violationsDuPli.push(buildViolation("gear.attunement-over-cap",
      { count: planEffets.harmonises, max: PLAFOND_HARMONISATION }, "gear"));
  }

  /* ── CARACTÉRISTIQUES ──────────────────────────────────────────────
     Les scores de base sont des choix ; les augmentations d'arrière-plan sont
     des choix aussi (2024 : c'est le joueur qui répartit +2/+1). La règle qui
     dit LESQUELLES sont légales vit dans `background.ability_keys` et elle est
     vérifiée par `validate`, pas ici : dériver et juger sont deux gestes. */
  const scores = {};
  const missingScores = [];
  for (const key of ABILITY_KEYS) {
    const value = takeValue(`abilities.${key}`);
    if (!Number.isInteger(value)) missingScores.push(`abilities.${key}`);
    else scores[key] = value;
  }
  if (missingScores.length > 0) {
    fail(`les six scores de caractéristique sont des CHOIX, et ceux-ci manquent : ${missingScores.join(", ")}. ` +
      "Un score ne se dérive de rien — il n'y a pas de valeur par défaut à lui donner.");
  }
  for (const entry of picked.order) {
    const segments = entry.parsed.segments;
    if (segments.length !== 3 || segments[1].value !== "boost") continue;
    const key = segments[2].value;
    if (!ABILITY_SET.has(key)) continue;
    if (!Number.isInteger(entry.choice.value)) {
      fail(`le choix « ${entry.choice.path} » n'est pas un entier — une augmentation de caractéristique est un nombre.`);
    }
    entry.consumed = true;
    scores[key] += entry.choice.value;
  }
  /* ⭐ LOT 289 — LES EFFETS SUR LES SCORES, AVANT LE PREMIER LECTEUR DE `mod`. */
  for (const key of ABILITY_KEYS) {
    scores[key] = effets.appliquer(`ability.${key}`, `resolved.abilities.${key}.score`, scores[key]);
  }
  const abilities = {};
  for (const key of ABILITY_KEYS) abilities[key] = { score: scores[key], mod: modOf(scores[key]) };

  /* ── BONUS DE MAÎTRISE ─────────────────────────────────────────────
     `class-progression` le porte en nombre depuis le lot 6. Absent : c'est un
     NOMBRE, donc il est absent de `resolved` — pas un +2 consolant. */
  const resolved = { derivation: { at, stack: structuredClone(stack) }, identity, abilities };
  let proficiency = null;
  if (levelRow && Number.isInteger(levelRow.proficiency_bonus)) {
    /* ⭐ LOT 289 — Ioun Stone (Mastery) : la maîtrise se lit partout ensuite, comme `mod`. */
    proficiency = effets.appliquer("proficiency.bonus", "resolved.proficiency", levelRow.proficiency_bonus);
    resolved.proficiency = proficiency;
  } else {
    underived.declare("proficiency", ...(progression
      ? ["underived.progression-field-missing-at-level", { classId: classView.id, field: "proficiency_bonus", level }]
      : ["underived.no-progression-record", { classId: classView.id }]));
  }

  /* ── CLASSE D'ARMURE ───────────────────────────────────────────────
     Calculée APRÈS l'équipement (une armure portée change tout), mais posée
     ici dans l'ordre du schéma. Le calcul est plus bas. */


  const currency = {};
  const missingCurrency = [];
  for (const key of CURRENCY_KEYS) {
    const value = takeValue(`currency.${key}`);
    if (Number.isInteger(value)) currency[key] = value;
    else missingCurrency.push(`currency.${key}`);
  }
  if (missingCurrency.length === 0) resolved.currency = currency;
  else {
    underived.declare("currency", "underived.currency-incomplete", { missing: missingCurrency.join(", ") });
  }

  /* ── POINTS DE VIE ─────────────────────────────────────────────────
     Niveau 1 : dé de vie + modificateur de Constitution. Au-delà, la règle
     d'accroissement n'est portée par AUCUN champ mécanique du contrat, et
     l'inventer donnerait une fiche silencieusement fausse. */
  const hitDie = classData.hit_die;
  const vitals = {};
  if (!Number.isInteger(hitDie)) {
    underived.declare("vitals.hpMax", "underived.class-missing-hit-die", {});
  } else if (level > 1) {
    underived.declare("vitals.hpMax", "underived.hp-progression-unsupported", { level });
  } else {
    vitals.hpMax = effets.appliquer("hp.max", "resolved.vitals.hpMax", hitDie + abilities.con.mod);
  }
  /* L'ÉTAT DE JEU N'EST PAS RECALCULÉ : une reconstruction ne soigne personne. */
  const beforeVitals = (before.vitals && typeof before.vitals === "object") ? before.vitals : {};
  vitals.hpCurrent = Number.isInteger(beforeVitals.hpCurrent) ? beforeVitals.hpCurrent
    : (Number.isInteger(vitals.hpMax) ? vitals.hpMax : 0);
  vitals.tempHp = Number.isInteger(beforeVitals.tempHp) ? beforeVitals.tempHp : 0;
  vitals.conditions = Array.isArray(beforeVitals.conditions) ? beforeVitals.conditions.slice() : [];
  resolved.vitals = vitals;

  /* ── VITESSES ──────────────────────────────────────────────────────
     La couche FR porte les mètres, la couche EN les pieds (contrat §3). Le
     document dit dans quelle unité il vit (`units.distance`) : la dérivation
     LIT ce réglage, elle ne le devine pas et ne nomme aucune langue. */
  const distanceUnit = (units && units.distance) || null;
  const speedField = distanceUnit === "m" ? "speed_m" : distanceUnit === "ft" ? "speed_ft" : null;
  /* 🔴 LA RUBRIQUE EST PUBLIÉE MÊME VIDE — corrigé le 2026-08-20, et c'est la
     LOI 2 DE CE FICHIER appliquée à elle-même : *« une collection que la pile
     ne sait pas nourrir est VIDE — et la déclaration est OBLIGATOIRE »*, parce
     que `fh-char/1` exige les 21 rubriques de `resolved`.

     📏 CE QUE L'OMISSION COÛTAIT, MESURÉ DANS LA PAGE : `I changed my mind` sur
     Species laisse un personnage SANS ESPÈCE — état légitime d'une création en
     cours. `speeds` disparaissait alors du document, qui cessait de valider ; le
     `revoke` du geste SUIVANT (`assertValid`, bloc `doc`) refusait, jetait, et
     la coquille se figeait sans un mot. Le premier `I changed my mind`
     réussissait, le second mourait — c'est exactement ce qu'Eric a vu.

     ⛔ ET SURTOUT PAS `{ walk: 0 }` : ce serait le « zéro consolant » que la
     loi 1 refuse — une fiche annoncerait une vitesse de 0 pied au lieu de dire
     qu'elle n'en connaît aucune. L'objet VIDE ne console personne, et la
     déclaration `underived` juste à côté nomme le manque.
     ⚠️ `speeds.walk` a donc cessé d'être exigé par le schéma. Sa raison y est
     écrite, en toutes lettres, à côté de la propriété. */
  resolved.speeds = {};
  if (!speciesView) {
    underived.declare("speeds", "underived.no-choice", { root: "species" });
  } else if (!speedField) {
    underived.declare("speeds", "underived.no-distance-unit", { distanceUnit: JSON.stringify(distanceUnit) });
  } else if (!Number.isInteger(speciesData[speedField])) {
    underived.declare("speeds", "underived.species-missing-speed-field", { speedField });
  } else {
    resolved.speeds = { walk: speciesData[speedField] };
    /* 🧬 LOT 373 — « Your Speed increases to 35 feet » (Wood Elf) : la vitesse de BASE que la
       lignée pose, AVANT les objets (un +10 de bottes s'ajoute à 35). Écrite en pieds, comme
       elle est extraite ; dans un document en mètres, elle se déclare au lieu de se deviner. */
    const vitesse = effetsLignee.speed;
    if (vitesse && Number.isInteger(vitesse.walk_ft)) {
      if (distanceUnit === "ft") {
        effets.noter({ valeur: vitesse.walk_ft, public: { object: nomDeLignee, item: nomDeLignee,
          target: "speed.walk", mode: "set", condition: "always" } }, "resolved.speeds.walk", resolved.speeds.walk, vitesse.walk_ft);
        resolved.speeds.walk = vitesse.walk_ft;
      } else {
        underived.declare("speeds.walk (lignée)", "underived.lineage-unit-mismatch", { distanceUnit: JSON.stringify(distanceUnit) });
      }
    }
    /* ⭐ LOT 289 — les effets de vitesse sont écrits EN PIEDS (la source est le SRD
       anglais). ⛔ Dans un document en mètres, on ne convertit pas en devinant : à part. */
    if (distanceUnit === "ft") {
      resolved.speeds.walk = effets.appliquer("speed.walk", "resolved.speeds.walk", resolved.speeds.walk);
    } else {
      for (const a of effets.effets("speed.walk")) effets.ecarter(a, "unit-mismatch");
    }
  }

  /* ── SENS ──────────────────────────────────────────────────────────
     REWRITTEN 2026-08-08 (fusion du lot 8) — les sens SONT dérivés maintenant.
     La première passe rendait une liste vide, à raison : la forme du contrat
     §5 était `{id, range_m}` SANS `name`, que le schéma exige. La
     sous-question a été retenue, `senses[].name` est entré au contrat, et le
     lot 8 livre `{id, name, range_m}` sur 6 espèces / 9. Le moteur recopie ce
     nom, il ne le fabrique pas.

     La PORTÉE suit la même règle que la vitesse : la couche porte `range_m` ou
     `range_ft`, le document dit dans quelle unité il vit, et la dérivation LIT
     ce réglage au lieu de le deviner. */
  const senses = [];
  const rangeField = distanceUnit === "m" ? "range_m" : distanceUnit === "ft" ? "range_ft" : null;
  if (speciesView && Array.isArray(speciesData.senses) && rangeField) {
    for (const sense of speciesData.senses) {
      if (!sense || typeof sense.id !== "string" || typeof sense.name !== "string") {
        underived.declare("senses (espèce)", "underived.senses-entry-invalid", {});
        continue;
      }
      if (!Number.isInteger(sense[rangeField])) {
        underived.declare(`senses[${sense.id}]`, "underived.senses-missing-range-field", { rangeField });
        continue;
      }
      senses.push({ id: sense.id, name: sense.name, value: sense[rangeField], unit: distanceUnit });
    }
  } else if (speciesView && speciesData.senses !== undefined && !rangeField) {
    underived.declare("senses", "underived.no-distance-unit-short", { distanceUnit: JSON.stringify(distanceUnit) });
  }
  /* 🧬 LOT 373 — « The range of your Darkvision increases to 120 feet » (Drow, The Mole
     People) : la portée du sens que la lignée NOMME, en place. ⛔ Un sens absent de l'espèce ne
     se fabrique pas (son nom viendrait d'ici) : il se déclare. */
  const vision = effetsLignee.darkvision;
  if (vision && Number.isInteger(vision.range_ft)) {
    const i = senses.findIndex((sense) => sense.id === "darkvision");
    if (distanceUnit !== "ft") {
      underived.declare("senses[darkvision] (lignée)", "underived.lineage-unit-mismatch", { distanceUnit: JSON.stringify(distanceUnit) });
    } else if (i < 0) {
      underived.declare("senses[darkvision] (lignée)", "underived.lineage-sense-missing", {});
    } else {
      effets.noter({ valeur: vision.range_ft, public: { object: nomDeLignee, item: nomDeLignee,
        target: "sense.darkvision", mode: "set", condition: "always" } }, "resolved.senses[darkvision].value", senses[i].value, vision.range_ft);
      senses[i] = { ...senses[i], value: vision.range_ft };
    }
  }
  resolved.senses = senses;
  if (senses.length === 0 && !underived.has("senses")) {
    underived.declare(...(speciesView
      ? ["senses", "underived.species-no-senses", {}]
      : ["senses", "underived.no-choice", { root: "species" }]));
  }
  /* 🧾 LOT 379 — LA PERCEPTION PASSIVE n'est plus « sans nom » : le glossaire SRD la NOMME, et sa
     formule est déclarée sur ce record. Elle se calcule plus bas, une fois les compétences finales
     (« LES SCORES DE FICHE »), et elle s'ajoute ici, aux sens. */

  /* ── LANGUES ───────────────────────────────────────────────────────
     🔴 UN REFUS QUI AVAIT VIEILLI, RETIRÉ LE 2026-08-20. Il disait : « il
     n'existe pas de genre `language` parmi les 14 ; un slug de langue ne se
     résout nulle part ». C'était VRAI le jour où il a été écrit, et faux depuis
     le lot 36 : le genre `training` est arrivé (genre 16) et il porte douze
     records de `category: "language"`.

     ⚠️ ET RIEN NE POUVAIT LE SIGNALER. Un refus déclaré est un comportement
     LÉGITIME : la fiche disait « pas de langues » avec assurance, aucune suite
     ne rougissait, et la règle du livre — deux langues offertes par l'Héritage —
     était inapplicable sans que personne le voie. Une absence n'est jamais une
     réponse ; un refus daté non plus.

     ⭐ CE QUI SE LIT MAINTENANT : les langues sont des trainings acquis, et
     elles arrivent par le même chemin que les autres — le module du pool les
     publie dans `resolved.traits[]` avec `category: "training"`. Ce sont donc
     les mêmes records, lus deux fois pour deux rubriques : la liste des langues
     ici, l'acquis là-bas.
     ⛔ ET ON NE FABRIQUE AUCUN NOM : c'est le `name` du record, recopié. */
  /* ⚠️ ET LA FORME EST CELLE DU SCHÉMA, LUE AVANT D'ÉCRIRE : `{id, name}`, pas
     une chaîne. Mon premier jet publiait des noms nus et `validate` l'a refusé
     — « languages/0 must be object ». Une septième fois la même leçon : j'ai
     supposé la forme d'un champ que je n'avais jamais rempli.
     📌 `id` EST UN SLUG (`$defs/slug`), pas l'identifiant complet du record :
     c'est `language-elf`, pas `fh:training:en:language-elf`. */
  const langueDeTraining = (id) => {
    const view = reader.maybe("training", id);
    const data = view && view.record.data;
    if (!data || data.category !== "language") return null;
    return { id: view.record.slug || String(view.id).split(":").pop(), name: view.record.name };
  };
  const languesChoisies = picked.order
    .filter((entry) => entry.choice.ref && entry.choice.ref.kind === "training" &&
      typeof entry.choice.path === "string" && entry.choice.path.startsWith("background.languages["))
    .map((entry) => {
      const langue = langueDeTraining(entry.choice.ref.id);
      if (langue) entry.consumed = true;
      return langue;
    })
    .filter(Boolean);
  /* 🎒 LOT 401 — LES LANGUES DU SRD, qui n'a pas de record de langue : Common, les deux de la
     création, celles que la classe donne (Druidic, Thieves' Cant) et celle qu'elle fait choisir.
     ⭐ Le nom est celui de la DÉCLARATION, recopié ; une langue sue deux fois ne s'écrit qu'une. */
  const choixDeClasse = (Array.isArray(classData.feature_choices) ? classData.feature_choices : [])
    .filter((d) => d && typeof d.id === "string" && typeof d.grants === "string");
  const reponsesDe = (base) => picked.order.filter((e) => typeof e.choice.path === "string" && e.choice.path.startsWith(`${base}[`));
  const apprendre = (langue) => { if (!languesChoisies.some((l) => l.id === langue.id)) languesChoisies.push({ id: langue.id, name: langue.name }); };
  const creation = languesDeCreation(query, backgroundView);
  if (creation && backgroundView) {
    creation.known.forEach(apprendre);
    for (const entry of reponsesDe(CHEMIN_LANGUES_DE_CREATION)) {
      const langue = creation.standard.find((l) => l.id === entry.choice.value);
      if (langue) { entry.consumed = true; apprendre(langue); }
    }
    languesAccordees(classData).forEach(apprendre);
  }
  for (const d of choixDeClasse.filter((x) => x.grants === "languages")) {
    const options = optionsValeurs(d, classData, creation) || [];
    for (const entry of reponsesDe(`class.${d.id}`)) {
      const langue = options.find((l) => l.id === entry.choice.value);
      if (langue) { entry.consumed = true; apprendre(langue); }
    }
  }
  resolved.languages = languesChoisies;
  /* ⛔ ET LE REFUS RESTE, MAIS SUR SON VRAI MOTIF : un personnage sans langue
     n'en a pas parce qu'il n'en a pas choisi, pas parce que la pile serait
     incapable d'en résoudre une. Le distinguer est tout l'intérêt. */
  if (languesChoisies.length === 0) {
    underived.declare("languages", "underived.no-language-chosen", {});
  }

  /* ── JETS DE SAUVEGARDE ────────────────────────────────────────────
     `saving_throw_keys` est un jeu FERMÉ de deux clefs (contrat §3, 12/12).
     Absent, on n'émet pas six sauvegardes non maîtrisées : ce serait une
     fiche fausse et jouable, le pire des deux. */
  const saveKeys = classData.saving_throw_keys;
  if (Array.isArray(saveKeys)) {
    for (const key of saveKeys) assertAbilityKey(key, classView.id, "data.saving_throw_keys[]");
  }
  if (Array.isArray(saveKeys) && saveKeys.every((key) => ABILITY_SET.has(key))) {
    if (proficiency === null) {
      underived.declare("saves", "underived.proficiency-not-derived-saves", {});
    } else {
      const saves = {};
      const proficientSaves = new Set(saveKeys);
      for (const key of ABILITY_KEYS) {
        const isProficient = proficientSaves.has(key);
        const bonus = effets.appliquer("save.all", `resolved.saves.${key}.bonus`,
          abilities[key].mod + (isProficient ? proficiency : 0));
        saves[key] = { bonus, proficient: isProficient };
      }
      resolved.saves = saves;
    }
  } else {
    underived.declare("saves", "underived.class-missing-saving-throw-keys", {});
  }

  /* ── COMPÉTENCES ───────────────────────────────────────────────────
     Les DIX-HUIT (vingt-six en Fate's Hand), chacune avec son bonus,
     maîtrisée ou non. Les maîtrises viennent de trois sources : l'arrière-
     plan les ACCORDE (`skill_ids`), la classe et l'espèce en font CHOISIR
     (`skill_choice`, `granted_skill_choice`).

     ⚠️ LOT 34 : CE BLOC RESTE SRD-GÉNÉRIQUE (loi §0.12 — deux gardes
     littéraux, mot par mot, le vérifient : `tests/build-block.test.mjs` ET
     `tests/fh-skill-pool.test.mjs`, qui interdit même le VOCABULAIRE d'une
     mécanique de couche dans `src/build/`, en commentaire compris). Ce bloc
     rend « maîtrisé plein » pour tout imposé, exactement comme avant ce lot
     — aucun champ de couche propre à une classe n'est lu ici, aucun mot qui
     le nommerait n'est écrit ici. Une grille de paliers plus fine EST une
     MÉCANIQUE (décision Q4) : elle vit dans un module à part, activé par un
     drapeau, et elle CORRIGE `resolved.skills[]` après coup, plus bas
     (§ « STATISTIQUES DÉRIVÉES »), via le canal générique `outcome.skillTiers`
     que tout module peut rendre — la même discipline que
     `outcome.stat`/`outcome.underived`/`outcome.consumed`. Un personnage dont
     la pile ne lève aucun drapeau (SRD pur) ne voit donc STRICTEMENT RIEN
     bouger ici. */
  const skills = indexSkills(reader.all("skill"), underived);
  const proficientSkills = new Map(); // slug → la racine qui l'accorde

  const grantSlugs = (recordIds, sourceRoot) => {
    for (const recordId of recordIds) {
      const entry = skills.byId.get(recordId);
      if (!entry) {
        underived.declare(`skills[${recordId}]`, "underived.background-grants-unknown-skill", { recordId });
        continue;
      }
      proficientSkills.set(entry.id, sourceRoot);
    }
  };
  if (Array.isArray(backgroundData.skill_ids)) grantSlugs(backgroundData.skill_ids, "background");
  else if (backgroundView) {
    underived.declare("skills (arrière-plan)", "underived.background-missing-skill-ids", {});
  }

  /* Les choix. ⚠️ RÈGLE DE CE LOT, à ratifier (question 2) : un choix est un
     choix de compétence quand sa RACINE est celle d'une source qui en déclare
     un ET que sa valeur est un slug LÉGAL de la liste `from`. On ne se fie pas
     au dernier segment du chemin : le personnage d'exemple répond au choix
     d'espèce sous `species.keenSenses`, un chemin propre à l'Elfe, tandis que
     la classe répond sous `class.skills[0]`. Une source qui déclare
     `{count, from}` sait déjà ce qui est légal — c'est elle qu'on écoute, pas
     la forme du chemin.

     ⚠️ LOT 34 : `granted_skill_choice` D'ESPÈCE NE PORTE PLUS KEEN SENSES —
     seuls l'Araag et l'Humain (Skillful, `{count, from:"any"}`, un choix
     plein et non restreint par palier) le portent encore. L'Elfe et
     l'Elestu (Keen Senses) portent `granted_skill_budget` désormais, traité
     plus bas, séparément — un budget CAPTIF n'est pas un choix compté. */
  const declarations = {
    species: { data: speciesData.granted_skill_choice, view: speciesView, key: "granted_skill_choice" },
    class: { data: classData.skill_choice, view: classView, key: "skill_choice" }
  };
  const chosenBy = {};
  for (const root of GRANT_ROOTS) {
    const declaration = declarations[root];
    const allowed = allowedSlugs(declaration.data, skills);
    if (allowed === null) {
      if (declaration.view && declaration.data !== undefined) {
        underived.declare(`skills (${root})`, "underived.skill-declaration-unreadable",
          { recordId: declaration.view.id, field: declaration.key });
      }
      chosenBy[root] = [];
      continue;
    }
    const answers = [];
    for (const entry of picked.byRoot.get(root) || []) {
      const value = entry.choice.value;
      if (typeof value !== "string" || !allowed.has(value)) continue;
      entry.consumed = true;
      answers.push(value);
      proficientSkills.set(value, root);
    }
    chosenBy[root] = answers;
  }

  /* ══ LOT 372 — LES DONS D'ORIGINE, ET LES MAÎTRISES QU'UN DON FAIT CHOISIR ═══════════
     Un don d'origine a deux détenteurs, `background.originFeat[0]` et `species.originFeat[0]`
     (lot 364). Le don lui-même devient un TRAIT (plus bas) ; les maîtrises qu'il fait choisir
     (`data.proficiency_choice` — Skilled : « You gain proficiency in any combination of three
     skills or tools of your choice ») arrivent sous `<racine>.originFeat[0].proficiencies[n]`,
     un ref de compétence ou d'outil. ⭐ La compétence est MAÎTRISÉE comme toute compétence
     accordée ; l'outil entre avec les outils possédés.
     ⛔ Un ref qui n'est pas du genre que le don déclare, ou introuvable, reste `unconsumed`. */
  const donsDOrigine = [];
  const outilsDesDons = [];
  for (const racine of ["background", "species"]) {
    const reponse = picked.order.find((entry) => entry.choice.path === `${racine}.originFeat[0]` &&
      entry.choice.ref && entry.choice.ref.kind === "feat");
    /* 🔴 LOT 401 — LE DON QUE L'ARRIÈRE-PLAN IMPOSE (`feat_id`) N'EST ÉCRIT NULLE PART AU DOCUMENT :
       il n'y a rien à choisir, donc aucun `choose` (lot 194). Ce bloc ne lisait que le document, et
       un Criminal né dans le builder n'avait ni le trait Alert ni son bonus d'Initiative ; un
       Soldier perdait Savage Attacker, un Acolyte et un Sage le trait Magic Initiate. Le record
       tranche d'abord, comme au carnet et comme pour les sorts du don (plus bas). */
    const impose = racine === "background" && typeof backgroundData.feat_id === "string" ? backgroundData.feat_id : null;
    const view = impose ? reader.maybe("feat", impose) : reponse ? reader.maybe("feat", reponse.choice.ref.id) : null;
    if (!view) continue;
    donsDOrigine.push({ racine, entry: reponse || null, view });
    const declaration = view.record.data && view.record.data.proficiency_choice;
    const genres = declaration && Array.isArray(declaration.from) ? declaration.from : [];
    const prefixe = `${racine}.originFeat[0].proficiencies[`;
    for (const entry of picked.order.filter((e) => typeof e.choice.path === "string" && e.choice.path.startsWith(prefixe))) {
      const ref = entry.choice.ref;
      if (!ref || !genres.includes(ref.kind)) continue;
      if (ref.kind === "skill") {
        const skill = skills.byId.get(ref.id);
        if (!skill) continue;
        entry.consumed = true;
        proficientSkills.set(skill.id, racine);
      } else if (ref.kind === "tool") {
        const outil = reader.maybe("tool", ref.id);
        if (!outil) continue;
        entry.consumed = true;
        outilsDesDons.push(outil);
      }
    }
  }

  /* Les imposés, GÉNÉRIQUEMENT (aucun mot de FH) : la liste plate des slugs
     que ce bloc vient de placer, tous root confondus. C'est l'unique donnée
     qu'un module a besoin de recevoir pour savoir OÙ poser un plancher — la
     RÈGLE du plancher (demi-compétence, montable) reste de son ressort. */
  const imposedSkillSlugs = [...proficientSkills.keys()];

  /* ── LE BUDGET CAPTIF D'ESPÈCE (Keen Senses, lot 34) ─────────────────
     `granted_skill_budget = {points, from}` — des points CAPTIFS d'une
     liste, dépensés par le joueur sur `species.skillBudget.<slug>` =
     "novice"|"adept". Ce champ, comme `granted_skill_choice`, est du
     CONTENU générique (aucune racine de son nom ne cite une mécanique de
     couche) : le lire ici est la même discipline que la ligne juste
     au-dessus. Ne touche JAMAIS `fh:skill-points` (contrat §4e : « un choix
     accordé par l'espèce est supplémentaire ») — ce bloc ne lui ajoute ni ne
     lui retire une ligne, et le pool de classe est identique avec ou sans ce
     budget dépensé.

     Un choix illégal (compétence hors liste, palier hors {half,
     proficient}, budget dépassé) est IGNORÉ ici — même discipline que la
     boucle juste au-dessus pour un choix de classe hors catalogue : ce bloc
     ne dérive jamais une intention illégale, il la laisse `unconsumed`.
     `decisions.mjs` la NOMME en verrou keyé (lot 27), il ne jette pas pour
     un choix de joueur. */
  /* 🔴 `expert` ENTRE DANS LA TABLE — la table n'en connaissait que deux, et
     c'est le canon qui en publie trois (novice 1 · adept 2 · expert 4). Le
     Rogue place un EXPERT dans ses points liés : sans le palier, son placement
     était illégal et silencieusement ignoré. ⛔ Cette table-ci ne dit que les
     paliers LÉGAUX — ce que chacun COÛTE appartient à la couche, et ce fichier
     n'a pas à le savoir. */
  const TIER_COST = { novice: 1, adept: 2, expert: 4 };
  const budgetTier = new Map(); // slug → "novice"|"adept"|"expert"

  /* ══ LE BUDGET CAPTIF DE CLASSE — 2026-08-20 ═══════════════════════════════
     🔴 CE QUE ÇA RÉPARE, ET C'ÉTAIT UN FAUX MAGASIN. Eric : *« pourquoi le
     rogue a toujours 4 skills à placer ? »*. Mesuré : le choix `class.skills[n]`
     ne coûtait RIEN au pool et n'accordait RIEN — la compétence choisie
     ressortait `proficiency: "none"`. L'écran demandait quatre décisions que le
     moteur ignorait.

     ⭐ LA CAUSE : la couche FH n'a jamais éteint le système SRD des classes. Elle
     a AJOUTÉ le pool (canon §B.1) à côté de `skill_choice`, alors qu'il le
     REMPLACE — et pour l'arrière-plan, le lot 35 avait bien éteint l'ancien.
     Les classes sont restées avec deux systèmes côte à côte, dont un mort.

     ⭐ ET LA MÉCANIQUE EXISTAIT DÉJÀ, SOUS UN AUTRE NOM : le budget captif
     d'espèce (Keen Senses) est *« du BOUND sous son nom de moteur »* — le module
     `skill-pool.mjs` l'écrit en toutes lettres. On ne construit donc rien de
     neuf : on tend au même organe la paire de la classe.

     ⛔ ET AUCUN CONTENU N'EST AJOUTÉ NULLE PART. Les deux moitiés existent déjà
     sur le record : les POINTS que la couche déclare (canon §B.1), la LISTE
     dans `skill_choice.from` — qui EST « votre liste de classe »,
     celle que le canon nomme (*« only inside your class list »*). Recopier l'une
     ou l'autre aurait fait une seconde vérité à tenir d'accord ; c'est ce que la
     nuit vient justement de retirer de la couche des fiches.

     ⛔ ET LE NOM DU CHAMP EST GÉNÉRIQUE, PARCE QU'UN GARDE L'EXIGE. La loi
     §0.12 interdit à `src/build/` de citer une mécanique de la couche maison —
     j'ai d'abord nommé ici son champ de pool, et le garde a mordu dans la
     minute, **jusque dans le commentaire**. Il a raison deux fois : ce bloc ne
     doit pas savoir que cette couche existe, et une prose qui la nomme apprend
     son vocabulaire au lecteur suivant. Le budget se
     déclare donc sous le MÊME nom que celui de l'espèce, `granted_skill_budget`,
     dont l'en-tête du module dit déjà qu'il est « du bound sous son nom de
     moteur ».
     ⭐ ET SA LISTE N'EST PAS RECOPIÉE : un budget captif de CLASSE est, par
     définition, captif de la liste de la classe — `skill_choice.from`, un champ
     SRD que ce fichier lit déjà. Une couche qui voudrait une autre liste passe
     son propre `from` ; sans ça, la liste est celle du record.
     📌 ET UN PERSONNAGE SRD PUR NE BOUGE PAS D'UN POUCE (loi §0.12) : sans
     couche qui déclare le budget, il n'y en a pas, et `skill_choice` garde son
     ancien rôle. C'est la COUCHE qui remplace, jamais le moteur qui décide. */
  const declarationClasse = classData.granted_skill_budget;
  const budgetDeClasse = declarationClasse && typeof declarationClasse === "object" &&
    !Array.isArray(declarationClasse) && Number.isInteger(declarationClasse.points) &&
    declarationClasse.points > 0
    ? {
      points: declarationClasse.points,
      from: declarationClasse.from !== undefined ? declarationClasse.from
        : (classData.skill_choice && classData.skill_choice.from)
    }
    : null;
  if (budgetDeClasse) {
    const allowedClasse = allowedSlugs(budgetDeClasse, skills);
    if (allowedClasse !== null) {
      const prefixeClasse = "class.skillBudget.";
      for (const entry of picked.byRoot.get("class") || []) {
        const path = entry.choice.path;
        if (typeof path !== "string" || !path.startsWith(prefixeClasse)) continue;
        const slug = path.slice(prefixeClasse.length);
        const value = entry.choice.value;
        if (!allowedClasse.has(slug) || !Object.hasOwn(TIER_COST, value)) continue; // decisions.mjs le NOMME
        entry.consumed = true;
        budgetTier.set(slug, value);
      }
    }
  }

  /* 🧬 LOT 373 — …ou celui de la lignée choisie (The Mole People : « 1 skill point (Novice) in
     tinker's tools »), lu par le MÊME lecteur que le carnet (`bourseDeLEspece`). Sa liste peut
     nommer un OUTIL : son palier va aux outils (`budgetOutils`, plus bas). */
  const bourse = speciesView ? bourseDeLEspece(speciesData, optionLignee) : null;
  const budget = bourse ? bourse.declaration : undefined;
  const budgetOutils = new Map(); // slug d'outil → { view, tier }
  if (budget !== undefined) {
    if (budget === null || typeof budget !== "object" || Array.isArray(budget) ||
      !Number.isInteger(budget.points) || budget.points <= 0) {
      fail(`the species record "${speciesView.id}" carries \`data.granted_skill_budget\` = ` +
        `${JSON.stringify(budget)}, which is not a \`{points, from}\` table with a positive whole number of ` +
        "points — a captive budget the engine cannot count would place a floor it cannot justify.");
    }
    const allowedBudget = allowedSlugs(budget, skills);
    const outilsDeLaBourse = new Map((Array.isArray(budget.from) ? budget.from : [])
      .map((id) => reader.maybe("tool", id)).filter(Boolean)
      .map((view) => [view.record.slug || view.id, view]));
    if (allowedBudget === null && outilsDeLaBourse.size === 0) {
      fail(`the species record "${speciesView.id}" carries \`data.granted_skill_budget.from\` = ` +
        `${JSON.stringify(budget.from)}, which is not a list of skill ids (or "any") — a captive budget with no ` +
        "legal list would let the player spend its points anywhere, erasing the restriction the grant exists to carry.");
    }
    const budgetPrefix = "species.skillBudget.";
    for (const entry of picked.byRoot.get("species") || []) {
      const path = entry.choice.path;
      if (typeof path !== "string" || !path.startsWith(budgetPrefix)) continue;
      const slug = path.slice(budgetPrefix.length);
      const value = entry.choice.value;
      if (!Object.hasOwn(TIER_COST, value)) continue; // decisions.mjs le NOMME
      if (outilsDeLaBourse.has(slug)) {
        entry.consumed = true;
        budgetOutils.set(slug, { view: outilsDeLaBourse.get(slug), tier: value });
        continue;
      }
      if (!allowedBudget || !allowedBudget.has(slug)) continue; // decisions.mjs le NOMME
      entry.consumed = true;
      budgetTier.set(slug, value);
    }
  }

  /* 🎒 LOT 401 — LE BONUS DE MAÎTRISE DOUBLÉ QU'UNE CAPACITÉ FAIT CHOISIR (`grants: "double"`), parmi
     « your skill proficiencies » (`options_from.held`). ⭐ Le palier existait
     (`expert`, le bonus de maîtrise doublé) ; il manquait qui le pose en SRD. ⛔ Une compétence
     qu'il ne maîtrise pas n'y a pas droit : la réponse reste `unconsumed`, et le carnet la verrouille. */
  const doublees = new Set();
  for (const d of choixDeClasse.filter((x) => x.grants === "double")) {
    for (const entry of reponsesDe(`class.${d.id}`)) {
      const skill = entry.choice.ref && entry.choice.ref.kind === "skill" ? skills.byId.get(entry.choice.ref.id) : null;
      if (!skill || !(proficientSkills.has(skill.id) || ["adept", "expert"].includes(budgetTier.get(skill.id)))) continue;
      entry.consumed = true;
      doublees.add(skill.id);
    }
  }

  if (skills.list.length === 0) {
    underived.declare("skills", "underived.no-usable-skills", {});
    resolved.skills = [];
  } else if (proficiency === null) {
    underived.declare("skills", "underived.proficiency-not-derived-skills", {});
    resolved.skills = [];
  } else {
    /* `half` n'existe QUE par le budget captif à ce stade (aucun palier SRD
       n'en produit, et `budgetTier` ne rend jamais que « half » ou
       « proficient » — sa légalité est vérifiée plus haut). La formule est
       générique au schéma (`resolved.skills[].proficiency`), pas une règle
       de maison. */
    const skillTierBonus = (tier) => {
      if (tier === "novice") return Math.floor(proficiency / 2);
      if (tier === "adept") return proficiency;
      /* ⭐ `expert` DOUBLE, et c'est le canon §A.1 : *« Expert · 4 pts · double
         your proficiency bonus »*. Il n'existait pas ici parce qu'aucun palier
         SRD n'en produit — le budget captif de classe en produit un. */
      if (tier === "expert") return proficiency * 2;
      return 0;
    };
    resolved.skills = skills.list.map((entry) => {
      const tier = doublees.has(entry.id) ? "expert"
        : budgetTier.get(entry.id) || (proficientSkills.has(entry.id) ? "adept" : "none");
      return {
        id: entry.id,
        name: entry.name,
        ability: entry.ability,
        bonus: abilities[entry.ability].mod + skillTierBonus(tier),
        proficiency: tier
      };
    });
  }

  /* ── OUTILS ────────────────────────────────────────────────────────
     L'arrière-plan accorde un outil (`tool_id`) ou en fait choisir un
     (`tool_choice`) — c'est l'arbitrage B2 du contrat, et un choix n'est pas
     une maîtrise accordée. */
  const tools = [];
  const toolViews = [];
  if (backgroundView) {
    if (typeof backgroundData.tool_id === "string") {
      toolViews.push(reader.must("tool", backgroundData.tool_id, "l'arrière-plan `tool_id`"));
    } else if (backgroundData.tool_choice !== undefined) {
      const answer = (picked.byRoot.get("background") || [])
        .find((entry) => entry.choice.ref && entry.choice.ref.kind === "tool");
      if (answer) {
        answer.consumed = true;
        toolViews.push(reader.must("tool", answer.choice.ref.id, `le choix « ${answer.choice.path} »`));
      } else {
        underived.declare("tools", "underived.background-tool-choice-unanswered", {});
      }
    } else {
      underived.declare("tools", "underived.background-missing-tool-field", {});
    }
  }
  /* LOT 372 — les outils qu'un don d'origine a fait choisir (Skilled), un par un. */
  for (const outil of outilsDesDons) {
    if (!toolViews.some((v) => v.id === outil.id)) toolViews.push(outil);
  }
  /* 🎒 LOT 401 — ET CEUX DE LA CLASSE : donnés d'office (`granted_tool_ids` : les Thieves' Tools du
     Roublard, l'Herbalism Kit du Druide) ou choisis (`grants: "tools"` : les trois instruments du
     Barde, l'outil du Moine). Un instrument choisi garde SON nom (« Lute ») et la caractéristique de
     sa famille : le SRD demande une maîtrise par instrument, et n'en fait qu'un seul record. */
  for (const id of Array.isArray(classData.granted_tool_ids) ? classData.granted_tool_ids : []) {
    const view = reader.must("tool", id, "la classe `granted_tool_ids`");
    if (!toolViews.some((v) => v.id === view.id)) toolViews.push(view);
  }
  const outilsNommes = [];
  for (const d of choixDeClasse.filter((x) => x.grants === "tools")) {
    const options = optionsValeurs(d, classData, creation) || [];
    for (const entry of reponsesDe(`class.${d.id}`)) {
      const option = options.find((o) => o.id === entry.choice.value);
      const view = option && typeof option.tool === "string" ? reader.maybe("tool", option.tool) : null;
      if (!view) continue;
      entry.consumed = true;
      if ((view.record.slug || view.id) === option.id) { if (!toolViews.some((v) => v.id === view.id)) toolViews.push(view); }
      else if (!outilsNommes.some((o) => o.id === option.id)) outilsNommes.push({ id: option.id, name: option.name, view });
    }
  }
  for (const { view, id, name } of [...toolViews.map((view) => ({ view })), ...outilsNommes]) {
    const abilityKey = view.record.data && view.record.data.ability_key;
    if (!assertAbilityKey(abilityKey, view.id, "data.ability_key")) {
      underived.declare(`tools[${view.record.slug || view.id}]`, "underived.tool-missing-ability-key", {});
      continue;
    }
    if (proficiency === null) {
      underived.declare(`tools[${view.record.slug || view.id}]`, "underived.proficiency-not-derived-tools", {});
      continue;
    }
    tools.push({
      id: id || view.record.slug || view.id,
      name: name || view.record.name,
      ability: abilityKey,
      bonus: abilities[abilityKey].mod + proficiency,
      proficiency: "adept"
    });
  }
  /* LOT 35 — LA DÉCLARATION « AUCUN OUTIL » EST DIFFÉRÉE, PLUS BAS. `tools`
     ne porte ici que les outils POSSÉDÉS (l'arrière-plan) ; le pool de points
     peut encore lui en AJOUTER un (§ « STATISTIQUES DÉRIVÉES », le même canal
     générique `outcome.skillTiers` que les compétences). Déclarer maintenant
     dirait « aucune maîtrise » sur une collection pas encore finale — même
     tableau, RÉFÉRENCE PARTAGÉE avec `resolved.tools`, pour que l'ajout d'un
     outil acheté plus tard s'y voie sans réassignation. */
  /* 🧬 LOT 373 — L'OUTIL D'UNE BOURSE CAPTIVE (The Mole People) : au palier placé, pas en
     maîtrise pleine. Même barème que les compétences de la bourse (novice ½ · adept · expert ×2). */
  for (const [slug, { view, tier }] of budgetOutils) {
    const abilityKey = view.record.data && view.record.data.ability_key;
    if (!assertAbilityKey(abilityKey, view.id, "data.ability_key")) {
      underived.declare(`tools[${slug}]`, "underived.tool-missing-ability-key", {});
      continue;
    }
    if (proficiency === null) {
      underived.declare(`tools[${slug}]`, "underived.proficiency-not-derived-tools", {});
      continue;
    }
    const terme = tier === "novice" ? Math.floor(proficiency / 2) : tier === "expert" ? proficiency * 2 : proficiency;
    const deja = tools.findIndex((tool) => tool.id === slug);
    const ligne = { id: slug, name: view.record.name, ability: abilityKey, bonus: abilities[abilityKey].mod + terme, proficiency: tier };
    if (deja < 0) tools.push(ligne);
    else if (TIER_COST[tier] > (TIER_COST[tools[deja].proficiency] || 0)) tools[deja] = ligne;
  }
  resolved.tools = tools;

  /* ── ACTIONS ───────────────────────────────────────────────────────
     🗡️ LOT 383 — calculées APRÈS l'équipement et les choix de capacité (les armes équipées, les
     maîtrises d'arme, Protector), plus bas : « LES ACTIONS ET LES RESSOURCES ». L'ancien motif
     (`underived.no-action-genre` : « `weapon.properties` est une phrase ») était périmé — les
     armes portent `property_list` typée depuis le lot 11. */

  /* ── INCANTATION ───────────────────────────────────────────────────
     `dc` = 8 + maîtrise + modificateur ; `attackBonus` = maîtrise +
     modificateur. Ces deux-là sont des règles du SRD, universelles, et elles
     ne nomment aucune classe : elles ont leur place ici. La CARACTÉRISTIQUE,
     elle, est une donnée de la classe. */
  /* 🔴 LOT 285 — LE SORT D'UN OBJET N'EST PAS UN SORT DU PERSONNAGE. Ce filtre prenait tout
     `ref {kind: "spell"}` (lot 72 : seuls `class.cantrips[n]` et `class.prepared[n]` en
     portaient alors). Le parchemin en pose un sous `gear[N].spell` : mesuré, un Wizard y
     gagnait Fireball dans ses sorts préparés, et un Barbarian une fiche d'incantation « non
     dérivée ». ⭐ Ce qui vit sous `gear` appartient à l'objet — la ligne l'a déjà lu. */
  /* 🧬 LOT 373 — ET LE SORT D'UN DON N'EST PAS UN SORT DE LA CLASSE. Magic Initiate « fixe sa
     propre caractéristique » (ARCHI 35, Q1) : ses sorts (`<genre>.originFeat[0].…`) vont à
     `resolved.spellSources`, plus bas. Mesuré avant : un Fighter Magic Initiate n'avait AUCUN
     bloc (sa classe n'a pas de caractéristique), et un Cleric les lançait en Sagesse d'office. */
  const SORT_DE_DON = /^[a-z]+\.originFeat\[0\]\./;
  const spellRefs = picked.order.filter((entry) => entry.choice.ref && entry.choice.ref.kind === "spell"
    && entry.parsed.root !== "gear" && !SORT_DE_DON.test(entry.choice.path));
  /* LE SORT SUR LA FICHE — une seule fabrique, pour le bloc de classe et pour chaque source
     (`spellSources`) : mêmes champs, mêmes manques déclarés. */
  const manquesDesSorts = { concentration: [], castType: [] };
  const composerLeSort = (view) => {
    const data = view.record.data || {};
    const slug = view.record.slug;
    if (typeof slug !== "string" || !Number.isInteger(data.level)) {
      underived.declare(`spellcasting.spells[${view.id}]`, "underived.spell-record-invalid", {});
      return null;
    }
    const spell = { id: slug, name: view.record.name, level: data.level, prepared: true };
    if (typeof data.cast_type === "string") spell.castType = data.cast_type;
    else manquesDesSorts.castType.push(slug);
    if (typeof data.range === "string") spell.range = data.range;
    if (typeof data.casting_time === "string") spell.castingTime = data.casting_time;
    if (typeof data.duration === "string") spell.duration = data.duration;
    if (typeof data.ritual === "boolean") spell.ritual = data.ritual;
    if (typeof data.description === "string") {
      if (data.description.length > SPELL_TEXT_MAX) {
        underived.declare(`spellcasting.spells[${slug}].text`, "underived.spell-text-too-long",
          { length: data.description.length, max: SPELL_TEXT_MAX });
      } else {
        spell.text = data.description;
      }
    } else {
      underived.declare(`spellcasting.spells[${slug}].text`, "underived.spell-missing-description", {});
    }
    if (typeof data.concentration === "boolean") spell.concentration = data.concentration;
    else manquesDesSorts.concentration.push(slug);
    return spell;
  };
  const castingKey = classData.spellcasting_ability_key;
  const slotRow = levelRow && Array.isArray(levelRow.spell_slots) ? levelRow.spell_slots : null;
  const beforeSlots = (before.spellcasting && before.spellcasting.slots) || {};

  if (!assertAbilityKey(castingKey, classView.id, "data.spellcasting_ability_key")) {
    if (spellRefs.length > 0 || (slotRow && slotRow.some((count) => count > 0))) {
      underived.declare("spellcasting", "underived.class-missing-spellcasting-key", {});
    } else {
      resolved.spellcasting = null; // Dérivé, pas consolant : ni sort choisi, ni emplacement.
    }
  } else if (proficiency === null) {
    underived.declare("spellcasting", "underived.proficiency-not-derived-spellcasting", {});
  } else {
    const mod = abilities[castingKey].mod;
    const slots = {};
    /* 🗡️ LOT 383 — LA PACT MAGIC. La table de l'occultiste n'a pas de colonne `spell_slots` en
       tableau : ses emplacements vivent en SCALAIRE (`resources.spell_slots`, `resources.slot_level`),
       et le `$comment` de `slotsRecharge` le disait depuis le lot 6 — le moteur ne les lisait pas.
       La progression DÉCLARE sa magie de pacte (`data.pact_magic`, srfh-mecaniques) : quelles
       colonnes, et la recharge, extrait à l'appui (« You regain all expended Pact Magic spell slots
       when you finish a Short or Long Rest »). ⛔ Jamais un test sur le nom de la classe. */
    const pacte = !slotRow && progression && progression.record.data && progression.record.data.pact_magic;
    let slotsRecharge = null;
    if (pacte && levelRow && levelRow.resources) {
      const compte = levelRow.resources[pacte.slots_column];
      const niveauDEmplacement = levelRow.resources[pacte.level_column];
      if (Number.isInteger(compte) && compte > 0 && Number.isInteger(niveauDEmplacement) && niveauDEmplacement > 0) {
        const key = String(niveauDEmplacement);
        const kept = beforeSlots[key];
        slots[key] = { max: compte, current: (kept && Number.isInteger(kept.current)) ? kept.current : compte };
        slotsRecharge = pacte.recharge;
      } else {
        underived.declare("spellcasting.slots", "underived.pact-magic-columns-missing", { classId: classView.id });
      }
    } else if (slotRow) {
      slotRow.forEach((count, index) => {
        if (!Number.isInteger(count) || count <= 0) return;
        const key = String(index + 1);
        const kept = beforeSlots[key];
        slots[key] = { max: count, current: (kept && Number.isInteger(kept.current)) ? kept.current : count };
      });
    } else {
      underived.declare("spellcasting.slots", "underived.progression-missing-spell-slots", { classId: classView.id });
    }
    const spells = [];
    for (const entry of spellRefs) {
      entry.consumed = true;
      const view = reader.must("spell", entry.choice.ref.id, `le choix « ${entry.choice.path} »`);
      /* REWRITTEN 2026-08-08 (fusion du lot 8) — `castType` ne fait plus sauter l'entrée ; le
         TEXTE vient de `description`, tel quel, et un texte trop long est sauté et déclaré ;
         `concentration` est un booléen de la couche, jamais déduit de `duration`. ⭐ LOT 373 —
         ces trois lois vivent désormais dans `composerLeSort`, qui sert aussi `spellSources`. */
      const spell = composerLeSort(view);
      if (spell) spells.push(spell);
    }
    /* Tri STABLE par niveau : les sorts mineurs d'abord, puis les sorts de
       niveau 1, chacun dans l'ordre où le joueur les a choisis. */
    spells.sort((a, b) => a.level - b.level);
    if (spells.length === 0) {
      underived.declare("spellcasting.spells", "underived.no-spell-choices", {});
    }
    resolved.spellcasting = {
      id: classView.record.slug || classView.id,
      name: classView.record.name,
      ability: castingKey,
      dc: effets.appliquer("dc.spell", "resolved.spellcasting.dc", 8 + proficiency + mod),
      attackBonus: effets.appliquer("attack.spell", "resolved.spellcasting.attackBonus", proficiency + mod),
      slots,
      spells
    };
    /* 🗡️ LOT 383 — posé SEULEMENT quand la pile le déclare : un lanceur plein garde le défaut du
       schéma (`long`, « la règle générale du SRD »), octet pour octet. */
    if (slotsRecharge) resolved.spellcasting.slotsRecharge = slotsRecharge;
    /* LES DÉGÂTS : le seul des trois qui soit RÉELLEMENT hors d'atteinte. Ils
       ne sont structurés nulle part dans la source — ni dé, ni type, ni
       échelle par niveau d'emplacement. Le contrat ne les nomme pas et le lot
       8 ne peut pas les émettre : ils se déclarent, à chaque pli. */
    underived.declare("spellcasting.spells[].damage", "underived.spell-damage-unstructured", {});
    const spellsSansConcentration = manquesDesSorts.concentration.splice(0);
    if (spellsSansConcentration.length > 0) {
      underived.declare("spellcasting.spells[].concentration", "underived.spells-missing-concentration",
        { count: spellsSansConcentration.length, ids: spellsSansConcentration.join(", ") });
    }
    /* Le MODE DE RÉSOLUTION. Refusé par le lot 8 avec sa mesure, et
       l'architecte lui a donné raison : le champ est facultatif au schéma
       depuis le 2026-08-08. Un sort sans `cast_type` est émis quand même, et
       c'est le mode qui se déclare inconnu. */
    const spellsSansCastType = manquesDesSorts.castType.splice(0);
    if (spellsSansCastType.length > 0) {
      underived.declare("spellcasting.spells[].castType", "underived.spells-missing-cast-type",
        { count: spellsSansCastType.length, ids: spellsSansCastType.join(", ") });
    }
  }

  /* ══ 🧬 LOT 373 — LES AUTRES SOURCES D'INCANTATION : `resolved.spellSources` ══════════════
     ARCHI 35, Q1 → a) : une entrée par source HORS CLASSE — la lignée, chaque don —, chacune
     avec SA caractéristique (la réponse à « une valeur parmi N »), son DD et son attaque. Ce
     sont les deux règles SRD que le bloc de classe applique déjà (DD = 8 + maîtrise + mod ;
     attaque = maîtrise + mod), et elles ne nomment aucune source. Pas d'emplacements : ces
     sorts se lancent par leur trait (une fois par Repos long, ou avec les emplacements qu'on a).
     ⛔ SANS RÉPONSE, PAS DE CHIFFRE : la source est déclarée, jamais un DD inventé. */
  const spellSources = [];
  const sourceDIncantation = ({ id, name, source, cheminDeLaCarac, declaration, vues }) => {
    if (vues.length === 0) return;
    const reponse = picked.order.find((entry) => typeof entry.choice.path === "string" &&
      entry.choice.path.startsWith(`${cheminDeLaCarac}[`));
    const cle = reponse && caracteristiquesOffertes(declaration).includes(reponse.choice.value) ? reponse.choice.value : null;
    if (!cle) {
      underived.declare(`spellSources[${id}]`, "underived.spell-source-ability-unchosen", { source: name });
      return;
    }
    reponse.consumed = true;
    if (proficiency === null) {
      underived.declare(`spellSources[${id}]`, "underived.proficiency-not-derived-spellcasting", {});
      return;
    }
    const mod = abilities[cle].mod;
    const spells = vues.map(composerLeSort).filter(Boolean).sort((a, b) => a.level - b.level);
    spellSources.push({ id, name, ...(typeof source === "string" ? { source } : {}),
      ability: cle, dc: 8 + proficiency + mod, attackBonus: proficiency + mod, spells });
  };
  /* La lignée : les sorts que son option DONNE, et ceux d'un trait de l'espèce qui lance avec
     la même caractéristique (« the spell uses the same spellcasting ability you use for your
     Fiendish Legacy trait »). */
  if (optionLignee) {
    const { cantrips, spells: sortsDeNiveau } = sortsDeLaLignee(speciesData, optionLignee);
    const vues = [...cantrips, ...sortsDeNiveau].map((id) => reader.maybe("spell", id));
    if (vues.some((v) => !v)) underived.declare("spellSources (lignée)", "underived.lineage-spell-missing", {});
    sourceDIncantation({
      id: `species:${speciesData.lineage_trait || optionLignee.id}`, name: nomDeLignee, source: speciesView.record.name,
      cheminDeLaCarac: `${reponseDeLignee.choice.path}.ability`, declaration: speciesData.spellcasting_ability_choice,
      vues: vues.filter(Boolean)
    });
  }
  /* Les dons : chaque détenteur (l'arrière-plan, l'espèce par Versatile), le don posé ou
     IMPOSÉ par l'arrière-plan (`feat_id` — l'Acolyte). */
  for (const racine of ["background", "species"]) {
    const racineDuDon = `${racine}.originFeat[0]`;
    const pose = picked.order.find((entry) => entry.choice.path === racineDuDon && entry.choice.ref && entry.choice.ref.kind === "feat");
    const impose = racine === "background" && typeof backgroundData.feat_id === "string" ? backgroundData.feat_id : null;
    const featId = impose || (pose ? pose.choice.ref.id : null);
    const view = featId ? reader.maybe("feat", featId) : null;
    const sorts = picked.order.filter((entry) => entry.choice.ref && entry.choice.ref.kind === "spell" &&
      typeof entry.choice.path === "string" && entry.choice.path.startsWith(`${racineDuDon}.`));
    if (!view || sorts.length === 0) continue;
    const declaration = view.record.data && view.record.data.spellcasting_ability_choice;
    if (!declaration) continue;   // un don sans caractéristique déclarée : ses sorts restent `unconsumed`
    for (const entry of sorts) entry.consumed = true;
    const detenteur = racine === "species" ? speciesView : backgroundView;
    sourceDIncantation({
      id: `${racine}:${view.id}`, name: view.record.name, source: detenteur ? detenteur.record.name : undefined,
      cheminDeLaCarac: `${racineDuDon}.ability`, declaration,
      vues: sorts.map((entry) => reader.must("spell", entry.choice.ref.id, `le choix « ${entry.choice.path} »`))
    });
  }
  resolved.spellSources = spellSources;
  /* Une collection vide se NOMME (loi 2 de ce fichier) : ni lignée ni don n'a fait lancer de sort —
     ou la caractéristique manque, et `spellSources[<id>]` l'a déjà dit. */
  if (spellSources.length === 0 && !underived.list().some((entry) => entry.field.startsWith("spellSources"))) {
    underived.declare("spellSources", "underived.no-spell-source", {});
  }
  if (spellSources.length > 0) {
    underived.declare("spellSources[].spells[].damage", "underived.spell-damage-unstructured", {});
    const sansConcentration = manquesDesSorts.concentration.splice(0);
    if (sansConcentration.length > 0) {
      underived.declare("spellSources[].spells[].concentration", "underived.spells-missing-concentration",
        { count: sansConcentration.length, ids: sansConcentration.join(", ") });
    }
    const sansCastType = manquesDesSorts.castType.splice(0);
    if (sansCastType.length > 0) {
      underived.declare("spellSources[].spells[].castType", "underived.spells-missing-cast-type",
        { count: sansCastType.length, ids: sansCastType.join(", ") });
    }
  }

  /* ── RESSOURCES ────────────────────────────────────────────────────
     🗡️ LOT 383 — calculées plus bas, avec les actions. L'ancien motif
     (`underived.no-resources-field` : « des clefs sans nom affichable ») était périmé — les
     tables portent `resource_columns {key, label}`. */

  /* ── TRAITS ────────────────────────────────────────────────────────
     Le contrat §5 (GROUPE B, refusable) porte les traits d'espèce sous la
     forme `[{id, name, text}]`. Les aptitudes de CLASSE, les dons et les
     traits d'arrière-plan n'y sont pas — `class.features[]` porte de la prose
     et des tables aplaties. */
  /* 🧬 LOT 385 — UN TRAIT DONNÉ À UN NIVEAU SUPÉRIEUR n'est pas encore acquis (ARCHI 35, point 7 du
     384 : le Draconic Flight, « When you reach character level 5… », s'affichait au niveau 1). Le
     niveau se lit dans la DÉCLARATION de la pile (`trait_levels` : le trait, son niveau, l'extrait) —
     ⛔ jamais dans le nom du trait, jamais dans sa prose. Un trait pas encore acquis ne pose rien :
     ni ligne de trait, ni usage. */
  const niveauxDesTraits = new Map((Array.isArray(speciesData.trait_levels) ? speciesData.trait_levels : [])
    .filter((d) => d && typeof d.trait === "string" && Number.isInteger(d.level)).map((d) => [d.trait, d.level]));
  const traitAcquis = (trait) => !niveauxDesTraits.has(trait.id) || niveauxDesTraits.get(trait.id) <= level;
  const traits = [];
  if (speciesView && Array.isArray(speciesData.traits)) {
    for (const trait of speciesData.traits) {
      if (!trait || typeof trait.id !== "string" || typeof trait.name !== "string") {
        underived.declare("traits (espèce)", "underived.trait-entry-invalid", {});
        continue;
      }
      if (!traitAcquis(trait)) continue;
      const entry = { id: trait.id, name: trait.name, source: speciesView.record.name };
      if (typeof trait.text === "string") entry.text = trait.text;
      /* 🧬 LOT 373 — LE TRAIT QUE LA LIGNÉE RÉALISE devient SPÉCIFIQUE (`socle-trait-qui-depend-
         choix-appartient-a-lignee`) : son nom dit la lignée, son texte est le bénéfice de niveau 1
         de l'option — la résistance du Tiefling, le don du Goliath s'y lisent, sans chiffre inventé.
         Une option sans texte (l'ascendance du Dragonborn) garde celui du trait. */
      if (traitDeLignee && trait.id === traitDeLignee.id) {
        entry.name = nomDeLignee;
        const niveau1 = optionLignee.levels && optionLignee.levels["1"];
        if (typeof niveau1 === "string") entry.text = niveau1;
      }
      /* « Your choice affects your Breath Weapon and Damage Resistance traits » : les traits que
         la déclaration NOMME portent le type de dégâts de l'ascendance (`damage`, extrait de la table). */
      const degats = speciesData.lineage_damage;
      if (optionLignee && typeof optionLignee.damage === "string" && degats && Array.isArray(degats.traits) &&
        degats.traits.includes(trait.id)) {
        entry.name = `${trait.name} (${optionLignee.damage})`;
      }
      traits.push(entry);
    }
  } else if (speciesView) {
    /* REWRITTEN 2026-08-08 (lot 13) — LE REFUS DU LOT 8 EST LEVÉ, ET SA RAISON
       AVEC. Le lot 8 avait refusé les traits d'espèce avec sa mesure : la mise
       en page à deux colonnes du PDF était aplatie dans `description`, et la
       description anglaise de l'Humain finissait sur le tableau du Tieffelin.
       Il avait nommé son préalable — réparer l'extraction à deux colonnes dans
       `fh-srd`. Le lot 11 l'a fait, la couche porte les traits, et le refus
       n'a plus de raison d'être : il aurait menti.

       Ce qui reste ici est la déclaration résiduelle, et elle est étroite : un
       record d'espèce qui ne porte PAS de `traits`. Ce n'est plus l'état de la
       couche SRD — c'est une couche tierce ou amputée, et la privation qui le
       prouve est délibérée (tests/build-derive.test.mjs, `COUCHE_AMPUTEE`). */
    underived.declare("traits (espèce)", "underived.species-missing-traits", {});
  }
  /* ══ LES MAÎTRISES D'ARME CHOISIES — 2026-08-20 ═══════════════════════
     Le joueur choisit une ARME ; ce qu'il gagne est la propriété de maîtrise
     que cette arme porte. Les deux se lisent, aucun ne se fabrique : le nom de
     l'arme vient du record d'arme, le texte vient du record de maîtrise que
     `data.mastery` DÉSIGNE PAR SON NOM.

     ⭐ `traits[]` PORTE DÉJÀ LA BONNE PHRASE — « aptitudes, dons, traits
     d'espèce » — et un training y entre depuis le lot 36 pour exactement la
     même raison qu'une maîtrise : ni palier, ni bonus, ni caractéristique. La
     loger dans `skills[]` ou `tools[]` l'obligerait à mentir sur des colonnes
     qu'elle n'a pas.

     ⛔ ET LA RÉSOLUTION EST PAR NOM, PAS PAR IDENTIFIANT, parce que c'est ce
     que la source publie : chaque arme porte `mastery: "Topple"`, une chaîne.
     Composer `srd:weapon-mastery:en:topple` marcherait aujourd'hui et se
     tromperait le jour où un nom porte un espace ou une apostrophe. On cherche
     dans le catalogue, qui sait.
     ⚠️ ET UNE MAÎTRISE INTROUVABLE NE SE TAIT PAS : l'arme reste sur la fiche
     avec son nom de propriété, et le manque est DÉCLARÉ. Sans ça, une couche
     SRD sans le genre `weapon-mastery` (elles ont existé jusqu'à ce matin)
     ferait disparaître le choix du joueur sans un mot. */
  const masteryChoices = picked.order.filter((entry) => entry.choice.ref &&
    entry.choice.ref.kind === "weapon" &&
    typeof entry.choice.path === "string" &&
    entry.choice.path.startsWith("class.weaponMastery["));
  const masteryDefs = reader.all("weapon-mastery");
  let masteryTextMissing = false;
  for (const entry of masteryChoices) {
    const view = reader.maybe("weapon", entry.choice.ref.id);
    if (!view) continue;                       /* un choix illégal reste `unconsumed` */
    entry.consumed = true;
    const data = view.record.data || {};
    const trait = { id: view.id, name: view.record.name, category: "weapon-mastery" };
    const propriete = typeof data.mastery === "string" ? data.mastery : null;
    const def = propriete ? masteryDefs.find((v) => v.record.name === propriete) : null;
    if (def && typeof def.record.data.description === "string") {
      trait.text = `${propriete} — ${def.record.data.description}`;
    } else if (propriete) {
      trait.text = propriete;
      masteryTextMissing = true;
    }
    traits.push(trait);
  }
  if (masteryTextMissing) {
    underived.declare("traits (maîtrises d'arme)", "underived.weapon-mastery-text-missing", {});
  }

  /* ── LES INVOCATIONS OCCULTES ──────────────────────────────────────────
     🔴 SANS CECI, LE CHOIX N'ARRIVE NULLE PART : le plan `class.invocations`
     peut demander l'invocation et l'écran peut la faire poser, elle ressort
     `unconsumed` — le joueur choisit Pact of the Tome et sa fiche n'en porte
     aucune trace. C'est un garde qui me l'a dit, pas une relecture : les six
     autres tests du lot passaient au vert avec ce trou grand ouvert.

     ⭐ ET ELLES ENTRENT COMME LES MAÎTRISES D'ARME — un trait porteur de sa
     catégorie. Une invocation n'est ni une compétence, ni un sort, ni un
     équipement : elle accorde « an abiding magical ability ». `traits[]` est
     la seule colonne qui ne l'oblige pas à mentir sur ce qu'elle est.
     ⛔ Un choix introuvable au catalogue reste `unconsumed` — même règle
     qu'au-dessus : on ne fabrique pas un trait à partir d'un identifiant. */
  const invocationChoices = picked.order.filter((entry) => entry.choice.ref &&
    entry.choice.ref.kind === "class-option" &&
    typeof entry.choice.path === "string" &&
    entry.choice.path.startsWith("class.invocations["));
  for (const entry of invocationChoices) {
    const view = reader.maybe("class-option", entry.choice.ref.id);
    if (!view) continue;
    entry.consumed = true;
    const data = view.record.data || {};
    const trait = { id: view.id, name: view.record.name, category: "eldritch-invocation" };
    if (typeof data.description === "string") trait.text = data.description;
    traits.push(trait);
  }

  /* ══ LOT 372 — LES CHOIX DE CAPACITÉ DÉCLARÉS, LUS : `class.<id>[n]` ══════════════════
     Divine Order, Primal Order, Fighting Style : la classe DÉCLARE le choix
     (`data.feature_choices`, lot 360) ; ce bloc le LIT, sans un nom de capacité ici.
     · une option-VALEUR (Protector) : un trait « Divine Order: Protector », avec son texte,
       et ses effets DÉCLARÉS sur l'option (`armor_training`, `weapon_proficiencies`,
       `check_bonus`) ;
     · une option-RECORD (un don de style) : le don devient un trait, avec sa description,
       et son effet déclaré (`armor_class_bonus`).
     ⭐ ARCHI 35, Q3 → a) : un effet DE TABLE (Great Weapon Fighting, Two-Weapon Fighting) ou
     sans chiffre sur la fiche est LU en posant le trait — nommé, avec son texte — jamais par un
     chiffre inventé. 🗡️ LOT 383 — Archery disait ici « le moteur ne dérive aucune attaque » : il
     les dérive désormais, mais le +2 d'Archery n'est DÉCLARÉ nulle part — il reste un trait, et
     l'attaque à distance ne le porte pas (point ouvert du rapport 383).
     ⛔ Une réponse que la déclaration ne connaît pas reste `unconsumed` : le carnet la juge. */
  const capacites = [];
  for (const declaration of Array.isArray(classData.feature_choices) ? classData.feature_choices : []) {
    if (!declaration || typeof declaration.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(declaration.id)) continue;
    if (typeof declaration.grants === "string") continue;   // LOT 401 — un outil, une langue, un bonus doublé : déjà posés à leur rubrique
    const exact = new RegExp(`^class\\.${declaration.id}(\\[[0-9]+\\])?$`);
    const source = declaration.options_from && typeof declaration.options_from.kind === "string" ? declaration.options_from : null;
    for (const entry of picked.order.filter((e) => typeof e.choice.path === "string" && exact.test(e.choice.path))) {
      if (source) {
        const ref = entry.choice.ref;
        const view = ref && ref.kind === source.kind ? reader.maybe(source.kind, ref.id) : null;
        const data = view ? (view.record.data || {}) : null;
        if (!view || (source.category && data.category !== source.category)) continue;
        entry.consumed = true;
        const trait = { id: view.id, name: view.record.name, category: "feat", source: `${classView.record.name} — ${declaration.name}` };
        if (typeof data.description === "string") trait.text = data.description;
        traits.push(trait);
        capacites.push({ id: view.id, nom: view.record.name, effets: data });
      } else if (typeof entry.choice.value === "string") {
        const option = (Array.isArray(declaration.options) ? declaration.options : []).find((o) => o && o.id === entry.choice.value);
        if (!option) continue;
        entry.consumed = true;
        const nom = `${declaration.name}: ${option.name}`;
        const trait = { id: `${declaration.id}:${option.id}`, name: nom, category: "class-feature", source: classView.record.name };
        if (typeof option.text === "string") trait.text = option.text;
        traits.push(trait);
        capacites.push({ id: `${declaration.id}:${option.id}`, nom, effets: option });
      }
    }
  }
  /* LE DON D'ORIGINE, EN TRAIT — le don lui-même (Skilled, Alert, Magic Initiate…) : ce qu'il
     fait choisir est lu ailleurs (maîtrises plus haut, sorts à l'incantation). */
  /* ⚠️ L'`id` DIT AUSSI QUI LE DÉTIENT (`<racine>:<id du don>`) : un Humain Acolyte prend DEUX
     Magic Initiate (l'arrière-plan et Versatile), deux traits — un id nu en aurait fondu deux en un. */
  for (const { racine, entry, view } of donsDOrigine) {
    if (entry) entry.consumed = true;
    /* La source est le NOM DU RECORD détenteur (l'Inheritance en Fate's Hand, Acolyte en SRD), comme
       pour les traits d'espèce — jamais un mot écrit ici. */
    const detenteur = racine === "species" ? speciesView : backgroundView;
    const trait = { id: `${racine}:${view.id}`, name: view.record.name, category: "feat" };
    if (detenteur) trait.source = detenteur.record.name;
    if (typeof view.record.data.description === "string") trait.text = view.record.data.description;
    traits.push(trait);
  }

  resolved.traits = traits;
  underived.declare("traits (classe, don, arrière-plan)", "underived.no-trait-field-for-class-feat-background", {});

  /* ══ LOT 372 — LES MAÎTRISES D'ARMES ET D'ARMURES (`resolved.training`) ═══════════════
     ARCHI 35, Q1 → a) : elles n'avaient AUCUNE rubrique — même le training de base de la
     classe (`armor_training`, `weapon_proficiencies`) n'était dérivé nulle part. D'abord la
     classe, puis ce que les choix de capacité y ajoutent (Protector : « training with Heavy
     armor », « proficiency with Martial weapons »).
     ⛔ LE TEXTE TEL QUE LA SOURCE L'ÉCRIT, JAMAIS DÉCOMPOSÉ : « Light and Medium armor and
     Shields » reste une ligne. Découper la prose en catégories serait une règle de lecture
     inventée ici. Fate's Hand est muet sur ces maîtrises (Equipment, Trainings) : le SRD
     s'applique. Un record de classe qui ne porte aucun des deux champs le DÉCLARE. */
  const training = { armor: [], weapons: [] };
  /* ⭐ CHAQUE ENTRÉE A SON `id` (un slug) : la parole du MJ bat le JSON, et un override vise une
     entrée par son identité (`resolved.training.armor[class].text`), jamais par son rang. */
  const ajouterTraining = (liste, id, texte, source) => {
    if (typeof texte === "string" && texte.trim() !== "") liste.push({ id, text: texte, source });
  };
  if (typeof classData.armor_training !== "string" && typeof classData.weapon_proficiencies !== "string") {
    underived.declare("training", "underived.class-missing-training-fields", { recordId: classView.id });
  }
  ajouterTraining(training.armor, "class", classData.armor_training, classView.record.name);
  ajouterTraining(training.weapons, "class", classData.weapon_proficiencies, classView.record.name);
  for (const { id, nom, effets: e } of capacites) {
    ajouterTraining(training.armor, id, e.armor_training, nom);
    ajouterTraining(training.weapons, id, e.weapon_proficiencies, nom);
  }
  resolved.training = training;

  resolved.gear = gear;

  /* ══ 🗡️ LOT 383 — LES ACTIONS ET LES RESSOURCES : CE QUI EST DÉJÀ EN DONNÉES ════════════════
     Mandat d'ARCHI 35 (30/09), première marche tirée de l'étude 382. Chaque chiffre vient d'une
     phrase du SRD 5.2.1, DÉCLARÉE dans `srfh-mecaniques-en` avec son extrait :
     · l'attaque d'arme — le glossaire « Attack Roll » (`data.weapon_attack`) : « Strength — Melee
       attack with a weapon », « Dexterity — Ranged attack with a weapon », « You add your
       Proficiency Bonus to your attack roll when you attack using a weapon you have proficiency
       with » (p.7), « you add your ability modifier—the same modifier used for the attack roll—to
       the damage roll » (p.16) ;
     · les propriétés — Finesse, Thrown, Range, Versatile, Light — sur cette même règle, par clef ;
     · l'Unarmed Strike et l'Opportunity Attack — sur leur glossaire (`data.sheet_action`) ;
     · les dés de vie — sur le glossaire « Hit Point Dice » (`data.sheet_resource`) ;
     · les compteurs de table — sur la progression (`data.resource_uses`) : la COLONNE qui compte,
       sa recharge (la partielle comprise, `short_regain`), et l'action qu'elle nourrit.
     ⛔ Jamais un nom de classe, d'arme ou de propriété testé ici : une pile qui ne déclare pas une
     règle ne la voit pas calculée, et le dit. ⭐ Fate's Hand ne change rien à tout cela (« Fate's
     Hand changes nothing here », Equipment) : la pile FH le prouve par sa couche, pas par un nom.
     ⏳ `current` vaut `max` à chaque dérivation : Eric n'a pas dit où vit l'état de jeu (question
     2 de `FHPC fiche questions a Eric.md`). ⛔ Aucun écrivain de `current`. */
  const actions = [];
  const resources = [];
  const glossaire = (slug) => reader.maybe("glossary", `srd:glossary:en:${slug}`);
  const signeDes = (des, n) => (n === 0 ? des : `${des}${n > 0 ? "+" : ""}${n}`);
  const regleDArme = (() => {
    const v = glossaire("attack-roll");
    const d = v && v.record.data && v.record.data.weapon_attack;
    return d && ABILITY_KEYS.includes(d.melee) && ABILITY_KEYS.includes(d.ranged) ? d : null;
  })();
  /* les déclarations des propriétés, par leur clef (`property_list[].key`), portées par la RÈGLE
     d'attaque et non par les records de propriété : ⭐ le domaine des armes reste verbatim SRD (Eric,
     20/08 : « pour les armes, je n'ai rien fait de différent du SRD » — gardé par `fh-changes` et
     `verbatim-srd`). Chaque déclaration cite l'extrait du record de propriété qu'elle lit. */
  const proprietes = new Map(Object.entries(regleDArme && regleDArme.properties && typeof regleDArme.properties === "object"
    ? regleDArme.properties : {}));
  const porteLaPortee = new Set([...proprietes.values()].flatMap((d) => (d.attack_range && Array.isArray(d.attack_range.on)) ? d.attack_range.on : []));
  /* les armes maîtrisées : la liste typée de la classe, et les catégories qu'un choix de capacité ajoute */
  const armesMaitrisees = Array.isArray(classData.weapon_proficiency_ids) ? new Set(classData.weapon_proficiency_ids) : null;
  const categoriesMaitrisees = new Set(capacites.flatMap(({ effets: e }) =>
    Array.isArray(e && e.weapon_proficiency_categories) ? e.weapon_proficiency_categories : []));
  /* les maîtrises d'arme CHOISIES (`class.weaponMastery[n]`), déjà lues plus haut en traits */
  const armesDeMaitrise = new Set(masteryChoices.filter((entry) => entry.consumed).map((entry) => entry.choice.ref.id));

  /* les aptitudes de la classe acquises à ce niveau, et les colonnes de la table du niveau */
  const aptitudes = Array.isArray(classData.features) ? classData.features : [];
  const aptitudeAcquise = (nom) => aptitudes.find((f) => f && f.name === nom && Number.isInteger(f.level) && f.level <= level) || null;
  const colonneDeTable = (cle) => (levelRow && levelRow.resources ? levelRow.resources[cle] : undefined);
  /* 🥋 MARTIAL ARTS, LU AVANT LES ARMES (lot 385) — « You can roll 1d6 in place of the normal damage of
     your Unarmed Strike or Monk weapons » ; « You can use your Dexterity modifier instead of your
     Strength modifier for the attack and damage rolls of your Unarmed Strikes and Monk weapons ».
     Sa condition, déclarée (`requires`) : ni armure ni bouclier, et rien d'autre que des armes de moine.
     Les armes de moine prennent le dé et la caractéristique quand la déclaration le dit (`weapon_attacks`). */
  const arts = progression && progression.record.data && progression.record.data.martial_arts;
  const aptitudeArts = arts ? aptitudeAcquise(arts.feature) : null;
  const exigeArts = (arts && arts.requires) || {};
  const armeDeMoine = (view) => (Array.isArray(exigeArts.monk_weapons) ? exigeArts.monk_weapons : []).some((m) => {
    const d = view.record.data || {};
    const proprietesDeLArme = Array.isArray(d.property_list) ? d.property_list.map((p) => p && p.key) : [];
    return d.weapon_category === m.category && d.weapon_range === m.range && (!m.property || proprietesDeLArme.includes(m.property));
  });
  const faceArts = aptitudeArts ? colonneDeTable(arts.die_column) : undefined;
  const caracsArts = aptitudeArts && Array.isArray(arts.abilities) ? arts.abilities.filter((k) => ABILITY_KEYS.includes(k)) : [];
  const artsDeclares = Boolean(aptitudeArts) && typeof faceArts === "string" && /^[0-9]{1,3}d[0-9]{1,3}$/.test(faceArts) && caracsArts.length > 0;
  const artsTenus = artsDeclares && !(exigeArts.no_armor && armorPieces.length > 0) && armesEquipees.every(({ view }) => armeDeMoine(view));
  const surLesArmes = artsTenus && arts.weapon_attacks && typeof arts.weapon_attacks === "object" ? arts.weapon_attacks : {};
  const artsSurLesArmes = surLesArmes.die === true || surLesArmes.abilities === true;
  /* « in place of the normal damage » : le dé de Martial Arts quand il vaut MIEUX que celui de l'arme
     (moyenne) — un bâton tenu à deux mains garde son 1d8 tant que le dé de la colonne est 1d6. */
  const moyenneDe = (des) => { const [n, m] = des.split("d").map(Number); return n * (m + 1) / 2; };
  const meilleurDe = (desDeLArme) => (surLesArmes.die === true && moyenneDe(faceArts) > moyenneDe(desDeLArme) ? faceArts : desDeLArme);

  const attaques = [];
  for (const arme of armesEquipees) {
    const data = arme.view.record.data || {};
    const params = { name: arme.name };
    if (!regleDArme) { underived.declare(`actions[${arme.id}]`, "underived.weapon-attack-undeclared", params); continue; }
    /* ⛔ un effet d'objet sur l'arme (+1, un plan, un pouvoir) change le jet et les dégâts, et le
       moteur ne sait pas encore l'appliquer à une attaque : pas un chiffre faux, une déclaration */
    if (arme.magique) { underived.declare(`actions[${arme.id}]`, "underived.magic-weapon-attack", params); continue; }
    const liste = Array.isArray(data.property_list) ? data.property_list.filter((p) => p && typeof p.key === "string") : [];
    if (typeof data.damage_dice !== "string" || !/^[0-9]{1,3}d[0-9]{1,3}$/.test(data.damage_dice) ||
        typeof data.damage_type_key !== "string" || !["melee", "ranged"].includes(data.weapon_range)) {
      underived.declare(`actions[${arme.id}]`, "underived.weapon-record-incomplete", params);
      continue;
    }
    if (armesMaitrisees === null) { underived.declare(`actions[${arme.id}]`, "underived.class-missing-weapon-proficiency-ids", params); continue; }
    const declDe = (champ) => liste.map((p) => proprietes.get(p.key)).find((d) => d && d[champ]);
    /* la caractéristique : corps à corps ou distance, puis « your choice » de Finesse — ⚖️ la fiche
       montre le choix qui donne le meilleur jet (le joueur garde le choix à la table) */
    const choix = declDe("attack_ability_choice");
    const moine = artsSurLesArmes && armeDeMoine(arme.view);
    const candidatesDeLArme = choix && Array.isArray(choix.attack_ability_choice.abilities)
      ? choix.attack_ability_choice.abilities.filter((k) => ABILITY_KEYS.includes(k))
      : [data.weapon_range === "ranged" ? regleDArme.ranged : regleDArme.melee];
    const candidates = moine && surLesArmes.abilities === true ? [...new Set([...candidatesDeLArme, ...caracsArts])] : candidatesDeLArme;
    const ability = candidates.reduce((best, k) => (abilities[k].mod > abilities[best].mod ? k : best), candidates[0]);
    const maitrisee = armesMaitrisees.has(arme.view.id) || categoriesMaitrisees.has(data.weapon_category);
    if (maitrisee && proficiency === null) { underived.declare(`actions[${arme.id}]`, "underived.proficiency-not-derived-attack", params); continue; }
    const mod = abilities[ability].mod;
    const bonus = mod + (maitrisee ? proficiency : 0);
    const type = data.damage_type_key;
    const desDeLArme = moine ? meilleurDe(data.damage_dice) : data.damage_dice;
    const action = { id: arme.id, name: arme.name, economy: "action", category: "attack", ability, bonus,
      damage: [{ dice: signeDes(desDeLArme, mod), type }] };
    /* Versatile : le dé à deux mains est le `detail` typé de la propriété (« 1d8 ») */
    const versatile = liste.find((p) => { const d = proprietes.get(p.key); return d && d.two_handed_damage; });
    if (versatile && typeof versatile.detail === "string" && /^[0-9]{1,3}d[0-9]{1,3}$/.test(versatile.detail)) {
      action.twoHandedDamage = [{ dice: signeDes(moine ? meilleurDe(versatile.detail) : versatile.detail, mod), type }];
    }
    /* la portée : le `detail` de la propriété qui la porte (Thrown, Ammunition), recopié */
    const portee = liste.find((p) => porteLaPortee.has(p.key) && typeof p.detail === "string" && p.detail.trim());
    if (portee) action.range = portee.detail.trim().slice(0, 60);
    action.properties = liste.map((p) => (typeof p.detail === "string" && p.detail.trim() ? `${p.label} (${p.detail})` : p.label))
      .filter((mot) => typeof mot === "string" && mot).map((mot) => mot.slice(0, 60));
    if (armesDeMaitrise.has(arme.view.id) && typeof data.mastery === "string") {
      const def = masteryDefs.find((v) => v.record.name === data.mastery);
      action.mastery = def ? def.record.name : data.mastery;
    }
    action.gearId = arme.id;
    actions.push(action);
    attaques.push({ arme, action, liste, mod, desDeLArme });
  }
  /* Light : « one extra attack as a Bonus Action […] with a different Light weapon », sans le
     modificateur aux dégâts « unless that modifier is negative ». ⭐ Il faut DEUX armes Light
     portées (deux lignes, ou une ligne de deux) : sinon il n'y a pas d'autre arme. */
  const legeres = attaques.filter(({ liste }) => liste.some((p) => { const d = proprietes.get(p.key); return d && d.extra_attack; }));
  const unitesLegeres = legeres.reduce((n, { arme }) => n + (Number.isInteger(arme.quantity) ? arme.quantity : 1), 0);
  if (unitesLegeres >= 2) {
    for (const { arme, action, liste, mod, desDeLArme } of legeres) {
      const decl = liste.map((p) => proprietes.get(p.key)).find((d) => d && d.extra_attack).extra_attack;
      if (!["action", "bonus", "reaction"].includes(decl.economy)) continue;
      const extra = { ...action, id: `${arme.id}:light`, economy: decl.economy,
        damage: [{ dice: signeDes(desDeLArme, decl.damage_modifier === "only_if_negative" ? Math.min(mod, 0) : mod), type: action.damage[0].type }] };
      delete extra.twoHandedDamage;                       // l'attaque en plus se fait d'une main
      actions.push(extra);
    }
  }
  /* l'Unarmed Strike et l'Opportunity Attack : leur glossaire DÉCLARE l'action */
  for (const slug of ["unarmed-strike", "opportunity-attacks"]) {
    const v = glossaire(slug);
    if (!v) continue;                                   // la pile ne porte pas la règle : rien à dire
    const decl = v.record.data && v.record.data.sheet_action;
    const params = { record: v.id, name: v.record.name };
    if (!decl || !["action", "bonus", "reaction"].includes(decl.economy)) {
      underived.declare(`actions[${v.record.slug}]`, "underived.sheet-action-undeclared", params);
      continue;
    }
    const action = { id: v.record.slug, name: v.record.name, economy: decl.economy, category: decl.category };
    if (ABILITY_KEYS.includes(decl.ability)) {
      if (decl.proficient && proficiency === null) { underived.declare(`actions[${v.record.slug}]`, "underived.proficiency-not-derived-attack", params); continue; }
      const mod = abilities[decl.ability].mod;
      action.ability = decl.ability;
      action.bonus = mod + (decl.proficient ? proficiency : 0);
      /* « Bludgeoning damage equal to 1 plus your Strength modifier » — « it’s possible to deal 0
         damage but not negative damage » (p.16) */
      if (decl.damage && Number.isInteger(decl.damage.fixed)) {
        action.damage = [{ dice: String(Math.max(0, decl.damage.fixed + (decl.damage.adds === "ability" ? mod : 0))), type: decl.damage.type }];
      }
    }
    if (typeof decl.extrait === "string") action.text = decl.extrait;
    actions.push(action);
  }

  /* ── LES RESSOURCES ─────────────────────────────────────────────────────────────────────────
     Q1 → a) (ARCHI 35) : les dés de vie sont une ressource comme les autres. Q2 → a) : les
     emplacements restent dans `spellcasting.slots` — un seul endroit PAR GENRE. */
  const des = glossaire("hit-point-dice");
  if (des) {
    const decl = des.record.data && des.record.data.sheet_resource;
    const face = decl ? classData[decl.die] : undefined;
    if (!decl || !Number.isInteger(decl.per_level)) {
      underived.declare(`resources[${des.record.slug}]`, "underived.sheet-resource-undeclared", { record: des.id, name: des.record.name });
    } else if (!Number.isInteger(face)) {
      underived.declare(`resources[${des.record.slug}]`, "underived.class-missing-hit-die", { classId: classView.id, name: des.record.name });
    } else {
      const max = decl.per_level * level;
      resources.push({ id: des.record.slug, name: des.record.name, max, current: max, recharge: decl.recharge, die: `d${face}` });
    }
  }
  /* ══ 🗡️ LOT 384 — UN USAGE, D'OÙ QU'IL VIENNE ═════════════════════════════════════════════════
     Mandat d'ARCHI 35 (30/09), deuxième marche : la prose SRD à économie standard, mise en données.
     UNE forme de déclaration, lue à quatre endroits — la progression de classe (`resource_uses`), l'espèce
     (`trait_uses`), l'option de lignée (`lineage_effects[<id>].uses`), le don (`sheet_uses`, `spell_uses`) :
     · le COMPTE — une colonne de table (lot 383), ou une formule (`max`) : `fixed` (« twice »),
       `proficiency` (« a number of times equal to your Proficiency Bonus »), `ability` + `minimum`
       (« equal to your Charisma modifier (minimum of once) »), `per_class_level` (« five times your
       Paladin level ») ;
     · la RECHARGE, le DÉ (`die_column`), l'ACTION qu'il nourrit — chacun avec son extrait ;
     · ou `awaits` : l'économie hors des trois cases (Q3, reportée au dessin du Companion V2) — l'ACTION
       se DÉCLARE avec cette raison, sans chiffre (ARCHI 35 : « sans chiffre inventé »).
     🧮 LOT 385 (ARCHI 35, point 3 du 384 : « oui, la ressource seule ») : le COMPTE ne dépend pas de
       l'économie. Une source qui attend Q3 et déclare son compte (le souffle, Relentless Endurance,
       Arcane Recovery, la réserve de Giant Ancestry) pose sa RESSOURCE ; seule son action attend.
       Une source sans compte de repos (Savage Attacker, « once per turn ») ne pose rien.
     🧮 LOT 385 (point 4) : une ressource porte le nom et l'identifiant de CE QU'ELLE COMPTE (`counts`,
       un record : l'Heroic Inspiration du glossaire), jamais de sa source — et son plafond vit sur ce
       record (`sheet_counter`). Deux sources du même record font UN compteur.
     🧮 LOT 385 — l'échelle écrite de Fate's Hand (« twice — plus one more use at character levels 5, 9,
       13, and 17 », `base` + `plus_one_at_levels`) : le chapitre des espèces l'écrit À LA PLACE du PB
       dans ces traits — le PB reste une notion de FH (Mechanic § 3) —, et la couche FH déclare son
       propre compte avec SA phrase (ARCHI 35, lot 385 ; phrase corrigée au lot 386).
     ⛔ Jamais un nom de classe, d'espèce, de lignée ou de don testé : la déclaration seule. */
  const ECONOMIES_DE_FICHE = ["action", "bonus", "reaction"];
  const maxDeLaFormule = (f) => {
    if (!f || typeof f !== "object") return undefined;
    if (Number.isInteger(f.fixed)) return f.fixed;
    if (Number.isInteger(f.proficiency)) return proficiency === null ? null : f.proficiency * proficiency;
    if (ABILITY_KEYS.includes(f.ability)) {
      const mod = abilities[f.ability].mod;
      return Number.isInteger(f.minimum) ? Math.max(mod, f.minimum) : mod;
    }
    if (Number.isInteger(f.per_class_level)) return f.per_class_level * level;
    if (Number.isInteger(f.base) && Array.isArray(f.plus_one_at_levels) && f.plus_one_at_levels.every(Number.isInteger)) {
      return f.base + f.plus_one_at_levels.filter((n) => n <= level).length;
    }
    return undefined;
  };
  const DES_DE_DEGATS = /^([0-9]{1,3}d[0-9]{1,3}([+-][0-9]{1,3})?|[0-9]{1,3})$/;
  /** Pose la ressource (si un compte est déclaré) et l'action (si une économie standard l'est).
   *  `max` : `undefined` = pas de compte, `null` = le bonus de maîtrise manque. */
  const poserUsage = ({ id, name, nomAction, max, u, die }) => {
    let resourceId = null;
    if (max !== undefined) {
      if (max === null) { underived.declare(`resources[${id}]`, "underived.proficiency-not-derived-uses", { name }); return; }
      if (!Number.isInteger(max) || max < 0) { underived.declare(`resources[${id}]`, "underived.usage-count-unreadable", { name }); return; }
      const ressource = { id, name, max, current: max, recharge: u.recharge };
      /* Q4 → a) : la recharge partielle (« You regain one expended use when you finish a Short Rest… ») */
      if (Number.isInteger(u.short_regain) && u.short_regain > 0) ressource.shortRegain = u.short_regain;
      if (typeof die === "string") ressource.die = die;
      resources.push(ressource);
      resourceId = id;
    }
    if (u.awaits) {
      underived.declare(`actions[${id}]`, "underived.awaits-economy-q3",
        { name: nomAction || name, question: typeof u.awaits.question === "string" ? u.awaits.question : "Q3" });
      return;
    }
    const a = u.action;
    if (!a || !ECONOMIES_DE_FICHE.includes(a.economy)) return;
    const sort = typeof a.spell === "string" ? reader.maybe("spell", a.spell) : null;
    if (typeof a.spell === "string" && !sort) {
      underived.declare(`actions[${id}]`, "underived.resource-action-spell-missing", { spell: a.spell });
      return;
    }
    const action = { id: sort ? sort.record.slug : id, name: sort ? sort.record.name : (nomAction || name),
      economy: a.economy, category: a.category };
    if (resourceId) action.resourceId = resourceId;
    /* Q5 → a) : le soin — « regain Hit Points equal to 1d10 plus your Fighter level » */
    if (a.category === "healing" && a.healing && typeof a.healing.dice === "string") {
      action.healing = { dice: signeDes(a.healing.dice, a.healing.adds === "class_level" ? level : 0) };
    }
    /* des dégâts déclarés, tels quels (Storm's Thunder : « deal 1d8 Thunder damage ») */
    if (Array.isArray(a.damage) && a.damage.length > 0 && a.damage.every((d) => d && DES_DE_DEGATS.test(d.dice) && typeof d.type === "string")) {
      action.damage = a.damage.map((d) => ({ dice: d.dice, type: d.type }));
    }
    if (typeof a.extrait === "string") action.text = a.extrait;
    actions.push(action);
  };

  /* les usages de la CLASSE : une colonne de table (lot 383), ou une formule (lot 384) */
  const usages = progression && progression.record.data && Array.isArray(progression.record.data.resource_uses)
    ? progression.record.data.resource_uses : [];
  const colonnes = progression && Array.isArray(progression.record.data.resource_columns) ? progression.record.data.resource_columns : [];
  for (const u of usages) {
    const aptitude = aptitudeAcquise(u.feature);
    if (!aptitude) continue;                            // l'aptitude n'est pas encore acquise à ce niveau
    let id; let name; let max;
    if (typeof u.column === "string") {
      const colonne = colonnes.find((c) => c && c.key === u.column);
      max = colonneDeTable(u.column);
      if (!colonne || typeof colonne.label !== "string" || !Number.isInteger(max) || max < 0) {
        underived.declare(`resources[${u.column}]`, "underived.resource-column-missing", { classId: classView.id, column: u.column });
        continue;
      }
      id = u.column; name = colonne.label;
    } else {
      if (typeof u.id !== "string") continue;
      id = u.id; name = aptitude.name;
      max = u.max ? maxDeLaFormule(u.max) : undefined;
      if (u.max && max === undefined) { underived.declare(`resources[${id}]`, "underived.usage-count-unreadable", { name }); continue; }
    }
    /* le dé d'une ressource, lu dans sa colonne (« Bardic Die » : « D6 ») */
    const face = typeof u.die_column === "string" ? colonneDeTable(u.die_column) : undefined;
    const die = typeof face === "string" && /^[dD][0-9]{1,3}$/.test(face) ? face.toLowerCase() : undefined;
    poserUsage({ id, name, nomAction: aptitude.name, max, u, die });
  }

  /* Martial Arts (lue plus haut, avant les armes) : l'Unarmed Strike qu'elle modifie (le dé de la
     colonne, For ou Dex) et celle qu'elle ajoute en action bonus — SI sa condition, déclarée, tient.
     ⛔ Sinon, pas un chiffre faux : une déclaration. */
  if (aptitudeArts) {
    const cible = typeof arts.applies_to === "string" ? reader.maybe("glossary", arts.applies_to) : null;
    const mainsNues = cible ? actions.find((a) => a.id === cible.record.slug) : null;
    if (!mainsNues || !Array.isArray(mainsNues.damage) || !artsDeclares) {
      underived.declare(`actions[${cible ? cible.record.slug : "unarmed-strike"}:bonus]`, "underived.martial-arts-undeclared", { name: aptitudeArts.name });
    } else if (!artsTenus) {
      underived.declare(`actions[${mainsNues.id}:bonus]`, "underived.martial-arts-condition-unmet", { name: aptitudeArts.name });
    } else {
      /* « You can use your Dexterity modifier instead of your Strength modifier » : la fiche montre
         le meilleur des deux (For à égalité), comme Finesse (lot 383) ; « You can roll 1d6 in place of
         the normal damage » : le dé, toujours au-dessus du 1 fixe. */
      const ability = caracsArts.reduce((best, k) => (abilities[k].mod > abilities[best].mod ? k : best), caracsArts[0]);
      const mod = abilities[ability].mod;
      Object.assign(mainsNues, { ability, bonus: mod + proficiency, damage: [{ dice: signeDes(faceArts, mod), type: mainsNues.damage[0].type }] });
      actions.push({ ...mainsNues, id: `${mainsNues.id}:bonus`, economy: "bonus",
        text: typeof arts.extraits === "object" && arts.extraits && typeof arts.extraits.bonus === "string" ? arts.extraits.bonus : mainsNues.text });
    }
  }

  /* les usages de l'ESPÈCE : par TRAIT — un trait que la pile a retiré (Twice-Born retire
     Resourceful à l'Humain FH, `"remove"` de la couche) ne pose rien */
  const traitsDEspece = Array.isArray(speciesData.traits) ? speciesData.traits.filter((t) => t && traitAcquis(t)) : [];
  for (const u of Array.isArray(speciesData.trait_uses) ? speciesData.trait_uses : []) {
    const trait = traitsDEspece.find((t) => t && t.id === u.trait);
    if (!trait || typeof trait.id !== "string") continue;
    /* ce qu'on COMPTE (`counts`) : son id, son nom et son plafond (`sheet_counter`) sont ceux du record
       compté ; la source n'apporte que sa recharge. Un compteur déjà posé par une autre source reste
       UN compteur. */
    if (typeof u.counts === "string") {
      const compte = reader.maybe("glossary", u.counts);
      const plafond = compte && compte.record.data ? compte.record.data.sheet_counter : null;
      const max = plafond ? maxDeLaFormule(plafond.max) : undefined;
      if (max === undefined) {
        underived.declare(`resources[${trait.id}]`, "underived.usage-counter-missing", { record: u.counts });
        continue;
      }
      if (resources.some((r) => r.id === compte.record.slug)) continue;
      poserUsage({ id: compte.record.slug, name: compte.record.name, nomAction: trait.name, max, u });
      continue;
    }
    const max = u.max ? maxDeLaFormule(u.max) : undefined;
    poserUsage({ id: trait.id, name: trait.name, nomAction: trait.name, max, u });
  }

  /* les usages de la LIGNÉE choisie (Forest Gnome, les ascendances du Goliath). Une réserve que le
     trait commun déclare (`count_trait` : « you can use the chosen benefit a number of times… ») est
     UNE réserve, qui porte l'id de ce trait, quelle que soit l'économie du bienfait choisi. */
  const usageDeLignee = optionLignee && effetsLignee && effetsLignee.uses && typeof effetsLignee.uses === "object" ? effetsLignee.uses : null;
  if (usageDeLignee) {
    const id = typeof usageDeLignee.count_trait === "string" ? usageDeLignee.count_trait
      : `${typeof speciesData.lineage_trait === "string" ? speciesData.lineage_trait : "lineage"}:${optionLignee.id}`;
    const sortDeLignee = usageDeLignee.action && typeof usageDeLignee.action.spell === "string" ? reader.maybe("spell", usageDeLignee.action.spell) : null;
    const max = usageDeLignee.max ? maxDeLaFormule(usageDeLignee.max) : undefined;
    poserUsage({ id, name: sortDeLignee ? sortDeLignee.record.name : optionLignee.name, nomAction: optionLignee.name, max, u: usageDeLignee });
  }

  /* les usages des DONS d'origine : ce qu'ils déclarent (`sheet_uses`), et le sort qu'ils font lancer
     une fois sans emplacement (`spell_uses` : Magic Initiate), relié au sort de `spellSources` */
  const sortsParSlug = new Map(reader.all("spell").map((v) => [v.record.slug, v]));
  for (const { racine, view } of donsDOrigine) {
    const d = view.record.data || {};
    for (const u of Array.isArray(d.sheet_uses) ? d.sheet_uses : []) {
      if (typeof u.id !== "string") continue;
      poserUsage({ id: `${racine}:${u.id}`, name: view.record.name, max: u.max ? maxDeLaFormule(u.max) : undefined, u });
    }
    const su = d.spell_uses;
    if (!su || typeof su !== "object") continue;
    const source = (Array.isArray(resolved.spellSources) ? resolved.spellSources : []).find((x) => x && x.id === `${racine}:${view.id}`);
    for (const sp of (source && Array.isArray(source.spells) ? source.spells : []).filter((x) => x && x.level === su.level)) {
      const vue = sortsParSlug.get(sp.id);
      const temps = vue && vue.record.data ? vue.record.data.casting_time : undefined;
      const economie = su.economy_from_casting_time && typeof temps === "string" ? su.economy_from_casting_time[temps] : undefined;
      poserUsage({ id: `${racine}:${sp.id}`, name: sp.name, max: maxDeLaFormule(su.max),
        u: { recharge: su.recharge, action: economie ? { economy: economie, category: "utility", extrait: su.extrait } : null } });
    }
  }
  /* ⚠️ CE QUI RESTE EN PROSE se déclare avec sa vraie raison : ce qu'aucune déclaration ne couvre
     encore (les aptitudes des niveaux suivants, Fate's Hand, les usages de l'équipement — Q8) n'existe
     qu'en phrases, et le moteur ne lit pas les phrases. */
  resolved.actions = actions;
  underived.declare("actions (prose)", "underived.actions-in-prose", {});
  resolved.resources = resources;
  underived.declare("resources (prose)", "underived.resources-in-prose", {});

  /* ── ARTISANAT ─────────────────────────────────────────────────────
     Décision Q4 : les mécaniques nouvelles sont des MODULES MOTEUR activés par
     un drapeau de couche, jamais du contenu de couche. Aucun module
     d'artisanat n'existe au M2 — la collection est vide, et c'est dit. */
  resolved.craft = [];
  underived.declare("craft", "underived.no-craft-module", {});

  /* ── STATISTIQUES DÉRIVÉES DE COUCHE ───────────────────────────────
     REWRITTEN 2026-08-08 (lot 19) — LA PREMIÈRE EST PUBLIÉE. L'ancienne
     déclaration disait « aucun module n'en publie au M2 », et c'était vrai le
     jour où elle a été écrite ; elle est devenue FAUSSE dès qu'un module a été
     injecté, et une déclaration fausse est pire qu'aucune.

     La forme, elle, n'a pas bougé et c'est la décision Q4 : une statistique
     dérivée est produite par un MODULE activé par un DRAPEAU, jamais par le
     pli lui-même. Ce fichier n'en nomme aucun — il lit les drapeaux que la
     pile lève, appelle les modules dont le drapeau y est, et RECOPIE ce qu'ils
     rendent. Les termes qu'un module ne peut pas dériver reviennent dans le
     même carnet que les nôtres, avec leur raison.

     ⚠️ LES CHOIX D'UN MODULE LUI APPARTIENNENT. Ceux dont le chemin est
     enraciné dans son drapeau (`fh.destiny.glory[0]`) lui sont passés ET
     marqués consommés : c'est lui qui les juge, et un chemin qu'il ne sait pas
     lire est un refus qui le nomme — jamais une ligne ignorée (loi §0.5). Un
     drapeau ÉTEINT ne consomme rien : les choix restent alors `unconsumed`, et
     `validate` dit qu'ils ne changent rien à la fiche. */
  const raisedFlags = Array.isArray(flags) ? flags : [];
  const statModules = Array.isArray(modules) ? modules : [];
  const stats = [];
  const servedFlags = new Set();
  let anyModuleActive = false;

  /* Le chemin de lecture tendu aux modules. Avec `id` : la vue aplatie ou
     `null` ; sans : la liste du genre — la différence entre un genre vide et
     un record absent, voir l'en-tête. */
  const moduleRecords = (kind, id) => {
    if (id === undefined) return reader.all(kind).map(flatView);
    const view = reader.maybe(kind, id);
    return view === null || view === undefined ? null : flatView(view);
  };

  /* LES DONS QUE LES CHOIX DÉSIGNENT. Ils ne sont PAS marqués consommés ici :
     ce fichier n'en tire rien pour `resolved` (les traits d'un don sont de la
     prose, déclarée plus haut). Un module qui en lit un le RÉCLAME, et c'est
     à ce moment-là seulement que le choix cesse d'être signalé comme inerte.
     Le `ref` mort, lui, JETTE comme partout ailleurs : `class`, `species`,
     `gear[n]` et les sorts se lisent déjà par `must`. */
  /* Les `ref` du document, NON résolus ici — c'est délibéré et ça a été
     mesuré : résoudre d'avance avec `must` VOLERAIT au module sa distinction
     entre « la couche n'est pas montée » (le genre répond vide → à DÉCLARER)
     et « le record n'existe pas » (un `ref` mort → à REFUSER). Un module lit
     ses PROPRES `ref` par `records(kind, id)`, et c'est cette lecture-là qui
     porte la nuance. La résolution n'a donc lieu que pour ce qu'on TEND au
     module — hors de son namespace — et elle est faite par module, plus bas. */
  const refEntries = picked.order.filter((entry) => entry.choice.ref);
  /* LOT 34 — LES PALIERS DE COMPÉTENCE, RENDUS PAR UN MODULE, APPLIQUÉS ICI.
     Un module peut rendre `skillTiers: {slug: {proficiency, bonusTerm}}` en
     plus de `{stat, underived, consumed}` — la MÊME discipline générique, un
     canal de plus dans le même protocole. `proficiency` est le mot du schéma
     que la ligne doit porter, `bonusTerm` est CE QUE CE PALIER AJOUTE au
     bonus — le module le calcule (il en connaît la règle), ce fichier ne fait
     que l'ADDITIONNER au modificateur de caractéristique, exactement comme il
     additionne déjà `proficiency` pour `resolved.saves`/`resolved.tools`.
     Fusionné dans l'ordre des modules (le dernier qui parle gagne, comme un
     override), puis appliqué à `resolved.skills[]` juste après la boucle :
     c'est ce qui permet à un module FLAG-GATÉ de corriger une collection que
     le pli construit sans lui, sans que ce fichier ait besoin de nommer sa
     mécanique — ni même le VOCABULAIRE de ses paliers — pour le lire (loi
     §0.12, deux gardes littéraux : `tests/build-block.test.mjs` et
     `tests/fh-skill-pool.test.mjs`). */
  const skillTierOverrides = new Map();
  const moduleViolations = [];
  for (const statModule of statModules) {
    if (!statModule || typeof statModule.contribute !== "function" || typeof statModule.flag !== "string") {
      fail("un module de statistique doit déclarer `{flag, contribute}` — un module que la dérivation ne sait " +
        "pas appeler est un refus, pas un module qu'on saute.");
    }
    servedFlags.add(statModule.flag);
    if (!raisedFlags.includes(statModule.flag)) continue;
    anyModuleActive = true;
    const own = picked.order.filter((entry) => statOwnsPath(statModule.flag, entry.choice.path));
    for (const entry of own) entry.consumed = true;
    const outsideRefs = refEntries.filter((entry) => !statOwnsPath(statModule.flag, entry.choice.path));
    const outcome = statModule.contribute({
      proficiency,
      /* AJOUT DU LOT 23, et il n'est pas de confort : `proficiency` NE DIT PAS
         le niveau. Les niveaux 5 à 8 la donnent tous à 3, et une statistique
         qui s'accumule PAR NIVEAU — un pool de points, une ressource de
         progression — vaut des choses différentes aux deux bouts de cette
         tranche. Sans ce champ, un module n'a qu'une issue : écrire une table
         de niveaux EN DUR, exactement ce que `stats[]` existe pour éviter.
         C'est un nombre que le pli a DÉJÀ su lire, comme la maîtrise, et ce
         fichier ne nomme toujours aucune mécanique de couche (§0.12). */
      level,
      records: moduleRecords,
      /* HORS de son namespace : ce qu'il y voit déjà lui arrive par `choices`,
         et le lui tendre deux fois inviterait à le compter deux fois.
         ⚠️ LOT 188 — `maybe`, PAS `must`, ET C'EST MESURÉ : un choix qui
         pointe vers un record d'une couche ÉTEINTE (une langue choisie, puis
         Trainings coupé depuis le Menu) faisait JETER toute la dérivation dès
         qu'UN module tournait — alors que le pli lui-même dégrade sur ce
         même ref (« langueDeTraining », plus haut) et que `validate` le
         NOMME (`choice.ref-missing`). Un ref mort n'est pas un record à
         tendre au module : il n'existe pas pour lui, comme le choix
         n'existerait pas. Le manque reste dit, par `validate`, à sa place. */
      refs: outsideRefs.flatMap((entry) => {
        const view = reader.maybe(entry.choice.ref.kind, entry.choice.ref.id);
        return view ? [Object.assign({ path: entry.choice.path, kind: entry.choice.ref.kind }, flatView(view))] : [];
      }),
      species: speciesView
        ? { id: speciesView.id, name: speciesView.record.name, slug: speciesView.record.slug, data: speciesData }
        : null,
      /* LOT 34, GÉNÉRIQUE : les slugs que le pli a DÉJÀ placés en maîtrise
         pleine (arrière-plan, classe, espèce — voir § « COMPÉTENCES »
         au-dessus). Un module qui gère une grille de paliers en a besoin
         pour savoir OÙ poser un plancher ; ce fichier ne dit toujours pas
         CE QUE le plancher vaut. */
      imposedSkillSlugs: imposedSkillSlugs.slice(),
      /* LOT 171, GÉNÉRIQUE : les paliers que le pli a DÉJÀ posés par une
         bourse captive (classe, espèce). Un module qui gère une grille de
         paliers en fait des planchers et les compte ; ce fichier ne dit
         toujours pas ce qu'un palier VAUT ni combien on en tolère. */
      placedSkillTiers: Object.fromEntries(budgetTier),
      choices: own.map((entry) => ({
        path: entry.choice.path,
        /* Le chemin PRIVÉ DE SON PRÉFIXE. Le point de séparation est retiré
           quand il y en a un, et pas autrement : `fh.destiny[0]` est dans le
           namespace lui aussi, et lui couper un caractère de trop donnerait au
           module un `tail` tronqué à refuser pour la mauvaise raison. */
        tail: entry.choice.path.slice(statModule.flag.length).replace(/^\./, ""),
        value: entry.choice.value,
        ref: entry.choice.ref,
        label: entry.choice.label
      }))
    });
    if (outcome && outcome.stat) stats.push(outcome.stat);
    if (outcome && Array.isArray(outcome.underived)) {
      /* Le module a DÉJÀ lié son propre `toString` (sa propre table, dans
         `src/modules/fh/labels.mjs`) au moment où il a construit `entry` —
         on le TRANSMET, on ne le RECONSTRUIT pas (voir le commentaire de
         `Underived.declare`, plus haut). */
      for (const entry of outcome.underived) underived.declare(entry.field, entry.key, entry.params, () => entry.toString());
    }
    if (outcome && outcome.skillTiers && typeof outcome.skillTiers === "object") {
      for (const [slug, entry] of Object.entries(outcome.skillTiers)) {
        if (entry && typeof entry.proficiency === "string" && Number.isInteger(entry.bonusTerm)) {
          skillTierOverrides.set(slug, entry);
        }
      }
    }
    /* CANAL GÉNÉRIQUE DE PLUS (lot 36) : un module peut rendre `traits`,
       une liste d'entrées à AJOUTER à `resolved.traits[]` — même
       discipline que `skillTiers` : ce fichier ne connaît ni la mécanique
       ni le vocabulaire qui les a produites (§0.12), il recopie une forme
       que le schéma gouverne, pas lui. `resolved.traits` existe déjà (les
       traits d'espèce, plus haut) : ceci s'y AJOUTE, ça ne le remplace pas. */
    if (outcome && Array.isArray(outcome.traits)) {
      for (const entry of outcome.traits) {
        if (entry && typeof entry.id === "string" && typeof entry.name === "string") {
          resolved.traits.push(entry);
        }
      }
    }
    /* CANAL GÉNÉRIQUE DE PLUS (lot 34) : un module peut rendre `violations`,
       une liste de `{key, params, path?}` (lot 27) — un choix de joueur que
       ce module a jugé illégal SANS jeter (loi §0.5, même discipline que le
       reste de `derive`). Recopié tel quel : ce fichier ne nomme jamais la
       mécanique qui l'a produit. */
    if (outcome && Array.isArray(outcome.violations)) {
      moduleViolations.push(...outcome.violations);
    }
    /* CE QUE LE MODULE A RÉCLAMÉ HORS DE SON NAMESPACE — et le garde qui
       l'empêche d'en réclamer plus. Sans lui, un module pourrait faire taire
       n'importe quel choix du document en le nommant. */
    if (outcome && outcome.consumed !== undefined) {
      if (!Array.isArray(outcome.consumed)) {
        fail(`le module « ${statModule.flag} » rend un \`consumed\` qui n'est pas une liste de chemins.`);
      }
      for (const path of outcome.consumed) {
        const claimed = outsideRefs.find((entry) => entry.choice.path === path);
        if (!claimed) {
          fail(`le module « ${statModule.flag} » déclare avoir lu le choix « ${path} », que la dérivation ne lui a ` +
            "pas tendu. Un module ne réclame que ce qu'il a reçu : sinon il pourrait faire passer pour lu " +
            "n'importe quel choix du document, et `validate` cesserait de dire qu'il ne change rien à la fiche.");
        }
        claimed.consumed = true;
      }
    }
  }
  resolved.stats = stats;

  /* LOT 34 — LA CORRECTION DES PALIERS, APPLIQUÉE APRÈS COUP. `resolved.skills`
     a déjà été construit (§ « COMPÉTENCES », en SRD générique — maîtrisé ou
     pas). Un module actif peut avoir rendu `skillTiers` : on corrige alors
     `proficiency` ET `bonus` des lignes visées — le `bonusTerm` est déjà
     calculé par le module, ce fichier ne fait que l'ADDITIONNER au
     modificateur de caractéristique. Une entrée dont le module ne parle pas
     garde exactement ce que le pli lui avait donné. */
  const skillTierMatched = new Set();
  if (skillTierOverrides.size > 0 && Array.isArray(resolved.skills)) {
    resolved.skills = resolved.skills.map((skill) => {
      const override = skillTierOverrides.get(skill.id);
      if (!override) return skill;
      skillTierMatched.add(skill.id);
      if (proficiency === null) return skill;
      return {
        ...skill,
        proficiency: override.proficiency,
        bonus: abilities[skill.ability].mod + override.bonusTerm
      };
    });
  }

  /* LOT 35 — LE MÊME CANAL, ÉTENDU AUX OUTILS. Un slug que `skillTierOverrides`
     porte et qu'AUCUNE compétence ne réclame est un outil acheté au pool —
     `derive.mjs` ne nomme toujours aucune mécanique FH (§0.12) : il cherche le
     slug dans `resolved.skills[]` PUIS dans `resolved.tools[]`, une recherche
     générique dans deux collections du contrat, pas une règle de couche. `tool`
     est un genre du schéma comme `class` ou `background` (contrat `layers`,
     déjà lu par ce fichier pour l'arrière-plan) — le lire ici n'ouvre aucune
     brèche à §0.12.

     ⛔ `resolved.tools[]` NE PUBLIE QUE LES OUTILS POSSÉDÉS OU DÉPENSÉS, jamais
     les 36 du catalogue (commande §4b). Un slug déjà présent (l'outil
     d'arrière-plan, avant ce lot) est CORRIGÉ en place ; un slug absent des
     deux collections est un outil neuf, et son nom/sa caractéristique se
     LISENT dans le catalogue `tool` — exactement comme ce fichier le fait déjà
     pour l'outil d'arrière-plan, quelques lignes plus haut. */
  if (skillTierOverrides.size > 0 && proficiency !== null && Array.isArray(resolved.tools)) {
    for (const [slug, override] of skillTierOverrides) {
      if (skillTierMatched.has(slug)) continue;
      const existingIndex = tools.findIndex((tool) => tool.id === slug);
      if (existingIndex !== -1) {
        const existing = tools[existingIndex];
        tools[existingIndex] = {
          ...existing,
          proficiency: override.proficiency,
          bonus: abilities[existing.ability].mod + override.bonusTerm
        };
        continue;
      }
      const view = reader.all("tool").find((candidate) => (candidate.record.slug || candidate.id) === slug);
      if (!view) continue; // le module a déjà refusé un slug hors catalogue (skill-spend.option-unavailable)
      const abilityKey = view.record.data && view.record.data.ability_key;
      if (!assertAbilityKey(abilityKey, view.id, "data.ability_key")) {
        underived.declare(`tools[${slug}]`, "underived.tool-missing-ability-key-pool", {});
        continue;
      }
      tools.push({
        id: view.record.slug || view.id,
        name: view.record.name,
        ability: abilityKey,
        bonus: abilities[abilityKey].mod + override.bonusTerm,
        proficiency: override.proficiency
      });
    }
  }

  /* ── LOT 289 — LES EFFETS SUR LES COMPÉTENCES ET LES OUTILS, APRÈS LES PALIERS ──
     🔴 PAS PLUS HAUT : la correction des paliers (juste au-dessus) RECALCULE le bonus
     d'une compétence depuis `mod` + le terme du module — un +5 posé avant aurait été
     effacé EN SILENCE. `check.all` (« a +1 bonus to ability checks ») touche toutes les
     compétences et tous les outils : un jet de compétence ou d'outil EST un jet de carac. */
  if (Array.isArray(resolved.skills)) {
    resolved.skills = resolved.skills.map((skill) => {
      const chemin = `resolved.skills[${skill.id}].bonus`;
      const bonus = effets.appliquer("check.all", chemin, effets.appliquer(`skill.${skill.id}`, chemin, skill.bonus));
      return bonus === skill.bonus ? skill : { ...skill, bonus };
    });
  }
  /* ══ LOT 372 — LE BONUS D'UNE OPTION AUX JETS D'UNE COMPÉTENCE ══════════════════════
     Thaumaturge : « a bonus to your Intelligence (Arcana or Religion) checks. The bonus
     equals your Wisdom modifier (minimum of +1) » — l'option le DÉCLARE (`check_bonus` :
     les compétences, la caractéristique, le plancher). ⭐ APRÈS les paliers, comme les
     effets d'objets juste au-dessus (un bonus posé avant serait effacé en silence), et
     NOTÉ dans la provenance : la fiche écrit « +N Divine Order: Thaumaturge » sous le chiffre. */
  if (Array.isArray(resolved.skills)) {
    for (const { nom, effets: e } of capacites) {
      const cb = e && e.check_bonus;
      if (!cb || !Array.isArray(cb.skills) || !abilities[cb.ability]) continue;
      const valeur = Math.max(Number.isInteger(cb.minimum) ? cb.minimum : abilities[cb.ability].mod, abilities[cb.ability].mod);
      for (const recordId of cb.skills) {
        const skill = skills.byId.get(recordId);
        const i = skill ? resolved.skills.findIndex((s) => s.id === skill.id) : -1;
        if (i < 0) continue;
        const avant = resolved.skills[i].bonus;
        effets.noter({ valeur, public: { object: nom, item: nom, target: `skill.${skill.id}`, mode: "bonus", condition: "always" } },
          `resolved.skills[${skill.id}].bonus`, avant, avant + valeur);
        resolved.skills[i] = { ...resolved.skills[i], bonus: avant + valeur };
      }
    }
  }
  /* ══ 🧾 LOT 379 — LES SCORES DE FICHE : L'INITIATIVE ET LA PERCEPTION PASSIVE ══════════════════════
     ⭐ LE NOM ET LA FORMULE VIENNENT DE LA PILE. Le glossaire SRD NOMME les deux scores
     (`srd:glossary:en:initiative`, `…:passive-perception`) — loi §0.13, aucun nom écrit ici —, et
     `srfh-mecaniques-en` DÉCLARE leur formule sur ce record (`data.sheet_score`), extrait du texte à
     l'appui : *« Your Initiative score equals 10 plus your Dexterity modifier »* · *« A creature’s
     Passive Perception equals 10 plus the creature’s Wisdom (Perception) check bonus »*. Le don Alert
     déclare son bonus (`data.initiative_bonus` : *« you can add your Proficiency Bonus to the roll »*).
     ⭐ UNE PILE QUI ÉTEINT LE RECORD N'A RIEN À CALCULER NI À DÉCLARER : Fate's Hand éteint la
     Perception passive (`fh-skills-en`, Rules Glossary : « Nowhere »). ⛔ Jamais un test sur le nom
     de la pile. ⭐ APRÈS les paliers, les effets d'objets et les `check_bonus` : le bonus lu est le
     bonus final de la compétence. */
  const scoreDe = (id) => {
    const view = reader.maybe("glossary", id);
    if (!view) return { absent: true };
    const decl = view.record.data && view.record.data.sheet_score;
    return { name: view.record.name, decl: decl && typeof decl === "object" ? decl : null };
  };
  const initiative = scoreDe("srd:glossary:en:initiative");
  if (!initiative.absent) {
    /* ⭐ Chaque déclaration porte le NOM du record : la fiche nomme sa ligne « not derived yet » par la
       pile, jamais par un mot écrit dans l'écran. */
    const nom = { name: initiative.name };
    const cle = initiative.decl && initiative.decl.ability;
    if (!initiative.decl || !cle) {
      underived.declare("initiative", "underived.sheet-score-undeclared", { record: "srd:glossary:en:initiative", ...nom });
    } else if (!abilities[cle]) {
      underived.declare("initiative", "underived.sheet-score-ability-missing", { ability: cle, ...nom });
    } else {
      const parts = [{ name: cle.toUpperCase(), value: abilities[cle].mod }];
      /* le bonus d'un don (Alert) : ⛔ jamais son nom, sa DÉCLARATION — et la maîtrise doit être connue.
         ⛔ Jamais un chiffre à moitié : sans la maîtrise, l'Initiative n'est pas écrite du tout. */
      const dons = donsDOrigine.filter(({ view }) => {
        const ib = view.record.data && view.record.data.initiative_bonus;
        return ib && ib.add === "proficiency";
      });
      if (dons.length > 0 && proficiency === null) {
        underived.declare("initiative", "underived.proficiency-not-derived-initiative", nom);
      } else {
        for (const { view } of dons) parts.push({ name: view.record.name, value: proficiency });
        const bonus = parts.reduce((somme, p) => somme + p.value, 0);
        /* ⚖️ « Your Initiative score equals 10 plus your Dexterity modifier » : le SCORE suit la lettre
           (10 + le modificateur, sans Alert, qui s'ajoute « to the roll ») ; le BONUS est le jet. */
        resolved.initiative = { name: initiative.name, bonus, score: 10 + abilities[cle].mod, parts };
      }
    }
  }
  const passive = scoreDe("srd:glossary:en:passive-perception");
  if (!passive.absent) {
    const nom = { name: passive.name };
    const decl = passive.decl;
    const entree = decl && typeof decl.skill === "string" ? skills.byId.get(decl.skill) : null;
    const skill = entree && Array.isArray(resolved.skills) ? resolved.skills.find((s) => s.id === entree.id) : null;
    if (!decl || !Number.isInteger(decl.base) || typeof decl.skill !== "string") {
      underived.declare("senses[perception-passive]", "underived.sheet-score-undeclared",
        { record: "srd:glossary:en:passive-perception", ...nom });
    } else if (!skill || !Number.isInteger(skill.bonus)) {
      underived.declare("senses[perception-passive]", "underived.passive-perception-skill-missing", { skill: decl.skill, ...nom });
    } else {
      resolved.senses = [...(resolved.senses || []), { id: "perception-passive", name: passive.name, value: decl.base + skill.bonus }];
    }
  }

  for (let i = 0; i < tools.length; i += 1) {
    const bonus = effets.appliquer("check.all", `resolved.tools[${tools[i].id}].bonus`, tools[i].bonus);
    if (bonus !== tools[i].bonus) tools[i] = { ...tools[i], bonus };
  }

  /* ⚖️ LOT 298 — AUCUN OUTIL N'EST UNE RÉPONSE, PAS UNE DÉRIVATION MANQUÉE. Eric, 26/09, à la
     question « un personnage sans outil voit “Tools : not derived yet” — afficher “None” ? » :
     « oui none ». Les outils ont été dérivés, la liste est vide : ⛔ plus de déclaration
     `underived.no-tool-granted` (elle faisait dire « pas encore » à une fiche complète). Un
     `underived` posé plus haut pour une VRAIE raison reste, lui. */

  /* La collection est vide et AUCUN module n'a tourné : c'est le cas du
     personnage SRD pur, et la liste vide doit se déclarer comme les autres
     (règle de refus n°2). Un module qui a tourné sans rien publier, lui, a
     déjà dit pourquoi sous son propre nom — le redire ici serait un doublon.

     ⚠️ LA RAISON NOMME LES DEUX LISTES, et ce n'est pas de la décoration :
     « aucune statistique » a deux causes opposées — la pile ne lève rien, ou
     elle lève un drapeau que personne n'a injecté. Sans les deux listes, un
     personnage FH monté sans son module rendrait exactement le même carnet
     qu'un personnage SRD pur, et l'oubli serait invisible. */
  if (stats.length === 0 && !anyModuleActive) {
    const served = [...servedFlags].sort();
    underived.declare("stats", "underived.no-active-stat-module",
      { raisedFlags: raisedFlags.join(", "), servedFlags: served.join(", ") });
  }

  /* ── NOTES ─────────────────────────────────────────────────────────
     ⚠️ MESURE DU LOT 9. On aurait pu les faire entrer par des choix — sauf que
     `$defs/build.choices.items.value` plafonne une valeur de choix à 200
     caractères, et qu'une note de personnage en fait couramment plusieurs
     centaines. Les notes appartiennent donc à un verbe d'édition de la fiche
     (l'override, ou un verbe du bloc `doc`), pas à la dérivation. */
  resolved.notes = [];
  underived.declare("notes", "underived.notes-not-derivable", {});

  /* ── CLASSE D'ARMURE, une fois l'équipement connu ──────────────────
     Sans armure : 10 + Dex. Avec : `ac_base` + Dex plafonné par `ac_dex_cap`,
     plus les `ac_bonus` (le bouclier — arbitrage B4 : « +2 » est un
     modificateur, pas une base). */
  const acBases = [];
  let acBonus = 0;                 // les boucliers (`ac_bonus`)
  let bouclier = false;
  const plusDesLignes = [];        // le +N d'une armure craftée (lot 265)
  let acRefusedArmorId = null;
  for (const piece of armorPieces) {
    const data = piece.view.record.data || {};
    if (piece.plus) plusDesLignes.push(piece);
    const hasBase = Number.isInteger(data.ac_base);
    const hasBonus = Number.isInteger(data.ac_bonus);
    if (!hasBase && !hasBonus) {
      acRefusedArmorId = piece.view.id;
      break;
    }
    if (hasBase) acBases.push({ base: data.ac_base, cap: data.ac_dex_cap });
    if (hasBonus) { acBonus += data.ac_bonus; bouclier = true; }
  }
  if (acRefusedArmorId) {
    underived.declare("ac", "underived.armor-missing-ac-fields", { armorId: acRefusedArmorId });
  } else if (acBases.length > 1) {
    underived.declare("ac", "underived.ac-ambiguous-multiple-armor", {});
  } else {
    const sansArmure = acBases.length === 0;
    let ac;
    if (sansArmure) ac = 10 + abilities.dex.mod + acBonus;
    else {
      const { base, cap } = acBases[0];
      const dex = cap === null || cap === undefined ? abilities.dex.mod : Math.min(abilities.dex.mod, cap);
      ac = base + dex + acBonus;
    }
    /* ⭐ LOT 289 — ② UN ÉTAT QUE LE MOTEUR VOIT : « If you aren't wearing armor, your base
       Armor Class is 15 plus your Dexterity modifier » (Robe of the Archmagi). Une BASE, pas
       un bonus : elle remplace le 10, bouclier compris. Armure portée → à part. */
    for (const a of effets.effets("ac").filter((x) => x.etat === "no-armor")) {
      if (!sansArmure) { effets.ecarter(a, "state-unmet"); continue; }
      const apres = Math.max(ac, a.valeur + (a.plusDex ? abilities.dex.mod : 0) + acBonus);
      effets.noter(a, "resolved.ac", ac, apres);
      ac = apres;
    }
    /* ⚖️ « You have a bonus to Armor Class while wearing this armor » — le +N d'une armure
       craftée (lot 265), lu sur la LIGNE. ⭐ Il entre dans `applied` comme tout effet :
       chaque chiffre de la CA se retrouve depuis la provenance. */
    for (const piece of plusDesLignes) {
      const apres = ac + piece.plus;
      effets.noter({ valeur: piece.plus, public: { line: piece.index, object: piece.nom,
        item: piece.plan || piece.view.record.name, target: "ac", mode: "bonus", condition: "porte",
        variant: `+${piece.plus}` } }, "resolved.ac", ac, apres);
      ac = apres;
    }
    /* ⚖️ LOT 372 — LE BONUS DE CA D'UN CHOIX DE CAPACITÉ (Defense : « While you're wearing
       Light, Medium, or Heavy armor, you gain a +1 bonus to Armor Class »), DÉCLARÉ sur le don
       (`armor_class_bonus` : la valeur, et la condition). Sans armure, il dort. */
    /* 🛠️ Une ESPÈCE peut le déclarer aussi (le Forgelier : +1, avec ou sans armure), au même champ. */
    for (const { nom, effets: e } of [...capacites, ...(speciesView ? [{ nom: speciesView.record.name, effets: speciesData }] : [])]) {
      const b = e && e.armor_class_bonus;
      if (!b || !Number.isInteger(b.value)) continue;
      const condition = typeof b.condition === "string" ? b.condition : "always";
      if (condition === "armor-worn" ? sansArmure : condition !== "always") continue;
      effets.noter({ valeur: b.value, public: { object: nom, item: nom, target: "ac", mode: "bonus", condition } },
        "resolved.ac", ac, ac + b.value);
      ac += b.value;
    }
    /* ② « if you are wearing no armor and using no Shield » (Bracers of Defense). */
    for (const a of effets.effets("ac").filter((x) => x.etat === "no-armor-no-shield")) {
      if (!sansArmure || bouclier) effets.ecarter(a, "state-unmet");
    }
    resolved.ac = effets.appliquer("ac", "resolved.ac", ac, (a) => a.etat !== "no-armor");
  }

  /* Remise dans l'ordre du schéma : un document se relit à l'œil. */
  const ordered = {};
  const ordre = ["derivation", "identity", "abilities", "proficiency", "ac", "vitals", "speeds", "senses", "initiative",
    "languages", "saves", "skills", "tools", "training", "actions", "spellcasting", "spellSources", "resources", "traits", "gear",
    "currency", "craft", "stats", "notes"];
  for (const key of ordre) {
    if (Object.hasOwn(resolved, key)) ordered[key] = resolved[key];
  }
  /* 🧾 LOT 379 — ⛔ UNE LISTE PAR NOM NE DIT PAS QU'ELLE EST INCOMPLÈTE. Cette liste jetait EN SILENCE
     toute rubrique qu'elle ne nommait pas : `initiative`, calculée, disparaissait ici sans un mot. Elle
     est inversée : une rubrique écrite plus haut et absente de l'ordre JETTE, elle ne se perd plus. */
  const perdues = Object.keys(resolved).filter((key) => !ordre.includes(key));
  if (perdues.length > 0) fail(`la rubrique ${perdues.map((k) => `« ${k} »`).join(", ")} est dérivée mais absente de l'ordre du schéma : elle serait perdue en silence.`);
  /* ⭐ LOT 289 — LA PROVENANCE DES CHIFFRES, EN DERNIER : elle ne se lit qu'une fois
     tous les chiffres nés. Toujours présente — trois listes vides pour un personnage
     sans objet magique, et ce n'est pas un manque (rien n'est à déclarer). */
  ordered.effects = effets.sortie();

  return {
    resolved: ordered,
    underived: underived.list(),
    /* ⭐ DEUX SORTIES LÀ OÙ IL N'Y EN AVAIT QU'UNE — voir `SOUVENIRS_DECLARES`.
       `unconsumed` ne porte plus QUE des orphelins : des choix qui devraient
       avoir un effet et n'en ont pas. C'est ce qui lui rend son pouvoir d'accuser. */
    unconsumed: picked.order.filter((entry) => !entry.consumed)
      .map((entry) => entry.choice.path).filter((chemin) => !souvenirDe(chemin)),
    memos: picked.order.filter((entry) => !entry.consumed)
      .map((entry) => entry.choice.path).filter((chemin) => souvenirDe(chemin))
      .map((chemin) => ({ path: chemin, raison: SOUVENIRS_DECLARES.get(souvenirDe(chemin)) })),
    /* Ce que la dérivation a LU dans les déclarations de choix — `validate` en
       a besoin pour dire « tu devais en choisir 2, tu en as choisi 1 ». */
    grants: { chosenBy, declarations: Object.fromEntries(GRANT_ROOTS.map((root) => [root, declarations[root].data])) },
    /* LOT 34 — CE QU'UN MODULE A JUGÉ ILLÉGAL, SANS JETER. Recopié tel quel
       depuis `outcome.violations` (canal générique).
       ⭐ LOT 289 — et ce que le PLI juge illégal sans jeter : plus de trois objets
       harmonisés (`gear.attunement-over-cap`). Vide quand personne n'en a rendu. */
    violations: [...moduleViolations, ...violationsDuPli]
  };
}
