/* ══ LE MÉCANISME COMMUN DES LIBELLÉS ═════════════════════════════════
   Une règle rend un identifiant et ses données ; une frontière d'affichage
   applique le paquet de mots. Ce fichier ne porte aucun bloc : il permet à
   `play`, `build` et l'adaptateur MCP de réutiliser la même loi sans créer
   une dépendance de compilation entre leurs blocs. */

export function createLabels(...packs) {
  const table = Object.assign({}, ...packs);
  function t(id, data) {
    const entry = table[id];
    if (entry === undefined) {
      throw new Error('fhpc/labels: no label for "' + id + '" — the engine names ids, a pack must carry the words');
    }
    return typeof entry === "function" ? entry(data || {}) : entry;
  }
  t.has = (id) => table[id] !== undefined;
  t.ids = () => Object.keys(table).sort();
  return t;
}

/* Les phrases de `build.validate`, déplacées ici VERBATIM. Le MCP rend ces
   phrases à un lecteur humain ; `structuredContent` garde simultanément la
   clef, les paramètres et le chemin du refus. */
export const FR_BUILD = {
  "document.invariant-violated": (d) => d.message,
  "choice.query-threw": (d) => `choix « ${d.path} » : ${d.message}`,
  "choice.ref-missing": (d) => `choix « ${d.path} » : la pile ne porte aucun ${d.kind} « ${d.id} ».`,
  "derive.threw": (d) => d.message,
  "skill-grant.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} compétence(s) et les choix en désignent ` +
    `${d.actual} (${d.answers}).`,
  /* LOT 72 — la clef SŒUR pour les sorts : `skill-grant.count-mismatch` dit
     « compétence(s) », et un verrou qui nomme mal ce qu'il compte est un
     mensonge de mot. Même forme, même params, l'objet change. */
  "spell-grant.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} sort(s) et les choix en désignent ` +
    `${d.actual} (${d.answers}).`,
  /* 2026-08-20 — la TROISIÈME sœur : `skill-grant` compte des compétences,
     `spell-grant` des sorts, celle-ci des armes. Une clef qui nomme mal ce
     qu'elle compte est un mensonge de mot, et le joueur le lit. */
  "weapon-grant.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} maîtrise(s) d'arme et les choix ` +
    `en désignent ${d.actual} (${d.answers}).`,
  /* 2026-08-20 — la QUATRIÈME sœur : compétences, sorts, armes, et maintenant
     les langues de l'Héritage. Chacune compte SON objet. */
  "language-grant.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} langue(s) et les choix ` +
    `en désignent ${d.actual} (${d.answers}).`,
  /* LOT 360 — la CINQUIÈME sœur : un choix de CAPACITÉ de classe (Divine Order,
     Primal Order, Fighting Style), déclaré par `data[feature_choices]`. Il ne
     compte ni des compétences ni des sorts : il compte des options. */
  "feature-choice.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} option(s) de capacité et les choix ` +
    `en désignent ${d.actual} (${d.answers}).`,
  /* LOT 364 — la sixième : les maîtrises qu'un DON fait choisir (Skilled, « three skills or
     tools of your choice »), compétences et outils mêlés. */
  "feat-proficiency.count-mismatch": (d) => `« ${d.root} » fait choisir ${d.declared} maîtrise(s) et les choix ` +
    `en désignent ${d.actual} (${d.answers}).`,
  "background.ability-key-invalid": (d) => `l'arrière-plan « ${d.backgroundId} » porte \`ability_keys\` = ${d.key}, ` +
    `qui n'est pas une clef de caractéristique (${d.abilityKeys}).`,
  "background.boost-disallowed": (d) => `le choix « ${d.path} » augmente une caractéristique que l'arrière-plan ` +
    `« ${d.backgroundId} » ne nomme pas (il nomme : ${d.abilityKeys}).`,
  /* ── LOT 43 — L'INHERITANCE : LES BONUS DE CARACS, ENFIN GARDÉS ──────
     `background.feat-mismatch` a disparu avec `background.feat` (aucun
     consommateur ne lisait ce chemin) — voir `contracts/build.md` §1b. */
  "background.boost-cap-exceeded": (d) => `le choix « ${d.path} » pose ${d.value} point(s) sur une seule ` +
    `caractéristique — le plafond est de ${d.cap} points par caractéristique.`,
  /* LOT 74 — la borne de création des scores de base (Eric, 2026-08-15) :
     elle juge le CHOIX, jamais le score résolu — un 18 boosté à 20 est légal. */
  "abilities.score-out-of-creation-range": (d) => `le choix « ${d.path} » pose ${d.value} — à la création, ` +
    `un score de base se choisit entre ${d.min} et ${d.max}.`,
  "background.boost-total-mismatch": (d) => `l'arrière-plan « ${d.backgroundId} » répartit ${d.total} point(s) ` +
    `de caractéristique au total, et il en faut exactement ${d.expected} (+2/+1 ou +1/+1/+1).`,
  "decision.kind-mismatch": (d) => `la décision « ${d.path} » attend un record de genre ${d.expectedKind}, ` +
    `pas ${d.actualKind}.`,
  "decision.option-unavailable": (d) => `la décision « ${d.path} » porte l'option « ${d.selected} », ` +
    `absente des options disponibles (${d.options}).`,
  "stat.entry-not-stat": (d) => `resolved.stats : une entrée n'est pas une statistique (${d.stat}).`,
  "stat.breakdown-missing": (d) => `resolved.stats[${d.anchor}] : aucun détail — le schéma en exige au moins un terme, ` +
    "et une statistique sans détail est exactement l'objet que cette collection existe pour remplacer.",
  "stat.term-not-integer": (d) => `resolved.stats[${d.anchor}] : le terme ${d.term} ne porte pas de valeur entière — ` +
    "un terme qui ne s'additionne pas rend le total indémontrable.",
  "stat.value-not-integer": (d) => `resolved.stats[${d.anchor}] : \`value\` vaut ${d.value} et le détail somme ` +
    `à ${d.sum} — une statistique dérivée est un entier.`,
  "stat.value-mismatch": (d) => `resolved.stats[${d.anchor}] : \`value\` vaut ${d.value}, et son détail somme à ${d.sum} ` +
    `(${d.terms}). Le schéma le dit et ne sait pas l'additionner : ` +
    "un total que son propre détail contredit est un chiffre faux qui a l'air juste.",

  /* ── LOT 34 — LA GRILLE À QUATRE PALIERS ──────────────────────────── */
  "skill-budget.option-unavailable": (d) => `le choix « ${d.path} » porte la compétence « ${d.selected} », absente ` +
    `du budget captif (${d.options}).`,
  "skill-budget.tier-invalid": (d) => `le choix « ${d.path} » porte le palier « ${d.value} », et un budget captif ` +
    "ne dépense qu'à ½ ou Plein.",
  "skill-budget.overspent": (d) => `le budget captif « ${d.path} » dépense ${d.spent} point(s) pour ${d.points} ` +
    "accordé(s) — la répartition dépasse le budget.",
  "skill-spend.option-unavailable": (d) => `le choix « ${d.path} » désigne la compétence « ${d.selected} », que la ` +
    "pile ne porte pas.",
  "skill-spend.tier-invalid": (d) => `le choix « ${d.path} » porte le palier « ${d.value} », qui n'est ni ½, ni ` +
    "Plein, ni le palier le plus haut.",
  "skill-spend.below-floor": (d) => `le choix « ${d.path} » demande le palier « ${d.value} », sous le plancher ` +
    `« ${d.floor} » déjà imposé — un palier imposé se MONTE, il ne descend pas.`,
  "skill-spend.tier-locked": (d) => `le choix « ${d.path} » achète le palier le plus haut sur « ${d.skillId} » au ` +
    `niveau ${d.level}, alors que la classe ne l'autorise qu'à partir du niveau ${d.unlockLevel}.`,
  /* ── LOT 169 — LE PLAFOND DU NIVEAU 1, ET LES DEUX TERMES DU TRAIT ── */
  "skill-spend.expertise-capped": (d) => `le choix « ${d.path} » achète le palier le plus haut sur ` +
    `« ${d.skillId} », alors que le personnage en porte déjà ${d.max} — le maximum toléré jusqu'au niveau ` +
    `${d.throughLevel}, et il est à ${d.level}. Le verrou de niveau est ouvert ; c'est le COMPTE qui ferme.`,
  "skill-trait.value-invalid": (d) => `le choix « ${d.path} » porte la valeur « ${d.value} », qui n'est ni vrai ` +
    "ni faux — un trait est porté ou il ne l'est pas, il n'a pas de degré.",
  "skill-trait.unknown": (d) => `le choix « ${d.path} » déclare le trait « ${d.selected} », qu'aucun grant de la ` +
    `pile ne chiffre (connus : ${d.options || "aucun"}). Un trait que la couche ne connaît pas n'accorde rien, ` +
    "et le taire coûterait au joueur tout ce que ce trait devait lui donner.",

  /* ── LOT 36 — LES TRAININGS, LA TROISIÈME DÉPENSE DU POOL ─────────── */
  "skill-train.option-unavailable": (d) => `le choix « ${d.path} » désigne le training « ${d.selected} », que la ` +
    "pile ne porte pas.",
  "skill-train.value-invalid": (d) => `le choix « ${d.path} » porte la valeur « ${d.value} », qui n'est ni vrai ni ` +
    "faux — un training n'a pas de palier, sa seule valeur possible est un booléen.",
  "skill-train.level-locked": (d) => `le choix « ${d.path} » achète le training « ${d.trainingId} » au niveau ` +
    `${d.level}, alors qu'il ne s'acquiert qu'à partir du niveau ${d.unlockLevel}.`,

  /* ── LOT 37 — LES DEUX GARDES DU POOL ─────────────────────────────── */
  /* ── LOT 289 — LE PLAFOND D'HARMONISATION DU SRD ───────────────────── */
  "gear.attunement-over-cap": (d) => `${d.count} objets sont harmonisés, et le plafond est de ${d.max} ` +
    "(« a creature can be attuned to a maximum of 3 magic items at once »). Aucun effet d'objet harmonisé " +
    "ne s'applique tant qu'il y en a trop — le moteur ne choisit pas lesquels garder à la place du joueur.",
  "skill-pool.overspent": (d) => `le pool dépense ${d.spent} point(s) pour ${d.available} disponible(s) — ` +
    `${d.over} point(s) de trop. La répartition reste possible, mais la sortie de création exige un total ` +
    "positif ou nul."
  /* ⛔ `skill-pool.no-tool` EST MORT (lot 82). Canon §B.1 : « the old "at least
     one point must go into a tool" is DEAD. It existed because tools were a
     separate budget; they are not any more. Nothing forces a tool. » */
};

const buildLabels = createLabels(FR_BUILD);

export function renderBuildViolation(violation) {
  if (!violation || typeof violation !== "object") {
    throw new TypeError("fhpc/labels: a build violation must be an object.");
  }
  return buildLabels(violation.key, violation.params);
}

/* ══ LOT 41 — LE MÊME MÉCANISME POUR `underived` ═══════════════════════
   `underived.declare(field, reason)` devenait une phrase française nue.
   Deux sources l'alimentent, et elles ne doivent JAMAIS se compiler l'une
   contre l'autre (§0.12, gardée sur les octets) : `src/build/derive.mjs`
   (et son relais `src/build/skills.mjs`) pour le SRD générique, et les
   modules `src/modules/fh/*.mjs` pour la couche Fate's Hand. Ce fichier ne
   porte donc PAS le paquet FH — celui-là vit dans `src/modules/fh/labels.mjs`,
   à côté du `FH_EN` qui y est déjà. Ce que CE fichier porte, c'est le
   MÉCANISME lui-même (validation, forme, coercition), réutilisable des deux
   côtés sans qu'aucun ne voie le paquet de l'autre — exactement ce que
   `createLabels` fait déjà pour les mots. */

const scalarUnderived = (value) => value === null || ["string", "number", "boolean"].includes(typeof value);
const validUnderivedKey = (key) => typeof key === "string" && /^[a-z][a-z0-9.:_-]{0,79}$/.test(key);

/**
 * Une entrée de `underived`, structurée. `render` est FACULTATIF et fourni
 * par l'APPELANT (jamais par ce fichier) : `derive.mjs` le lie à la table
 * générique de CE fichier, un module FH le lie à sa propre table — c'est ce
 * qui permet au `toString` non énumérable du lot 27 (`src/build/validate.mjs`)
 * de survivre au fractionnement en deux paquets sans que `src/labels.mjs`
 * importe jamais un mot de couche.
 */
export function underivedEntry(field, key, params, render) {
  if (typeof field !== "string" || field === "") {
    throw new TypeError("fhpc/labels: une entrée underived doit porter un `field` non vide.");
  }
  if (!validUnderivedKey(key)) {
    throw new TypeError(`fhpc/labels: underived key invalide : ${String(key)}.`);
  }
  if (!params || typeof params !== "object" || Array.isArray(params) || Object.values(params).some((value) => !scalarUnderived(value))) {
    throw new TypeError("fhpc/labels: les paramètres d'une entrée underived doivent être plats et scalaires.");
  }
  const entry = { field, key, params };
  if (render !== undefined) {
    if (typeof render !== "function") {
      throw new TypeError("fhpc/labels: `render` doit être une fonction ou absent.");
    }
    Object.defineProperty(entry, "toString", { enumerable: false, value() { return render(entry); } });
  }
  return entry;
}

/** `entry.field`/`entry.key`/`entry.params` restent une donnée sérialisable ;
 *  ceci l'applique contre UNE table (`createLabels(...)`) — jamais fixée ici,
 *  pour que chaque domaine choisisse la sienne (voir l'en-tête). */
export function renderUnderived(entry, labels) {
  if (!entry || typeof entry !== "object") {
    throw new TypeError("fhpc/labels: une entrée underived doit être un objet.");
  }
  return labels(entry.key, entry.params);
}

/* Le paquet FRANÇAIS des 55 clefs génériques (`src/build/derive.mjs` +
   `src/build/skills.mjs`, 58 sites — voir INVENTAIRE-LOT-41.md pour le
   groupement). Chaque mot rend, AU CARACTÈRE PRÈS, la phrase historique du
   site qu'il remplace — c'est le test §4.1/§4.4 de la commande. */
export const FR_UNDERIVED = {
  "underived.lineage-not-composed": () =>
    "le lignage est un choix, pas un record : le recoller au nom de l'espèce (« Elfe (haut-elfe) ») " +
    "reviendrait à composer un mot affichable dans le moteur (loi §0.13). La composition appartient à l'interface.",
  "underived.species-missing-size-key": () =>
    "le record d'espèce ne porte pas `size_key` (contrat §3, genre `species`) ; `data.size` est une phrase " +
    "(« M (moyenne, entre 1,50 m et 1,80 m) »), pas une clef.",
  "underived.no-choice": (d) => `aucun choix \`${d.root}\`.`,
  "underived.progression-field-missing-at-level": (d) =>
    `la table de progression de « ${d.classId} » ne donne pas de \`${d.field}\` au niveau ${d.level}.`,
  "underived.no-progression-record": (d) =>
    `aucun record \`class-progression\` ne pointe la classe « ${d.classId} » (\`data.class\`).`,
  "underived.choice-not-ref": (d) => `le choix « ${d.path} » porte une valeur, pas un \`ref\` vers un record.`,
  "underived.gear-line-incomplete": (d) =>
    `${d.missing} manque(nt) — la quantité et le port sont des décisions du joueur, ` +
    "et « 1, non équipé » serait un défaut inventé.",
  "underived.no-gear-choices": () =>
    "aucun choix `gear[n]` n'a produit de ligne d'équipement — l'équipement de départ est un CHOIX du joueur, " +
    "pas une dérivation (contrat §6, hors périmètre du M2).",
  "underived.weight-is-phrase": () =>
    "le poids d'un objet est une phrase dans la source (« 0,5 kg ») et le contrat ne nomme aucun champ " +
    "mécanique de masse — on ne parse pas la prose.",
  "underived.currency-incomplete": (d) =>
    `${d.missing} — une bourse vide s'écrit en zéros SI on les a choisis ; on ne les invente pas ` +
    "(contrat §6 : le montant de départ est un choix).",
  "underived.class-missing-hit-die": () =>
    "le record de classe ne porte pas `hit_die` (contrat §3) ; `hit_point_die` est une phrase " +
    "(« d6 par niveau de Magicien »), et on ne parse pas la prose.",
  "underived.hp-progression-unsupported": (d) =>
    `le personnage est de niveau ${d.level} : la progression des points de vie au-delà du niveau 1 n'est ` +
    "portée par aucun champ mécanique du contrat.",
  "underived.no-distance-unit": (d) =>
    `le document ne dit pas son unité de distance (\`units.distance\` = ${d.distanceUnit}) : la couche porte ` +
    "`speed_m` OU `speed_ft`, et choisir pour elle serait deviner.",
  "underived.species-missing-speed-field": (d) =>
    `le record d'espèce ne porte pas \`${d.speedField}\` en entier (contrat §3) ; \`data.speed\` est une phrase (« 9 m »).`,
  "underived.senses-entry-invalid": () => "une entrée de `senses` n'a ni `id` ni `name` exploitable (contrat §5).",
  "underived.senses-missing-range-field": (d) =>
    `l'entrée ne porte pas \`${d.rangeField}\` en entier, et \`resolved.senses[].value\` est obligatoire.`,
  "underived.no-distance-unit-short": (d) =>
    `le document ne dit pas son unité de distance (\`units.distance\` = ${d.distanceUnit}).`,
  "underived.species-no-senses": () =>
    "le record d'espèce ne porte pas de `senses` — trois espèces sur neuf n'en ont aucun, et c'est un fait, pas un trou.",
  /* 🧾 LOT 379 — un score de fiche (Initiative, Perception passive) se calcule depuis la formule que la pile
     déclare sur son glossaire (`data.sheet_score`, couche srfh-mecaniques). Quand la pile ne porte pas le
     glossaire, rien ne se déclare : c'est un « rien », pas un trou (Fate's Hand n'a pas de Perception passive). */
  "underived.sheet-score-undeclared": (d) =>
    `le glossaire \`${d.record}\` est dans la pile, mais aucune couche n'y déclare la formule du score (\`sheet_score\`).`,
  "underived.sheet-score-ability-missing": (d) =>
    `la formule du score lit la caractéristique \`${d.ability}\`, qui n'est pas encore dérivée.`,
  "underived.proficiency-not-derived-initiative": () =>
    "un don ajoute le bonus de maîtrise à l'Initiative, mais le bonus de maîtrise n'est pas encore dérivé.",
  "underived.passive-perception-skill-missing": (d) =>
    `la Perception passive vaut 10 + le bonus de la compétence \`${d.skill}\`, qui n'est pas encore dérivé.`,
  /* 🔴 REMPLACE `underived.no-language-genre`, RETIRÉ LE 2026-08-20. L'ancien
     disait « aucun genre `language` parmi les 14 » — vrai en son temps, faux
     depuis le lot 36 : les langues sont des trainings (genre 16). Le motif a
     changé de nature : ce n'est plus une IMPUISSANCE de la pile, c'est un CHOIX
     que le joueur n'a pas encore fait. */
  "underived.no-language-chosen": () =>
    "aucune langue n'est choisie : l'Héritage en offre deux à la création, et rien n'a encore été posé " +
    "sur `background.languages[n]`.",
  "underived.proficiency-not-derived-saves": () =>
    "le bonus de maîtrise n'a pas été dérivé : un jet de sauvegarde maîtrisé sans lui vaudrait le jet non " +
    "maîtrisé, en silence.",
  "underived.class-missing-saving-throw-keys": () =>
    "le record de classe ne porte pas `saving_throw_keys` (contrat §3) ; `saving_throw_proficiencies` n'y donne " +
    "que des noms affichables, et le moteur ne les traduit pas en clefs.",
  "underived.background-missing-skill-ids": () =>
    "le record d'arrière-plan ne porte pas `skill_ids` (contrat §3) ; `skill_proficiencies` y donne des noms affichables.",
  "underived.background-grants-unknown-skill": (d) =>
    `l'arrière-plan accorde la compétence « ${d.recordId} », que la pile ne porte pas.`,
  "underived.skill-declaration-unreadable": (d) =>
    `« ${d.recordId} » porte un \`${d.field}\` que la dérivation ne sait pas lire : la forme attendue est ` +
    "`{count, from}` (contrat §3/§5).",
  "underived.no-usable-skills": () =>
    "la pile ne porte aucune compétence exploitable — le genre `skill` est vide ou ses records n'ont pas de `ability_key`.",
  "underived.proficiency-not-derived-skills": () =>
    "le bonus de maîtrise n'a pas été dérivé : rendre dix-huit compétences dont les maîtrisées valent comme les " +
    "autres serait une fiche fausse et jouable.",
  "underived.background-tool-choice-unanswered": () =>
    "l'arrière-plan demande de CHOISIR un outil (`tool_choice`, arbitrage B2) et aucun choix sous " +
    "`background.*` ne désigne un record `tool`.",
  "underived.background-missing-tool-field": () =>
    "le record d'arrière-plan ne porte ni `tool_id` ni `tool_choice` (contrat §3) ; `tool_proficiency` y est une phrase.",
  "underived.tool-missing-ability-key": () =>
    "le record d'outil ne porte pas `ability_key` — ⚠️ CE CHAMP N'EST PAS DANS LE CONTRAT (question 3 à " +
    "l'architecte) ; `data.ability` y est un mot affichable, et `resolved.tools[].ability` exige une clef.",
  "underived.tool-missing-ability-key-pool": () =>
    "le record d'outil acheté au pool ne porte pas `ability_key` — même trou que l'outil d'arrière-plan " +
    "(question 3 à l'architecte).",
  "underived.proficiency-not-derived-tools": () => "le bonus de maîtrise n'a pas été dérivé.",
  /* 🗡️ LOT 383 — les actions et les ressources se calculent depuis ce que la pile DÉCLARE
     (`srfh-mecaniques-en`) ; ce qui manque se nomme. Les deux anciens motifs
     (`no-action-genre`, `no-resources-field`) étaient périmés. */
  "underived.weapon-attack-undeclared": (d) =>
    `l'attaque de ${d.name} ne se calcule pas : la pile ne déclare pas la règle d'attaque d'arme (le glossaire « Attack Roll », \`weapon_attack\`).`,
  "underived.magic-weapon-attack": (d) =>
    `${d.name} porte un effet d'objet (un +N, un plan, un pouvoir) que le moteur ne sait pas encore appliquer à une attaque : son jet et ses dégâts ne sont pas écrits.`,
  "underived.weapon-record-incomplete": (d) =>
    `le record de ${d.name} ne porte pas de quoi composer une attaque (dé de dégâts, type, corps à corps ou distance).`,
  "underived.class-missing-weapon-proficiency-ids": (d) =>
    `la classe ne dit pas en données quelles armes elle maîtrise (\`weapon_proficiency_ids\`) : l'attaque de ${d.name} n'est pas écrite.`,
  "underived.proficiency-not-derived-attack": (d) =>
    `l'attaque de ${d.name} ajoute le bonus de maîtrise, qui n'est pas encore dérivé.`,
  "underived.sheet-action-undeclared": (d) =>
    `le glossaire \`${d.record}\` est dans la pile, mais aucune couche n'y déclare l'action (\`sheet_action\`).`,
  "underived.sheet-resource-undeclared": (d) =>
    `le glossaire \`${d.record}\` est dans la pile, mais aucune couche n'y déclare la ressource (\`sheet_resource\`).`,
  "underived.class-missing-hit-die": (d) =>
    `la classe \`${d.classId}\` ne porte pas son dé de vie (\`hit_die\`).`,
  "underived.resource-column-missing": (d) =>
    `la table de \`${d.classId}\` ne porte pas la colonne \`${d.column}\` que sa déclaration nomme, ou pas à ce niveau.`,
  "underived.resource-action-spell-missing": (d) =>
    `le sort \`${d.spell}\` qu'un compteur fait lancer n'est pas dans la pile.`,
  "underived.pact-magic-columns-missing": (d) =>
    `la table de \`${d.classId}\` déclare sa magie de pacte, mais ses colonnes d'emplacements ne donnent pas de nombre à ce niveau.`,
  /* 🗡️ LOT 384 — les usages mis en données (espèces, lignées, dons, aptitudes sans colonne) */
  "underived.awaits-economy-q3": (d) =>
    `${d.name} se joue hors des trois cases d'économie (action, action bonus, réaction) : elle attend la question ${d.question}, reportée au dessin du Companion V2.`,
  "underived.proficiency-not-derived-uses": (d) =>
    `le nombre d'usages de ${d.name} suit le bonus de maîtrise, qui n'est pas encore dérivé.`,
  "underived.usage-count-unreadable": (d) =>
    `la déclaration de ${d.name} ne donne pas un nombre d'usages lisible.`,
  "underived.usage-counter-missing": (d) =>
    `le glossaire \`${d.record}\` que cette ressource compte n'est pas dans la pile, ou ne déclare pas son plafond.`,
  "underived.martial-arts-undeclared": (d) =>
    `${d.name} ne trouve pas de quoi composer son attaque à mains nues (le glossaire, le dé de la table ou les caractéristiques déclarés).`,
  "underived.martial-arts-condition-unmet": (d) =>
    `${d.name} ne vaut que sans armure ni bouclier, et avec des armes de moine seulement : ce personnage porte autre chose, l'attaque à mains nues garde sa forme de base.`,
  "underived.actions-in-prose": () =>
    "les actions qui n'existent qu'en prose — traits d'espèce, dons, aptitudes sans colonne de table, usages de l'équipement — ne sont pas encore lues.",
  "underived.class-missing-spellcasting-key": () =>
    "le record de classe ne porte pas `spellcasting_ability_key` — ⚠️ CE CHAMP N'EST PAS DANS LE CONTRAT " +
    "(question 3) ; `primary_ability` y est un mot affichable, et la caractéristique primaire d'une classe " +
    "n'est de toute façon pas toujours sa caractéristique d'incantation.",
  "underived.proficiency-not-derived-spellcasting": () =>
    "le bonus de maîtrise n'a pas été dérivé : le DD et le bonus d'attaque en dépendent.",
  "underived.progression-missing-spell-slots": (d) =>
    `la table de progression de « ${d.classId} » ne porte pas \`spell_slots\` au niveau demandé — la magie de ` +
    "pacte vit un cran plus bas, en scalaire (schéma, `slotsRecharge`).",
  "underived.spell-record-invalid": () => "le record de sort n'a ni `slug` ni `level` exploitable.",
  "underived.spell-text-too-long": (d) =>
    `la description fait ${d.length} caractères et le schéma en accepte ${d.max} ; tronquer un texte de règle ` +
    "serait un mensonge silencieux.",
  "underived.spell-missing-description": () => "le record de sort ne porte pas de `description`.",
  "underived.no-spell-choices": () =>
    "aucun choix ne désigne de record `spell` — un lanceur sans sort est une liste vide, pas une liste devinée.",
  "underived.spell-damage-unstructured": () =>
    "les dégâts d'un sort ne sont structurés nulle part dans la source : ni dé, ni type, ni progression par " +
    "niveau d'emplacement. Ils ne vivent que dans `description`, en prose, et on ne parse pas la prose.",
  "underived.spells-missing-concentration": (d) =>
    `${d.count} sort(s) sans champ \`concentration\` (${d.ids}) — la dérivation ne le déduit pas de \`duration\`, ` +
    "qui est une phrase.",
  "underived.spells-missing-cast-type": (d) =>
    `${d.count} sort(s) sans champ \`cast_type\` (${d.ids}) — refusé par le lot 8 le 2026-08-08, mesure à ` +
    "l'appui : cinq constructions ressemblent à une sauvegarde et une seule est le fait, et un sort peut être " +
    "génuinement attaque ET sauvegarde. Le sort est émis sans son mode plutôt que sauté : une fiche sans sorts " +
    "serait plus fausse qu'une fiche dont le mode est dit inconnu.",
  "underived.resources-in-prose": () =>
    "les usages qui n'existent qu'en prose — traits d'espèce, dons, aptitudes sans colonne de table, charges d'objet — ne sont pas encore comptés.",
  "underived.trait-entry-invalid": () => "un trait d'espèce n'a ni `id` ni `name` exploitable (contrat §5).",
  /* 2026-08-20 — une arme choisie porte le NOM de sa maîtrise, et la pile ne
     porte pas le record qui la définit. La fiche garde le nom (« Topple ») ;
     ce qu'elle ne peut pas dire, c'est ce qu'il FAIT. Cas réel jusqu'à ce
     matin : le genre `weapon-mastery` n'existait pas. */
  "underived.weapon-mastery-text-missing": () =>
    "une maîtrise d'arme choisie n'a que son nom : la pile ne porte pas le genre `weapon-mastery` " +
    "qui la définit. La fiche l'affiche sans son effet.",
  "underived.species-missing-traits": () =>
    "le record d'espèce ne porte pas `traits` : le contrat §5 les attend sous la forme `[{id, name, text}]`, et " +
    "`description` est de la prose dont un parseur approximatif ferait une fiche fausse. La couche SRD, elle, " +
    "les porte depuis la réparation de l'extraction à deux colonnes.",
  "underived.no-trait-field-for-class-feat-background": () =>
    "le contrat ne porte aucun champ de trait pour les aptitudes de `class` ni pour `background` : " +
    "`features[].description` est de la prose. Les dons CHOISIS (d'origine, de style) et les choix de capacité " +
    "entrent depuis le lot 372.",
  "underived.class-missing-training-fields": (p) =>
    `le record de classe « ${p.recordId} » ne porte ni \`armor_training\` ni \`weapon_proficiencies\` : ` +
    "ses maîtrises d'armes et d'armures ne se dérivent pas.",
  /* 🧬 LOT 373 — les lignées et « une valeur parmi N » */
  "underived.size-not-chosen": () =>
    "la taille de cette espèce se choisit quand on la prend (« chosen when you select this species ») : " +
    "aucune réponse à `species.size` — elle ne se devine pas.",
  "underived.lineage-unit-mismatch": (p) =>
    `l'effet de lignée est écrit en pieds, et le document vit en ${p.distanceUnit} : il ne se convertit pas en devinant.`,
  "underived.lineage-sense-missing": () =>
    "la lignée accroît un sens que l'espèce ne porte pas : son nom ne se fabrique pas dans le moteur.",
  "underived.lineage-spell-missing": () =>
    "un sort que la lignée donne n'est pas dans la pile montée.",
  "underived.spell-source-ability-unchosen": (p) =>
    `« ${p.source} » : la caractéristique d'incantation n'est pas choisie — sans elle, ni DD ni attaque.`,
  "underived.no-spell-source": () =>
    "aucune source d'incantation hors classe : ni la lignée ni un don d'origine ne fait lancer un sort à ce personnage.",
  "underived.no-craft-module": () =>
    "une entrée d'artisanat vient d'un module moteur activé par un drapeau (décision Q4) ; aucun module " +
    "d'artisanat n'existe au M2.",
  "underived.no-active-stat-module": (d) =>
    "aucun module de statistique actif n'a publié d'entrée : une statistique dérivée vient d'un module moteur " +
    `activé par un drapeau de couche (décision Q4). Drapeaux levés par la pile : ${d.raisedFlags || "aucun"}. ` +
    `Drapeaux servis par les modules injectés : ${d.servedFlags || "aucun"}.`,
  "underived.notes-not-derivable": () =>
    "une note est du texte saisi à la main, pas une dérivation ; et un choix ne peut pas la porter — " +
    "`build.choices[].value` est plafonné à 200 caractères par le schéma.",
  "underived.armor-missing-ac-fields": (d) =>
    `« ${d.armorId} » est équipé mais son record ne porte ni \`ac_base\` ni \`ac_bonus\` (contrat §3) ; ` +
    "`armor_class` y est une phrase. Rendre 10 + Dex avec une armure sur le dos serait une fiche fausse.",
  "underived.ac-ambiguous-multiple-armor": () =>
    "deux armures de base sont équipées en même temps : laquelle porte la CA n'est pas une question que la " +
    "dérivation a le droit de trancher toute seule.",
  "underived.skill-missing-slug": () =>
    "le record de compétence ne porte pas de `slug`, et `resolved.skills[].id` en est l'ancre d'override.",
  "underived.skill-missing-ability-key": () =>
    "le record ne porte pas de `ability_key` — la caractéristique d'une compétence est un identifiant, jamais " +
    "le mot affichable de `data.ability` (contrat §3, genre `skill`)."
};

/* Le paquet ANGLAIS — même jeu de clefs, gardé par
   `tests/underived-labels.test.mjs` (§4.1/§4.3 de la commande). Ce n'est pas
   une traduction mot à mot : c'est la MÊME raison, dans l'autre langue. */
export const EN_UNDERIVED = {
  "underived.lineage-not-composed": () =>
    "lineage is a player choice, not a record: gluing it onto the species name (\"Elf (High Elf)\") would " +
    "compose a display word inside the engine (law §0.13). Composition belongs to the interface.",
  "underived.species-missing-size-key": () =>
    "the species record carries no `size_key` (contract §3, genre `species`); `data.size` is a phrase " +
    "(\"M (Medium, 5 to 6 feet tall)\"), not a key.",
  "underived.no-choice": (d) => `no \`${d.root}\` choice.`,
  "underived.progression-field-missing-at-level": (d) =>
    `the progression table of "${d.classId}" carries no \`${d.field}\` at level ${d.level}.`,
  "underived.no-progression-record": (d) =>
    `no \`class-progression\` record points at the class "${d.classId}" (\`data.class\`).`,
  "underived.choice-not-ref": (d) => `the choice "${d.path}" carries a value, not a \`ref\` to a record.`,
  "underived.gear-line-incomplete": (d) =>
    `${d.missing} missing — quantity and whether it's equipped are player decisions, and "1, not equipped" ` +
    "would be an invented default.",
  "underived.no-gear-choices": () =>
    "no `gear[n]` choice produced an equipment line — starting gear is a player CHOICE, not a derivation " +
    "(contract §6, out of scope for M2).",
  "underived.weight-is-phrase": () =>
    "an item's weight is a phrase in the source (\"0.5 kg\") and the contract names no mechanical mass field — " +
    "prose is not parsed.",
  "underived.currency-incomplete": (d) =>
    `${d.missing} — an empty purse is written as zeros IF they were chosen; they are not invented ` +
    "(contract §6: the starting amount is a choice).",
  "underived.class-missing-hit-die": () =>
    "the class record carries no `hit_die` (contract §3); `hit_point_die` is a phrase (\"d6 per Wizard level\"), " +
    "and prose is not parsed.",
  "underived.hp-progression-unsupported": (d) =>
    `the character is level ${d.level}: hit point progression beyond level 1 is carried by no mechanical field ` +
    "of the contract.",
  "underived.no-distance-unit": (d) =>
    `the document does not say its distance unit (\`units.distance\` = ${d.distanceUnit}): the layer carries ` +
    "`speed_m` OR `speed_ft`, and choosing for it would be guessing.",
  "underived.species-missing-speed-field": (d) =>
    `the species record carries no whole-number \`${d.speedField}\` (contract §3); \`data.speed\` is a phrase ("9 m").`,
  "underived.senses-entry-invalid": () => "a `senses` entry has neither a usable `id` nor `name` (contract §5).",
  "underived.senses-missing-range-field": (d) =>
    `the entry carries no whole-number \`${d.rangeField}\`, and \`resolved.senses[].value\` is required.`,
  "underived.no-distance-unit-short": (d) =>
    `the document does not say its distance unit (\`units.distance\` = ${d.distanceUnit}).`,
  "underived.species-no-senses": () =>
    "the species record carries no `senses` — three of nine species have none, and that is a fact, not a gap.",
  "underived.sheet-score-undeclared": (d) =>
    `the glossary \`${d.record}\` is in the stack, but no layer declares the score's formula (\`sheet_score\`).`,
  "underived.sheet-score-ability-missing": (d) =>
    `the score's formula reads the \`${d.ability}\` ability, which is not derived yet.`,
  "underived.proficiency-not-derived-initiative": () =>
    "a feat adds the Proficiency Bonus to Initiative, but the Proficiency Bonus is not derived yet.",
  "underived.passive-perception-skill-missing": (d) =>
    `Passive Perception equals 10 plus the \`${d.skill}\` skill bonus, which is not derived yet.`,
  "underived.no-language-chosen": () =>
    "no language is chosen: your Inheritance grants two at creation, and nothing has been set on " +
    "`background.languages[n]` yet.",
  "underived.proficiency-not-derived-saves": () =>
    "the proficiency bonus was not derived: a proficient saving throw without it would silently equal the " +
    "non-proficient roll.",
  "underived.class-missing-saving-throw-keys": () =>
    "the class record carries no `saving_throw_keys` (contract §3); `saving_throw_proficiencies` there only " +
    "gives display names, and the engine does not translate them into keys.",
  "underived.background-missing-skill-ids": () =>
    "the background record carries no `skill_ids` (contract §3); `skill_proficiencies` there gives display names.",
  "underived.background-grants-unknown-skill": (d) =>
    `the background grants the skill "${d.recordId}", which the stack does not carry.`,
  "underived.skill-declaration-unreadable": (d) =>
    `"${d.recordId}" carries a \`${d.field}\` the derivation cannot read: the expected shape is \`{count, from}\` ` +
    "(contract §3/§5).",
  "underived.no-usable-skills": () =>
    "the stack carries no usable skill — the `skill` genre is empty, or its records carry no `ability_key`.",
  "underived.proficiency-not-derived-skills": () =>
    "the proficiency bonus was not derived: rendering eighteen skills where the proficient ones equal the " +
    "others would be a false, playable sheet.",
  "underived.background-tool-choice-unanswered": () =>
    "the background asks the player to CHOOSE a tool (`tool_choice`, ruling B2) and no choice under " +
    "`background.*` designates a `tool` record.",
  "underived.background-missing-tool-field": () =>
    "the background record carries neither `tool_id` nor `tool_choice` (contract §3); `tool_proficiency` there is a phrase.",
  "underived.tool-missing-ability-key": () =>
    "the tool record carries no `ability_key` — ⚠️ THIS FIELD IS NOT IN THE CONTRACT (question 3 to the " +
    "architect); `data.ability` there is a display word, and `resolved.tools[].ability` requires a key.",
  "underived.tool-missing-ability-key-pool": () =>
    "the tool record bought from the pool carries no `ability_key` — same gap as the background's tool " +
    "(question 3 to the architect).",
  "underived.proficiency-not-derived-tools": () => "the proficiency bonus was not derived.",
  "underived.weapon-attack-undeclared": (d) =>
    `the attack with ${d.name} is not computed: the stack does not declare the weapon attack rule (the “Attack Roll” glossary, \`weapon_attack\`).`,
  "underived.magic-weapon-attack": (d) =>
    `${d.name} carries an item effect (a +N, a plan, a power) the engine cannot apply to an attack yet: its roll and damage are not written.`,
  "underived.weapon-record-incomplete": (d) =>
    `the record of ${d.name} does not carry what an attack is made of (damage die, type, melee or ranged).`,
  "underived.class-missing-weapon-proficiency-ids": (d) =>
    `the class does not state in data which weapons it is proficient with (\`weapon_proficiency_ids\`): the attack with ${d.name} is not written.`,
  "underived.proficiency-not-derived-attack": (d) =>
    `the attack with ${d.name} adds the Proficiency Bonus, which is not derived yet.`,
  "underived.sheet-action-undeclared": (d) =>
    `the glossary \`${d.record}\` is in the stack, but no layer declares its action (\`sheet_action\`).`,
  "underived.sheet-resource-undeclared": (d) =>
    `the glossary \`${d.record}\` is in the stack, but no layer declares its resource (\`sheet_resource\`).`,
  "underived.class-missing-hit-die": (d) =>
    `the class \`${d.classId}\` does not carry its hit die (\`hit_die\`).`,
  "underived.resource-column-missing": (d) =>
    `the table of \`${d.classId}\` does not carry the \`${d.column}\` column its declaration names, or not at this level.`,
  "underived.resource-action-spell-missing": (d) =>
    `the spell \`${d.spell}\` a counter casts is not in the stack.`,
  "underived.pact-magic-columns-missing": (d) =>
    `the table of \`${d.classId}\` declares its Pact Magic, but its slot columns give no number at this level.`,
  "underived.awaits-economy-q3": (d) =>
    `${d.name} is played outside the three economy boxes (action, Bonus Action, Reaction): it awaits question ${d.question}, deferred to the Companion V2 design.`,
  "underived.proficiency-not-derived-uses": (d) =>
    `the number of uses of ${d.name} follows the Proficiency Bonus, which is not derived yet.`,
  "underived.usage-count-unreadable": (d) =>
    `the declaration of ${d.name} does not give a readable number of uses.`,
  "underived.usage-counter-missing": (d) =>
    `the glossary \`${d.record}\` this resource counts is not in the stack, or does not declare its cap.`,
  "underived.martial-arts-undeclared": (d) =>
    `${d.name} finds nothing to build its Unarmed Strike from (the glossary, the table die or the declared abilities).`,
  "underived.martial-arts-condition-unmet": (d) =>
    `${d.name} only applies without armor or a Shield and with Monk weapons only: this character carries something else, and the Unarmed Strike keeps its basic form.`,
  "underived.actions-in-prose": () =>
    "actions that exist only in prose — species traits, feats, features without a table column, equipment uses — are not read yet.",
  "underived.class-missing-spellcasting-key": () =>
    "the class record carries no `spellcasting_ability_key` — ⚠️ THIS FIELD IS NOT IN THE CONTRACT (question 3); " +
    "`primary_ability` there is a display word, and a class's primary ability is not always its spellcasting " +
    "ability anyway.",
  "underived.proficiency-not-derived-spellcasting": () =>
    "the proficiency bonus was not derived: the save DC and attack bonus depend on it.",
  "underived.progression-missing-spell-slots": (d) =>
    `the progression table of "${d.classId}" carries no \`spell_slots\` at the requested level — pact magic ` +
    "lives one level down, as a scalar (schema, `slotsRecharge`).",
  "underived.spell-record-invalid": () => "the spell record has neither a usable `slug` nor `level`.",
  "underived.spell-text-too-long": (d) =>
    `the description is ${d.length} characters and the schema accepts ${d.max}; truncating a rules text would ` +
    "be a silent lie.",
  "underived.spell-missing-description": () => "the spell record carries no `description`.",
  "underived.no-spell-choices": () =>
    "no choice designates a `spell` record — a caster with no spell is an empty list, not a guessed one.",
  "underived.spell-damage-unstructured": () =>
    "a spell's damage is structured nowhere in the source: no die, no type, no per-slot-level progression. It " +
    "only lives in `description`, as prose, and prose is not parsed.",
  "underived.spells-missing-concentration": (d) =>
    `${d.count} spell(s) with no \`concentration\` field (${d.ids}) — the derivation does not infer it from ` +
    "`duration`, which is a phrase.",
  "underived.spells-missing-cast-type": (d) =>
    `${d.count} spell(s) with no \`cast_type\` field (${d.ids}) — refused by lot 8 on 2026-08-08, with a ` +
    "measurement to back it: five constructions look like a saving throw and only one is the fact, and a spell " +
    "can genuinely be both an attack AND a save. The spell is emitted without its mode rather than dropped: a " +
    "sheet with no spells would be more false than a sheet whose mode is said to be unknown.",
  "underived.resources-in-prose": () =>
    "uses that exist only in prose — species traits, feats, features without a table column, item charges — are not counted yet.",
  "underived.trait-entry-invalid": () => "a species trait has neither a usable `id` nor `name` (contract §5).",
  /* 2026-08-20 — voir la sœur française : l'arme choisie garde le NOM de sa
     maîtrise, la pile ne porte pas le record qui la définit. */
  "underived.weapon-mastery-text-missing": () =>
    "a chosen weapon mastery carries only its name: the stack has no `weapon-mastery` genre to define it. " +
    "The sheet shows it without its effect.",
  "underived.species-missing-traits": () =>
    "the species record carries no `traits`: contract §5 expects them as `[{id, name, text}]`, and " +
    "`description` is prose an approximate parser would turn into a false sheet. The SRD layer, itself, has " +
    "carried them since the two-column extraction was repaired.",
  "underived.no-trait-field-for-class-feat-background": () =>
    "the contract carries no trait field for `class` features nor for `background`: " +
    "`features[].description` is prose. CHOSEN feats (origin, fighting style) and feature choices " +
    "enter since lot 372.",
  "underived.class-missing-training-fields": (p) =>
    `the class record "${p.recordId}" carries neither \`armor_training\` nor \`weapon_proficiencies\`: ` +
    "its weapon and armor training is not derived.",
  /* 🧬 LOT 373 — lineages and "one value among N" */
  "underived.size-not-chosen": () =>
    "this species' size is chosen when you select it: `species.size` has no answer, and it is not guessed.",
  "underived.lineage-unit-mismatch": (p) =>
    `the lineage effect is written in feet and the document lives in ${p.distanceUnit}: it is not converted by guesswork.`,
  "underived.lineage-sense-missing": () =>
    "the lineage extends a sense the species does not carry: its name is not made up inside the engine.",
  "underived.lineage-spell-missing": () =>
    "a spell the lineage grants is not in the mounted stack.",
  "underived.spell-source-ability-unchosen": (p) =>
    `"${p.source}": no spellcasting ability chosen — without it, neither a save DC nor an attack bonus.`,
  "underived.no-spell-source": () =>
    "no spellcasting source outside the class: neither the lineage nor an origin feat gives this character a spell to cast.",
  "underived.no-craft-module": () =>
    "a crafting entry comes from an engine module gated by a flag (decision Q4); no crafting module exists at M2.",
  "underived.no-active-stat-module": (d) =>
    "no active stat module published an entry: a derived stat comes from an engine module gated by a layer " +
    `flag (decision Q4). Flags raised by the stack: ${d.raisedFlags || "none"}. Flags served by the injected ` +
    `modules: ${d.servedFlags || "none"}.`,
  "underived.notes-not-derivable": () =>
    "a note is hand-typed text, not a derivation; and a choice cannot carry it — `build.choices[].value` is " +
    "capped at 200 characters by the schema.",
  "underived.armor-missing-ac-fields": (d) =>
    `"${d.armorId}" is equipped but its record carries neither \`ac_base\` nor \`ac_bonus\` (contract §3); ` +
    "`armor_class` there is a phrase. Rendering 10 + Dex with armor worn would be a false sheet.",
  "underived.ac-ambiguous-multiple-armor": () =>
    "two base armors are equipped at once: which one carries the AC is not a question the derivation has the " +
    "right to settle on its own.",
  "underived.skill-missing-slug": () =>
    "the skill record carries no `slug`, and `resolved.skills[].id` is its override anchor.",
  "underived.skill-missing-ability-key": () =>
    "the record carries no `ability_key` — a skill's ability is an identifier, never the display word of " +
    "`data.ability` (contract §3, genre `skill`)."
};

/* ══ LOT 294 — LES RAISONS DES EFFETS D'OBJETS, EN MOTS ════════════════
   `resolved.effects.apart[].reason` et `.pending[].reason` sont des
   IDENTIFIANTS (loi §0.13, `src/build/effets-objets.mjs`) : c'est ici qu'ils
   redeviennent des mots, pour la fiche temporaire du Sheet
   (`ui/builder/fiche-temporaire.mjs`). Anglais : la langue des écrans du
   builder (arbitrage d'Eric, 2026-08-10).
   ⛔ UNE RAISON SANS MOT N'EST PAS UN BLANC : `tests/fiche-temporaire.test.mjs`
   énumère les raisons que le moteur ÉMET (le classement de tout l'inventaire,
   plus les raisons que `derive` pose lui-même) et exige un mot pour chacune.
   Les mots disent au joueur ce qu'il peut faire, pas le mécanisme. */
export const EN_EFFECT_REASONS = {
  /* en attente (`pending`) — le joueur peut agir */
  "attunement": "needs attunement",
  "attunement-cap": "over the attunement limit",
  "choice": "needs a choice of variant",
  /* à part (`apart`) — aucun chiffre ne change */
  "consumable": "a consumable: it acts when used",
  "activated": "acts only when activated",
  "not-a-number": "changes no number on the sheet",
  "triggered": "applies only in some situations",
  "needs-other-item": "depends on another item",
  "no-place": "the sheet has no place for it yet",
  "mode-unsupported": "not applied by the engine yet",
  "value-not-numeric": "its value is not a plain number",
  "target-underived": "the number it changes is not derived yet",
  "unit-mismatch": "its distance unit is not the sheet's",
  "state-unmet": "its condition is not met (armor or shield worn)"
};

/* ══ 🪟 LE DÉPÔT DANS LA PAGE VOISINE — lot 307, 2026-09-27 ══════════════
   Les popups du double écran de l'étape Equipment (`ui/builder/double-ecran.mjs`
   les choisit, la coquille les peint). Anglais : la langue des écrans du
   builder. ⭐ Les phrases sont celles qu'Eric a ratifiées, MOT POUR MOT :
   *« Craft this item for 2,001 GP? »* [Craft & pay] [Cancel] ·
   *« You found this item. It goes to your backpack. »* [OK] (son texte) ·
   *« Buy this item for 15 GP? »* [Buy] [Cancel] — et l'exception du Tally
   (27/09) : *« Craft this item? Its 2,001 GP will be paid at the Tally. »*
   [Craft] [Cancel] · *« You found this item. It goes to the Tally. »* [OK] ·
   *« Add this item to the Tally for 15 GP? »* [Add] [Cancel].
   ⛔ Le montant arrive DÉJÀ ÉCRIT (`montant`) : un libellé ne compte rien. */
export const EN_DEPOT_VOISIN = {
  "depot-voisin.craft": (d) => `Craft this item for ${d.montant}?`,
  "depot-voisin.craft-au-tally": (d) => `Craft this item? Its ${d.montant} will be paid at the Tally.`,
  "depot-voisin.trouve": "You found this item. It goes to your backpack.",
  "depot-voisin.trouve-au-tally": "You found this item. It goes to the Tally.",
  "depot-voisin.achat": (d) => `Buy this item for ${d.montant}?`,
  "depot-voisin.achat-au-tally": (d) => `Add this item to the Tally for ${d.montant}?`,
  /* ⚖️ LOT 441 — Eric, 02/01, 01:57 et 01:59 UTC : le glisser depuis Wares *« doit demander, crafted, found ou bought »*, puis
     *« preciser le prix de chacune des opérations »*. Chaque bouton dit donc ce que son geste débite. */
  "depot-voisin.provenance": (d) => `How did you get it? It goes to ${d.lieu}.`,
  "depot-voisin.provenance-sans-prix": (d) => `No known price: the DM sets it. It goes to ${d.lieu}.`,
  "depot-voisin.bouton.bought": (d) => (d.montant ? `Bought\n${d.montant}` : "Bought"),
  "depot-voisin.bouton.crafted": (d) => (d.montant ? `Crafted\n${d.montant}` : "Crafted"),
  "depot-voisin.bouton.found-free": "Found\nfree",
  "depot-voisin.bouton.craft-pay": "Craft & pay",
  "depot-voisin.bouton.craft": "Craft",
  "depot-voisin.bouton.buy": "Buy",
  /* ⚖️ LOT 337 — Eric, 28/09 : « tant que le prompt, buy, free, craft, cancel est présent », puis
     « found plutôt que free » : le geste est le FREE de X2 (posé sans payer), le mot est « Found ». */
  "depot-voisin.bouton.found": "Found",
  "depot-voisin.bouton.add": "Add",
  "depot-voisin.bouton.ok": "OK",
  "depot-voisin.bouton.cancel": "Cancel",
  /* ⚠️ Pas ratifié : un objet de Wares SANS prix connu ne peut pas s'acheter par le
     dépôt (« Buy this item for — ? » mentirait). Proposé au rapport du lot 307. */
  "depot-voisin.sans-prix": "This item has no known price: tap it to open its sheet."
};

/* ══ 🌕 LA LUNE DU DOUBLE ÉCRAN — lot 307, 2026-09-27 ════════════════════
   Eric : *« une lune qui propose un dropdown de choix d'écrans, une lune 30
   diam »* ; le croquis `2026-09-27-double-screen-option.jpg` écrit
   « Backpack · Cart · Forge · Equipment » et « BACK TO ONE SCREEN ».
   ⭐ `Cart` = le Tally (le panier de Wares). ⛔ La Forge (X5) n'est pas offerte :
   elle ne s'ouvre pas sans un plan. ⏳ La liste est à ratifier par Eric. */
export const EN_LUNE = {
  "lune.titre": "Second screen",
  /* 🔄 30/12, lot 424 — le mot du carré du double écran, à gauche des trois carrés de Gear, Pack et Wares */
  "lune.carre": "Double",
  "lune.gear": "Gear",
  "lune.sac": "Backpack",
  "lune.r": "Wares",
  "lune.b2": "Tally",
  /* le mot d'une fiche montrée par le satellite (il se navigue lui-même) */
  "lune.x5": "Forge",
  "lune.x1": "Item",
  "lune.autre": "Screen",
  /* ⚖️ Eric, 27/09 (4ᵉ passe) : « La lune propose un close dans son dropdown » · « une option
     close double screen en haut et au milieu, mais plus petit plus discret » */
  "lune.fermer": "Close side screen",
  "lune.fermer-double": "Close double screen"
};
