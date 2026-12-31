/* ══ L'ÉTAPE INHERITANCE — lot 46 ═════════════════════════════════════
   Même loi que Class/Species/Compétences : le moteur prononce, l'écran
   affiche. ZÉRO règle de jeu ici — le lot 43 a déjà tout construit côté
   moteur (`background.boost`, `background.boost.<clef>`,
   `background.originFeat[0]`) ; ce fichier ne fait que DESCENDRE
   `decisions[]` et `resolved`, jamais recalculer un total ni juger un
   plafond.

   ── LE PLAN `background` À UNE SEULE OPTION (commande §0, tranché par Eric
   le 2026-08-13) ────────────────────────────────────────────────────────
   En Fate's Hand il n'y a plus de choix d'arrière-plan : la couche FH ne
   porte qu'UN SEUL record du genre (`fh:background:en:inheritance`), et
   `projectDecisions` (lot 43) publie déjà les DEUX plans sous lui
   (`background.boost`, `background.originFeat[0]`) SANS qu'un `choose` ait
   jamais été posé sur `background` lui-même — c'est le repli à une option,
   le cœur du lot 43. Un sélecteur à une entrée est une fausse question :
   ⛔ CET ÉCRAN N'EN CONSTRUIT AUCUN. Il pose le nom du record comme un
   TITRE (« ne le cache pas non plus » — commande §0) et s'arrête là ; il
   n'émet AUCUN `choose({path:"background", …})` — voir INVENTAIRE-LOT-46.md
   pour la mesure qui explique pourquoi (un écart entre `decisions.mjs`, qui
   a son propre repli, et `derive.mjs`, qui n'en a pas pour
   `identity.background` : une question moteur, hors du mandat de ce lot).

   Le cas SRD PUR (4 arrière-plans encore vivants sous une pile sans couche
   FH, condition de sortie n°6 du lot 43) N'EST PAS un cadre à une option :
   c'est une VRAIE liste, et ce fichier réutilise `renderRecordChoice`
   (`carnet.mjs`, partagé par Class/Species) plutôt que d'inventer un second
   geste de choix de record. */

import {
  planAt, planSlots, renderRecordChoice, renderPicker, decisionRefusalWord, markPressed
} from "./carnet.mjs?v=977";
import { renderFinalColumn, currentAbilityValue } from "./abilities-step.mjs?v=977";
import { renderChoixGlisses } from "./glisser.mjs?v=977";
import { spellLabel, spellInfo } from "./class-step.mjs?v=977";
/* LOT 191 — le mot d'un choix, un seul organe pour tous les écrans. */
import { motDuChoix, motDUnRecordAbsent, infoALire, avecSonLivre } from "./mot-du-choix.mjs?v=977";
import { sansLesAcquis, motDuDoublon } from "./deja-acquis.mjs?v=977";   // LOT 401
import { MOT_CARAC_D_INCANTATION } from "./caracteristique-glisse.mjs?v=977";

function el(tag, className, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children || []) node.append(child);
  return node;
}
function text(value) { return document.createTextNode(String(value)); }

function featLabel(query, id) {
  return motDuChoix(query, "feat", id);
}

/* ══ 🧬 LOT 364 — UN ORGANE, DEUX LIEUX ════════════════════════════════════
   Le don d'origine a désormais deux détenteurs : l'arrière-plan
   (`background.originFeat[0]`, lot 43) et l'espèce qui déclare Versatile
   (`species.originFeat[0]`). ⭐ CE SONT LES MÊMES FONCTIONS, qui prennent la
   racine du don en paramètre — celle de l'arrière-plan par défaut, pour que
   l'Inheritance et le Background SRD ne changent pas d'un octet. ⛔ Aucun second
   organe : c'est la loi du lot 194 (« exactement le même chemin »), portée à un
   troisième lieu. La racine se reconnaît à la grammaire que le carnet publie
   (`<genre>.originFeat[0]`), jamais à une liste de noms. */
export const RACINE_DON_ARRIERE_PLAN = "background.originFeat[0]";
const RACINE_DE_DON = /^[a-z]+\.originFeat\[0\]/;
/** `chemin` est-il la racine d'un don d'origine ? */
export function estRacineDeDon(chemin) {
  return typeof chemin === "string" && RACINE_DE_DON.test(chemin) && RACINE_DE_DON.exec(chemin)[0] === chemin;
}
/** La racine du don qui contient `chemin` (`species.originFeat[0].list` → `species.originFeat[0]`), ou `null`. */
export function racineDuDon(chemin) {
  const m = typeof chemin === "string" ? RACINE_DE_DON.exec(chemin) : null;
  return m ? m[0] : null;
}
/** Le don a-t-il des BRANCHES (une liste, des sorts, des maîtrises) ? — le carnet
 *  publie leurs plans SOUS la racine ; un don sans branches n'en publie aucun. */
export function donABranches(decisions, racine) {
  return (decisions || []).some((plan) => plan && typeof plan.path === "string" &&
    plan.path.startsWith(`${racine}.`));
}

/* ══ LE CADRE — le nom du record d'Inheritance, en mention, jamais un
   bouton (voir l'en-tête). */
function renderFrame(query, plan) {
  return el("p", "inheritance-frame", [text(motDuChoix(query, "background", plan.options[0]))]);
}

/* ══ LES BONUS DE CARACTÉRISTIQUES ═══════════════════════════════════════
   `background.boost` : options = les six clefs (ou les trois d'un
   arrière-plan SRD qui les nomme encore, condition de sortie n°6), publiées
   par le plan — jamais `ABILITY_KEYS` importé ici. `background.boost.<clef>`
   n'existe QUE pour une clef déjà cliquée (même mécanique structurelle que
   `species.skillBudget.<slug>`, voir `species-step.mjs` en tête : un slug
   jamais cliqué ne porte aucune entrée dans `decisions[]`).

   ⚠️ `BOOST_POINT_OPTIONS` — `[1, 2]` — N'EST PAS DU CONTENU (aucun record
   ne le porte, ni `background.boost` ni `background.boost.<clef>` ne
   publient de tiers numériques : leurs deux SEULS champs sont `options`
   = les clefs elles-mêmes, mesuré en lisant `decisions.mjs`,
   `backgroundBoostPlan`). C'est un fait STRUCTUREL du mécanisme (+1 ou +2
   par carac, `BOOST_CAP = 2`) exactement au sens où `species-step.mjs`
   justifie `BUDGET_TIERS` — même loi, mêmes mots. */
const BOOST_POINT_OPTIONS = [1, 2];

/** Le nombre de points déjà posés sur `background.boost.<clef>`, lu dans
 *  `document.build.choices` — AUCUN plan ne le publie (le sous-plan
 *  `background.boost.<clef>` ne porte que la clef elle-même dans son
 *  `selected`, jamais la valeur numérique posée, mesuré). Même geste que
 *  `currentAbilityValue`/`currentArcanaId` (lots 45) pour une valeur brute
 *  que rien d'autre ne republie. */
function currentBoostValue(document, key) {
  const choices = document && document.build && Array.isArray(document.build.choices) ? document.build.choices : [];
  const entry = choices.find((c) => c.path === `background.boost.${key}`);
  return entry ? entry.value : undefined;
}

function renderBoostRow(key, { decisions, document, resolved, onAction }) {
  const path = `background.boost.${key}`;
  const step = planAt(decisions, path);
  const current = currentBoostValue(document, key);
  const row = el("div", "skills-row");
  row.dataset.row = key;
  row.append(el("span", "record-row-label", [text(key.toUpperCase())]));
  row.append(renderPicker({
    options: BOOST_POINT_OPTIONS,
    selected: current !== undefined ? [current] : [],
    labelOf: (value) => `+${value}`,
    onSelect: (value) => onAction({ kind: "set", path, value }),
    onClear: () => onAction({ kind: "clear", path }),
    lock: step ? step.lock : null
  }));
  /* ⭐ « leur effet doit se voir de la même façon » (commande §2a.3) : LA
     MÊME fonction que celle qu'`abilities-step.mjs` a gagnée au lot 45,
     importée telle quelle — jamais une seconde copie qui pourrait diverger.
     `rawValue` reste le score BRUT (avant tout boost d'Inheritance), lu par
     la même `currentAbilityValue` que la ligne Abilities utilise déjà. */
  const final = renderFinalColumn(resolved, key, currentAbilityValue(document, key));
  if (final) row.append(final);
  return row;
}

function renderBoostBlock(ctx, plan) {
  const { decisions, document, resolved, onAction } = ctx;
  const wrap = el("section", "skills-budget-block");
  wrap.dataset.status = plan.status;
  wrap.append(el("h3", null, [text("Ability boosts")]));
  wrap.append(el("p", "skills-budget-note", [text(`${plan.answered} of ${plan.expected} points spent`)]));
  /* Les deux refus neufs du lot 43 (`background.boost-cap-exceeded`,
     `background.boost-total-mismatch`) tombent ICI, sur le plan de groupe —
     ⛔ ni recalculés ni prévenus, seulement lus au `lock` et recomposés en
     mots par `decisionRefusalWord` (carnet.mjs), même geste que les QCM de
     Class/Species. */
  if (plan.lock) wrap.append(el("p", "skills-refusal", [text(decisionRefusalWord(plan.lock))]));
  const rows = el("div", "skills-rows");
  for (const key of plan.options) rows.append(renderBoostRow(key, { decisions, document, resolved, onAction }));
  wrap.append(rows);
  return wrap;
}

/* ══ LE DON D'ORIGINE ═════════════════════════════════════════════════════
   `background.originFeat[0]` pose un RECORD (`choose`, un `ref` — jamais un
   `set`, mesuré en lisant `backgroundFeatPlan` : il lit `choice.ref`, pas
   `choice.value`). `renderRecordChoice`/`renderPicker` ne conviennent donc
   pas TELS QUELS (ils suffiraient pour le nom, mais la commande §2a.1 exige
   aussi la DESCRIPTION de chacune des cinq options, que `renderPicker` — une
   rangée de petits boutons nommés — n'a pas la place de porter). C'est une
   forme différente, propre à cet écran, pas une recopie de carnet.mjs. */
function renderOriginFeat(ctx, plan) {
  const { query, onAction } = ctx;
  const wrap = el("section", "inheritance-feat-block");
  wrap.append(el("h3", null, [text("Origin feat")]));
  wrap.append(el("p", "skills-budget-note", [text(`${plan.answered} of ${plan.expected} chosen`)]));
  if (plan.lock) wrap.append(el("p", "skills-refusal", [text(decisionRefusalWord(plan.lock))]));

  const list = el("div", "inheritance-feat-list");
  for (const id of plan.options) {
    const view = query({ kind: "feat", id });
    const description = view && view.record && view.record.data && typeof view.record.data.description === "string"
      ? view.record.data.description
      : "";
    const active = plan.selected.includes(id);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "inheritance-feat-card";
    markPressed(card, active);
    /* LOT 53, TROISIÈME INSTANCE — payée par l'architecte à la revue, parce
       qu'elle était hors du périmètre du lot (elle ne vient pas de
       `renderPicker`, c'est une carte fabriquée à la main ici). Même défaut,
       même patron : l'identifiant va dans `data-value`, sa vraie place, et
       la carte n'a plus d'`aria-label` — son contenu textuelle porte déjà le
       NOM du don (`inheritance-feat-name`), qui est ce qu'un lecteur d'écran
       doit annoncer. Avant : la carte s'annonçait `fh:feat:en:auspicious`. */
    card.dataset.value = id;
    card.append(el("span", "inheritance-feat-name", [text(featLabel(query, id))]));
    /* La prose SRD est parfois multi-paragraphes (`\n\n`) — un simple
       découpage en `<p>`, ZÉRO mise en forme de plus (pas de résumé, pas de
       troncature : « chacune avec … sa description », commande §2a.1, mot
       pour mot). */
    for (const paragraph of description.split("\n\n").filter((p) => p.length > 0)) {
      card.append(el("p", "inheritance-feat-desc", [text(paragraph)]));
    }
    /* Un choix REMPLACE (même loi que `renderRecordChoice` : « choisir une
       autre classe REMPLACE, on ne "déchoisit" pas une classe » —
       class-step.mjs, tête de fichier) — aucun tiret ici non plus. */
    card.addEventListener("click", () => {
      if (!active) onAction({ kind: "choose", path: plan.path, ref: { kind: "feat", id } });
    });
    list.append(card);
  }
  wrap.append(list);
  return wrap;
}

/**
 * @param {object} ctx
 * @param {Array}  ctx.decisions  le carnet du dernier `rebuild()`
 * @param {object} [ctx.document] le document brut du dernier `rebuild()` — seule source des points de boost déjà posés
 * @param {object} [ctx.resolved] la fiche dérivée — le score final des caracs, à l'octet
 * @param {Function} ctx.query    `layers.verbs.query`
 * @param {(action: {kind:"choose"|"set"|"clear", path:string, ref?:object, value?:*}) => void} onAction
 */
/* ══════════════════════════════════════════════════════════════════════
   L'ÉCRAN DE B4 — lot 64
   ══════════════════════════════════════════════════════════════════════
   B4.1 : **deux dalles au premier abord, CENTRÉES** — `Ability boost` et
   `Origin feat` — chacune avec un **petit cercle de validation** qui est un
   INDICATEUR D'ÉTAT, pas un bouton. ✅ **L'ORDRE EST LIBRE** (Eric) : le
   parcours de B4.4 en est UN parmi deux, pas une contrainte.

   B4.2 : ouvrir `Ability boost` fait **DISPARAÎTRE** `Origin feat`.

   ⭐ B4.5 — « on peut pousser Validate pour avancer, OU JUSTE FAIRE DÉFILER
   LA MOLETTE ». C'est la première fois qu'Eric le dit explicitement, et ça
   vaut PARTOUT : `Validate` est un raccourci, jamais un passage obligé. Rien
   n'est donc à coder ici pour ça — la molette des étapes marche déjà. */

export const INHERITANCE_PANELS = [
  { id: "boost", label: "Ability boost", plan: "background.boost" },
  { id: "feat", label: "Origin feat", plan: "background.originFeat[0]" }
];

/** Un panneau est COCHÉ quand son plan est répondu — le carnet le dit, on ne
 *  le recompte pas. */
export function inheritancePanelDone(decisions, panelId) {
  const panel = INHERITANCE_PANELS.find((p) => p.id === panelId);
  const plan = planAt(decisions, panel.plan);
  return Boolean(plan) && plan.answered >= plan.expected;
}

/** B4.1 — LES DEUX DALLES, avec leur cercle. Le cercle N'EST PAS un bouton :
 *  c'est la dalle entière qu'on pousse (une cible de 44 px de haut, pas un
 *  point de 12). */
function renderPanels(ctx, act) {
  const wrap = el("div", "inheritance-panels");
  for (const panel of INHERITANCE_PANELS) {
    const fait = inheritancePanelDone(ctx.decisions, panel.id);
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "inheritance-panel dalle-simple";
    tile.dataset.panel = panel.id;
    tile.dataset.done = String(fait);
    /* ⛔ Le cercle est décoratif à l'oreille : son sens est déjà porté par
       `aria-pressed` (l'ouverture) et par le mot d'état ci-dessous. */
    const rond = el("span", "inheritance-check");
    rond.setAttribute("aria-hidden", "true");
    tile.append(rond, el("span", "inheritance-panel-label", [text(panel.label)]));
    tile.append(el("span", "inheritance-panel-state", [text(fait ? "done" : "to do")]));
    markPressed(tile, false);
    tile.addEventListener("click", () => act({ kind: "inheritanceOpen", value: panel.id }));
    wrap.append(tile);
  }
  return wrap;
}

/* ══ B4.2 — LES SIX COLONNES, CÔTE À CÔTE ═══════════════════════════════
   « Six petites dalles CÔTE À CÔTE, une par caractéristique, chacune avec
   une MOLETTE VERTICALE » portant exactement trois choix : `0` / `+1` / `+2`.

   🔴 L'ORDRE EST CELUI DU SRD (tranché par Eric — sa dictée disait
   `FOR·DEX·CON·SAG·INT·CHA`, il a corrigé) : STR · DEX · CON · INT · WIS ·
   CHA. ⛔ Le plan, lui, publie ses options en ordre ALPHABÉTIQUE
   (`cha, con, dex, int, str, wis` — mesuré) : on le réordonne pour
   l'affichage, sans jamais rien y ajouter ni retirer.

   📏 B4.3, mesuré par l'architecte : six colonnes tiennent à 360 px, mais
   « tout juste et sans marge » — et le coupable nommé était le padding de
   32 px, « qui mange 18 % de la largeur ». Il est tombé à 16 px au lot 59,
   et cet écran est en plein cadre : la place existe. */
export const SRD_ABILITY_ORDER = ["str", "dex", "con", "int", "wis", "cha"];

function renderBoostColumns(ctx, plan, act) {
  /* ⛔ NE PAS DÉSTRUCTURER `document` DE `ctx` ICI : le document du
     PERSONNAGE masquerait le `document` GLOBAL, et `createElement`
     disparaîtrait. Mesuré en écrivant ce lot — le fichier s'en sortait
     jusqu'ici parce que seul `el()` créait des nœuds, et `el()` ferme sur le
     global. Dès qu'on crée un bouton à la main, le piège mord. */
  const { decisions, resolved } = ctx;
  const perso = ctx.document;
  const wrap = el("div", "inheritance-boosts");
  const ordre = SRD_ABILITY_ORDER.filter((k) => plan.options.includes(k));
  for (const key of ordre) {
    const path = `background.boost.${key}`;
    const step = planAt(decisions, path);
    const current = currentBoostValue(perso, key);
    const col = el("section", "inheritance-boost dalle-intermediaire");
    col.dataset.row = key;
    col.append(el("span", "inheritance-boost-key", [text(key.toUpperCase())]));
    const molette = el("div", "inheritance-wheel");
    /* Trois choix, et TROIS SEULEMENT (B4.2). `0` n'est pas une valeur du
       moteur : c'est l'ABSENCE de boost, donc un `clear` — même geste que le
       rond éteint de Compétences (B7.4). */
    for (const valeur of [0, 1, 2]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "inheritance-notch";
      btn.dataset.value = String(valeur);
      markPressed(btn, valeur === 0 ? current === undefined : current === valeur);
      btn.textContent = valeur === 0 ? "0" : `+${valeur}`;
      btn.setAttribute("aria-label", `${key.toUpperCase()} ${valeur === 0 ? "no boost" : `+${valeur}`}`);
      btn.addEventListener("click", () => act(valeur === 0
        ? { kind: "clear", path }
        : { kind: "set", path, value: valeur }));
      molette.append(btn);
    }
    col.append(molette);
    if (step && step.lock) col.append(el("p", "skills-refusal", [text(decisionRefusalWord(step.lock))]));
    const final = renderFinalColumn(resolved, key, currentAbilityValue(perso, key));
    if (final) col.append(final);
    wrap.append(col);
  }
  return wrap;
}

/**
 * @param {object} ctx
 * @param {Array}  ctx.decisions  le carnet du dernier `rebuild()`
 * @param {object} ctx.document   le document brut
 * @param {object} ctx.resolved   la fiche dérivée
 * @param {Function} ctx.query    `layers.verbs.query`
 * @param {string} [ctx.open]     le panneau ouvert : "boost" | "feat" | null
 */
export function renderInheritanceStep(ctx, onAction) {
  const decisions = ctx.decisions || [];
  const act = onAction || ctx.onAction || (() => {});
  const section = el("section", "inheritance-step");

  /* ⚠️ DEUX FORMES, SELON CE QUE LE PLAN PUBLIE (lot 46, conservé tel quel) :
     un seul arrière-plan (pile FH) → une simple MENTION ; plusieurs (SRD pur,
     quatre) → une VRAIE liste, même geste que Class/Species. Les avoir
     confondues aurait fait disparaître un choix réel sur un personnage SRD. */
  const backgroundPlan = planAt(decisions, "background");
  if (backgroundPlan && backgroundPlan.options.length > 1) {
    const choix = renderRecordChoice({
      decisions, path: "background", kind: "background", title: "Background", query: ctx.query, onAction: act
    });
    if (choix) section.append(choix.node);
  } else if (backgroundPlan) {
    section.append(renderFrame(ctx.query, backgroundPlan));
  }

  /* ⛔ B4.2 — QUAND UN PANNEAU EST OUVERT, L'AUTRE DISPARAÎT. Pas grisé,
     pas replié : absent. C'est ce qui rend la scène lisible sur 360 px. */
  if (ctx.open === "boost") {
    const plan = planAt(decisions, "background.boost");
    if (!plan) return section;
    section.append(el("section", "inheritance-explain dalle-intermediaire", [
      el("h3", null, [text("Ability boost")]),
      el("p", null, [text(`Spread ${plan.expected} point${plan.expected > 1 ? "s" : ""} across your abilities.`)])
    ]));
    if (plan.lock) section.append(el("p", "skills-refusal", [text(decisionRefusalWord(plan.lock))]));
    section.append(renderBoostColumns(ctx, plan, act));
    return section;
  }
  if (ctx.open === "feat") return section; // le catalogue le rend (B4.4, « comme Class et Species »)

  section.append(renderPanels(ctx, act));
  return section;
}

/* ══ LES BONUS DE CARACTÉRISTIQUE, AU GLISSER — Eric, 2026-08-20 ═════════
   *« Les bonus carac en mode drag and drop. »*

   ⭐ C'EST LA BOURSE DE COMPÉTENCES DE SPECIES, MOT POUR MOT — même organe,
   même contrat, aucune forme neuve. Un budget se dépense en VALEURS (`+1` peut
   aller sur deux caractéristiques), d'où `reutilisable: true` : sans lui, poser
   le premier éteint le jeton et l'écran se bloque — le défaut qu'Eric avait
   trouvé sur l'Elfe.

   📌 CE QUE LE MOTEUR PUBLIE, et qu'on ne réinvente pas ici : le groupe
   `background.boost` porte les clefs autorisées et le total attendu (3) ; le
   plafond par carac (2) et les deux refus (`boost-cap-exceeded`,
   `boost-total-mismatch`) sont PRONONCÉS PAR LE CARNET. L'écran ne juge rien —
   il rend `slot.lock`, comme partout.
   ⛔ Les valeurs des jetons viennent donc du plan, pas d'une liste écrite ici :
   `1` et `2` sont ce que le moteur accepte, et un `0` n'existe pas (l'absence
   de bonus est un `clear`, pas une valeur). */
const BOOST_VALEURS = [1, 2];

export function renderBoostGlisse(ctx, act) {
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, "background.boost");
  if (!plan) return null;
  const perso = ctx.document;
  const ordre = SRD_ABILITY_ORDER.filter((k) => plan.options.includes(k));
  const slots = ordre.map((key, index) => {
    const etape = planAt(decisions, `background.boost.${key}`);
    return {
      path: `background.boost.${key}`, index,
      options: BOOST_VALEURS,
      /* ⚠️ LA VALEUR POSÉE SE LIT DANS LE DOCUMENT, pas dans le plan : le
         sous-plan d'un bonus ne publie pas de `selected` (il n'y a rien à
         choisir dans une liste, il y a un nombre à poser). `currentBoostValue`
         est la lecture que cet écran faisait déjà avec ses molettes. */
      selected: currentBoostValue(perso, key),
      lock: etape ? etape.lock : null,
      /* Le récepteur porte le NOM de sa caractéristique — c'est ce qu'on vise. */
      mot: key.toUpperCase()
    };
  });
  return renderChoixGlisses({
    plan, slots, titre: "Ability boosts", mot: "Ability", rangee: "caracs",
    labelOf: (id) => `+${id}`,
    consigne: `${plan.answered} of ${plan.expected} points spent — drag +1 or +2 onto an ability.`,
    reutilisable: true,
    onAction: act
  });
}

/* ══ LE DON D'ORIGINE, AU GLISSER — lot 77 (Eric, 2026-08-28) ═══════════════
   *« le choix des feats ça devient un choix de token »* · *« on tap sur le
   token pour l'info sur le feat, on drop pour le prendre »* · *« et on sera
   sur une page ff »*.

   ⭐ MÊME ORGANE QUE LE LIGNAGE D'ELF, MOT POUR MOT : un vivier de jetons, un
   collecteur, tap = info (la fenêtre FF), drop = prendre. Le catalogue de
   cartes du don (rail + fiches + CHOOSE) disparaît — c'est l'écran que ce
   jeton REMPLACE, pas un écran à garder à côté. L'item du parcours est déjà
   une page FF (aucun rail) : la lettre vient du cadre, pas d'ici.

   ⛔ AUCUN NOM DE DON ICI : le plan publie les options, la couche porte les
   textes. Un don qui arrive demain obtient le même écran. */

/** L'info d'un jeton de don — le blurb court s'il existe, sinon la
 *  description SRD entière. Même fenêtre que le tap d'un lignage. */
export function featInfo(query, id) {
  const view = query({ kind: "feat", id });
  const aLire = infoALire(view, () => featInfo(query, id));
  if (aLire) return aLire;
  const data = (view && view.record && view.record.data) || {};
  const texte = typeof data.blurb === "string" && data.blurb.length > 0
    ? data.blurb
    : (typeof data.description === "string" ? data.description : null);
  if (!texte) return null;
  /* le bonus de pool que certains dons accordent — lu au record, jamais
     recalculé (la même ligne que portait la fiche d'avant le lot 77) */
  const bonus = data.skill_points && data.skill_points.bonus;
  return {
    kind: "popup",
    titre: (view && view.record && view.record.name) || motDUnRecordAbsent(id),
    texte: avecSonLivre(id, data, Number.isInteger(bonus) ? `${texte}\n\n+${bonus} skill points` : texte),
    carte: { kind: "feat", id }
  };
}

/** Ce qu'un don DIT, pour qui le cherche par ce qu'il accorde : son résumé et sa description, tels
 *  que le record les porte. ⛔ Aucune phrase d'ici — un don sans texte ne se trouve que par son nom. */
function texteDuDon(query, id) {
  const view = query({ kind: "feat", id });
  const data = (view && view.record && view.record.data) || {};
  return [data.blurb, data.description].filter((t) => typeof t === "string").join(" ");
}

export function renderFeatGlisse(ctx, act, racine = RACINE_DON_ARRIERE_PLAN) {
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, racine);
  if (!plan) return null;
  /* ⚠️ le plan EST le créneau — `backgroundFeatPlan` ne publie aucun groupe
     au-dessus de `originFeat[0]` (decisions.mjs). Même repli que le lignage
     posé sans indice : un créneau fabriqué du plan, index 0. Le jour où le
     moteur publie `originFeat[1]` (Versatile), `planSlots` prendra le relais
     sans que cet écran change. */
  const creneaux = planSlots(decisions, racine.replace(/\[0\]$/, ""));
  const slots = creneaux.length > 0 ? creneaux : [{ ...plan, index: 0 }];
  /* titre: null — la dalle d'item nomme déjà l'écran (§1 quinquies) */
  return renderChoixGlisses({
    plan, slots, titre: null, mot: "Feat",
    refKind: "feat", labelOf: (id) => featLabel(ctx.query, id), onAction: act,
    onInfo: (id) => { const info = featInfo(ctx.query, id); if (info) act(info); },
    /* 🔎 LOT 426 — Eric, 31/12 : *« outil de recherche au dessus pour filtrer les feats serait bien »*.
       Le nom d'abord, puis ce que le don accorde : le texte vient du record, jamais d'ici. */
    recherche: { invite: "Search", annonce: "Search feats", rien: "No feat matches.", motLivre: "Any source",
      texteDe: (id) => texteDuDon(ctx.query, id), /* le livre que la carte du don cite (FHD, SRD, PHB, XGE*…) : PRÊTÉ par la coquille (`ctx.livreDe`) */
        livreDe: ctx.livreDe ? (id) => ctx.livreDe("feat", id) : null }
  });
}

/* ══ LES SOUS-CHOIX D'UN DON À BRANCHES — le moule du species complexe ═════
   Eric, 2026-08-28 : *« remoule magic initiate au format standard choix de
   spells comme ailleurs — tu peux le construire comme un species complexe »* ·
   *« le mouler sur un B standard »*.

   ⭐ LE B DU DON EST RENDU PAR LA MACHINERIE DU PARCOURS — renderGuideSpecifique
   sur la racine `background.originFeat[0]` (shell.mjs, FEAT_PARCOURS) : portes,
   voyants, loi de la porte, aiguilleur et pied y viennent du moule, pas d'ici.
   Ce fichier ne fournit que les CORPS des sous-écrans, comme species-step
   fournit ceux d'Elf. */
/* Les branches d'un don, par leur SEGMENT sous la racine (lot 364 : la racine varie,
   le segment non). `proficiencies` est la branche de Skilled (compétences ou outils). */
const FEAT_SPELL_BLOCS = Object.freeze([
  { segment: "cantrips", titre: "Cantrips", mot: "Cantrip" },
  { segment: "prepared", titre: "Level 1 spell", mot: "Spell" }
]);
const segmentDe = (chemin) => {
  const racine = racineDuDon(chemin);
  return racine && chemin.startsWith(`${racine}.`) ? chemin.slice(racine.length + 1) : null;
};

export function featListPlan(decisions, racine = RACINE_DON_ARRIERE_PLAN) {
  return (decisions || []).find((d) => d && d.path === `${racine}.list`) || null;
}

/** Le nom d'une liste — le `name` du RECORD de classe, recopié. ⛔ Jamais une
 *  table « cleric → Divine » : ce serait un second vocabulaire à tenir. */
function listeLabel(query, id) {
  return motDuChoix(query, "class", id);
}

/** SB — la liste de sorts, au jeton elle aussi : trois classes, une case.
 *  ⛔ Pas d'onInfo : une classe n'a pas de fenêtre d'info ici, et le geste
 *  tap-info est borné aux écrans qui en ont une (NORMES). */
export function renderFeatListeGlisse(ctx, act, chemin = `${RACINE_DON_ARRIERE_PLAN}.list`) {
  const plan = featListPlan(ctx.decisions || [], racineDuDon(chemin) || RACINE_DON_ARRIERE_PLAN);
  if (!plan) return null;
  return renderChoixGlisses({
    plan, slots: [{ ...plan, index: 0 }], titre: null, mot: "List",
    refKind: "class", labelOf: (id) => listeLabel(ctx.query, id), onAction: act
  });
}

/** SB — les sorts d'un groupe (cantrips ou niveau 1) : le geste du magicien,
 *  mot pour mot — même organe, même refKind, même fenêtre d'info. */
export function renderFeatSortsGlisse(ctx, act, basePath) {
  const decisions = ctx.decisions || [];
  const bloc = FEAT_SPELL_BLOCS.find((b) => b.segment === segmentDe(basePath));
  const plan = planAt(decisions, basePath);
  if (!bloc || !plan) return null;
  return renderChoixGlisses({
    plan, slots: planSlots(decisions, basePath),
    titre: null, mot: bloc.mot,
    refKind: "spell", labelOf: (id) => spellLabel(ctx.query, id), onAction: act,
    onInfo: (id) => { const info = spellInfo(ctx.query, id); if (info) act(info); }
  });
}

/** Le mot d'écran d'un sous-choix du don — la porte du B et le titre du SB. */
export function featSousLabel(chemin) {
  const segment = segmentDe(chemin);
  const bloc = FEAT_SPELL_BLOCS.find((b) => b.segment === segment);
  if (bloc) return bloc.titre;
  return segment === "list" ? "Spell list" : segment === "proficiencies" ? "Skills or tools"
    /* 🧬 LOT 373 — la caractéristique d'incantation du don (Magic Initiate) */
    : segment === "ability" ? MOT_CARAC_D_INCANTATION : null;
}

/* ══ 🎯 LOT 364 — LES MAÎTRISES D'UN DON (Skilled : « three skills or tools ») ══
   Le même glisser que les sorts : un vivier, trois récepteurs, l'info au tap.
   ⭐ LES OPTIONS SONT DE DEUX GENRES (compétences ET outils) et le jeton pose un
   `ref` : son genre se lit dans la PILE (quel catalogue porte cet id), jamais
   dans la forme de l'id. ⛔ Q4 d'ARCHI 35 : le choix s'écrit et se montre ;
   l'effet (les maîtrises) attend le lot sur `derive`. */
function genreDansLaPile(query, id) {
  for (const genre of ["skill", "tool"]) {
    const vue = typeof query === "function" ? query({ kind: genre, id }) : null;
    if (vue && vue.record) return genre;
  }
  return null;
}
function infoDeMaitrise(query, id) {
  const genre = genreDansLaPile(query, id);
  const vue = genre ? query({ kind: genre, id }) : null;
  const data = (vue && vue.record && vue.record.data) || {};
  const texte = [data.description, data.utilize].find((x) => typeof x === "string" && x.length > 0);
  return texte ? { kind: "popup", titre: vue.record.name || motDUnRecordAbsent(id), texte, carte: { kind: genre, id } } : null;
}
export function renderFeatMaitrisesGlisse(ctx, act, basePath) {
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, basePath);
  if (!plan) return null;
  const query = ctx.query;
  return renderChoixGlisses({
    /* 🎒 LOT 401 — sans ce que l'espèce, l'arrière-plan ou la classe donnent déjà. */
    plan, slots: sansLesAcquis(ctx, basePath, planSlots(decisions, basePath)).slots, titre: null, mot: "Choice",
    /* le genre annoncé est un repli : le geste le RÉÉCRIT d'après la pile, ci-dessous */
    refKind: "skill",
    labelOf: (id) => motDuChoix(query, genreDansLaPile(query, id) || "skill", id),
    onAction: (action) => act(action && action.kind === "choose" && action.ref
      ? { ...action, ref: { ...action.ref, kind: genreDansLaPile(query, action.ref.id) || action.ref.kind } }
      : action),
    onInfo: (id) => { const info = infoDeMaitrise(query, id); if (info) act(info); }
  });
}

/** 🎒 LOT 401 — les maîtrises qu'un don a fait choisir, nommées (« Arcana », « Lute already from
 *  Bard ») : le résumé de l'étape les écrit sous le don. */
export function nomsDesMaitrises(ctx, racine) {
  const base = `${racine}.proficiencies`;
  const plan = planAt((ctx && ctx.decisions) || [], base);
  return (plan && Array.isArray(plan.selected) ? plan.selected : []).filter(Boolean).map((id) => {
    const doublon = motDuDoublon(ctx, base, id);
    const nom = motDuChoix(ctx.query, genreDansLaPile(ctx.query, id) || "skill", id);
    return doublon ? `${nom} ${doublon}` : nom;
  });
}

/* ══ 🧬 LOT 364 — LES DONS D'ORIGINE, NOMMÉS — le compositeur de la fiche ═══════
   ARCHI 35, Q3 : la fiche nomme le don de Versatile ET celui de l'arrière-plan,
   par le MÊME compositeur — sinon elle nommerait le second don et pas le premier.
   La forme est celle des choix de capacité du lot 360 (« Primal Order: Warden »,
   source « Druid ») : « <ce qui l'accorde>: <le don> (<sa configuration>) », la
   source étant le record qui l'accorde. « Origin feat: Magic Initiate (Cleric) »
   · Acolyte ; « Versatile: Magic Initiate (Wizard) » · Human. La configuration
   est la liste (Magic Initiate) ou les maîtrises (Skilled) ; un don sans branches
   n'en a pas. ⚠️ Les libellés sont une proposition : Eric les ajustera.
   ⛔ Le moteur ne compose pas ces lignes (les dons n'ont pas de colonne dans
   `resolved.traits`) : c'est l'écran qui les nomme, avec les mots de la pile. */
export function donsDOrigineNommes(ctx, detenteurs) {
  const decisions = (ctx && ctx.decisions) || [];
  const query = ctx && ctx.query;
  if (typeof query !== "function") return [];
  const lignes = [];
  for (const { racine, accorde, source } of detenteurs || []) {
    const plan = planAt(decisions, racine);
    const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
    if (!id) continue;
    const liste = featListPlan(decisions, racine);
    const listeId = liste && Array.isArray(liste.selected) ? liste.selected[0] : null;
    const maitrises = planAt(decisions, `${racine}.proficiencies`);
    const poses = maitrises && Array.isArray(maitrises.selected) ? maitrises.selected : [];
    const config = listeId ? listeLabel(query, listeId)
      : poses.length > 0 ? poses.map((x) => motDuChoix(query, genreDansLaPile(query, x) || "skill", x)).join(", ")
      : null;
    /* 🎯 LOT 372 — l'`id` du don : `derive` en pose le trait, la Sheet le nomme par ces mots-ci. */
    lignes.push({ id: `${racine.split(".")[0]}:${id}`, name: `${accorde}: ${featLabel(query, id)}${config ? ` (${config})` : ""}`, source });
  }
  return lignes;
}

export { listeLabel };

/** 🧬 LOT 364 — LE DÉTENTEUR DU DON DE L'ARRIÈRE-PLAN, pour le compositeur de la
 *  fiche : sa racine, ce qui l'accorde (« Origin feat », le mot de sa porte) et sa
 *  source (le nom de l'arrière-plan retenu — Acolyte, Inheritance). `null` sans don. */
export function detenteurDuDonDArrierePlan(ctx) {
  const decisions = (ctx && ctx.decisions) || [];
  if (!planAt(decisions, RACINE_DON_ARRIERE_PLAN) || !ctx || typeof ctx.query !== "function") return null;
  const fond = planAt(decisions, "background");
  const id = fond && Array.isArray(fond.selected) ? fond.selected[0] : null;
  return { racine: RACINE_DON_ARRIERE_PLAN, accorde: "Origin feat", source: id ? motDuChoix(ctx.query, "background", id) : "Background" };
}

/** LE PALIER — un seul, et il ferme le panneau ouvert (B4.4 étape 2 :
 *  « toutes les fenêtres intermédiaires disparaissent »). Panneaux fermés :
 *  `Validate` avance quand LES DEUX cercles sont cochés (B4.4 étape 6). */
export function inheritanceValidate(ctx) {
  const decisions = ctx.decisions || [];
  if (ctx.open) {
    return {
      exists: true,
      ready: inheritancePanelDone(decisions, ctx.open),
      action: null,
      next: "close"
    };
  }
  const tout = INHERITANCE_PANELS.every((p) => inheritancePanelDone(decisions, p.id));
  return { exists: true, ready: tout, action: null, next: "step" };
}
