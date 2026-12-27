/* ══ LE DOCUMENT DE COUCHE — les octets, l'empreinte, et le refus ══════
   Lot 7-bloc-layers. Ce fichier lit un `fh-layer/1` et n'en laisse entrer
   AUCUN qui ne tienne debout.

   POURQUOI UNE VALIDATION EN CODE ALORS QUE LE SCHÉMA EXISTE. `ajv` est une
   dépendance de DÉV (loi §0.11) : elle n'est pas là au moment où une couche
   arrive. Or la promesse de la décision Q4 — « charger le homebrew d'un
   inconnu est inoffensif » — est une promesse d'EXÉCUTION, pas de suite de
   tests. Le schéma reste la NORME ; ce fichier en est l'exécution au
   chargement. La dérive entre les deux est tenue par un garde qui lit le
   schéma sur le disque et compare (`tests/layers-document.test.mjs`) : si
   quelqu'un ajoute un quinzième genre au schéma sans le dire ici, la suite
   rougit.

   LE REFUS EST DANS LE REVIVER, ET C'EST DÉLIBÉRÉ. Les clefs dangereuses
   (`__proto__`, `constructor`, …) sont refusées PENDANT `JSON.parse`, avant
   qu'un seul objet du document existe. Une passe de nettoyage APRÈS coup
   arriverait après la pollution qu'elle prétend empêcher — et un « strip »
   silencieux est justement le contre-modèle de la loi §0.5. Ici on jette, en
   nommant la clef.

   L'EMPREINTE EST CELLE DES OCTETS. `build.layers[].hash` du document
   `fh-char/1` est le SHA-256 du FICHIER de couche ; une couche ne contient
   jamais son propre hash (schéma fh-layer/1, $comment (4)). C'est pourquoi ce
   module prend des OCTETS et pas un objet déjà analysé : un objet re-sérialisé
   ne rend pas les octets d'origine, et l'empreinte deviendrait une empreinte
   de rien. */

/* ⚠️ PAS DE `node:crypto`, ET C'EST DÉLIBÉRÉ (lot 32). Ce fichier est le seul
   du chemin `build/decisions` à toucher un module Node — l'engin, sinon, est
   du JS portable pur (aucun `fs`, aucun `process`), ce que le builder v2
   exploite en le chargeant DIRECTEMENT dans la page (loi Q3 : zéro serveur,
   zéro build). `sha256Portable` est un SHA-256 (FIPS 180-4) synchrone,
   dépendance zéro, vérifié BYTE-À-BYTE contre `node:crypto` sur cinq
   vecteurs dont un vrai fichier de couche (INVENTAIRE-LOT-32.md). Il ne
   remplace `node:crypto` que parce que Web Crypto (`crypto.subtle.digest`)
   est ASYNCHRONE et `readLayer`/`register` sont un contrat SYNCHRONE que ce
   lot ne rouvre pas. */
import { sha256Portable } from "./sha256.mjs";

/* Les genres, dans l'ordre du schéma (alphabétique). ⚠️ LE NOMBRE QUI TENAIT
   CETTE PLACE A ÉTÉ FAUX CINQ FOIS : il disait 16 quand la liste en portait
   19, puis 20 quand elle en portait 21. Il est RETIRÉ le 2026-09-08 plutôt que
   corrigé une sixième — la leçon est écrite trois paragraphes plus bas et elle
   valait pour cette ligne-ci : un chiffre dans une phrase n'est relu par
   personne, et le corriger ne fait que rembobiner l'horloge. `GENRES.length`
   répond, et il ne se trompe pas.
   RÉVISION DU
   2026-08-08 : `skill` et `class-progression` sont les genres 13 et 14, venus
   du lot 6-srd-tables. RÉVISION DU 2026-08-08 : `arcana` est le genre 15 — et
   le PREMIER qui ne vienne pas de fh-srd. Les 14 autres sont les 14 fichiers
   d'export SRD ; celui-ci porte les 22 Arcanes majeurs de Fate's Hand, qui
   n'existent dans aucun SRD. `src/tools/gen-srd-layer.mjs` garde donc sa
   propre liste de 14 et ne doit jamais recevoir `arcana` : un générateur SRD
   qui produirait un genre FH mélangerait les deux couches (loi §0.12).
   Un genre inconnu est un rejet bruyant, jamais une clef acceptée en silence
   — c'est la seule défense contre `spel`.

   ⭐ RÉVISION DU 2026-08-12 — `training` est le genre 16, et le SECOND qui ne
   vienne pas de fh-srd. Il porte la TROISIÈME dépense du pool de compétences
   d'Eric : une langue supplémentaire, une arme exotique, le Garrot. Un
   training n'a NI PALIER NI BONUS — il débloque, il ne bonifie pas — et c'est
   exactement pourquoi il ne pouvait pas être un `tool` avec un champ en moins :
   tout lecteur aurait dû tester un champ pour savoir ce qu'il tenait (§0.6).
   Il coûte un nombre variable de points, et ne s'achète qu'à partir du niveau
   4 sauf dérogation portée par du contenu. Comme `arcana`, ouvrir le genre est
   du CONTRAT : le travail de l'architecte, et il précède le lot de contenu.
   `gen-srd-layer.mjs` garde ses 14 et ne doit jamais le recevoir non plus.

   ⭐ RÉVISION DU 2026-08-20 — `weapon-mastery` (8) et `weapon-property` (11)
   sont les genres 17 et 18, et ILS VIENNENT DE fh-srd (lot 19 : les deux blocs
   de la page 90 du SRD 5.2.1, que notre extraction jetait en silence depuis le
   début). Ce sont deux fichiers d'export de plus, pas du contenu maison.

   🔴 CE QUI CHANGE DANS LA PHRASE CI-DESSUS, ET IL FAUT LE LIRE : ce paragraphe
   répète trois fois que « `gen-srd-layer.mjs` garde ses 14 ». La RÈGLE était
   juste, le CHIFFRE était devenu faux. Ce que le générateur SRD doit refuser,
   ce sont les genres FATE'S HAND — `arcana`, `training` — parce qu'un
   générateur SRD qui produirait du contenu maison mélangerait les deux couches
   (loi §0.12). Il n'a jamais eu à refuser un genre SRD DE PLUS, et le SRD vient
   d'en publier deux : sa liste passe à 16. Un nombre gelé aurait fermé la porte
   à la source elle-même.

   ⚠️ ET LE COMPTE DE MAÎTRISES N'EST PAS UN GENRE : il arrive comme un CHAMP
   sur les classes (`class.weapon_mastery_count`, 5 classes sur 12). Le vivier
   d'armes éligibles, lui, n'entre pas du tout — c'est une RELATION (classe ×
   background × espèce), donc une règle Fate's Hand, pas une extraction.

   ⭐ RÉVISION DU 2026-08-23 (lot 93) — `item-value` est le genre 19, et IL VIENT
   de fh-srd (lot 92) : le barème des prix par rareté, UN record par langue.

   🔴 CE PARAGRAPHE-CI EST LA TROISIÈME COPIE D'UNE LISTE, ET C'EST LA COPIE DU
   GÉNÉRATEUR QUI VIENT DE COÛTER UNE JOURNÉE. `gen-srd-layer.mjs` nommait seize
   genres en dur quand la source en portait dix-sept ; `item-value` n'a provoqué
   aucune erreur — il était simplement absent de la couche. Le générateur ne
   garde plus de LISTE : il DÉRIVE ses genres des exports fh-srd et refuse,
   nommément, ce qu'il ne doit pas produire. Ce qu'il refuse toujours, ce sont
   les genres MAISON — `arcana`, `training` — parce qu'un générateur SRD qui
   produirait du contenu maison mélangerait les deux couches (loi §0.12).
   ⛔ La phrase « `gen-srd-layer.mjs` garde ses 14 », répétée trois fois plus
   haut, ne décrit plus rien : elle disait une RÈGLE avec un CHIFFRE, et c'est
   le chiffre qui a fermé la porte à la source. Ici, la liste reste écrite —
   c'est un CONTRAT, et un contrat s'ouvre par une révision qu'un humain lit.

   ⭐ RÉVISION DU 2026-08-24 (lot 101) — `class-option` est le genre 20, et IL
   VIENT de fh-srd (lot 100) : les 28 manifestations occultes et les 10
   métamagies, qui sont DANS LE LIVRE et n'avaient jamais été extraites. 38
   records par langue.

   🔴 ET LE GARDE DU LOT 93 A MORDU POUR DE VRAI, sur ce genre-ci, À L'IMPORT
   DU MODULE : `gen-srd-layer.mjs` a REFUSÉ de produire la couche en nommant le
   genre et les DEUX fichiers à ouvrir. C'est le contraste que ce dépôt garde —
   la même situation sautait en silence il y a deux jours, et `item-value` est
   resté absent de la couche une journée entière sans que rien ne rougisse.
   ⭐ Ici, rien n'a pu être produit tant que le contrat n'était pas révisé : le
   refus est arrivé AVANT la donnée, pas après.

   ⚠️ CE QUE `class-option` N'A PAS : d'empreinte de correspondance FR↔EN. Le
   lot 100 a mesuré et REFUSÉ d'en poser une (38 contre 38, mais ni le coût ni
   le niveau ne discriminent — c'est un groupe ouvert). Une clef anglaise des
   deux côtés ne dit donc PAS que les deux catalogues sont appariés record par
   record ; ils ne le sont pas encore.

   ⭐ RÉVISION DU 2026-08-24 (lot 95) — `shelving` est le genre 21, et c'est le
   PREMIER genre de la couche `srfh` : ni le livre, ni Fate's Hand, mais les
   décisions de RANGEMENT d'Eric (416 records, `aisle` + `shelf`, plus
   `extends` vers le record SRD que chacun habille).

   ⛔ IL N'APLATIT RIEN, ET C'EST LA RAISON DU GENRE À PART. Un record
   `shelving` s'AJOUTE ; il ne modifie aucun record `srd:`. Ranger un objet
   n'est pas une donnée du livre — verser `aisle` dans le record `gear`
   mélangerait la copie fidèle et une décision d'Eric dans la même couche, ce
   que la loi §0.12 interdit. La couche EMPILE, elle n'aplatit pas.

   ⚠️ PUBLIÉ EN ANGLAIS SEULEMENT, et ce n'est PAS un manque à combler ici :
   `exports/srfh/` n'existe qu'en anglais chez fh-srd. ⛔ Ne fabrique pas un
   `srfh:shelving:fr:` en traduisant — ce serait inventer une source.

   ⭐ RÉVISION DU 2026-09-08 (lot 181) — `gem` est le genre 22, et c'est le
   SECOND genre Fate's Hand, après `arcana`. Il porte les 54 gemmes qu'Eric a
   dictées le 2026-09-08, sur douze paliers de valeur (10 po → 50 000 po).

   ⛔ POURQUOI PAS `gear`, ET POURQUOI PAS `item`. Le SRD est PROPRIÉTAIRE de
   `gear` : y verser 54 records maison mélangerait la copie fidèle et du
   contenu d'Eric dans le même seau (§0.12), et un consommateur qui compterait
   « les 82 objets d'aventure du livre » en trouverait 136. `item` est le genre
   des objets MAGIQUES — rareté, harmonisation — or une gemme reste NON
   MAGIQUE : sa valeur vient de sa taille, de sa pureté, de sa taille lapidaire
   et de sa provenance, jamais d'un enchantement.

   🔴 ET OUVRIR CE GENRE DÉSARME UNE PORTE, EXACTEMENT COMME `shelving` EN 95.
   Le refus ④ de `gen-srd-layer.mjs` (« un genre que le contrat ne déclare
   pas ») cesse de couvrir `gem` à la seconde où cette ligne est écrite. C'est
   pourquoi `gem` entre dans `GENRES_HORS_SRD` DANS LE MÊME GESTE — le refus ①
   prend le relais, et il le refuse pour SON motif : un genre maison.

   ⚠️ CE QU'IL NE PORTE PAS, arbitrage d'Eric du 2026-09-08 : aucun champ « de
   la Forêt des Démons ». La même azurite est ordinaire ou de la Forêt selon OÙ
   elle a été trouvée — propriété d'INSTANCE, portée par la ligne possédée
   (`gear[N]`), jamais par le catalogue. ⚠️ Et aucun nom français : la source du
   vault porte `name_fr` et `tier_fr`, mais une couche NE MÉLANGE PAS LES
   LANGUES. Ils restent au vault jusqu'à ce qu'une `fh-gems-fr` existe.

   ⭐ RÉVISION DU 2026-12-27 (lot 402) — `catalyst` est le genre 23, un genre
   Fate's Hand : les 562 catalyseurs du Soulforge, la DONNÉE que le plan
   `Catalyst` consulte. ⛔ PAS `gear` : Eric a refusé d'en faire des objets du
   catalogue (24/09), et un genre à lui, SANS rangement, le tient par
   construction. Il entre dans `GENRES_HORS_SRD` DANS LE MÊME GESTE. */
export const GENRES = [
  "arcana", "armor", "background", "catalyst", "class", "class-option", "class-progression", "feat", "gear",
  "gem", "glossary", "item", "item-value", "monster", "shelving", "skill", "species", "spell", "tool", "training", "weapon",
  "weapon-mastery", "weapon-property"
];
const GENRE_SET = new Set(GENRES);

/* Reprise LITTÉRALE de `$defs/safeKey` du schéma. Le garde de dérive compare
   les deux listes ; les modifier séparément est ce qu'il empêche. */
export const FORBIDDEN_KEYS = [
  "__proto__", "constructor", "prototype", "script", "Script",
  "javascript", "eval", "exec", "function", "Function"
];
const FORBIDDEN_KEY = new Set(FORBIDDEN_KEYS);

/* Les grammaires du schéma, reprises telles quelles. Elles sont EXPORTÉES pour
   que le garde de dérive puisse les comparer, une par une, au fichier de
   schéma sur le disque : un garde qui ne voit pas ce qu'il garde ne garde
   rien. */
export const PATTERNS = {
  layerId: /^[a-z0-9][a-z0-9._-]{0,79}$/,
  lang: /^[a-z]{2}(-[A-Z]{2})?$/,
  flag: /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/,
  recordId: /^[a-z0-9][a-z0-9-]*(:[a-z0-9][a-z0-9._-]*){2,3}$/,
  slug: /^[a-z0-9][a-z0-9-]{0,119}$/,
  sha256: /^[0-9a-f]{64}$/,
  changePath: /^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*|\[[a-z][a-z0-9:_-]*\])*$/
};
const LAYER_ID = PATTERNS.layerId;
const LANG = PATTERNS.lang;
const FLAG = PATTERNS.flag;
const RECORD_ID = PATTERNS.recordId;
const SLUG = PATTERNS.slug;
const SHA256 = PATTERNS.sha256;
export const CHANGE_PATH = PATTERNS.changePath;

/* Les clefs autorisées par opération. Listes FERMÉES : une clef en trop est un
   rejet, pas un champ ignoré (même discipline que la liste fermée de réglages
   par type de jet, lot 5 exigence A). */
const KEYS_ADD = new Set(["op", "name", "slug", "data", "attribution", "source", "contentHash"]);
/* `remove` est entré le 2026-08-08 (lot 17) : une clef SŒUR de `changes`, une
   liste de chemins de la même grammaire. Les deux peuvent coexister ; au moins
   l'une des deux doit être là, sans quoi le patch ne change rien.
   EXPORTÉE pour le garde de dérive : une clef ajoutée au schéma sans l'être ici
   serait acceptée par la norme et refusée par son exécution — et l'écart ne se
   verrait qu'au chargement d'une vraie couche, chez quelqu'un d'autre. */
export const PATCH_KEYS = ["op", "changes", "remove", "note", "attribution"];
const KEYS_PATCH = new Set(PATCH_KEYS);
const KEYS_DISABLE = new Set(["op", "reason"]);
const KEYS_LAYER = new Set([
  "schema", "id", "version", "name", "lang", "units", "flags", "ruleValues",
  "attribution", "description", "records"
]);
const UNITS = { distance: ["m", "ft"], weight: ["kg", "lb"] };

class LayerError extends Error {}

function fail(origin, what) {
  throw new LayerError(`fhpc/layers: ${origin} — ${what}`);
}

export function sha256(bytes) {
  return sha256Portable(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
}

/* Octets → texte. Une couche arrive en octets (c'est un fichier) ; une chaîne
   est acceptée pour les suites, et son empreinte est celle de son encodage
   UTF-8. Tout le reste est refusé : un objet déjà analysé n'a pas d'octets,
   donc pas d'empreinte (voir l'en-tête).
   ⚠️ Rend un `Uint8Array` NU, pas un `Buffer` Node (lot 32) — `Buffer` EST un
   `Uint8Array`, donc rien qui ne lisait que la forme commune ne casse ; ce
   qui aurait cassé, c'est un appelant qui utilisait une méthode PROPRE à
   `Buffer` (`.toString("utf8")` notamment) — le seul appelant, `readLayer`,
   est corrigé dans le même lot. */
function bytesOf(input, origin) {
  if (typeof input === "string") return new TextEncoder().encode(input);
  if (input instanceof Uint8Array) return input;
  fail(origin, "register attend les OCTETS du fichier de couche (Buffer, Uint8Array ou chaîne UTF-8), " +
    "pas un document déjà analysé : l'empreinte de build.layers[].hash est celle des octets.");
}

/* L'analyse. Le reviver voit CHAQUE clef, y compris `__proto__` — que
   `JSON.parse` pose bien en propriété propre et soumet au reviver (vérifié,
   Node 24). C'est le seul endroit où une clef dangereuse peut être arrêtée
   avant d'exister. */
function parseSafely(text, origin) {
  let doc;
  try {
    doc = JSON.parse(text, function (key, value) {
      if (FORBIDDEN_KEY.has(key)) {
        fail(origin, `clef interdite « ${key} » dans le document — une couche est de la DONNÉE, ` +
          "jamais du code, et jamais un vecteur de pollution de prototype (décision Q4).");
      }
      return value;
    });
  } catch (error) {
    if (error instanceof LayerError) throw error;
    fail(origin, `JSON illisible — ${error.message}`);
  }
  if (!isPlainObject(doc)) fail(origin, "le document racine doit être un objet fh-layer/1.");
  return doc;
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value, { origin, what, pattern, min = 1, max = Infinity }) {
  if (typeof value !== "string") fail(origin, `${what} doit être une chaîne.`);
  if (value.length < min) fail(origin, `${what} ne peut pas être vide.`);
  if (value.length > max) fail(origin, `${what} dépasse ${max} caractères.`);
  if (pattern && !pattern.test(value)) fail(origin, `${what} ne respecte pas sa forme (« ${value} »).`);
  return value;
}

function assertClosedKeys(object, allowed, { origin, what }) {
  for (const key of Object.keys(object)) {
    if (!allowed.has(key)) {
      fail(origin, `${what} porte la clef inconnue « ${key} » — aucune clef n'est ignorée en silence ` +
        `(attendu : ${[...allowed].join(", ")}).`);
    }
  }
}

/* 🔄 LOT 390 — RÉVISION DU CONTRAT (ARCHI 35, Q2 → a) : `author`, l'auteur, une chaîne. Facultatif ici — le
   SRD, Fate's Hand et les livres du joueur ne le portent pas ; c'est le juge d'un catalog de créateur
   (`catalog.mjs`) qui l'EXIGE. EXPORTÉE pour le garde de dérive : une clef ouverte dans le schéma seul serait
   acceptée par la norme et refusée ici. */
export const ATTRIBUTION_KEYS = ["license", "author", "text", "url"];
function assertAttribution(value, { origin, what }) {
  if (!isPlainObject(value)) fail(origin, `${what} doit être un objet.`);
  assertClosedKeys(value, new Set(ATTRIBUTION_KEYS), { origin, what });
  assertString(value.license, { origin, what: `${what}.license`, max: 80 });
  if (value.author !== undefined) assertString(value.author, { origin, what: `${what}.author`, max: 200 });
  for (const key of ["text", "url"]) {
    if (value[key] !== undefined && typeof value[key] !== "string") {
      fail(origin, `${what}.${key} doit être une chaîne.`);
    }
  }
}

function assertEntry(entry, { origin, genre, id }) {
  const what = `records.${genre}["${id}"]`;
  if (!isPlainObject(entry)) fail(origin, `${what} doit être un objet.`);
  const op = entry.op === undefined ? "add" : entry.op;

  if (op === "add") {
    assertClosedKeys(entry, KEYS_ADD, { origin, what });
    assertString(entry.name, { origin, what: `${what}.name`, max: 200 });
    if (entry.slug !== undefined) assertString(entry.slug, { origin, what: `${what}.slug`, pattern: SLUG });
    if (!isPlainObject(entry.data)) fail(origin, `${what}.data doit être un objet — un record « add » porte son contenu.`);
    if (entry.attribution !== undefined) assertAttribution(entry.attribution, { origin, what: `${what}.attribution` });
    if (entry.source !== undefined) {
      if (!isPlainObject(entry.source)) fail(origin, `${what}.source doit être un objet.`);
      assertClosedKeys(entry.source, new Set(["id", "locator", "version"]), { origin, what: `${what}.source` });
      assertString(entry.source.id, { origin, what: `${what}.source.id`, max: 120 });
    }
    if (entry.contentHash !== undefined) {
      assertString(entry.contentHash, { origin, what: `${what}.contentHash`, pattern: SHA256 });
    }
    return "add";
  }

  if (op === "patch") {
    assertClosedKeys(entry, KEYS_PATCH, { origin, what });
    if (entry.changes === undefined && entry.remove === undefined) {
      fail(origin, `${what} ne porte ni changes ni remove — un patch qui ne change rien n'est pas un patch.`);
    }
    if (entry.changes !== undefined) {
      if (!isPlainObject(entry.changes)) fail(origin, `${what}.changes doit être un objet chemin → valeur.`);
      const paths = Object.keys(entry.changes);
      if (paths.length === 0) fail(origin, `${what}.changes est vide — un patch qui ne change rien n'est pas un patch.`);
      for (const path of paths) {
        if (path.length > 200 || !CHANGE_PATH.test(path)) {
          fail(origin, `${what}.changes : chemin mal formé « ${path} ».`);
        }
      }
    }
    /* `remove` : une LISTE de chemins, de la même grammaire que `changes`.
       Un tableau vide est refusé pour la même raison qu'un `changes` vide —
       une clef posée qui ne fait rien est une intention qu'on croit tenue. */
    if (entry.remove !== undefined) {
      if (!Array.isArray(entry.remove)) {
        fail(origin, `${what}.remove doit être un tableau de chemins — la clef sœur de changes, ` +
          "et jamais une valeur sentinelle posée DANS changes.");
      }
      if (entry.remove.length === 0) {
        fail(origin, `${what}.remove est vide — un retrait qui ne retire rien n'est pas un retrait.`);
      }
      for (const path of entry.remove) {
        if (typeof path !== "string" || path.length > 200 || !CHANGE_PATH.test(path)) {
          fail(origin, `${what}.remove : chemin mal formé « ${path} ».`);
        }
      }
    }
    if (entry.attribution !== undefined) assertAttribution(entry.attribution, { origin, what: `${what}.attribution` });
    if (entry.note !== undefined && typeof entry.note !== "string") fail(origin, `${what}.note doit être une chaîne.`);
    return "patch";
  }

  if (op === "disable") {
    assertClosedKeys(entry, KEYS_DISABLE, { origin, what });
    if (entry.reason !== undefined && typeof entry.reason !== "string") fail(origin, `${what}.reason doit être une chaîne.`);
    return "disable";
  }

  fail(origin, `${what}.op vaut « ${entry.op} » — les trois seules opérations sont add, patch et disable.`);
}

/** Valide la forme d'un document fh-layer/1 déjà analysé. Jette au premier
 *  manquement, en NOMMANT le chemin fautif : un rejet qui ne dit pas où oblige
 *  à deviner, et deviner est ce que ce dépôt paye le plus cher. */
export function assertLayerShape(doc, origin = "(couche)") {
  assertClosedKeys(doc, KEYS_LAYER, { origin, what: "le document" });
  if (doc.schema !== "fh-layer/1") {
    fail(origin, `schema vaut « ${doc.schema} » — ce bloc ne monte que des documents fh-layer/1.`);
  }
  assertString(doc.id, { origin, what: "id", pattern: LAYER_ID });
  assertString(doc.version, { origin, what: "version", max: 40 });
  assertString(doc.name, { origin, what: "name", max: 200 });
  assertString(doc.lang, { origin, what: "lang", pattern: LANG });

  if (!Array.isArray(doc.flags)) fail(origin, "flags doit être un tableau (vide autorisé) — une couche déclare toujours ses drapeaux.");
  for (const flag of doc.flags) assertString(flag, { origin, what: "un drapeau de flags", pattern: FLAG, max: 60 });

  if (doc.ruleValues !== undefined) {
    if (!isPlainObject(doc.ruleValues)) fail(origin, "ruleValues doit être un objet.");
    for (const [key, value] of Object.entries(doc.ruleValues)) {
      assertString(key, { origin, what: `la clef de règle « ${key} »`, pattern: FLAG, max: 60 });
      if (typeof value !== "number" && typeof value !== "boolean") {
        fail(origin, `ruleValues["${key}"] doit être un nombre ou un booléen — jamais du texte affichable ` +
          "(loi §0.13), jamais un objet (une couche ne transporte pas de mécanique, décision Q4).");
      }
    }
  }

  assertAttribution(doc.attribution, { origin, what: "attribution" });

  if (doc.description !== undefined && typeof doc.description !== "string") fail(origin, "description doit être une chaîne.");

  if (doc.units !== undefined) {
    if (!isPlainObject(doc.units)) fail(origin, "units doit être un objet.");
    assertClosedKeys(doc.units, new Set(Object.keys(UNITS)), { origin, what: "units" });
    for (const [key, allowed] of Object.entries(UNITS)) {
      if (doc.units[key] !== undefined && !allowed.includes(doc.units[key])) {
        fail(origin, `units.${key} vaut « ${doc.units[key] }» — attendu ${allowed.join(" ou ")}.`);
      }
    }
  }

  if (!isPlainObject(doc.records)) fail(origin, "records doit être un objet de genres.");
  const counts = {};
  let total = 0;
  for (const [genre, entries] of Object.entries(doc.records)) {
    if (!GENRE_SET.has(genre)) {
      fail(origin, `genre inconnu « ${genre} » — les ${GENRES.length} genres sont ${GENRES.join(", ")}. ` +
        "Un genre neuf entre par une révision explicite de fh-layer/1, jamais par une faute de frappe acceptée.");
    }
    if (!isPlainObject(entries)) fail(origin, `records.${genre} doit être un objet id → record.`);
    for (const [id, entry] of Object.entries(entries)) {
      assertString(id, { origin, what: `l'id de record « ${id} » (genre ${genre})`, pattern: RECORD_ID });
      assertEntry(entry, { origin, genre, id });
      total += 1;
    }
    counts[genre] = Object.keys(entries).length;
  }
  return { counts, total };
}

/** Le seul chemin d'entrée d'une couche : des octets → un document validé,
 *  son empreinte, et le compte de ses records. */
export function readLayer(input, origin = "(couche sans nom de fichier)") {
  const bytes = bytesOf(input, origin);
  const hash = sha256(bytes);
  const document = parseSafely(new TextDecoder("utf-8").decode(bytes), origin);
  const named = `${origin} [${typeof document.id === "string" ? document.id : "id illisible"}]`;
  const { counts, total } = assertLayerShape(document, named);
  return { document, hash, counts, total, origin };
}

export function isGenre(kind) {
  return GENRE_SET.has(kind);
}

export function assertGenre(kind) {
  if (typeof kind !== "string" || !GENRE_SET.has(kind)) {
    throw new LayerError(
      `fhpc/layers: genre inconnu « ${kind} » — les ${GENRES.length} genres sont ${GENRES.join(", ")}.`
    );
  }
  return kind;
}

export function isForbiddenKey(key) {
  return FORBIDDEN_KEY.has(key);
}

export { LayerError };
