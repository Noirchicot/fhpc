/* ══ LA PROJECTION PUBLIQUE DES DÉCISIONS ═══════════════════════════════════
   Ce carnet ne fabrique aucune règle et ne modifie aucun choix. Il relit les
   seules déclarations mécaniques que le contrat de couche porte vraiment,
   puis rend ce que `choose`, `set` et `clear` peuvent faire bouger avant le
   prochain `rebuild`.

   Une décision multiple publie son PLAN (compteurs globaux) et ses ÉTAPES
   consommables. Les chemins déjà choisis sont conservés : un constructeur
   peut donc effacer ou remplacer exactement ce qu'il avait posé. Les places
   manquantes reçoivent un chemin générique valide ; la dérivation juge une
   compétence par sa racine et par la liste `from`, jamais par un nom de trait.

   Aucun mot affichable ne vit ici. `status`, `mode` et les options sont des
   identifiants ; les verrous sont les violations structurées du lot 27. */

import { buildViolation } from "./validate.mjs";
import { ABILITY_KEYS, allowedSlugs, indexSkills } from "./skills.mjs";
import { REPONSE_DE_LIGNEE, optionDeLignee, ligneeLanceDesSorts, caracteristiquesOffertes, bourseDeLEspece } from "./lignee.mjs";
import { CHEMIN_LANGUES_DE_CREATION, acquisDe, languesDeCreation, optionsValeurs } from "./acquis.mjs";

const STATUS = Object.freeze({ pending: "pending", answered: "answered", locked: "locked" });

function sorted(values) {
  return [...new Set(values.filter((value) => typeof value === "string"))].sort();
}

function viewsOf(query, kind) {
  const views = query({ kind });
  return Array.isArray(views) ? views : [];
}

function recordProvenance(mode, kind, view, field) {
  return { mode, kind, id: view.id, field };
}

function finish(entry, lock) {
  entry.remaining = Math.max(0, entry.expected - entry.answered);
  if (lock) {
    entry.status = STATUS.locked;
    entry.lock = lock;
  } else {
    entry.status = entry.remaining === 0 ? STATUS.answered : STATUS.pending;
  }
  return entry;
}

function explicitCost(declaration) {
  return declaration && Number.isInteger(declaration.cost) ? declaration.cost : undefined;
}

/* ══ LOT 71 — QUEL RECORD EST RETENU POUR UN GENRE : UN SEUL ÉCRIVAIN ═════
   ⛔ CETTE FONCTION EXISTE PARCE QUE LA RÉPONSE ÉTAIT ÉCRITE À DEUX ENDROITS,
   ET QUE LES DEUX SE CONTREDISAIENT.

   Le lot 43 a tranché : *« l'inheritance est **livrée, non choisie** »*. Quand
   un genre ne porte plus qu'UN SEUL record — ce que la couche FH fait
   exprès : elle `disable` les quatre backgrounds du SRD et n'en publie qu'un,
   `fh:background:en:inheritance` — ce record EST l'arrière-plan du
   personnage, sans qu'aucun `choose` ne l'ait désigné. `projectDecisions`
   appliquait bien ce repli **pour les sous-plans** (`background.boost`,
   `background.originFeat[0]`), qui sortaient donc « répondus ».

   🔴 **Mais `refPlan` l'ignorait**, et publiait `background` en `0/1` pour
   toujours. Le carnet se contredisait lui-même, et ça se voyait à l'écran :
   Review — qui lit le carnet, fidèlement — affichait « Inheritance : 0 of 1 ·
   done · done », **la seule étape non faite**, pendant que l'écran
   Inheritance montrait ses deux cercles cochés et laissait `Validate`
   avancer. Signalé par Eric le 2026-08-15 : *« inheritance ne se valide
   pas »*.

   ⚠️ LA PORTÉE EST ÉTROITE, ET C'EST VOULU : **un menu à plusieurs options ne
   se résout JAMAIS tout seul.** Avec douze classes ou neuf espèces, ce repli
   ne se déclenche pas — il ne devinerait pas, il choisirait à la place du
   joueur. Il ne vaut que pour un genre réduit à un seul record par sa pile.

   📌 Et le plan le DIT : `delivered: true`. Un écran a le droit de savoir que
   ce record est arrivé avec la pile plutôt que d'avoir été choisi — sans
   quoi il afficherait un menu à une seule entrée, déjà cochée, qui ne sert à
   rien. */
export function resolvedRef(query, choices, kind) {
  const choice = choices.find((entry) => entry && entry.path === kind);
  const options = sorted(viewsOf(query, kind).map((view) => view.id));
  if (choice) return { id: choice.ref && choice.ref.kind === kind ? choice.ref.id : null, options, choice, delivered: false };
  if (options.length === 1) return { id: options[0], options, choice: null, delivered: true };
  return { id: null, options, choice: null, delivered: false };
}

function refPlan(query, choices, kind) {
  const { choice, options, id, delivered } = resolvedRef(query, choices, kind);
  const selected = id === null ? [] : [id];
  let lock = null;
  if (choice && selected.length === 0) {
    lock = buildViolation("decision.kind-mismatch", {
      path: kind,
      expectedKind: kind,
      actualKind: choice.ref && typeof choice.ref.kind === "string" ? choice.ref.kind : "value"
    }, kind);
  } else if (selected.length > 0 && !options.includes(selected[0])) {
    lock = buildViolation("decision.option-unavailable", {
      path: kind, selected: selected[0], options: options.join(", ") || "none"
    }, kind);
  }
  const plan = { path: kind, options, selected, expected: 1, answered: selected.length };
  if (delivered) plan.delivered = true;
  return finish(plan, lock);
}

function skillsIndex(query) {
  return indexSkills(viewsOf(query, "skill"));
}

function skillOptions(declaration, skills) {
  const allowed = allowedSlugs(declaration, skills);
  return allowed === null ? null : sorted([...allowed]);
}

function multiPlan({ choices, root, basePath, options, expected, provenance: from, cost,
  countKey = "skill-grant.count-mismatch" }) {
  const prefix = `${basePath}[`;
  const candidates = choices.filter((choice) => choice && choice.path !== root &&
    (choice.path.startsWith(`${root}.`) || choice.path.startsWith(`${root}[`)) &&
    choice.value !== undefined && (options.includes(choice.value) || choice.path === basePath || choice.path.startsWith(prefix)));
  const selected = candidates.filter((choice) => typeof choice.value === "string" && options.includes(choice.value));
  const invalid = candidates.find((choice) => !options.includes(choice.value));
  let lock = invalid ? buildViolation("decision.option-unavailable", {
    path: invalid.path, selected: String(invalid.value), options: options.join(", ") || "none"
  }, invalid.path) : null;
  /* LOT 360 — la clef du sur-compte se PASSE (`countKey`) : un choix de capacité ne compte
     pas des compétences. Le défaut est celui d'avant, mot pour mot — rien ne change pour
     les compétences et les lignées. */
  if (!lock && selected.length > expected) {
    lock = buildViolation(countKey, {
      root, declared: expected, actual: selected.length, answers: selected.map((choice) => choice.value).join(", ") || "none"
    }, root);
  }

  const plan = { path: basePath, options, selected: selected.map((choice) => choice.value), expected, answered: selected.length, provenance: from };
  if (cost !== undefined) plan.cost = cost;
  const entries = [finish(plan, lock)];

  let next = 0;
  for (const choice of candidates) {
    const valid = typeof choice.value === "string" && options.includes(choice.value);
    const step = {
      path: choice.path,
      options,
      selected: valid ? [choice.value] : [],
      expected: 1,
      answered: valid ? 1 : 0,
      provenance: from
    };
    if (cost !== undefined) step.cost = cost;
    entries.push(finish(step, valid ? null : buildViolation("decision.option-unavailable", {
      path: choice.path, selected: String(choice.value), options: options.join(", ") || "none"
    }, choice.path)));
    const match = /\[([0-9]+)\]$/.exec(choice.path);
    if (match) next = Math.max(next, Number(match[1]) + 1);
  }
  /* LOT 43, §3e-bis — LE COMPTE DE CRÉNEAUX MANQUANTS, CORRIGÉ. AVANT : la
     boucle partait de `selected.length` (les réponses VALIDES seulement), et
     ignorait qu'un candidat INVALIDE occupe déjà un créneau réel (rendu, avec
     son propre chemin) — un document dont une classe plus étroite succède à
     une plus large (rogue reprenant les deux compétences d'un magicien) en
     obtenait CINQ créneaux pour `expected: 4` : les deux candidats existants
     (un valide, un invalide) PLUS `expected − selected.length = 3` neufs, au
     lieu de `expected − candidates.length = 2`. APRÈS : chaque candidat, valide
     ou non, compte comme un créneau déjà occupé — le compte de créneaux
     RENDUS reste `expected`, quel que soit le nombre de candidats invalides
     parmi eux. Un document sans aucun candidat invalide (le cas courant)
     donne `candidates.length === selected.length` : ce chemin ne bouge pas. */
  const missingSlots = Math.max(0, expected - candidates.length);
  for (let missing = 0; missing < missingSlots; missing += 1) {
    while (entries.some((entry) => entry.path === `${basePath}[${next}]`)) next += 1;
    const step = { path: `${basePath}[${next}]`, options, selected: [], expected: 1, answered: 0, provenance: from };
    if (cost !== undefined) step.cost = cost;
    entries.push(finish(step));
    next += 1;
  }
  return entries;
}

/* LOT 43, §1c — UN RECORD QUI NE NOMME PAS SES CLEFS NE LES RESTREINT PAS.
   Règle GÉNÉRIQUE, écrite en vocabulaire de moteur (`ABILITY_KEYS`, lu là où
   le moteur le tient déjà — `skills.mjs` — jamais recopié en dur) : ⛔ aucun
   mot Fate's Hand ici. Avant ce lot, `ability_keys` absent faisait sortir tôt
   avec `[]` — c'était le trou du §0.4 : sans plan, aucun boost ne pouvait
   jamais être jugé, ni compté ni plafonné.

   LOT 43, §1d — `validate()` DOIT REFUSER UNE RÉPARTITION ILLÉGALE. Deux
   fautes possibles, deux clefs : un point posé sur UNE SEULE caractéristique
   au-delà de 2 (`background.boost-cap-exceeded`, jugé par candidat — c'est le
   patron du plafond par carac) et un TOTAL qui ne vaut pas exactement 3
   (`background.boost-total-mismatch`, jugé une fois le reste propre — c'est
   le patron du total, sur celui de `skill-grant.count-mismatch` : un compte
   qui ne correspond pas se nomme, qu'il soit trop haut OU trop bas). */
const BOOST_CAP = 2;
const BOOST_TOTAL = 3;

function backgroundBoostPlan(choices, view) {
  const data = view.record.data || {};
  const restricted = Array.isArray(data.ability_keys);
  const options = sorted(restricted ? data.ability_keys : ABILITY_KEYS);
  const candidates = choices.filter((choice) => choice && /^background\.boost\.[a-z]{3}$/.test(choice.path || ""));
  const selected = [];
  let points = 0;
  let lock = null;
  const stepLocks = new Map();
  for (const choice of candidates) {
    const key = choice.path.slice("background.boost.".length);
    if (!options.includes(key)) {
      const violation = buildViolation("background.boost-disallowed", {
        path: choice.path, backgroundId: view.id, abilityKeys: options.join(", ")
      }, choice.path);
      stepLocks.set(choice.path, violation);
      lock ||= violation;
      continue;
    }
    if (!Number.isInteger(choice.value) || choice.value <= 0) {
      const violation = buildViolation("decision.option-unavailable", {
        path: choice.path, selected: String(choice.value), options: options.join(", ") || "none"
      }, choice.path);
      stepLocks.set(choice.path, violation);
      lock ||= violation;
      continue;
    }
    if (choice.value > BOOST_CAP) {
      const violation = buildViolation("background.boost-cap-exceeded", {
        path: choice.path, value: choice.value, cap: BOOST_CAP
      }, choice.path);
      stepLocks.set(choice.path, violation);
      lock ||= violation;
      continue;
    }
    selected.push(key);
    points += choice.value;
  }
  /* LE TOTAL, JUGÉ UNE FOIS LE RESTE PROPRE. Un candidat déjà en faute (clef
     hors catalogue, valeur illisible, plafond dépassé) a DÉJÀ son verrou — un
     second verrou de total par-dessus accuserait le total d'une faute qui est
     en réalité celle d'un seul candidat (exactement le défaut du §3e-bis). */
  /* ══ 🔴 UN BUDGET EN COURS N'EST PAS UN BUDGET FAUTIF — Eric, 2026-09-13 ═══
     *« Dans ability boost, ça passe en rouge dès le premier +1 posé, ça devrait
     passer en bleu, car EN PROCESS PAS ILLÉGAL, tu comprends ? »*

     🪤 CE QU'IL RENVERSE EST UNE DÉCISION DU LOT 194, PAS UN ACCIDENT. Ce même
     corpus écrivait, le 10/09 : *« ⛔ ET LE GARDE NE SE DESSERRE PAS D'UN
     POUCE : un SEUL point posé sur trois rougit toujours (le geste est commencé
     et incomplet). »* Ce n'est donc pas un desserrage — c'est l'arbitrage
     d'Eric qui remplace celui de l'architecte, et il est cité ici avec sa
     question pour qu'on ne le redécouvre pas à l'envers dans six semaines.

     📏 MESURÉ AVANT (Playwright, pile Fate's Hand, un seul `+1` posé sur 3) :
       intact   → `status: "pending"`, `trop: false`, consigne « 0 of 3 points spent… »
       après +1 → `status: "locked"`, `trop: TRUE`, **consigne DISPARUE**
     La bande qui explique comment faire s'effaçait à l'instant précis où le
     joueur venait de commencer à le faire.

     ⭐ LA LOI, EN TROIS LIGNES, ET ELLE ALIGNE ENFIN LES DEUX BUDGETS :
       · ILLÉGAL (rouge) = `points > BOOST_TOTAL`, ou une pose refusée (un
         `stepLock` de candidat : clef hors catalogue, valeur illisible,
         plafond de 2 dépassé) — tout cela est jugé PAR CANDIDAT, au-dessus ;
       · EN COURS (bleu) = `0 < points < BOOST_TOTAL` ;
       · et c'est le PLAN qui retient la porte, le `Done` et l'étape :
         `answered: 1 / expected: 3` ne se déclare jamais satisfait.
     ⭐ LE LOT 194 AVAIT DÉJÀ ÉCRIT LA PHRASE QUI TRANCHE, il ne l'appliquait
     qu'à zéro : *« un verrou par-dessus rendait “pas encore fait” indiscernable
     de “mal fait” »*. Elle vaut pour un point comme pour zéro.
     ⭐ ET L'ÉCART QUE LE 194 AVAIT NOMMÉ SANS LE FERMER SE FERME ICI :
     *« `species.skillBudget` à 0 sur 2 ne porte AUCUN verrou. Deux budgets,
     deux jugements — c'était l'écart, pas la règle. »* Un seul jugement, désormais.
     ⛔ CE QUI NE BOUGE PAS D'UN POUCE : un budget DÉPASSÉ rougit toujours (les
     gardes 7 sexies et 7 septies de `glisser.test.mjs`), et le plafond de 2 par
     caractéristique refuse toujours sa pose, par candidat. */
  if (!lock && candidates.length > 0 && points > BOOST_TOTAL) {
    lock = buildViolation("background.boost-total-mismatch", {
      backgroundId: view.id, total: points, expected: BOOST_TOTAL
    }, "background.boost");
  }
  const from = recordProvenance("offered", "background", view, "ability_keys");
  const plan = finish({ path: "background.boost", options, selected: sorted(selected), expected: BOOST_TOTAL, answered: points, provenance: from }, lock);
  const entries = [plan];
  for (const choice of candidates) {
    const key = choice.path.slice("background.boost.".length);
    const stepLock = stepLocks.get(choice.path) || null;
    const valid = !stepLock;
    entries.push(finish({
      path: choice.path, options, selected: valid ? [key] : [], expected: 1, answered: valid ? 1 : 0, provenance: from
    }, stepLock));
  }
  return entries;
}

/* LOT 43, §1b/§3d — LE DON D'ORIGINE, SUR `background.originFeat[0]`.
   ⛔ `background.feat` ET SON REFUS `background.feat-mismatch` DISPARAISSENT :
   aucun consommateur ne lisait ce chemin (`skill-pool.mjs`, `destiny-stat.mjs`
   et le module des arcanes lisent tous `background.originFeat[n]`), et c'était
   la SECONDE source du même refus (avec `block.mjs`, retiré avec lui).

   DEUX FORMES, JAMAIS LES DEUX À LA FOIS sur un même record :
   - `feat_id` (SRD, IMPOSÉ) — même patron que `background.tool` pour
     `tool_id` : la valeur est un FAIT du record, pas un choix à juger. Aucun
     verrou n'est possible ici — un personnage SRD pur ne perd rien (condition
     de sortie n°6), et l'ancien refus de « mismatch » disparaît PARTOUT, pas
     seulement côté Inheritance : ce que le record impose, `refs` l'applique
     déjà (§0.1), ce plan ne fait plus que l'ANNONCER.
   - `feat_choice: {from}` (FH, LIBRE) — `options` = tous les records de genre
     `feat` dont `data.category` vaut la valeur demandée, lus par `query` ;
     `mode: "offered"`, pas `"required"` : le joueur choisit, et un choix hors
     catalogue reste le refus générique `decision.option-unavailable`. */
/* ══ LOT 364 — LE MÊME PLAN POUR DEUX DÉTENTEURS ═══════════════════════════
   Versatile (Human en SRD et en FH, Loroka en FH) donne « an Origin feat of your
   choice » : c'est MOT POUR MOT la déclaration de l'Inheritance
   (`feat_choice: {from: "origin"}`), posée cette fois sur l'ESPÈCE. Un second
   plan écrit à côté serait le second écrivain que ce fichier a déjà payé (tête
   de `resolvedRef`) : le plan prend donc son DÉTENTEUR en paramètre —
   `background.originFeat[0]` ou `species.originFeat[0]`, la racine étant le genre
   du record qui déclare.
   ⭐ `exclus` — les dons qu'un AUTRE détenteur a déjà retenus et qui ne se
   reprennent pas (`data.repeatable` absent). Le texte SRD le dit par l'absence du
   paragraphe « Repeatable. » : Alert pris par l'arrière-plan n'est pas offert à
   Versatile, et l'inverse. */
function originFeatPlan(query, choices, view, racine, exclus = new Set()) {
  const data = view.record.data || {};
  const PATH = `${racine}.originFeat[0]`;
  const choice = choices.find((entry) => entry && entry.path === PATH);
  const selected = choice && choice.ref && choice.ref.kind === "feat" ? [choice.ref.id] : [];

  if (typeof data.feat_id === "string") {
    const from = recordProvenance("required", racine, view, "feat_id");
    return [finish({
      path: PATH, options: [data.feat_id], selected: [data.feat_id], expected: 1, answered: 1, provenance: from
    })];
  }

  const declaration = data.feat_choice;
  if (!declaration || typeof declaration !== "object" || typeof declaration.from !== "string") return [];
  /* 📚 LOT 408 — un don de Marque (« dragonmark ») se prend À LA PLACE du don d'origine que donne l'arrière-plan, et
     seulement là : Versatile, posé sur l'espèce, reste un don d'origine. */
  const categories = racine === "background" && declaration.from === "origin" ? ["origin", "dragonmark"] : [declaration.from];
  const options = sorted(viewsOf(query, "feat")
    .filter((featView) => featView.record.data && categories.includes(featView.record.data.category))
    .map((featView) => featView.id)
    .filter((id) => !exclus.has(id)));
  const from = recordProvenance("offered", racine, view, "feat_choice");
  const lock = selected.length > 0 && !options.includes(selected[0])
    ? buildViolation("decision.option-unavailable", { path: PATH, selected: selected[0], options: options.join(", ") || "none" }, PATH)
    : null;
  return [finish({ path: PATH, options, selected, expected: 1, answered: selected.length, provenance: from }, lock)];
}

/* ══ B0 — LA LISTE DE SORTS D'UN DON ══════════════════════════════════════
   🔴 CE QUE CE PLAN RÉPARE, ET C'EST ERIC QUI L'A VU : *« Magic Initiate — on
   peut pas choisir divine ou arcane ni les sorts. Donc pas fini. »* La fiche
   annonçait un choix que l'écran n'offrait pas — le « faux magasin » que ce
   dépôt s'interdit.

   ⭐ UN DON N'EST PAS TOUJOURS **UNE** DÉCISION. Magic Initiate en porte
   quatre : la liste, puis deux tours mineurs et un sort de niveau 1 pris
   DEDANS. Ce plan-ci publie **la première**, celle dont les trois autres
   dépendent — la « branche unique » (B0) de l'arborescence d'Eric.

   ⛔ ET IL NE CONNAÎT AUCUN DON. Comme `feat_choice` et `tool_choice` avant
   lui, il lit une DÉCLARATION sur le record (`data.spell_list_choice.from`) :
   tout don qui la portera obtiendra le même écran, et aucun `if (id === …)`
   n'entre ici (loi des lots 39/42).

   ⚠️ LE CHEMIN EST DU **CONTENU**, PAS UN ITEM DE PLUS. Canon §4 : *« un item
   par choix, et un seul segment sous la racine »* — `background.originFeat[0]`
   EST l'item, `background.originFeat[0].list` est ce qui vit dedans. Un second
   item ferait compter deux fois le même don dans le guide de l'Inheritance.

   📌 LES OPTIONS SONT DES RECORDS DE CLASSE, et c'est délibéré : le croisement
   des sorts se fait sur `spell.classes`, qui liste des NOMS D'AFFICHAGE
   (« Wizard »). Poser le nom dans la couche ferait deux vocabulaires à tenir
   d'accord ; poser l'identifiant laisse la traduction au moteur, une fois, là
   où `classSpellPlans` la fait déjà. */
/* Les deux groupes d'un octroi de sorts par un don. ⭐ Les SEGMENTS reprennent
   le vocabulaire de la classe (`cantrips`, `prepared`) : un sort toujours
   préparé EST un sort préparé, et un troisième mot pour la même chose est la
   divergence garantie. */
const FEAT_SPELL_GROUPS = Object.freeze([
  { champ: "cantrips", segment: "cantrips", niveau: 0 },
  { champ: "prepared", segment: "prepared", niveau: 1 }
]);

/* @param {string|null} listeImposee  la liste que l'ARRIÈRE-PLAN fixe
 *   (`feat_option`, « Magic Initiate (Cleric) ») — lot 194. Quand elle existe,
 *   il n'y a rien à demander : le plan sort RÉPONDU et `required`, donc sans
 *   porte, et les deux groupes de sorts savent quand même où puiser. */
/* @param {string}  racine        le détenteur du don (`background`, `species`) — lot 364.
 * @param {Set}     listesPrises  les listes qu'un AUTRE exemplaire du même don a déjà
 *   retenues. ⭐ La règle est dans le texte SRD de Magic Initiate — « Repeatable. You can
 *   take this feat more than once, but you must choose a different spell list each
 *   time » — et la couche la DÉCLARE (`data.repeatable.distinct`) : ce fichier ne lit
 *   que la déclaration. Une liste IMPOSÉE par l'arrière-plan n'est jamais retirée. */
function featSpellListPlan(query, choices, featId, listeImposee, racine = "background", listesPrises = new Set()) {
  const featView = featId ? query({ kind: "feat", id: featId }) : null;
  const declaration = featView && featView.record.data && featView.record.data.spell_list_choice;
  if (!declaration || typeof declaration !== "object" || !Array.isArray(declaration.from)) return [];

  const PATH = `${racine}.originFeat[0].list`;
  const toutes = sorted(declaration.from.filter((id) => typeof id === "string" && query({ kind: "class", id })));
  const options = toutes.filter((id) => !listesPrises.has(id));
  /* ⛔ UNE LISTE IMPOSÉE QUE LE DON N'OFFRE PAS N'EST PAS IMPOSÉE : le record
     du don dit ce qui est légal, l'arrière-plan ne peut que choisir DEDANS. Un
     `feat_option` hors catalogue retombe donc sur la question — jamais sur une
     réponse fabriquée ici. */
  if (typeof listeImposee === "string" && toutes.includes(listeImposee)) {
    return [finish({
      path: PATH, options: toutes, selected: [listeImposee], expected: 1, answered: 1,
      provenance: recordProvenance("required", "feat", featView, "spell_list_choice")
    })];
  }
  const choice = choices.find((entry) => entry && entry.path === PATH);
  const selected = choice && choice.ref && choice.ref.kind === "class" ? [choice.ref.id] : [];
  const from = recordProvenance("offered", "feat", featView, "spell_list_choice");
  const lock = selected.length > 0 && !options.includes(selected[0])
    ? buildViolation("decision.option-unavailable", { path: PATH, selected: selected[0], options: options.join(", ") || "none" }, PATH)
    : null;
  return [finish({ path: PATH, options, selected, expected: 1, answered: selected.length, provenance: from }, lock)];
}

/* ══ BS1 / BS2 / BS3 — LES SORTS DU DON ═══════════════════════════════════
   📐 Les « branches secondaires » de l'arborescence d'Eric : une par liste, et
   chacune demande les mêmes deux choses — les tours mineurs et le sort de
   niveau 1. ⭐ ELLES NE SONT PAS TROIS PLANS : c'est UN plan dont les OPTIONS
   changent avec la liste choisie en B0. Trois jeux d'options, un seul organe.

   ⛔ LES OPTIONS NE SONT PAS DÉCLARÉES DANS LA COUCHE, et c'est volontaire :
   les recopier sous le don ferait une seconde liste de sorts à tenir d'accord
   avec celle des classes. Le croisement est le MÊME que pour un lanceur —
   `spell.classes` (des noms d'affichage) × `spell.level` — et il vit ici, une
   fois, comme chez `classSpellPlans`.

   ⚠️ ET RIEN N'EST PUBLIÉ TANT QUE LA LISTE N'EST PAS CHOISIE. Un créneau sans
   options serait un magasin vide : on ne demande pas de choisir un sort avant
   de savoir dans quel livre le prendre. C'est aussi ce qui garde les deux
   lignes du bilan GRISÉES en B0 — elles annoncent sans mentir. */
/* @param {string|null} listeId  la liste RETENUE, telle que le plan
 *   `…​.list` vient de la publier — choisie par le joueur ou imposée par
 *   l'arrière-plan (lot 194). ⛔ Ce fichier ne repose pas la question au
 *   document : deux lecteurs d'une même question divergent (leçon du lot 71). */
function featSpellPlans(query, choices, featId, listeId, racine = "background") {
  const featView = featId ? query({ kind: "feat", id: featId }) : null;
  const declaration = featView && featView.record.data && featView.record.data.spell_list_choice;
  if (!declaration || typeof declaration !== "object") return [];

  if (typeof listeId !== "string" || listeId === "") return [];
  const classView = query({ kind: "class", id: listeId });
  if (!classView) return [];

  const className = classView.record.name;
  const spellViews = viewsOf(query, "spell").filter((view) => {
    const data = view.record.data || {};
    return Array.isArray(data.classes) && data.classes.includes(className) && Number.isInteger(data.level);
  });
  const from = recordProvenance("offered", "feat", featView, "spell_list_choice");

  const entries = [];
  for (const group of FEAT_SPELL_GROUPS) {
    const declared = declaration[group.champ];
    const expected = Number.isInteger(declared) && declared > 0 ? declared : null;
    const basePath = `${racine}.originFeat[0].${group.segment}`;
    const prefix = `${basePath}[`;
    const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
      choice.path.startsWith(prefix));
    if (expected === null && candidates.length === 0) continue;
    /* ⛔ LE NIVEAU EST EXACT, PAS UN PLAFOND. Un don n'a pas d'emplacements :
       « a level 1 spell » veut dire NIVEAU 1, pas « jusqu'à 1 ». */
    const options = sorted(spellViews
      .filter((view) => view.record.data.level === group.niveau)
      .map((view) => view.id));
    entries.push(...refSlotPlans({ basePath, options, expected, candidates, from }));
  }
  return entries;
}

/* ══ LOT 364 — UN DON SE REPREND-IL ? ═══════════════════════════════════════
   Le texte SRD le dit dans un paragraphe « Repeatable. » : Magic Initiate (« but
   you must choose a different spell list each time »), Skilled. Alert et Savage
   Attacker ne le portent pas. ⭐ La couche le DÉCLARE (`data.repeatable`, avec
   l'extrait qu'elle cite), et ce fichier ne lit que la déclaration — aucun don
   n'y est nommé. `distinct` nomme la déclaration qui doit différer d'un
   exemplaire à l'autre. */
function repriseDuDon(query, featId) {
  const view = featId ? query({ kind: "feat", id: featId }) : null;
  const reprise = view && view.record.data && view.record.data.repeatable;
  return reprise && typeof reprise === "object" && !Array.isArray(reprise) ? reprise : null;
}

/* ══ LOT 364 — LES MAÎTRISES QU'UN DON FAIT CHOISIR — `….proficiencies[n]` ══════
   Skilled : « You gain proficiency in any combination of three skills or tools of
   your choice ». La couche le déclare (`data.proficiency_choice: {count, from}`,
   `from` étant des GENRES de record) ; les options sont les records de ces genres,
   et un créneau accepte l'un ou l'autre (`refSlotPlans` à plusieurs genres).
   ⛔ Q4 d'ARCHI 35 : le choix s'écrit et se montre ; l'EFFET (les maîtrises) attend
   le lot sur `derive`, avec les capacités du lot 360. Fate's Hand pose le compte à
   0 : ses +6 points se dépensent à Skills. */
/* ══ 🧬 LOT 373 — LA CARACTÉRISTIQUE D'INCANTATION D'UN DON : `<racine>.originFeat[0].ability` ══
   Magic Initiate : « Intelligence, Wisdom, or Charisma is your spellcasting ability for this
   feat’s spells (choose when you select this feat) ». Le don le DÉCLARE
   (`data.spellcasting_ability_choice`), ce plan le lit — sans un nom de don ici. Une branche du
   B emboîté, comme la liste et les sorts (lot 77), pour ses deux détenteurs (lot 364).
   ⛔ Une réponse qui traîne (le don changé) publie son plan sans options, et le verrou le dit. */
function featAbilityPlan(query, choices, featId, racine) {
  const basePath = `${racine}.originFeat[0].ability`;
  const view = featId ? query({ kind: "feat", id: featId }) : null;
  const declaration = view && view.record && view.record.data ? view.record.data.spellcasting_ability_choice : null;
  const candidats = choices.filter((c) => c && typeof c.path === "string" &&
    (c.path === basePath || c.path.startsWith(`${basePath}[`)));
  if (!declaration && candidats.length === 0) return [];
  return multiPlan({
    choices: candidats, root: racine, basePath, expected: 1,
    options: declaration ? caracteristiquesOffertes(declaration) : [],
    provenance: view ? recordProvenance("offered", "feat", view, "spellcasting_ability_choice")
      : { mode: "offered", kind: "feat", id: featId, field: "spellcasting_ability_choice" }
  });
}

function featProficiencyPlans(query, choices, featId, racine) {
  const featView = featId ? query({ kind: "feat", id: featId }) : null;
  const declaration = featView && featView.record.data && featView.record.data.proficiency_choice;
  if (!declaration || typeof declaration !== "object" || !Array.isArray(declaration.from)) return [];
  const genres = declaration.from.filter((genre) => typeof genre === "string");
  const expected = Number.isInteger(declaration.count) && declaration.count > 0 ? declaration.count : null;
  const basePath = `${racine}.originFeat[0].proficiencies`;
  const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
    choice.path.startsWith(`${basePath}[`));
  if (expected === null && candidates.length === 0) return [];
  const options = sorted(genres.flatMap((genre) => viewsOf(query, genre).map((view) => view.id)));
  return refSlotPlans({
    basePath, kind: genres, countKey: "feat-proficiency.count-mismatch", options, expected, candidates,
    from: recordProvenance("offered", "feat", featView, "proficiency_choice")
  });
}

/* ══ LES DEUX LANGUES DE L'HÉRITAGE — `background.languages[n]` ════════════
   🔴 LA RÈGLE EXISTAIT ET ÉTAIT INAPPLICABLE. Chaque record de langue dit, en
   prose, « Two languages are granted by your Inheritance, at creation and at no
   cost ». Un moteur ne lit pas une description : il ne pouvait ni les offrir, ni
   les compter, ni refuser la troisième. La couche déclare désormais l'octroi
   (`granted_language_choice`), et ce plan le publie.

   ⚠️ ELLES VIENNENT DE L'HÉRITAGE, PAS DE L'ESPÈCE — déménagement du 18/08,
   porté partout dans le livre. La formulation « chosen within your species » est
   celle d'AVANT, et elle a resurgi deux fois depuis : elle est fausse.

   ⭐ ET C'EST `refSlotPlans`, PAS UN QUATRIÈME ORGANE. Une langue est un record
   (`training`), on en choisit N dans une liste : c'est mot pour mot ce que font
   les sorts et les maîtrises d'arme. Le genre change, rien d'autre.
   ⛔ `cost: 0` EST UN FAIT, PAS UN DÉFAUT : ces deux-là ne coûtent rien au pool,
   contrairement à la troisième langue, qui s'achète comme n'importe quel
   training (1 point, à partir du niveau 4). Deux chemins, deux prix, et c'est la
   couche qui le dit. */
function backgroundLanguagePlans(choices, view) {
  const declaration = (view.record.data || {}).granted_language_choice;
  const candidates = choices.filter((choice) => choice &&
    typeof choice.path === "string" && /^background\.languages\[[0-9]+\]$/.test(choice.path));
  if (!declaration || !Array.isArray(declaration.from) || declaration.from.length === 0) {
    if (candidates.length === 0) return [];
  }
  return refSlotPlans({
    basePath: "background.languages",
    kind: "training",
    countKey: "language-grant.count-mismatch",
    options: declaration && Array.isArray(declaration.from) ? sorted(declaration.from) : [],
    expected: declaration && Number.isInteger(declaration.count) ? declaration.count : null,
    candidates,
    from: recordProvenance("offered", "background", view, "granted_language_choice")
  });
}

/* ══ 🎒 LOT 401 — LES LANGUES DE LA CRÉATION — `background.standardLanguages[n]` ═════
   « Common plus two languages you roll or choose from the Standard Languages table » :
   en SRD, rien ne les demandait, et la fiche écrivait « None ». La règle est celle de
   tout personnage (`languesDeCreation`) ; elle se pose à l'étape de l'origine, là où le
   texte la place, donc sous la racine `background`.
   ⛔ UN CHEMIN À ELLE, PAS `background.languages[n]` : celui-là porte des refs `training`
   d'une autre pile. Deux formes au même chemin se verrouilleraient l'une l'autre le jour
   où le joueur change de règles, au lieu de dormir et de revenir.
   ⭐ Des VALEURS, au patron du lignage (`multiPlan`) : le SRD n'a pas de record de langue. */
function languesDeCreationPlans(query, choices, view) {
  const langues = languesDeCreation(query, view);
  if (!langues || langues.count <= 0 || langues.standard.length === 0) return [];
  return multiPlan({
    choices: choices.filter((c) => c && typeof c.path === "string" && c.path.startsWith(`${CHEMIN_LANGUES_DE_CREATION}[`)),
    root: "background", basePath: CHEMIN_LANGUES_DE_CREATION, options: langues.standard.map((l) => l.id),
    expected: langues.count, countKey: "language-grant.count-mismatch",
    provenance: recordProvenance("offered", "glossary", langues.view, "languages_at_creation")
  });
}

function backgroundToolPlan(choices, view) {
  const data = view.record.data || {};
  if (typeof data.tool_id === "string") {
    return [finish({
      path: "background.tool", options: [data.tool_id], selected: [data.tool_id], expected: 1, answered: 1,
      provenance: recordProvenance("required", "background", view, "tool_id")
    })];
  }
  const declaration = data.tool_choice;
  if (!declaration || !Array.isArray(declaration.from)) return [];
  const options = sorted(declaration.from);
  const choice = choices.find((entry) => entry && entry.path.startsWith("background.") && entry.ref && entry.ref.kind === "tool");
  const selected = choice ? [choice.ref.id] : [];
  const path = choice ? choice.path : "background.tool";
  const from = recordProvenance("offered", "background", view, "tool_choice");
  const lock = selected.length > 0 && !options.includes(selected[0])
    ? buildViolation("decision.option-unavailable", { path, selected: selected[0], options: options.join(", ") || "none" }, path)
    : null;
  const entry = { path, options, selected, expected: 1, answered: selected.length, provenance: from };
  const cost = explicitCost(declaration);
  if (cost !== undefined) entry.cost = cost;
  return [finish(entry, lock)];
}

/* ══ LOT 34 — LE BUDGET CAPTIF D'ESPÈCE (Keen Senses) ═══════════════════════
   `granted_skill_budget = {points, from}` n'est pas un `multiPlan` : ce n'est
   pas N maîtrises pleines à choisir, c'est un budget de points, dépensé à
   ½ ou Plein sur une liste fermée. Contrat §4e : « un groupe DISTINCT, pas
   mélangé aux lignes du pool de classe » — c'est un plan à PART, sous
   `species.skillBudget`, jamais fusionné avec `species.skills`. */
/* 🔴 `expert` ENTRE DANS LA TABLE — 2026-08-20. Le canon publie TROIS paliers
   (novice 1 · adept 2 · expert 4) ; ce carnet n'en connaissait que deux parce
   que seule l'espèce avait une bourse, et qu'aucune espèce n'accorde d'expert.
   La classe en accorde un (le Rogue place un Expert dans ses points liés) :
   sans le palier, son placement aurait été NOMMÉ illégal par ce fichier même. */
const BUDGET_TIER_COST = { novice: 1, adept: 2, expert: 4 };

/* ⭐ UNE BOURSE CAPTIVE, POUR N'IMPORTE QUELLE RACINE — généralisée le
   2026-08-20. Elle ne servait que l'espèce ; la classe en réclame une pour ses
   points LIÉS, et c'est exactement le même objet : des points captifs d'une
   liste, dépensés à un palier. Écrire une seconde version pour la classe aurait
   fait deux règles de dépense qui divergent au premier réglage.
   📌 `listeParDefaut` sert la classe : un budget de classe est captif de la
   liste de SA classe (`skill_choice.from`), et la couche n'a donc pas à la
   recopier. L'espèce, elle, nomme toujours sa liste. */
/* 🧬 LOT 373 — LA DÉCLARATION PEUT VENIR D'AILLEURS QUE DU RECORD (`declaration`, `champ`) :
   la lignée choisie porte la sienne (The Mole People, ARCHI 35 Q2 → a). Et sa liste peut
   nommer un OUTIL (`query` tendu : « 1 skill point (Novice) in tinker's tools ») — le slug de
   l'outil rejoint alors les options, lu dans le catalogue `tool`, jamais deviné sur l'id. */
function optionsDeLaBourse(budget, skills, query) {
  const deCompetences = allowedSlugs(budget, skills);
  const outils = typeof query === "function" && Array.isArray(budget.from)
    ? budget.from.map((id) => query({ kind: "tool", id })).filter((v) => v && v.record)
      .map((v) => v.record.slug || v.id)
    : [];
  if (deCompetences === null && outils.length === 0) return null;
  return sorted([...(deCompetences || []), ...outils]);
}

function budgetCaptifPlan({ choices, view, racine, kind, skills, listeParDefaut, query,
  declaration: donnee, champ = "granted_skill_budget" }) {
  const declaration = donnee !== undefined ? donnee : view.record.data && view.record.data.granted_skill_budget;
  if (!declaration || typeof declaration !== "object" || Array.isArray(declaration) ||
    !Number.isInteger(declaration.points) || declaration.points <= 0) {
    return [];
  }
  const budget = declaration.from !== undefined ? declaration : { ...declaration, from: listeParDefaut };
  const options = optionsDeLaBourse(budget, skills, query); // ne lit que `.from` — la même lecture que le choix compté
  if (options === null) return [];

  const chemin = `${racine}.skillBudget`;
  const prefix = `${chemin}.`;
  const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
    choice.path.startsWith(prefix) && typeof choice.value === "string");
  const from = recordProvenance("offered", kind, view, champ);

  let spent = 0;
  const selected = [];
  const steps = [];
  let planLock = null;
  for (const choice of candidates) {
    const slug = choice.path.slice(prefix.length);
    const value = choice.value;
    let lock = null;
    if (!options.includes(slug)) {
      lock = buildViolation("skill-budget.option-unavailable", {
        path: choice.path, selected: slug, options: options.join(", ") || "none"
      }, choice.path);
    } else if (!Object.hasOwn(BUDGET_TIER_COST, value)) {
      lock = buildViolation("skill-budget.tier-invalid", { path: choice.path, value: String(value) }, choice.path);
    } else {
      selected.push(slug);
      spent += BUDGET_TIER_COST[value];
    }
    steps.push(finish({
      path: choice.path, options: Object.keys(BUDGET_TIER_COST), selected: lock ? [] : [value],
      expected: 1, answered: lock ? 0 : 1, provenance: from
    }, lock));
    planLock ||= lock;
  }
  if (!planLock && spent > budget.points) {
    planLock = buildViolation("skill-budget.overspent", {
      path: chemin, spent, points: budget.points
    }, chemin);
  }
  const plan = finish({
    path: chemin, options, selected: sorted(selected), expected: budget.points, answered: spent,
    provenance: from
  }, planLock);
  return [plan, ...steps];
}

/* ⚠️ LOT 34 — CE QUI N'EST DÉLIBÉRÉMENT PAS ICI. Le canal de dépense du pool
   principal (`class.skillSpend.<slug>`) et son verrou de palier le plus haut
   ne sont PAS projetés par ce carnet. Mesuré, pas oublié : ce fichier vit
   dans `src/build/`, et `tests/fh-skill-pool.test.mjs` y interdit
   littéralement le VOCABULAIRE d'une mécanique de couche (le nom du champ de
   pool, le nom de ses coûts, le nom de son verrou) — la même loi §0.12 qui
   tient `derive.mjs`. Juger cette dépense demande de lire CE champ-là, donc
   ce carnet ne peut pas le faire sans le nommer. Le refus keyé existe quand
   même : `src/modules/fh/skill-pool.mjs` (hors `src/build/`, donc hors du
   garde) le rend via `outcome.violations`, un canal générique de plus dans
   le même protocole que `skillTiers` — `derive.mjs` le recopie tel quel,
   sans jamais nommer ce qu'il transporte. Voir `INVENTAIRE-LOT-34.md`,
   arbitrage n°4 : la frontière est mesurée, pas devinée. */

/* ══ LOT 74 — LA BORNE DE CRÉATION DES SCORES DE BASE : 3–18 ═══════════════
   Tranchée par ERIC (2026-08-15) : « Choose yourself proposait 1 à 20 —
   c'est n'importe quoi. La borne est 3 à 18. » Une règle du jeu arbitrée,
   écrite ICI sur le patron de `BOOST_CAP`/`BOOST_TOTAL` ci-dessus : le
   moteur la prononce, l'écran la LIT (`CREATION_SCORES` est exporté via
   `src/build/index.mjs`) — la liste ne se réécrit dans AUCUN écran, sinon
   la faute serait seulement déplacée.

   ⚠️ CE QUI EST JUGÉ, ET CE QUI NE L'EST PAS — mesuré avant d'écrire :
   · la borne juge le CHOIX `abilities.<clef>` (le score de BASE), jamais
     `resolved.abilities` : `derive.mjs` additionne les boosts PAR-DESSUS la
     base (`scores[key] += entry.choice.value`), et le personnage d'exemple
     a un INT final de 17 (+3) pour une base de 15. Une base de 18 boostée à
     20 reste donc LÉGALE ici — borner le résolu casserait des personnages
     valides. Le plafond de SORTIE de création (ADDENDUMS §5 n°1, « toutes
     sources, à la fin ») est une AUTRE règle, toujours pas ici.
   · la borne parle À LA CRÉATION : silence dès qu'un `level` ENTIER > 1
     est posé — « au-delà, le SRD reprend la main (plafond 20) » (Eric,
     2026-08-13, le même arbitrage que l'alerte de l'écran Abilities). Un
     document SANS niveau est un document en création : la borne y parle.
     ⭐ Cette condition est un GARDE testé (tests/build-decisions.test.mjs),
     pas un commentaire — si le modèle de montée de niveau change un jour la
     signification du choix de base, c'est le test qui rougira. */
export const CREATION_SCORE_MIN = 3;
export const CREATION_SCORE_MAX = 18;
/** Les seize valeurs qu'un score de base peut prendre à la création — LA
 *  liste que l'écran affiche et que ce plan oppose : un seul écrivain. */
export const CREATION_SCORES = Object.freeze(Array.from(
  { length: CREATION_SCORE_MAX - CREATION_SCORE_MIN + 1 },
  (_, i) => CREATION_SCORE_MIN + i
));

function abilityScorePlans(choices) {
  const levelChoice = choices.find((choice) => choice && choice.path === "level");
  const level = levelChoice ? levelChoice.value : undefined;
  if (Number.isInteger(level) && level > 1) return []; // au-delà de la création : pas arbitré ici
  const entries = [];
  for (const key of ABILITY_KEYS) {
    const path = `abilities.${key}`;
    const choice = choices.find((entry) => entry && entry.path === path);
    let lock = null;
    let selected = [];
    if (choice !== undefined) {
      if (CREATION_SCORES.includes(choice.value)) {
        selected = [choice.value];
      } else {
        lock = buildViolation("abilities.score-out-of-creation-range", {
          path,
          value: typeof choice.value === "number" ? choice.value : String(choice.value),
          min: CREATION_SCORE_MIN,
          max: CREATION_SCORE_MAX
        }, path);
      }
    }
    entries.push(finish({
      path, options: CREATION_SCORES, selected, expected: 1, answered: selected.length
    }, lock));
  }
  return entries;
}

/* ══ LOT 72 — LES PLANS DE SORTS : `class.cantrips[n]` / `class.prepared[n]` ═
   Le côté LECTURE existait en entier (`derive.mjs` : tout choix
   `ref {kind: "spell"}` devient `resolved.spellcasting.spells[]`, et un
   lanceur sans sort déclare `underived.no-spell-choices`). Ce qui manquait
   était le côté « QUOI choisir » : aucun plan publié, donc aucun écran
   possible, aucun jugement — et les sorts d'une ancienne classe traînaient
   dans `unconsumed` sans qu'aucune confirmation puisse les nommer (mesuré,
   2026-08-14 : Wizard → Rogue sur le personnage d'exemple EN, les 7 sorts
   ressortent `unconsumed` et AUCUN plan ne les verrouille).

   CE QUI EST LU, ET RIEN D'AUTRE :
   · le COMPTE attendu — `class-progression.levels[<niveau>].resources.cantrips`
     et `.prepared_spells`, les clefs mécaniques que RECORD-SHAPES documente
     pour la couche EN. ⚠️ Ces clefs de ressource sont LANGUE-NATIVES
     (`layers/TRADUCTION.md`, mesuré : la progression FR porte `sorts_mineurs`
     / `sorts_prepares`) et AUCUNE correspondance FR↔EN n'est inventée ici —
     une table `sorts_mineurs → cantrips` serait la même faute que
     `"Sagesse" → wis` (dépendances interdites du contrat). Une pile qui ne
     déclare pas ces clefs-là ne déclare donc PAS de compte lisible : §1c, un
     record qui ne nomme pas ses clefs ne restreint pas — le plan JUGE les
     réponses posées (options, verrous) mais ne GUIDE pas le compte (pas de
     créneau manquant inventé, pas de verrou de compte, `expected` = les
     réponses valides).
   · les OPTIONS — le croisement `spell.classes × spell.level`. ⚠️ FRAGILITÉ
     NOMMÉE : `spell.classes` liste des NOMS D'AFFICHAGE (« Wizard »,
     « Magicien »), pas des ids. L'appariement se fait contre le nom du
     record de classe (`classView.record.name`), JAMAIS contre une chaîne
     écrite en dur — les deux couches sont cohérentes chacune dans sa langue
     (mesuré : 8 classes castantes × 2 langues), et c'est le record qui parle.
   · le PLAFOND de niveau préparable — `levels[].spell_slots` (tableau,
     langue-neutre : l'index le plus haut à compte > 0), à défaut
     `resources.slot_level` (la magie de pacte vit en scalaire — schéma,
     `slotsRecharge`). Ni l'un ni l'autre déclaré → pas de plafond : même
     règle §1c, on ne restreint pas à la place de la couche.

   UNE CLASSE QUE LA PROGRESSION N'APPELLE PAS NE PUBLIE RIEN — pas un plan
   vide (Rogue, Fighter, Barbarian, Monk : aucune des deux ressources). MAIS
   des réponses qui TRAÎNENT sur ces chemins publient quand même le plan qui
   les juge : c'est lui qui porte les `decision.option-unavailable` que la
   confirmation d'effacement lit (`ui/builder/class-step.mjs`) — sans lui,
   l'ancien Wizard passé Rogue garde ses 7 sorts pour toujours, signalés
   nulle part ailleurs que dans `unconsumed`.

   LES CANDIDATS SONT PRIS PAR CHEMIN (`class.cantrips[n]`), JAMAIS par
   valeur comme `multiPlan` : un sort est un `ref`, pas un scalaire, et les
   options des deux groupes se recouvrent assez peu pour qu'une capture par
   contenu re-range en silence un choix mal posé — le chemin nomme la
   décision, le contenu s'y juge. Un chemin NON indexé (`class.cantrips` nu)
   n'est pas un candidat : son étape écraserait le plan du groupe dans la
   projection dédupliquée par chemin (le même piège existe dans `multiPlan`,
   hérité, pas imité). */
const SPELL_GROUPS = Object.freeze([
  { basePath: "class.cantrips", resource: "cantrips", cantrip: true },
  { basePath: "class.prepared", resource: "prepared_spells", cantrip: false }
]);


/* ══ LES CRÉNEAUX D'UN OCTROI DE SORTS — l'organe, extrait le 2026-08-20 ═════
   🔴 IL EXISTAIT DÉJÀ, ENFERMÉ DANS LA BOUCLE DE `classSpellPlans`. Le don
   d'origine réclame EXACTEMENT le même travail — un plan de groupe, un plan par
   créneau, les créneaux manquants, le refus qui nomme — et le recopier aurait
   fait deux versions d'une même règle, qui divergent au premier réglage. C'est
   la loi de ce dépôt, et elle a déjà coûté ailleurs.

   ⛔ IL NE SAIT NI CE QU'EST UNE CLASSE NI CE QU'EST UN DON. On lui tend un
   chemin de base, une liste d'options, un compte attendu et les choix posés ;
   il rend des entrées de carnet. Ce qui DÉCIDE des options (le croisement
   `spell.classes × spell.level`) reste chez l'appelant, parce que c'est là que
   vit la différence : la classe lit sa progression, le don lit sa liste. */
/* ⭐ GÉNÉRALISÉ LE 2026-08-20 — les maîtrises d'arme réclament EXACTEMENT ce
   travail : un plan de groupe, un plan par créneau, les créneaux manquants, le
   refus qui nomme. Le recopier aurait fait deux versions d'une même règle, qui
   divergent au premier réglage — la faute que ce dépôt paie ailleurs.
   ⚠️ IL ÉTAIT CÂBLÉ SUR `"spell"` EN DUR, à deux endroits : le genre attendu
   d'une référence, et la clef du sur-compte. Les deux deviennent des
   paramètres, et les sorts gardent leurs valeurs par défaut — aucun appelant
   existant ne change.
   ⛔ IL NE SAIT TOUJOURS NI CE QU'EST UNE CLASSE, NI UN SORT, NI UNE ARME : on
   lui tend un genre, un chemin, des options, un compte et les choix posés. */
function refSlotPlans({ basePath, options, expected, candidates, from,
  kind = "spell", countKey = "spell-grant.count-mismatch" }) {
  const selected = [];
  const steps = [];
  let planLock = null;
  let next = 0;
  const entries = [];
  /* LOT 364 — `kind` peut être une LISTE de genres (Skilled : compétences ou outils). */
  const genres = Array.isArray(kind) ? kind : [kind];
  for (const choice of candidates) {
    const ref = choice.ref;
    let lock = null;
    if (!ref || !genres.includes(ref.kind)) {
      lock = buildViolation("decision.kind-mismatch", {
        path: choice.path, expectedKind: genres.join(" | "),
        actualKind: ref && typeof ref.kind === "string" ? ref.kind : "value"
      }, choice.path);
    } else if (!options.includes(ref.id)) {
      lock = buildViolation("decision.option-unavailable", {
        path: choice.path, selected: ref.id, options: options.join(", ") || "none"
      }, choice.path);
    } else {
      selected.push(ref.id);
    }
    const step = {
      path: choice.path, options, selected: lock ? [] : [ref.id],
      expected: 1, answered: lock ? 0 : 1
    };
    if (from) step.provenance = from;
    steps.push(finish(step, lock));
    planLock ||= lock;
    const match = /\[([0-9]+)\]$/.exec(choice.path);
    if (match) next = Math.max(next, Number(match[1]) + 1);
  }
  if (!planLock && expected !== null && selected.length > expected) {
    planLock = buildViolation(countKey, {
      root: basePath, declared: expected, actual: selected.length,
      answers: selected.join(", ") || "none"
    }, basePath);
  }

  const plan = {
    path: basePath, options, selected: selected.slice(),
    expected: expected !== null ? expected : selected.length,
    answered: selected.length
  };
  if (from) plan.provenance = from;
  entries.push(finish(plan, planLock), ...steps);

  /* Les créneaux MANQUANTS — seulement quand la couche déclare le compte :
     sans déclaration, en inventer serait guider avec un chiffre deviné.
     Même règle que `multiPlan` §3e-bis : chaque candidat, valide ou non,
     occupe un créneau réel. */
  if (expected !== null) {
    const missingSlots = Math.max(0, expected - candidates.length);
    for (let missing = 0; missing < missingSlots; missing += 1) {
      while (entries.some((entry) => entry.path === `${basePath}[${next}]`)) next += 1;
      const step = { path: `${basePath}[${next}]`, options, selected: [], expected: 1, answered: 0 };
      if (from) step.provenance = from;
      entries.push(finish(step));
      next += 1;
    }
  }
  return entries;
}

/* ══ LES MAÎTRISES D'ARME D'UNE CLASSE — `class.weaponMastery[n]` ═══════════
   🔴 ET LES DEUX FAITS SE LISENT SUR LE RECORD DE CLASSE, PAS AILLEURS.

   ⛔ LE PIÈGE QUE CETTE FONCTION ÉVITE, ET IL EST TENDU JUSTE À CÔTÉ : le
   voisin `classSpellPlans` prend ses comptes dans
   `class-progression.levels[].resources`. Écrire celle-ci sur le même patron —
   le geste naturel — rendrait le builder AVEUGLE POUR TROIS CLASSES SUR CINQ,
   en silence. Mesuré : seuls le barbare et le guerrier portent une colonne
   « Weapon Mastery » dans leur progression, parce que ce sont les SEULS dont le
   nombre grandit ; paladin, rôdeur et roublard ne l'ont nulle part ailleurs que
   sur `class.weapon_mastery_count`. Un garde le fige
   (`tests/gen-srd-layer.test.mjs`).

   ⚠️ ET LE VIVIER NE DÉPEND PAS DU NIVEAU : la progression dit « MORE kinds »,
   pas « d'autres kinds ». `weapon_mastery_from` vaut donc à tous les niveaux ;
   seul le COMPTE grandit. Le nom du champ ne le dit pas — d'où cette phrase.

   📌 UNE CLASSE QUI NE DÉCLARE RIEN NE PUBLIE RIEN — pas un plan vide. Mais des
   réponses qui TRAÎNENT sur ce chemin publient quand même le plan qui les juge :
   c'est lui qui porte les verrous qu'une confirmation d'effacement lira le jour
   où le joueur change de classe. Même règle que les sorts. */
function classWeaponMasteryPlans(query, choices, classView) {
  const data = (classView && classView.record && classView.record.data) || {};
  const compte = Number.isInteger(data.weapon_mastery_count) ? data.weapon_mastery_count : null;
  const vivier = Array.isArray(data.weapon_mastery_from) ? data.weapon_mastery_from : null;

  const candidates = choices.filter((choice) => choice &&
    typeof choice.path === "string" && /^class\.weaponMastery\[[0-9]+\]$/.test(choice.path));
  if (compte === null || vivier === null || vivier.length === 0) {
    /* Rien de déclaré. On ne publie que s'il y a des réponses à juger — sinon
       un Magicien afficherait un cadre vide. */
    if (candidates.length === 0) return [];
  }
  /* ⛔ ON NE DEVINE NI L'UN NI L'AUTRE. Sans compte déclaré, `expected` reste
     `null` : le plan JUGE les réponses posées mais ne GUIDE pas (§1c — un record
     qui ne nomme pas ses clefs ne restreint pas). Sans vivier, aucune option
     n'est valable, et chaque réponse posée sera verrouillée en le disant. */
  return refSlotPlans({
    basePath: "class.weaponMastery",
    kind: "weapon",
    countKey: "weapon-grant.count-mismatch",
    options: vivier || [],
    expected: compte,
    candidates,
    from: recordProvenance("offered", "class", classView, "weapon_mastery_from")
  });
}

/* ══ LOT 360 — LES CHOIX DE CAPACITÉ DÉCLARÉS — `class.<id>[n]` ══════════════
   🔴 CE QUE ÇA COMBLE : le test A→Z du lot 358 (constat 5) — le Druid SRD rangeait
   Primal Order dans ce qui est acquis, sans porte. Le relevé du lot 360 en a trouvé
   trois au niveau 1 : Divine Order (Cleric), Primal Order (Druid), Fighting Style
   (Fighter). La cause était la même pour les trois : aucune couche ne DÉCLARAIT le
   choix, donc ce carnet ne publiait rien.

   ⭐ LA DÉCLARATION VIT DANS LA COUCHE (`data[feature_choices]`, srfh-mecaniques-en),
   et ce plan la LIT, sans un nom de capacité ici. Deux formes d'options :
     · `options: [{id, name, text}]` — des VALEURS, tirées mot pour mot du texte SRD
       (Protector / Thaumaturge) : le patron du lignage, `multiPlan` ;
     · `options_from: {kind, category}` — des RECORDS que le texte désigne (« a
       Fighting Style feat of your choice ») : le patron des maîtrises et des
       invocations, `refSlotPlans`, et `validate` nommera le ref mort.
   Le chemin est `class.<id>` : l'id de la déclaration, jamais un nom écrit ici.

   🎒 LOT 401 — et une troisième, `options_from: {languages: [tables]}` : les tables de langues
   de la création (`optionsValeurs`). `grants` dit ce qu'une réponse DONNE quand ce n'est pas
   une capacité de plus : `tools`, `languages`, `double` (le bonus de maîtrise doublé) — c'est `derive` qui l'applique.

   ⚠️ UNE CAPACITÉ D'UN NIVEAU PLUS HAUT NE SE CHOISIT PAS ENCORE : la déclaration porte
   son `level`, et seul un personnage qui l'a atteint voit le plan. ⛔ Des réponses qui
   TRAÎNENT (une classe changée) publient quand même le plan qui les juge — même règle
   que les maîtrises. */
function classFeatureChoicePlans(query, choices, classView, backgroundView) {
  const langues = languesDeCreation(query, backgroundView);
  const data = (classView && classView.record && classView.record.data) || {};
  const declarees = Array.isArray(data.feature_choices) ? data.feature_choices : [];
  const niveauChoisi = choices.find((choice) => choice && choice.path === "level");
  const niveau = niveauChoisi && Number.isInteger(niveauChoisi.value) ? niveauChoisi.value : 1;
  const entries = [];
  for (const declaration of declarees) {
    if (!declaration || typeof declaration.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(declaration.id)) continue;
    const basePath = `class.${declaration.id}`;
    const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
      (choice.path === basePath || choice.path.startsWith(`${basePath}[`)));
    const atteint = Number.isInteger(declaration.level) ? declaration.level <= niveau : true;
    if (!atteint && candidates.length === 0) continue;
    const compte = Number.isInteger(declaration.count) && declaration.count > 0 ? declaration.count : 1;
    const from = recordProvenance("offered", "class", classView, `feature_choices.${declaration.id}`);
    const source = declaration.options_from;
    const valeurs = optionsValeurs(declaration, data, langues);
    if (source && typeof source === "object" && typeof source.kind === "string") {
      /* 🎒 LOT 401 — `held` : seulement ce que le personnage maîtrise DÉJÀ (« two of your skill
         proficiencies »). Une compétence rendue ensuite verrouille la réponse qui la visait. */
      const tenus = source.held === true
        ? new Set(acquisDe({ query, choices }).filter((a) => a.genre === source.kind).map((a) => a.ref)) : null;
      const options = sorted(viewsOf(query, source.kind)
        .filter((view) => view && view.record && (!source.category ||
          (view.record.data && view.record.data.category) === source.category))
        .map((view) => view.id)
        .filter((id) => !tenus || tenus.has(id)));
      entries.push(...refSlotPlans({
        basePath, kind: source.kind, countKey: "feature-choice.count-mismatch",
        /* `held` au carnet : sa porte passe APRÈS celles qui la remplissent (`itemsDeLEtape`). */
        options, expected: compte, candidates, from: tenus ? { ...from, held: true } : from
      }));
    } else if (valeurs) {
      const options = valeurs.map((option) => option.id);
      /* ⛔ SES CHOIX SEULS (`candidates`) : `multiPlan` compte aussi, sous la racine, tout
         choix dont la VALEUR est une de ses options — deux déclarations d'une même classe
         qui partageraient un id d'option se compteraient l'une l'autre. */
      entries.push(...multiPlan({
        choices: candidates, root: "class", basePath, options, expected: compte, provenance: from,
        countKey: "feature-choice.count-mismatch"
      }));
      /* LOT 372 — le cantrip en plus, sous la réponse qui le déclare (voir `cantripsDeLOption`). */
      entries.push(...cantripsDeLOption(query, choices, classView, declaration, candidates));
    }
  }
  return entries;
}

/* ══ LOT 372 — LE CANTRIP EN PLUS D'UNE OPTION : `class.<id>[n].cantrips[m]` ═════════════
   Thaumaturge et Magician : « You know one extra cantrip from the Cleric spell list » — un
   effet qui est lui-même un CHOIX. L'option le DÉCLARE (`extra_cantrips : {list, count,
   extrait}`, srfh-mecaniques-en) ; ce plan le lit, sans un nom d'option ici.
   ⭐ IL VIT SOUS LA RÉPONSE, ET C'EST CE QUI EN FAIT LE CONTENU DE LA PORTE : l'étape Class
   l'ouvre DANS la porte de la capacité (`socle-un-requis-qui-porte-une-decision-est-une-porte`),
   jamais comme un item à part. Sa provenance (`feature_choices.<id>.extra_cantrips`) le range
   avec les choix de capacité : la porte n'est pas prête tant qu'il n'est pas répondu.
   ⭐ LES OPTIONS SONT CELLES DES CANTRIPS DE CLASSE — le croisement `spell.classes × level 0`,
   le patron de Magic Initiate (`featSpellPlans`), sur la liste que l'option nomme.
   ⛔ UNE RÉPONSE QUI TRAÎNE (l'option changée pour Protector) publie quand même le plan qui la
   juge, sans options : `decision.option-unavailable`, et la porte le dit. */
function cantripsDeLOption(query, choices, classView, declaration, reponses) {
  const entries = [];
  for (const reponse of reponses) {
    const option = (declaration.options || []).find((o) => o && o.id === reponse.value);
    const grant = option && option.extra_cantrips && typeof option.extra_cantrips === "object" ? option.extra_cantrips : null;
    const basePath = `${reponse.path}.cantrips`;
    const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
      choice.path.startsWith(`${basePath}[`));
    if (!grant && candidates.length === 0) continue;
    const listView = grant && typeof grant.list === "string" ? query({ kind: "class", id: grant.list }) : null;
    const nomDeListe = listView ? listView.record.name : null;
    const options = nomDeListe ? sorted(viewsOf(query, "spell").filter((view) => {
      const data = view.record.data || {};
      return Array.isArray(data.classes) && data.classes.includes(nomDeListe) && data.level === 0;
    }).map((view) => view.id)) : [];
    const expected = grant && Number.isInteger(grant.count) && grant.count > 0 ? grant.count : null;
    const from = recordProvenance("offered", "class", classView, `feature_choices.${declaration.id}.extra_cantrips`);
    entries.push(...refSlotPlans({ basePath, options, expected, candidates, from }));
  }
  return entries;
}

/* ══ LES INVOCATIONS OCCULTES — `class.invocations[n]` ══════════════════════
   🔴 CE QUE ÇA COMBLE : Eric, 2026-08-29 — *« choix des eldritch invocations
   sous forme de token pas fait »*. Le sorcier-pacte lisait *« You gain one
   invocation of your choice »* dans son bilan et n'avait AUCUN écran pour la
   choisir. Les 28 records existaient déjà (`class-option`, catégorie
   `eldritch-invocation`) ; rien ne les demandait.

   ⭐ C'EST LE PATRON DES SORTS, PAS CELUI DES MAÎTRISES D'ARME, et le choix se
   mesure : le compte vit dans `class-progression.levels[].resources`
   (`eldritch_invocations` : 1 au niveau 1, 3 au niveau 2). Comme les sorts, il
   GRANDIT avec le niveau — l'écrire sur le patron `weapon_mastery_count`, posé
   à plat sur la classe, l'aurait figé à sa valeur de niveau 1.

   ⚠️ ET LE VIVIER SE FILTRE PAR PRÉREQUIS — c'est là que je me suis trompé une
   première fois. Un filtre cherchant la chaîne « Level 2 » laisse passer
   « Level 5+ » et « Level 9+ » : il donnait 19 invocations éligibles au
   niveau 1 au lieu de 5. Le compte avait l'air plausible et le contenu était
   faux. On lit donc le nombre, pas la présence d'un mot.

   ⛔ CE QUE CE FILTRE NE FAIT PAS, ET IL FAUT LE DIRE : les prérequis qui ne
   sont pas des niveaux — « Pact of the Blade Invocation », « a Warlock Cantrip
   That Deals Damage » — ne sont PAS vérifiés. Mesuré : au niveau 1 aucun cas ne
   se pose (les cinq éligibles n'ont aucun prérequis), donc l'écran est juste là
   où le builder travaille aujourd'hui ; au-delà, le texte du prérequis reste
   affiché à l'info et c'est le joueur qui juge. Un garde fige les deux faits. */
function niveauMinimalDInvocation(prerequisite) {
  const m = /Level\s+(\d+)\s*\+/.exec(String(prerequisite || ""));
  return m ? Number(m[1]) : 1;
}

function classInvocationPlans(query, choices, classView) {
  const levelChoice = choices.find((choice) => choice && choice.path === "level");
  const level = levelChoice && Number.isInteger(levelChoice.value) ? levelChoice.value : null;

  /* Même lien que les sorts : la progression pointe SA classe. */
  const progression = viewsOf(query, "class-progression")
    .find((view) => view.record.data && view.record.data.class === classView.id) || null;
  const row = progression && level !== null && Array.isArray(progression.record.data.levels)
    ? progression.record.data.levels.find((entry) => entry && entry.level === level) || null
    : null;
  const declared = row && row.resources ? row.resources.eldritch_invocations : undefined;
  const expected = Number.isInteger(declared) && declared > 0 ? declared : null;

  const candidates = choices.filter((choice) => choice &&
    typeof choice.path === "string" && /^class\.invocations\[[0-9]+\]$/.test(choice.path));
  if (expected === null && candidates.length === 0) return [];

  const options = sorted(viewsOf(query, "class-option")
    .filter((view) => {
      const data = view.record.data || {};
      if (data.category !== "eldritch-invocation") return false;
      return level === null || niveauMinimalDInvocation(data.prerequisite) <= level;
    })
    .map((view) => view.id));

  const from = expected !== null && progression
    ? recordProvenance("offered", "class-progression", progression, "resources.eldritch_invocations")
    : null;

  return refSlotPlans({
    basePath: "class.invocations",
    kind: "class-option",
    countKey: "invocation-grant.count-mismatch",
    options, expected, candidates, from
  });
}

function classSpellPlans(query, choices, classView) {

  const levelChoice = choices.find((choice) => choice && choice.path === "level");
  const level = levelChoice && Number.isInteger(levelChoice.value) ? levelChoice.value : null;

  /* La progression pointe SA classe (`data.class`) — le même lien que
     `derive.mjs`, jamais une convention de nommage d'identifiant. */
  const progression = viewsOf(query, "class-progression")
    .find((view) => view.record.data && view.record.data.class === classView.id) || null;
  const row = progression && level !== null && Array.isArray(progression.record.data.levels)
    ? progression.record.data.levels.find((entry) => entry && entry.level === level) || null
    : null;
  const resources = row && row.resources && typeof row.resources === "object" && !Array.isArray(row.resources)
    ? row.resources
    : {};

  /* Le plafond de niveau préparable, lu — jamais déduit d'une table à moi. */
  let slotCap = null;
  if (row && Array.isArray(row.spell_slots)) {
    slotCap = 0;
    row.spell_slots.forEach((count, index) => {
      if (Number.isInteger(count) && count > 0) slotCap = index + 1;
    });
  } else if (Number.isInteger(resources.slot_level) && resources.slot_level > 0) {
    slotCap = resources.slot_level;
  }

  const className = classView.record.name;
  const spellViews = viewsOf(query, "spell").filter((view) => {
    const data = view.record.data || {};
    return Array.isArray(data.classes) && data.classes.includes(className) && Number.isInteger(data.level);
  });

  const entries = [];
  for (const group of SPELL_GROUPS) {
    const declared = resources[group.resource];
    const expected = Number.isInteger(declared) && declared > 0 ? declared : null;

    const prefix = `${group.basePath}[`;
    const candidates = choices.filter((choice) => choice && typeof choice.path === "string" &&
      choice.path.startsWith(prefix));
    if (expected === null && candidates.length === 0) continue; // rien à guider, rien à juger

    const options = sorted(spellViews
      .filter((view) => {
        const spellLevel = view.record.data.level;
        if (group.cantrip) return spellLevel === 0;
        return spellLevel >= 1 && (slotCap === null || spellLevel <= slotCap);
      })
      .map((view) => view.id));

    const from = expected !== null && progression
      ? recordProvenance("offered", "class-progression", progression, `resources.${group.resource}`)
      : null;

    entries.push(...refSlotPlans({ basePath: group.basePath, options, expected, candidates, from }));
  }
  return entries;
}

/** Rend le septième carnet de `rebuild`, trié et sans chemin en double. */
export function projectDecisions({ query, choices }) {
  const list = Array.isArray(choices) ? choices : [];
  const entries = [refPlan(query, list, "class"), refPlan(query, list, "species"), refPlan(query, list, "background")];
  /* LOT 74 — les six scores de base entrent au carnet : la borne de création
     3–18 (Eric, 2026-08-15) se juge ici, jamais dans un écran. */
  entries.push(...abilityScorePlans(list));
  const skills = skillsIndex(query);

  const classChoice = list.find((choice) => choice && choice.path === "class" && choice.ref && choice.ref.kind === "class");
  const classView = classChoice ? query({ kind: "class", id: classChoice.ref.id }) : null;
  if (classView) {
    /* 🔴 LA BOURSE DE CLASSE REMPLACE LE CHOIX SRD — 2026-08-20, et c'est le
       cœur de la réparation. Mesuré : `class.skills[n]` ne coûtait rien au pool
       et n'accordait rien (`proficiency: "none"`), parce que la couche maison a
       AJOUTÉ son pool à côté du système SRD au lieu de le remplacer. Le joueur
       plaçait quatre maîtrises dans le vide.
       ⭐ Là où une bourse est déclarée, c'est ELLE qui porte le placement, et le
       choix compté s'éteint — un seul système à la fois, jamais deux.
       📌 ET LE SRD PUR NE PERD RIEN (loi §0.12) : sans couche qui déclare une
       bourse, `skill_choice` garde exactement son rôle d'avant. */
    entries.push(...budgetCaptifPlan({
      choices: list, view: classView, racine: "class", kind: "class", skills,
      listeParDefaut: classView.record.data && classView.record.data.skill_choice
        ? classView.record.data.skill_choice.from : undefined
    }));
    const bourseDeClasse = classView.record.data && classView.record.data.granted_skill_budget;
    const declaration = bourseDeClasse ? null : (classView.record.data && classView.record.data.skill_choice);
    /* ⏳ AUCUNE COUCHE NE DÉCLARE ENCORE DE BOURSE DE CLASSE, et c'est délibéré :
       l'éteindre pour de bon retire aussi des comportements PRODUIT (la
       confirmation qui nomme les compétences perdues au changement de classe, la
       validation du 2ᵉ palier, le routage de Review). Ce n'est plus un compte à
       corriger, c'est une bascule de système — celle qu'Eric a remise à demain.
       Le moteur, lui, sait déjà la porter : la ligne ci-dessus l'attend, et un
       test la prouve sur une couche de scénario. */
    const options = skillOptions(declaration, skills);
    if (options && Number.isInteger(declaration.count) && declaration.count > 0) {
      entries.push(...multiPlan({
        choices: list, root: "class", basePath: "class.skills", options, expected: declaration.count,
        provenance: recordProvenance("offered", "class", classView, "skill_choice"), cost: explicitCost(declaration)
      }));
    }
    /* LOT 72 — les sorts lisent LE MÊME `classView` que `class.skills` :
       une seule réponse à « quelle est la classe ? » (leçon du lot 71,
       `resolvedRef` — deux écrivains divergent, et ça se voit à l'écran). */
    entries.push(...classSpellPlans(query, list, classView));
    /* Les maîtrises d'arme lisent LE MÊME `classView` — une seule réponse à
       « quelle est la classe ? » (leçon du lot 71). */
    entries.push(...classWeaponMasteryPlans(query, list, classView));
    /* Les invocations aussi — même `classView`, même raison. */
    entries.push(...classInvocationPlans(query, list, classView));
    /* LOT 360 — les choix de CAPACITÉ de la classe se publient plus bas, une fois l'origine lue
       (lot 401) : une langue de classe se choisit dans les tables de la création. */
  }

  const speciesChoice = list.find((choice) => choice && choice.path === "species" && choice.ref && choice.ref.kind === "species");
  const speciesView = speciesChoice ? query({ kind: "species", id: speciesChoice.ref.id }) : null;
  if (speciesView) {
    const declaration = speciesView.record.data && speciesView.record.data.granted_skill_choice;
    const options = skillOptions(declaration, skills);
    if (options && Number.isInteger(declaration.count) && declaration.count > 0) {
      entries.push(...multiPlan({
        choices: list, root: "species", basePath: "species.skills", options, expected: declaration.count,
        provenance: recordProvenance("offered", "species", speciesView, "granted_skill_choice"), cost: explicitCost(declaration)
      }));
    }
    /* ══ LE LIGNAGE — un second choix, DANS l'espèce ════════════════════
       Cinq espèces sur douze en portent un : l'Elfe et le Tiefling le
       tiennent du SRD, le Dragonborn, le Goliath et le Hoddon de la couche
       Fate's Hand. Un seul champ pour les cinq — `data.lineages` — donc un
       seul plan.

       ⭐ C'EST `multiPlan` AVEC `expected: 1`, ET PAS UN CHEMIN NEUF. Le
       dépôt a déjà payé d'avoir deux écrivains pour une même question (voir
       la tête de `resolvedRef`). Un lignage se pose comme une compétence
       d'espèce se pose : `species.lineage[0]`, même grammaire, même
       validation d'option, même verrou quand la valeur n'est pas au menu.

       ⛔ SANS COÛT. Le lignage est DONNÉ avec l'espèce, il ne s'achète pas —
       `explicitCost` n'est donc pas appelé, et l'absence de `cost` ici est
       une affirmation, pas un oubli. */
    const speciesData = speciesView.record.data || {};
    const lineages = speciesData.lineages;
    if (Array.isArray(lineages) && lineages.length > 0) {
      entries.push(...multiPlan({
        /* 🧬 LOT 373 — ses RÉPONSES seules : ce qu'une réponse fait encore choisir
           (`species.lineage[0].ability[0]`) vit SOUS elle et n'est pas une lignée. */
        choices: list.filter((c) => !(c && typeof c.path === "string" && c.path.startsWith("species.lineage[") &&
          !REPONSE_DE_LIGNEE.test(c.path))),
        root: "species", basePath: "species.lineage",
        options: lineages.map((option) => option && option.id).filter((id) => typeof id === "string"),
        expected: 1,
        provenance: recordProvenance("offered", "species", speciesView, "lineages")
      }));
    }
    /* ══ 🧬 LOT 373 — CE QUE LA LIGNÉE CHOISIE FAIT ENCORE CHOISIR ═══════════════════
       « Intelligence, Wisdom, or Charisma is your spellcasting ability for the spells you
       cast with this trait (choose the ability when you select the lineage) » : UNE VALEUR
       PARMI N, publiée SOUS la réponse (`species.lineage[0].ability`), comme le cantrip en
       plus du Thaumaturge (lot 372) — la porte de la lignée ne signe pas tant qu'elle n'est
       pas répondue (`sousPlansRepondus`). ⭐ ELLE NE S'OUVRE QUE SI LA LIGNÉE FAIT LANCER UN
       SORT (ARCHI 35, 30/09) : sans sort, la question ne porte sur rien — The Mole People.
       ⛔ Une réponse qui traîne (la lignée changée) publie quand même son plan, sans
       options : `decision.option-unavailable`, et la porte le dit. */
    const reponsesDeLignee = list.filter((c) => c && typeof c.path === "string" && REPONSE_DE_LIGNEE.test(c.path));
    for (const reponse of reponsesDeLignee) {
      const option = optionDeLignee(speciesData, reponse.value);
      const basePath = `${reponse.path}.ability`;
      const candidats = list.filter((c) => c && typeof c.path === "string" &&
        (c.path === basePath || c.path.startsWith(`${basePath}[`)));
      const donne = Boolean(speciesData.spellcasting_ability_choice) && ligneeLanceDesSorts(speciesData, option);
      if (!donne && candidats.length === 0) continue;
      entries.push(...multiPlan({
        choices: candidats, root: "species", basePath, expected: 1,
        options: donne ? caracteristiquesOffertes(speciesData.spellcasting_ability_choice) : [],
        provenance: recordProvenance("offered", "species", speciesView, "spellcasting_ability_choice")
      }));
    }
    /* 🧬 LOT 373 — LA TAILLE, « chosen when you select this species » (Human, Tiefling) :
       une valeur parmi celles que la déclaration EXTRAIT du texte (`size_choice.options`). */
    const taille = speciesData.size_choice;
    if (taille && Array.isArray(taille.options)) {
      entries.push(...multiPlan({
        choices: list.filter((c) => c && typeof c.path === "string" &&
          (c.path === "species.size" || c.path.startsWith("species.size["))),
        root: "species", basePath: "species.size", expected: 1,
        options: taille.options.map((o) => o && o.id).filter((id) => typeof id === "string"),
        provenance: recordProvenance("offered", "species", speciesView, "size_choice")
      }));
    }

    // LOT 34 — le budget captif (Keen Senses), un groupe DISTINCT (contrat §4e).
    /* 🧬 LOT 373 — …ou celui de la lignée choisie (The Mole People) : `bourseDeLEspece`. */
    const reponseValide = reponsesDeLignee.map((r) => optionDeLignee(speciesData, r.value)).find(Boolean) || null;
    const bourse = bourseDeLEspece(speciesData, reponseValide);
    if (bourse) {
      entries.push(...budgetCaptifPlan({
        choices: list, view: speciesView, racine: "species", kind: "species", skills, query,
        declaration: bourse.declaration, champ: bourse.champ
      }));
    }
  }

  /* ⭐ LOT 71 — LE MÊME ÉCRIVAIN QUE `refPlan` : `resolvedRef`. Ces deux
     endroits répondaient séparément à « quel est l'arrière-plan ? », et ils
     divergeaient — voir la tête de `resolvedRef`. Le repli du lot 43 est
     conservé mot pour mot dans sa portée ; il a simplement cessé d'exister
     en deux exemplaires. */
  /* LOT 43, §1a/§0.1 — L'INHERITANCE EST « livrée, non choisie ». Sans
     `background` posé, ET quand le genre ne porte plus qu'UN SEUL record
     (les quatre du SRD éteints par la couche FH), ce record-là EST
     l'arrière-plan du personnage sans qu'un `choose` l'ait jamais désigné.
     C'était le cœur du lot 43 (§4, test 1) : sans ce repli, un personnage FH
     publie ses boosts SANS le plan qui les juge.
     ⭐ LOT 71 — le repli n'est plus écrit ici : il vit dans `resolvedRef`,
     qui répond à cette question POUR TOUT LE MONDE, `refPlan` compris. Les
     deux exemplaires divergeaient, et ça se voyait à l'écran (voir la tête
     de `resolvedRef`). La portée n'a pas bougé d'un pouce : un menu à
     PLUSIEURS options ne se résout jamais tout seul. */
  const fond = resolvedRef(query, list, "background");
  const backgroundView = fond.id ? query({ kind: "background", id: fond.id }) : null;
  /* LOT 360 — les choix de CAPACITÉ que la couche déclare (Divine Order, Primal Order,
     Fighting Style) : même `classView` que les sorts et les maîtrises, même raison. */
  if (classView) entries.push(...classFeatureChoicePlans(query, list, classView, backgroundView));
  if (backgroundView) {
    entries.push(...backgroundBoostPlan(list, backgroundView));
    entries.push(...backgroundToolPlan(list, backgroundView));
    entries.push(...backgroundLanguagePlans(list, backgroundView));
    entries.push(...languesDeCreationPlans(query, list, backgroundView));
  }
  /* ══ LOT 364 — LES DÉTENTEURS D'UN DON D'ORIGINE ═══════════════════════════
     L'arrière-plan (lot 43) et l'espèce qui déclare Versatile (`feat_choice` sur
     le record d'espèce, la forme même de l'Inheritance). ⭐ LE DON QUE CHACUN
     RETIENT SE LIT D'ABORD — imposé par le record ou posé au document — parce que
     la reprise se juge ENTRE eux : un don sans `data.repeatable`, retenu d'un côté,
     n'est pas offert de l'autre. Dans les deux sens : l'ordre des étapes ne décide
     rien, un Human qui prend Alert à Versatile ne le revoit pas à l'Inheritance. */
  const detenteurs = [
    { racine: "background", view: backgroundView },
    { racine: "species", view: speciesView }
  ];
  const donRetenu = ({ racine, view }) => {
    const data = view ? view.record.data || {} : {};
    if (typeof data.feat_id === "string") return data.feat_id;
    const choix = list.find((entry) => entry && entry.path === `${racine}.originFeat[0]` &&
      entry.ref && entry.ref.kind === "feat");
    return choix ? choix.ref.id : null;
  };
  const retenus = new Map(detenteurs.map((detenteur) => [detenteur.racine, donRetenu(detenteur)]));
  for (const detenteur of detenteurs) {
    if (!detenteur.view) continue;
    const exclus = new Set([...retenus]
      .filter(([racine, id]) => racine !== detenteur.racine && id && !repriseDuDon(query, id))
      .map(([, id]) => id));
    entries.push(...originFeatPlan(query, list, detenteur.view, detenteur.racine, exclus));
  }
  /* La liste qu'un détenteur a RETENUE pour son don — imposée par son record
     (`feat_option`, « Magic Initiate (Cleric) ») ou posée au document. */
  const listeImposeeDe = (view) => {
    const option = view && (view.record.data || {}).feat_option;
    return option && typeof option === "object" && option.kind === "class" && typeof option.id === "string"
      ? option.id : null;
  };
  const listeRetenue = ({ racine, view }) => {
    const imposee = listeImposeeDe(view);
    if (imposee) return imposee;
    const choix = list.find((entry) => entry && entry.path === `${racine}.originFeat[0].list` &&
      entry.ref && entry.ref.kind === "class");
    return choix ? choix.ref.id : null;
  };
  /* ⭐ LE CONTENU DU DON, ET IL VIT HORS DU `if (backgroundView)` — le don
     d'origine est un choix du JOUEUR (`background.originFeat[0]`), pas une
     donnée de l'arrière-plan : le lire sous l'arrière-plan le ferait
     disparaître pour un personnage qui n'en porte aucun, alors que son don,
     lui, est bien là. */
  /* ══ 🔴 LOT 194 — UN DON ACCORDÉ SE CONFIGURE COMME UN DON CHOISI ═════════
     Eric, 2026-09-10, sur l'Acolyte du fil SRD : *« Magic Initiate nécessite un
     bouton, ça doit être configuré — exactement le même chemin que dans FH, tu
     as juste à recopier. »*

     📏 LE TROU, MESURÉ : ces deux plans lisaient le don dans un `choose` du
     DOCUMENT. En Fate's Hand le don d'origine se choisit, donc il y en a un ;
     en SRD l'arrière-plan l'IMPOSE (`feat_id`) et aucun `choose` n'est jamais
     posé — `featId` valait `null`, et un Acolyte n'avait ni liste ni sorts. Le
     don était sur la ligne « gagné d'office » et s'arrêtait là.

     ⭐ ON LIT LE PLAN QU'ON VIENT DE PUBLIER, PAS LE DOCUMENT. `originFeatPlan`
     répond déjà à « quel est le don d'origine ? » — pour un don imposé comme
     pour un don choisi, et c'est lui qui porte le repli. Reposer la question au
     document ici serait le SECOND ÉCRIVAIN que ce fichier a déjà payé une fois
     (voir la tête de `resolvedRef`) : les deux réponses divergeraient le jour
     où l'une des deux apprend un cas de plus. */
  for (const detenteur of detenteurs) {
    const PATH = `${detenteur.racine}.originFeat[0]`;
    const planDuDon = entries.find((entry) => entry && entry.path === PATH);
    const featPose = planDuDon && Array.isArray(planDuDon.selected) ? planDuDon.selected[0] || null : null;
    /* ⚠️ ET LE REPLI SUR LE DOCUMENT RESTE, POUR LA RAISON ÉCRITE AU-DESSUS :
       un personnage qui ne porte AUCUN arrière-plan n'a pas de plan de don du
       tout, et son don, lui, est bien là (un `choose` posé). Le plan passe en
       PREMIER parce que c'est lui qui tranche quand les deux existent — un
       arrière-plan qui impose son don écrase un ancien choix, et
       `originFeatPlan` le dit déjà.
       ⛔ LOT 364 — PAS POUR L'ESPÈCE : un don posé sous une espèce qui ne déclare
       plus Versatile (l'espèce a changé) est un choix orphelin, pas un don à
       configurer. */
    const featChoice = detenteur.racine === "background" ? list.find((entry) => entry && entry.path === PATH &&
      entry.ref && entry.ref.kind === "feat") : null;
    const featId = featPose || (featChoice ? featChoice.ref.id : null);
    /* ⚠️ ET LA LISTE PEUT ÊTRE IMPOSÉE, ELLE AUSSI. « Magic Initiate (Cleric) »
       n'est pas « Magic Initiate » : l'arrière-plan fixe l'option du don
       (`feat_option: {kind:"class", id:…}`), donc la liste de sorts est
       RÉPONDUE d'avance et il n'y a pas de question à poser. Le plan sort alors
       `required` — un plan requis n'est pas un item (NORMES §6 pré quinquies),
       donc pas de porte « Spell list » — mais il reste PUBLIÉ, parce que c'est
       lui que les deux groupes de sorts consultent pour savoir dans quel livre
       on prend. ⛔ La donnée est celle du record, jamais une table de dons. */
    const listeImposee = listeImposeeDe(detenteur.view);
    /* ⭐ LOT 364 — UN SECOND EXEMPLAIRE DU MÊME DON n'offre pas la liste du premier,
       quand la déclaration de reprise le demande (`distinct: "spell_list_choice"`). */
    const reprise = repriseDuDon(query, featId);
    const listesPrises = new Set(reprise && reprise.distinct === "spell_list_choice"
      ? detenteurs.filter((autre) => autre.racine !== detenteur.racine && retenus.get(autre.racine) === featId)
        .map(listeRetenue).filter(Boolean)
      : []);
    const plansDeLaListe = featSpellListPlan(query, list, featId, listeImposee, detenteur.racine, listesPrises);
    entries.push(...plansDeLaListe);
    /* ⭐ ET LES SORTS LISENT LE PLAN DE LA LISTE, pas le document : une seule
       réponse à « dans quel livre prend-on ? » (la leçon du lot 71). */
    const planDeLaListe = plansDeLaListe.find((entry) => entry && entry.path === `${PATH}.list`);
    const listeId = planDeLaListe && Array.isArray(planDeLaListe.selected) ? planDeLaListe.selected[0] || null : null;
    entries.push(...featSpellPlans(query, list, featId, listeId, detenteur.racine));
    entries.push(...featProficiencyPlans(query, list, featId, detenteur.racine));
    entries.push(...featAbilityPlan(query, list, featId, detenteur.racine));
  }

  const unique = new Map();
  for (const entry of entries) unique.set(entry.path, entry);
  return [...unique.values()].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}
