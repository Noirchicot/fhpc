/* ══ L'ÉTAPE SPECIES — lot 42, REFAITE AU LOT 60 (B3 = B2) ════════════════
   Eric, 2026-08-14 : *« l'étape 3 va être identique à la 2 »*. Species est
   donc le MÊME écran que Class — catalogue à défilement aimanté, rail,
   `Validate` à paliers — et tout ça vit dans `catalogue.mjs`, partagé.
   ⛔ ERGONOMIE-BUILDER.md l'exige mot pour mot : *« Ne recopie pas B2 ici.
   Une règle écrite deux fois diverge. B3 = B2, point. »*

   Ce fichier ne garde donc que **ce qui appartient à Species** : à quoi
   ressemble une fiche d'espèce, et ce que confirme son 2ᵉ palier.

   ── LES ÉTATS D'ESPÈCE (lot 42, §3c) — LE CARNET DIT LEQUEL, jamais le nom
   de l'espèce :
     · `species.skillBudget` publié → LA BOURSE CAPTIVE (Elf, Elestu) : des
       points sur des compétences nommées, palier au choix par compétence ;
     · `species.skills` publié → UN CHOIX DE COMPÉTENCE, au sélecteur de
       jetons (lot 194) ;
       🔴 CETTE LIGNE A DIT « PLUS AUCUN UTILISATEUR » PENDANT TROIS SEMAINES,
       ET C'ÉTAIT FAUX DEPUIS LE FIL SRD. En pile Fate's Hand, oui : l'Humain
       et l'Araag le portaient, et Eric a fait absorber ce don par leur barème
       de points (*« Fast Learner qui recouvre tout »*, *« Skillful origine SRD
       écrase Educated »*) parce qu'ils en recevaient DEUX. Mais la BOURSE est
       une mécanique Fate's Hand : couche éteinte, l'Elfe **du SRD** publie son
       `granted_skill_choice` (Keen Senses — une compétence parmi Insight,
       Perception, Survival), et c'est ce chemin-ci qu'il emprunte. Un écran
       qui se croit mort ne se soigne pas : c'est ce qui a laissé le QCM
       pourrir jusqu'à ce qu'Eric le voie *« moche »* le 10/09 ;
     · ni l'un ni l'autre (dix espèces sur douze) → RIEN.
   ⭐ ET CE TROISIÈME CAS EST CE QUE LE LOT 60 A DÛ TRANCHER : une espèce qui
   n'accorde rien n'a **QU'UN SEUL PALIER**. Un 2ᵉ appui sur un menu vide
   serait un geste pour rien. I.4 le prévoit : « un écran peut en compter un,
   deux ou trois ».

   ⛔ LE LIGNAGE NE SE CHOISIT TOUJOURS PAS (lot 42, §0.4) : le personnage
   d'exemple porte `species.lineage`, mais AUCUN plan ne l'accompagne — le
   moteur le rend `unconsumed`. Un QCM ici afficherait un choix sans effet. */

import { planAt, planSlots, renderPicker, decisionRefusalWord } from "./carnet.mjs?v=984";
import { renderFicheBody, renderCardRows, imageDeFiche, DOS_DE_CARTE } from "./catalogue.mjs?v=984";
/* 📍 lot 190 — le blurb de Fate's Hand sur la fiche SRD, « pour le moment » */
import { blurbDeSecours } from "./fiche-secours.mjs?v=984";
import { renderChoixGlisses } from "./glisser.mjs?v=984";
/* ⭐ LOT 194 — LE MOT ET LA FENÊTRE D'UNE COMPÉTENCE VIENNENT DE CLASS, comme
   le sélecteur qui les emploie. Species en tenait sa propre copie (par
   `motDuChoix`), qui ne sait pas lire un SLUG : voir la tête de `skillLabel`
   là-bas pour la mesure. */
import { spellInfo, skillInfo, skillLabel as motDeLaCompetence } from "./class-step.mjs?v=984";
/* Le mot d'un verrou de BUDGET vient de la table des compétences — elle porte
   `skill-budget.*`, que `decisionRefusalWord` (carnet) ne connaît pas : les
   deux tables sont disjointes, ce sont deux domaines et non deux voix. */
import { motDuVerrou } from "./skills-step.mjs?v=984";
import { lienSkillFhWeb, sortEstModifieFh, lienSortFhWeb, lienDuLivreDuJoueur } from "./liens-fh.mjs?v=984";
import { etapeParId } from "./etapes.mjs?v=984";
/* 🧬 LOT 364 — le don d'origine de l'espèce (Versatile) : l'organe de l'Inheritance, un organe pour deux lieux. */
import { renderFeatGlisse, featInfo, featListPlan, listeLabel, nomsDesMaitrises } from "./inheritance-step.mjs?v=984";
import { motDuChoix } from "./mot-du-choix.mjs?v=984";
import { MAITRE } from "./interrupteurs.mjs?v=984";
import { sansLesAcquis, motDesAcquis, motDuDoublon } from "./deja-acquis.mjs?v=984";   // LOT 401
import { renderCaracteristiqueGlisse, caracPosee, MOT_CARAC_D_INCANTATION } from "./caracteristique-glisse.mjs?v=984";
import { traitsDeLEspece } from "../../src/modules/fh/traits.mjs?v=984";
/* 📌 LOT 191 / LOT 194 — l'organe du « mot d'un choix » (`mot-du-choix.mjs`)
   n'est plus importé ICI : la seule chose que cet écran nommait était une
   COMPÉTENCE, et une compétence se nomme par SLUG — c'est `skillLabel`
   (class-step) qui sait le faire, et le refus nommé du lot 191 y vit aussi.
   ⛔ Rien n'est perdu : c'est le même organe, lu une fois de moins. */

/* ✅ LES DOUZE IMAGES SONT ARRIVÉES LE 2026-08-16, et la promesse écrite ici
   est tenue à la lettre : *« le jour où les images arrivent, elles arrivent
   pour les deux écrans AU MÊME ENDROIT »*. `imageDeFiche` et le dos de carte
   vivent maintenant dans `catalogue.mjs`, le fichier que les deux écrans à
   fiche partagent déjà — pas recopiés ici.
   📌 Le record se nomme `gnome` (l'id SRD) et Fate's Hand l'appelle
   **Hoddon** dans sa couche de lore : le fichier posé est donc `gnome.webp`.
   Le dossier ne connaît que des ids, jamais des noms d'affichage. */

function el(tag, className, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children || []) node.append(child);
  return node;
}
function text(value) { return document.createTextNode(String(value)); }

/* 🔴 LOT 194 — CE MOT N'EST PLUS FABRIQUÉ ICI. `motDuChoix` interroge la pile
   par IDENTIFIANT ; les plans de compétence d'espèce publient des SLUGS
   (`insight`, `survival`), et l'écran écrivait donc « Insight — not in this
   ruleset » sur un record que la pile SRD porte bel et bien — mesuré dans la
   page le 2026-09-10, sur les trois jetons de l'Elfe. Le lecteur qui sait lire
   les deux vit dans `class-step` depuis le 20/08 ; on le lit, on ne le recopie
   pas. ⛔ Le repli sur le refus nommé (lot 191) n'est pas perdu : c'est
   `skillLabel` là-bas qui le porte, par le même organe. */
function skillLabel(query, id) {
  return motDeLaCompetence(query, id);
}
/* 🧬 LOT 373 — UNE BOURSE CAPTIVE PEUT NOMMER UN OUTIL (The Mole People : « 1 skill point (Novice)
   in tinker's tools »). Mesuré au banc : le récepteur disait « Tinker s tools — not in this
   ruleset », parce que ce lecteur ne connaît que les compétences. ⭐ Le nom se lit dans le
   catalogue `tool`, par le slug que le carnet publie ; une compétence garde son lecteur. */
function maitriseLabel(query, slug) {
  const outils = typeof query === "function" ? query({ kind: "tool" }) : null;
  const outil = Array.isArray(outils) ? outils.find((v) => v && v.record && (v.record.slug || v.id) === slug) : null;
  return outil ? outil.record.name : skillLabel(query, slug);
}
/* Capitalisation d'AFFICHAGE seulement (« half » → « Half ») — un mot
   d'écran, pas une règle (même famille que `CATEGORY_LABEL`, lot 39). */
function tierLabel(value) {
  return typeof value === "string" && value.length > 0 ? value[0].toUpperCase() + value.slice(1) : value;
}

/* `fiche: true` — même déclaration que Class, même raison (Ch6) : cet écran
   passe par `renderFicheBody`, ses dalles portent `LORE` / `CHOOSE`, et
   `CHOOSE` y remplace le `Validate` générique. « B3 = B2 », jusqu'au bout. */
/* ⭐ `parcours: true` — Species est la première étape à porter le parcours
   d'Eric (2026-08-19) : guide général → guide spécifique → items → bilan.
   Le drapeau suffit ; la coquille fait le reste, et Class puis Inheritance
   n'auront qu'à le poser à leur tour. */
/* ══ UN SOUS-ÉCRAN NE PORTE QU'UN SEUL ITEM — Eric, 2026-08-19 ═════════════
   📐 Sa capture d'écran l'a montré mieux qu'un texte : la dalle d'item portait
   TOUT le panneau — lignage, bourse, gagné d'office, acquis — alors qu'elle
   est censée porter UNE chose. C'était le repli assumé du 19/08 au matin ; le
   voilà remplacé.

   Sa nomenclature d'adresses, du même message :
     · **R0** — la racine : la fiche de l'espèce (son lore, son `Choose`).
     · **B0** — la branche : le guide, sa liste de validation, puis le bilan.
     · **SB1, SB2…** — les sous-branches : un formulaire de choix par item,
       validé par son `Done`, qui ramène en B0.
   ⛔ *« un écran = une lettre et un chiffre — on ne voit jamais deux
   dénominations sur un même écran »*. */
function corpsDeLItem(item, ctx, act) {
  const record = especeRetenue(ctx);
  if (!record || !item) return null;
  /* SB1 — le lignage, et RIEN d'autre. */
  if (item.path === "species.lineage") return renderLineageBlock(ctx, record, act);
  /* 🧬 LOT 364 — Versatile : le jeton du don, l'organe de l'Inheritance sous la racine de l'espèce. */
  if (item.path === CHEMIN_DON_D_ESPECE) return renderFeatGlisse(ctx, act, CHEMIN_DON_D_ESPECE);
  /* ══ SB2 — LA BOURSE, EN GLISSER-DÉPOSER (Eric, 2026-08-19) ═════════════
     *« skill budget est un drag and drop : des tokens +1 et +2 au-dessus avec
     un compteur de budget qui est de 2, en dessous 3 récepteurs. »*

     ⭐ ET SES JETONS EXISTENT DÉJÀ : Novice coûte 1 point, Adept en coûte 2
     (canon §A.1). Les « +1 » et « +2 » d'Eric SONT les deux paliers, nommés
     par leur prix au lieu de leur nom — ce qui est le bon mot ici, puisque
     l'écran parle d'un budget. Aucun troisième objet à inventer.

     ⛔ ET LES RÉCEPTEURS SONT LES COMPÉTENCES, pas des cases anonymes : le
     carnet publie un chemin par slug (`species.skillBudget.<slug>`), et c'est
     lui qui dit lesquels. Trois pour l'Elfe et l'Elestu — Survival, Delve,
     Vigilance. */
  if (item.path === "species.skillBudget") {
    const decisions = ctx.decisions || [];
    const budget = planAt(decisions, "species.skillBudget");
    if (!budget) return null;
    const slugs = budget.options || [];
    const slots = slugs.map((slug, index) => {
      const etape = planAt(decisions, `species.skillBudget.${slug}`);
      return {
        path: `species.skillBudget.${slug}`, index,
        options: etape ? etape.options : BUDGET_TIERS,
        selected: etape ? etape.selected : [],
        lock: etape ? etape.lock : null,
        /* Le récepteur porte le NOM de sa compétence — c'est ce qu'on vise. */
        mot: maitriseLabel(ctx.query, slug)
      };
    });
    return renderChoixGlisses({
      plan: budget, slots, titre: "Skill budget", mot: "Skill", unite: "points spent",
      /* Le prix, pas le palier : l'écran parle de budget. */
      labelOf: (id) => (id === "half" || id === "novice" ? "+1" : id === "adept" ? "+2" : tierLabel(id)),
      consigne: `${budget.answered} of ${budget.expected} points spent — drag +1 or +2 onto a skill.`,
      /* ⭐ UN BUDGET SE DÉPENSE EN VALEURS, PAS EN OBJETS : « +1 » peut aller
         sur deux compétences. Sans ce drapeau, poser le premier éteignait le
         jeton et l'écran se bloquait — trouvé par Eric à l'usage. */
      reutilisable: true,
      onAction: act
    });
  }
  /* Le choix de compétence de l'espèce, quand une espèce en porte un. */
  if (item.path === "species.skills") return renderChoixDeCompetence(ctx, act);
  /* 🧬 LOT 373 — LA TAILLE, « chosen when you select this species » (Human, Tiefling) : une
     valeur parmi celles que la couche EXTRAIT du texte (`size_choice.options`), au même organe. */
  if (item.path === CHEMIN_TAILLE) return renderChoixDeTaille(ctx, act);
  /* ⛔ AUCUN REPLI SILENCIEUX : un item sans corps le DIT. Rendre le panneau
     entier « au cas où » est exactement la faute qu'Eric vient de voir. */
  return el("p", "parcours-refus", [text(
    `This choice has no screen yet — ${item.path}.`
  )]);
}

/* ══ LOT 194 — LA COMPÉTENCE DE L'ESPÈCE, AU SÉLECTEUR DE JETONS ═══════════
   Eric, 2026-09-10, devant le fil SRD (v616), sur l'Elfe : *« SB skills
   (moche) : mets des tokens avec les noms des compétences, avec des
   collecteurs, avec les règles habituelles. »*

   📏 CE QUE ÇA REMPLACE, MESURÉ DANS LA PAGE LE 10/09 (375 × 812, pile SRD
   seule) : `renderSlotQcm` rendait une rangée de boutons-radio — un « — »
   pour « aucune », puis les trois options — et chacune s'affichait
   « Insight — not in this ruleset », parce que le mot passait par un lecteur
   qui ne sait pas lire un slug (voir `skillLabel`, plus haut). Trois défauts
   sur le même écran : la forme, le mot, et un « — » qui offre de ne rien
   prendre là où l'espèce accorde.

   ⭐ C'EST LE SÉLECTEUR DE LA CLASSE, MOT POUR MOT (lot 190, lui-même calqué
   sur le sélecteur de Skills du lot 171) : le même organe
   (`renderChoixGlisses`), le régime `sorts` (trois jetons par rangée),
   `count` collecteurs en bas, et l'alternative au glisser d'Eric du 07/09 —
   tap = info, avec `Close` · `Select` au pied de la fenêtre ; `Select` pose
   dans le premier collecteur libre et disparaît quand tout est pris (un
   bouton qui ne ferait rien mentirait). ⛔ Pas de `Drop` : une compétence ne
   se prend qu'une fois, un jeton posé s'éteint, et il se rend en le glissant
   hors du collecteur — le geste d'annulation d'Eric du 19/08.

   ⛔ ET LE CHEMIN NE BOUGE PAS : `species.skills[n]`, une VALEUR (le slug),
   ce que `derive.mjs` consomme déjà (« un choix est un choix de compétence
   quand sa RACINE est celle d'une source qui en déclare un ET que sa valeur
   est un slug LÉGAL »). Le sélecteur change le geste, pas la réponse. */
function renderChoixDeCompetence(ctx, act) {
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, "species.skills");
  if (!plan) return null;
  /* 🎒 LOT 401 — sans ce que l'arrière-plan, la classe ou un don donnent déjà. */
  const creneaux = sansLesAcquis(ctx, "species.skills", planSlots(decisions, "species.skills")).slots;
  const poseDans = (slot) => (Array.isArray(slot.selected) ? slot.selected[0] : slot.selected) || null;
  return renderChoixGlisses({
    plan, slots: creneaux,
    /* titre: null — la dalle d'item nomme déjà l'écran (§1 quinquies) */
    titre: null, mot: "Skill", rangee: "sorts",
    labelOf: (id) => skillLabel(ctx.query, id), onAction: act,
    /* la consigne vit dans l'AIGUILLEUR (`itemAiguilleur`), une voix, un lieu */
    onInfo: (slug) => {
      const info = skillInfo(ctx.query, slug);
      if (!info) return;
      const libre = creneaux.find((slot) => !poseDans(slot));
      const revenir = { mot: "Close", faire: () => {} };
      const choisir = libre ? { mot: "Select", faire: () => act({ kind: "set", path: libre.path, value: slug }) } : null;
      act({ ...info, actions: [revenir, choisir].filter(Boolean) });
    }
  });
}

/* ══ 🧬 LOT 373 — « UNE VALEUR PARMI N » À L'ÉTAPE SPECIES ══════════════════════════════
   Deux questions que le texte pose en passant, et que la couche déclare (`srfh-mecaniques-en`) :
   · la TAILLE (« Medium … or Small …, chosen when you select this species ») — un item à part,
     `species.size`, dont les options et leurs NOMS sont extraits du texte (`size_choice`) ;
   · la CARACTÉRISTIQUE d'incantation de la lignée — dans la porte de la lignée, sous la réponse. */
const CHEMIN_TAILLE = "species.size";

/** Les options de taille, nommées par la couche : `[{id, name}]`. */
function optionsDeTaille(record) {
  const choix = record && record.data && record.data.size_choice;
  return choix && Array.isArray(choix.options) ? choix.options.filter((o) => o && typeof o.id === "string") : [];
}

/** Le nom de la taille POSÉE (« Small »), ou `null`. */
function tailleChoisie(ctx) {
  const record = especeRetenue(ctx);
  const plan = planAt((ctx && ctx.decisions) || [], `${CHEMIN_TAILLE}[0]`) || planAt((ctx && ctx.decisions) || [], CHEMIN_TAILLE);
  const pose = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
  const option = optionsDeTaille(record).find((o) => o.id === pose);
  return option ? option.name : null;
}

function renderChoixDeTaille(ctx, act) {
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, CHEMIN_TAILLE);
  if (!plan) return null;
  const options = optionsDeTaille(especeRetenue(ctx));
  const slots = planSlots(decisions, CHEMIN_TAILLE);
  return renderChoixGlisses({
    plan, slots: slots.length > 0 ? slots : [{ ...plan, index: 0 }],
    /* titre: null — la dalle d'item nomme déjà l'écran (§1 quinquies) */
    titre: null, mot: "Size",
    labelOf: (id) => { const o = options.find((x) => x.id === id); return o ? o.name : id; },
    onAction: act
  });
}

/** Les plans que le carnet publie SOUS une réponse de lignée (`species.lineage[0].ability`). */
function sousPortesDeLignee(decisions) {
  return (Array.isArray(decisions) ? decisions : []).filter((p) => p && typeof p.path === "string" &&
    /^species\.lineage(\[[0-9]+\])?\.ability$/.test(p.path));
}

/** Ce que la ligne « gagné d'office » attend. Eric : *« granted automatically
 *  est une autre ligne, grisée tant qu'on n'a pas choisi le lignage ; ensuite
 *  le voyant devient vert et tout s'écrit dans le bilan »*.
 *
 *  ⭐ CE N'EST DONC PAS UN ITEM SANS CHOIX, c'est un item qui DÉPEND d'un
 *  autre. Il ne s'allume pas d'office : il attend que le lignage soit signé,
 *  parce que c'est le lignage qui décide de ce qui est acquis (le dégât du
 *  souffle, la résistance…). Un voyant vert avant ce choix mentirait. */
/* ══ LE BILAN D'UNE LIGNE — Eric, 2026-08-19 ═══════════════════════════════
   *« sous lineages tu fais apparaître le bilan du lineage […] le texte de
   bilan est en dessous et n'est pas centré. »*

   ⛔ IL N'APPARAÎT QU'UNE FOIS LE CHOIX SIGNÉ — sauf « gagné d'office », qui
   est là dès le début parce qu'il ne dépend de rien. Afficher un résumé vide
   ferait trois lignes de « — » là où il n'y a encore rien à dire. */
/* ⛔ CE QU'UNE LIGNE COUVRE DÉJÀ, ET QUI NE DOIT PAS SE REDIRE — Eric,
   2026-08-19 : *« tu évites les doublons comme Keen Senses à deux endroits »*.

   ⭐ IL AVAIT RAISON, ET LE DÉFAUT ÉTAIT GROS : le bilan « gagné d'office »
   listait TOUS les traits, dont `Elven Lineage` (qui EST la ligne Lineage
   juste au-dessus) et `Keen Senses` (qui EST la ligne Skill budget). Trois
   lignes pour dire deux choses, et le lecteur cherche laquelle fait foi.

   ⚠️ LA TABLE EST EXPLICITE, PAS DEVINÉE. Rapprocher un trait d'un item par
   ressemblance de nom marcherait pour l'Elfe et casserait au premier renommage
   — le Hoddon a déjà vu son trait rebaptisé une fois. */
const TRAITS_COUVERTS = {
  "species.lineage": ["elven-lineage", "gnomish-lineage", "hoddon-lineage",
    "draconic-ancestry", "giant-ancestry", "fiendish-legacy"],
  "species.skillBudget": ["keen-senses"],
  /* ⚖️ LOT 196, ERIC 2026-09-10 : *« Keen Senses, pas granted, choix trois
     tokens un collecteur drop. »*

     📏 CE QUI A ÉTÉ MESURÉ AU LOT 194, ET LA LISTE ÉTAIT VIDE : en pile SRD,
     l'Elfe publie `species.skills` (son `granted_skill_choice` — Insight,
     Perception, Survival), et le mot **Keen Senses** s'écrivait DEUX FOIS sur
     l'écran Species — sur la porte `Species skill` et sur la ligne « Granted
     automatically ». La même faute que le 19/08 (*« tu évites les doublons
     comme Keen Senses à deux endroits »*), à un chemin près : la table
     couvrait la BOURSE FH (`species.skillBudget`) et pas le CHOIX SRD
     (`species.skills`). Une couverture par chemin ne dit jamais toute seule
     qu'il lui manque un chemin — une absence n'est jamais une réponse.

     ⭐ ET LE TRAIT NE DISPARAÎT PAS, IL CHANGE DE PLACE (loi du 19/08, dix
     lignes plus haut) : `traitQuiAccorde` le rend maintenant sur l'item
     `species.skills`, donc la porte dit D'OÙ viennent ses trois jetons, et le
     bloc accordé cesse de le redire. Le SÉLECTEUR, lui, ne bouge pas d'un
     octet : c'est déjà `renderChoixGlisses` (lot 194), trois jetons par rangée
     et un collecteur, tap = info (`Close · Select`), glisser = poser.

     ⛔ ET RIEN NE BOUGE EN FATE'S HAND : là, Keen Senses est une BOURSE
     (`granted_skill_budget`), `species.skills` n'est pas publié, et une
     couverture ne s'applique qu'aux chemins que le carnet publie
     (`planAt(decisions, chemin)`, `resumeDeLItem`). Les deux lignes du tableau
     ne peuvent donc jamais s'allumer ensemble. */
  /* 🎒 LOT 401 — et `skillful` (l'Humain du SRD : « proficiency in one skill of your choice ») : la
     porte existait, le trait restait dans « Granted automatically ». */
  "species.skills": ["keen-senses", "skillful"]
};

/* ══ 🧬 LOT 364 — LE DON D'ORIGINE DE L'ESPÈCE (Versatile) ═══════════════════
   L'espèce qui déclare `data.feat_choice` (Human en SRD et en FH, Loroka en FH)
   fait choisir un don d'origine : le carnet publie `species.originFeat[0]`, et la
   porte est CELLE de l'Inheritance (`renderFeatGlisse`, inheritance-step) — un
   organe, deux lieux (ARCHI 35, lot 364).
   ⭐ LA DÉCLARATION NOMME LE TRAIT QU'ELLE RÉALISE (`feat_choice.trait`), comme
   `skill_points.trait` et `destiny.base_bonus_trait` (voir `PORTAGES`) : le trait
   quitte « Granted automatically » pour la porte par la DONNÉE — ⛔ pas par une
   ligne de `TRAITS_COUVERTS`, qui ne saurait pas qu'une espèce de demain appelle le
   sien autrement.
   🔴 ET AVEC LUI PART LA LIGNE VERTE « → chosen at step 3, Inheritance ». Elle
   promettait un choix que l'Inheritance ne faisait pas : son don est le SIEN, pas
   celui de Versatile — l'Humain sortait avec un don de moins (relevé 360 #6). */
export const CHEMIN_DON_D_ESPECE = "species.originFeat[0]";
function traitDuDon(record) {
  const declaration = record && record.data && record.data.feat_choice;
  return declaration && typeof declaration.trait === "string" ? declaration.trait : null;
}

/* ══ 🔴 LES TRAITS QUE LA LIGNÉE PORTE — Eric, 2026-09-02 ══════════════════
   *« Un trait dont le CONTENU dépend du choix de lignée appartient à la
   lignée, pas au bloc "Granted automatically". »*

   ⭐ LA RÈGLE N'EST PAS NEUVE, elle est écrite dix lignes plus haut depuis le
   19/08 : *« ⛔ IL N'APPARAÎT QU'UNE FOIS LE CHOIX SIGNÉ — sauf "gagné
   d'office", qui est là dès le début parce qu'il ne dépend de rien. »* Breath
   Weapon et Damage Resistance dépendent, eux : leur dégât et leur résistance
   se lisent sur la lignée. Ils n'étaient nulle part rangés — et une absence
   n'est jamais une réponse.

   ⛔ CE N'EST PAS `TRAITS_COUVERTS`, ET LES DEUX NE DISENT PAS LA MÊME CHOSE.
   Celui-là retire un trait qui SE REDIRAIT (`Elven Lineage` EST la ligne
   Lineage). Celui-ci retire un trait qui, seul, MENTIRAIT : « Resistance to
   the damage type determined by your Draconic Ancestry trait » sous « gagné
   d'office », avant tout choix, annonce un acquis dont personne ne connaît
   encore la moitié.

   📏 MESURÉ SUR LES DOUZE ESPÈCES avant d'agir. Cinq portent des lignées, et
   trois traits seulement citent le trait porteur :
     · `breath-weapon` et `damage-resistance` (Dragonborn) — leur contenu
       CHANGE avec l'option : elle porte `damage` (Acid…Cold), et eux le lisent ;
     · `otherworldly-presence` (Tiefling) — il cite `Fiendish Legacy`, mais
       pour son ABILITÉ de lanceur, que le joueur choisit à part (« choose the
       ability when you select the legacy ») : les trois legacies le laissent
       identique. ⛔ Il ne relève PAS de cette règle, et le Tiefling reste donc
       un témoin valable.
   Le Dragonborn est le seul dont l'effet de lignée est ÉCLATÉ sur plusieurs
   traits ; le critère est structurel — une option qui porte une valeur qu'un
   AUTRE trait consomme — mais la table reste EXPLICITE, comme sa voisine : un
   rapprochement par ressemblance de nom casserait au premier renommage.

   🪟 ET IL SE MONTRE SOUS DEUX FORMES (Eric, même jour) :
     · dans le SB, l'écran où l'on choisit — la forme GÉNÉRALE, sans l'élément :
       c'est une info commune aux dix lignées ;
     · au bilan de S, une fois le choix signé — la forme SPÉCIFIQUE, l'élément
       nommé.
   ⛔ Deux textes recopiés divergeraient à la première retouche : c'est UNE
   lecture (`contenuDuTrait`, lot 127) et DEUX mises en mots. */
const TRAITS_DE_LIGNEE = ["breath-weapon", "damage-resistance"];

/** Un mot d'écran à partir d'un slug : `delve` → `Delve`. Les slugs sont des
 *  clefs de moteur ; les montrer tels quels donne un bilan qui a l'air d'un
 *  export de base de données. */
function motPropre(valeur) {
  const mot = String(valeur || "").replace(/[-_]/g, " ");
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

/* ══ LE BILAN D'UNE LIGNE — Eric, 2026-08-19 ═══════════════════════════════
   *« dans le bilan, le texte tu l'écris proprement comme un joli bilan : une
   ligne par élément, tu évites les doublons. »*

   ⛔ IL N'APPARAÎT QU'UNE FOIS LE CHOIX SIGNÉ — sauf « gagné d'office », qui
   est là dès le début parce qu'il ne dépend de rien. */
/** Le trait qui ACCORDE cet item, s'il en existe un sur le record.
 *
 *  ⭐ UN TRAIT COUVERT NE DISPARAÎT PAS, IL CHANGE DE PLACE — Eric,
 *  2026-08-19 : *« tu aurais pu noter Keen Senses au-dessus de Delve et
 *  Vigilance »*. Le retirer de « gagné d'office » était juste (il s'y répétait)
 *  ; le faire disparaître ne l'était pas. Un joueur qui lit « Delve — Novice »
 *  sans savoir D'OÙ ces points viennent lit un résultat sans sa cause.
 *
 *  Même règle pour tous : le lignage aussi porte le sien en tête. */
function traitQuiAccorde(record, chemin) {
  const ids = chemin === CHEMIN_DON_D_ESPECE ? [traitDuDon(record)].filter(Boolean) : (TRAITS_COUVERTS[chemin] || []);
  return traitsDe(record).find((trait) => ids.includes(trait.id)) || null;
}

/* ══ 🟢 CE QUI EST GAGNÉ ICI MAIS SE RÈGLE AILLEURS — Eric, 2026-09-02 ═════
   *« Je ne vois pas le petit texte vert qui indique, sur les pouvoirs granted,
   que c'est transféré à un choix dans un autre chapitre. Pour le reste la
   pastille verte signifie que tout le contenu est enregistré direct dans la
   fiche de perso. »* Puis, en le bornant : *« Texte vert : free points, feats,
   destiny. »*

   ⭐ L'INVARIANT : un trait du bloc « gagné d'office » dont l'effet est des
   POINTS LIBRES, un DON ou un BONUS DE DESTINÉE **nomme l'étape où cet effet
   se règle**. La pastille verte reste vraie pour tout le reste — elle promet
   que le contenu part directement à la fiche, et ces trois-là n'y partent pas
   encore : ils attendent un choix, plus loin dans la ceinture.

   🔴 LA LISTE SE DÉRIVE DE L'EFFET, JAMAIS D'UNE LISTE DE NOMS. Une liste
   d'exceptions par nom ne dit jamais qu'elle est incomplète : le 02/09, un
   filtre qui cherchait « skill point » au SINGULIER a raté `fast-learner`
   (Araag, Elestu) qui dit « skill points » — et c'est Eric qui l'a vu.
     · POINTS LIBRES → `data.skill_points.trait` : la déclaration NOMME son
       trait. C'est une donnée sûre, et elle bat toute recherche de mots.
     · BONUS DE DESTINÉE → `data.destiny.base_bonus_trait` : idem, nommé.
       ⛔ Pas une recherche sur « destiny » : `twice-born` (Human) parle de
       Destiny Points et ne se règle nulle part ailleurs — il serait ramassé.
     · DON → aucune déclaration structurée n'existe au dépôt ; le seul signal
       est l'effet écrit du trait, qui dit accorder un *feat*. Le mot est
       cherché ENTIER (`\bfeats?\b`) : sans la borne, « feature » suffirait.
       ⚠️ C'est la seule des trois qui lit du texte, et c'est donc la seule
       qui peut dériver : le garde en nomme les six couples mesurés, pour
       qu'une entrée ou une sortie se DISE au lieu de se glisser.

   ⛔ LE FAUX POSITIF À NE PAS RAMASSER, mesuré : `breath-weapon` dit *« choose
   the shape each time »*. C'est un choix EN JEU, à chaque souffle — pas un
   effet reporté à un chapitre. Aucun des trois cribles ne l'atteint, et c'est
   la preuve qu'ils ne cherchent pas « un choix » mais un EFFET nommé. */
const PORTAGES = [
  /* l'étape est désignée par son ID ; son NUMÉRO et son MOT se lisent au
     parcours (`etapeParId`), ⛔ jamais recopiés en littéral. */
  { etape: "skills", porte: (data, trait) => ((data.skill_points || {}).trait === trait.id) },
  { etape: "destiny", porte: (data, trait) => ((data.destiny || {}).base_bonus_trait === trait.id) },
  { etape: "background", porte: (data, trait) => /\bfeats?\b/i.test(typeof trait.text === "string" ? trait.text : "") }
];

/** L'étape où l'effet de ce trait se règle — `{ numero, mot }` — ou `null`.
 *  ⚠️ Elle se lit sur l'EFFET (voir `PORTAGES`), et sur la source du trait :
 *  un condensé d'écran peut taire le mot « feat » sans que la règle change.
 *
 *  ⚖️ LOT 186 — LES DRAPEAUX VIENNENT DU `ctx`, ET LA RÉPONSE PEUT ÊTRE
 *  `null` POUR UNE ÉTAPE QUI EXISTE. Le numéro et le mot sont ceux de la
 *  ceinture VISIBLE : une pile où `fh.destiny` n'est pas levé n'a aucun cran
 *  Destiny, et la ligne verte ne doit pas envoyer le joueur sur un cran
 *  absent. ⛔ Ne rien dire vaut mieux que désigner un écran qui n'est pas là. */
function etapeQuiRegle(data, trait, drapeaux) {
  const trouve = PORTAGES.find((p) => p.porte(data || {}, trait || {}));
  return trouve ? etapeParId(trouve.etape, drapeaux) : null;
}

/** LA LIGNE VERTE — sous la ligne du trait, dans l'encre de l'avancement.
 *  ⛔ Elle ne redit pas l'effet : elle dit OÙ il se règle, et rien d'autre. */
function ligneDePortage(etape) {
  const ligne = el("p", "bilan-ligne bilan-portage");
  ligne.append(text(`→ chosen at step ${etape.numero}, ${etape.mot}`));
  return ligne;
}

/* ── 🔴 LA BASE DE DESTINÉE — UNE LECTURE, PAS TROIS ──────────────────────
   Eric, 2026-09-02, en voyant l'écran S de l'Elfe : la ligne annonçait
   `Destiny : 2` pendant que le trait juste en dessous disait *« Your Destiny
   Base increases by 2, for a Destiny Base of 4 at character creation »*. Un
   écran qui se contredit à deux lignes d'écart.

   📏 LA CAUSE, MESURÉE : trois endroits de ce fichier lisaient
   `data.destiny.base` chacun pour son compte, et les trois ignoraient
   `base_bonus`. L'Elfe est la SEULE des douze à en porter un — la maladie
   était donc invisible sur onze espèces sur douze, ce qui est exactement la
   raison pour laquelle elle a survécu.

   ⛔ ET LA DONNÉE NE PORTE PAS DE TOTAL EN DUR, délibérément : `base: 2` +
   `base_bonus: 2` est ce que le moteur lit déjà (`src/modules/fh/destiny-stat.mjs`
   en tire DEUX lignes de Base) et ce que le chapitre publié écrit (« Base 2.
   Splinter of Anon : +2 »). Un `base: 4` ferait mentir la ligne du trait —
   « +2 Destiny Base » : inclus, ou pas ? — et divergerait du livre.
   ⭐ Le défaut était une LECTURE. Il se répare dans la lecture, une fois. */
function baseDeDestinee(data) {
  const destiny = (data && data.destiny) || {};
  if (!Number.isFinite(destiny.base)) return null;
  const bonus = Number.isFinite(destiny.base_bonus) ? destiny.base_bonus : 0;
  return destiny.base + bonus;
}

function resumeDeLItem(item, ctx, act) {
  const record = especeRetenue(ctx);
  if (!record || !item) return null;
  const data = record.data || {};
  const decisions = ctx.decisions || [];

  /* ── CE QUI EST ACQUIS SANS RIEN CHOISIR ─────────────────────────────── */
  if (item.path === LIGNE_ACQUIS.path) {
    const sens = Array.isArray(data.senses)
      ? data.senses.map((s) => (s && s.range_ft ? `${s.name} ${s.range_ft} ft` : s && s.name)).filter(Boolean).join(", ")
      : null;
    const destiny = baseDeDestinee(data);
    const lignes = [
      /* 🧬 LOT 373 — une taille à CHOISIR n'est pas gagnée d'office : sa porte la porte. */
      ["Size", planAt(decisions, CHEMIN_TAILLE) ? null : data.size], ["Speed", data.speed], ["Creature type", data.creature_type],
      ["Senses", sens], ["Destiny", destiny === null ? null : String(destiny)]
    ];
    /* LES TRAITS, UN PAR LIGNE, ET SANS CEUX QUE LES AUTRES LIGNES PORTENT. */
    const couverts = new Set();
    for (const [chemin, ids] of Object.entries(TRAITS_COUVERTS)) {
      if (planAt(decisions, chemin)) for (const id of ids) couverts.add(id);
    }
    /* 🧬 LOT 364 — et le trait que la déclaration du don nomme (Versatile). */
    if (planAt(decisions, CHEMIN_DON_D_ESPECE) && traitDuDon(record)) couverts.add(traitDuDon(record));
    /* ⭐ ET CEUX QUE LA LIGNÉE PORTE (voir `TRAITS_DE_LIGNEE`) : ils partent
       dès que l'espèce OUVRE un choix de lignée, signé ou non — c'est
       justement avant la signature que leur place ici mentirait le plus. */
    if (planAt(decisions, "species.lineage")) {
      for (const id of TRAITS_DE_LIGNEE) couverts.add(id);
    }
    /* 🔴 LE TEXTE D'UN TRAIT PASSE PAR `contenuDuTrait`, JAMAIS PAR
       `trait.text` EN DIRECT — c'est la seule lecture (voir sa tête). */
    const courts = courtsDeTraits(record);
    for (const trait of traitsDe(record)) {
      /* 🟢 le 3ᵉ terme est l'étape qui RÈGLE cet effet, ou `null` (voir
         `PORTAGES`) — les cinq lignes fixes n'en ont jamais. */
      if (!couverts.has(trait.id)) {
        lignes.push([trait.name, contenuDuTrait(trait, courts) || "—", etapeQuiRegle(data, trait, ctx.drapeaux)]);
      }
    }
    /* « mets en gras, deux-points, démarre le texte juste derrière » — Eric,
       27/08. Le tableau à deux colonnes dégage : chaque ligne devient
       « **Mot :** texte », enchaîné, pleine largeur. */
    const bloc = el("div", "species-acquis-bilan");
    for (const [mot, valeur, portage] of lignes) {
      if (valeur === null || valeur === undefined) continue;
      bloc.append(ligneEnGras(mot, valeur, ctx.query, act));
      if (portage) bloc.append(ligneDePortage(portage));
    }
    return bloc;
  }

  if (!item.confirme) return null;

  /* ── LE LIGNAGE : son nom, puis ce qu'il donne, palier par palier ─────── */
  if (item.path === "species.lineage") {
    const options = lignagesDe(record) || [];
    const plan = planAt(decisions, "species.lineage[0]") || planAt(decisions, "species.lineage");
    const pose = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
    const choisi = options.find((o) => o && o.id === pose);
    if (!choisi) return null;
    /* ⛔ plus de ligne « Elven Lineage : High Elf » — Eric, 27/08 : « t'as
       pas besoin de répéter deux fois » : la tête de l'item le dit déjà. */
    const bilan = renderLignageBilan(choisi, ctx.query, act || (() => {}), courtsDe(record));
    /* ⭐ ET CE QUE LA LIGNÉE PORTE, À LA FORME SPÉCIFIQUE — le choix est signé,
       l'élément est connu, il se nomme (voir `TRAITS_DE_LIGNEE`). Sur une
       espèce qui ne porte rien, la boucle ne pose rien : le bilan est celui
       d'avant, au nœud près. */
    poseLesTraitsDeLignee(bilan, record, elementDeLaLignee(choisi), ctx.query, act);
    /* 🧬 LOT 373 — et la caractéristique choisie, sur la ligne en gras des bilans. */
    for (const sous of sousPortesDeLignee(decisions)) {
      const nom = caracPosee(decisions, sous.path);
      if (nom) bilan.append(ligneEnGras(MOT_CARAC_D_INCANTATION, nom, ctx.query, act));
    }
    return bilan;
  }

  /* ── LA BOURSE : une ligne par compétence dotée, son palier en toutes
     lettres. ⛔ Les compétences non dotées ne s'écrivent pas : un bilan dit ce
     qu'on A, pas ce qu'on aurait pu avoir. */
  if (item.path === "species.skillBudget") {
    const budget = planAt(decisions, "species.skillBudget");
    /* un plan VERROUILLÉ (overspent) n'a pas de bilan : le bilan dit ce
       qu'on A — un dépassement n'est pas un acquis. */
    if (!budget || budget.lock) return null;
    /* UNE LIGNE, EN ITALIQUE — Eric, 27/08, en dictant le bilan : « "Bound
       skill points" / Delve novice (en italique), Survival novice (en
       italique) ». Le tableau d'avant (une rangée par compétence, plus la
       ligne du trait) redevient une respiration : le bilan dit ce qu'on A,
       en un souffle. La casse du palier est la sienne : minuscule. */
    const dotes = (budget.options || []).map((slug) => {
      const etape = planAt(decisions, `species.skillBudget.${slug}`);
      const palier = etape && Array.isArray(etape.selected) ? etape.selected[0] : null;
      return palier ? [slug, motPropre(maitriseLabel(ctx.query, slug)), String(palier)] : null;
    }).filter(Boolean);
    if (dotes.length === 0) return null;
    /* « Bound skills : (gras) puis texte normal — Delve (link) novice en
       italique » (Eric, 27/08). Chaque skill est un lien vers le livre web ;
       LE PALIER SEUL est en italique. */
    const ligne = el("p", "bilan-ligne parcours-resume-bourse");
    ligne.append(el("strong", null, [text("Bound skills : ")]));
    dotes.forEach(([slug, nom, palier], i) => {
      if (i > 0) ligne.append(text(", "));
      /* 🔴 PLUS DE BLEU AU BILAN — Eric, 2026-08-28. La dictée du 27/08
         (« Delve (link) novice ») disait que le mot EST un lien, pas qu'il
         doit être peint : il l'ouvre toujours, il ne le crie plus. Le bleu
         reste à la PROSE du lignage, où rien d'autre ne le dirait. */
      const lien = el("a", "bilan-nom", [text(nom)]);
      lien.href = lienSkillFhWeb(slug);
      lien.target = "_blank"; lien.rel = "noopener";
      ligne.append(lien);
      const pal = el("em", null, [text(` ${palier}`)]);
      ligne.append(pal);
    });
    return ligne;
  }

  /* ── LA COMPÉTENCE CHOISIE — Eric, 2026-09-10 : *« B2 bilan : lineage bien,
     species skill (noter les choix), granted bien. »* ────────────────────────
     📏 MESURÉ AVANT CE LOT : `resumeDeLItem` connaissait le lignage et la
     bourse, et rien d'autre — un Elfe SRD signait sa compétence et le bilan
     n'en disait pas un mot. La porte disparaît une fois l'étape validée (loi
     du 26/08) : sans cette ligne, la réponse n'était plus lisible NULLE PART.

     ⭐ LA MÊME FORME QUE LA LIGNE « GAGNÉ D'OFFICE » DE L'ARRIÈRE-PLAN : « **Mot
     :** » en gras, puis le nom — et le nom qui a une fenêtre d'info EST un
     bouton (canon : tap = info), sans bleu. ⛔ Pas de lien vers le livre web
     comme la bourse : celle-ci est une mécanique Fate's Hand et ses
     compétences y ont une page ; une compétence SRD n'en a pas, et un lien
     mort est pire qu'un mot. La fenêtre du tap dit ce que le record dit. */
  /* ── 🧬 LOT 364 — LE DON DE VERSATILE : son nom (tap = sa fenêtre), et sa
     configuration — la liste de Magic Initiate, ou les maîtrises de Skilled. */
  if (item.path === CHEMIN_DON_D_ESPECE) {
    const plan = planAt(decisions, CHEMIN_DON_D_ESPECE);
    const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
    if (!id) return null;
    const trait = traitQuiAccorde(record, CHEMIN_DON_D_ESPECE);
    const ligne = el("p", "bilan-ligne");
    ligne.append(el("strong", null, [text(`${(trait && trait.name) || "Origin feat"} : `)]));
    const info = featInfo(ctx.query, id);
    const nom = motDuChoix(ctx.query, "feat", id);
    if (info) {
      const bouton = el("button", "bilan-nom", [text(nom)]);
      bouton.type = "button";
      bouton.setAttribute("aria-label", `${nom} — details`);
      bouton.addEventListener("click", () => (act || (() => {}))(info));
      ligne.append(bouton);
    } else ligne.append(text(nom));
    const liste = featListPlan(decisions, CHEMIN_DON_D_ESPECE);
    const listeId = liste && Array.isArray(liste.selected) ? liste.selected[0] : null;
    if (listeId) ligne.append(text(` (${listeLabel(ctx.query, listeId)})`));
    /* 🎒 LOT 401 — et les trois maîtrises de Skilled : le résumé nommait le don et taisait ce qu'il
       avait fait choisir. */
    const maitrises = nomsDesMaitrises(ctx, CHEMIN_DON_D_ESPECE);
    if (maitrises.length) ligne.append(text(` (${maitrises.join(", ")})`));
    return ligne;
  }
  if (item.path === CHEMIN_TAILLE) {
    const nom = tailleChoisie(ctx);
    return nom ? ligneEnGras("Size", nom, ctx.query, act) : null;
  }
  if (item.path === "species.skills") {
    const plan = planAt(decisions, "species.skills");
    const choisies = (plan && Array.isArray(plan.selected) ? plan.selected : []).filter(Boolean);
    if (choisies.length === 0) return null;
    const ligne = el("p", "bilan-ligne");
    ligne.append(el("strong", null, [text("Species skill : ")]));
    choisies.forEach((slug, i) => {
      if (i > 0) ligne.append(text(", "));
      ligne.append(nomQuiOuvreLaCompetence(ctx.query, slug, act || (() => {})));
      const doublon = motDuDoublon(ctx, "species.skills", slug);
      if (doublon) ligne.append(el("em", null, [text(` ${doublon}`)]));
    });
    return ligne;
  }
  return null;
}

/** Le nom d'une compétence, TAPPABLE quand le record a de quoi remplir une
 *  fenêtre — sinon du texte. Même geste et même habit que le nom du don sur la
 *  ligne « gagné d'office » de l'arrière-plan (`nomQuiOuvre`, background-step) ;
 *  ⛔ un bouton qui ouvrirait une fenêtre vide mentirait, donc il n'existe pas. */
function nomQuiOuvreLaCompetence(query, slug, act) {
  const nom = skillLabel(query, slug);
  const info = skillInfo(query, slug);
  if (!info) return text(nom);
  const bouton = el("button", "bilan-nom", [text(nom)]);
  bouton.type = "button";
  bouton.setAttribute("aria-label", `${nom} — details`);
  bouton.addEventListener("click", () => act(info));
  return bouton;
}

/** 🧬 LOT 364 — le nom du don posé à Versatile, ou `null`. */
function donDEspecePose(ctx) {
  const plan = planAt((ctx && ctx.decisions) || [], CHEMIN_DON_D_ESPECE);
  const id = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
  return id && ctx && typeof ctx.query === "function" ? motDuChoix(ctx.query, "feat", id) : null;
}

/** 🧬 LOT 364 — LE DÉTENTEUR DU DON D'ESPÈCE, pour le compositeur de la fiche
 *  (`donsDOrigineNommes`, inheritance-step) : sa racine, ce qui l'accorde (le NOM
 *  du trait que la déclaration désigne) et sa source (l'espèce). `null` sans don. */
export function detenteurDuDonDEspece(ctx) {
  const record = ctx ? especeRetenue(ctx) : null;
  if (!record || !planAt(ctx.decisions || [], CHEMIN_DON_D_ESPECE)) return null;
  const trait = traitQuiAccorde(record, CHEMIN_DON_D_ESPECE);
  return { racine: CHEMIN_DON_D_ESPECE, accorde: (trait && trait.name) || "Origin feat", source: record.name };
}

export const LIGNE_ACQUIS = {
  path: "species.granted",
  sansChoix: true,
  depend: "species.lineage",
  label: "Granted automatically"
};

/** Le nom du lignage POSÉ, ou `null`.
 *
 *  📤 EXPORTÉ LE 2026-09-08 pour que `review-step` compose « Elf (High Elf) »
 *  (Eric : *« lignage compose l'identité »*). ⛔ Il est exporté plutôt que
 *  recopié EXACTEMENT pour la raison que ce commentaire donnait déjà : deux
 *  lectures du même choix finiraient par se contredire. Un seul lecteur.
 *
 *  ⭐ Il lit exactement là où `resumeDeLItem` lit déjà — `planAt(decisions,
 *  "species.lineage[0]")` puis le record de l'espèce. ⛔ Deux lectures
 *  différentes du même choix finiraient par se contredire : celle-ci reprend
 *  la sienne, mot pour mot. */
export function lignageChoisi(ctx) {
  if (!ctx) return null;
  const record = especeRetenue(ctx);
  if (!record) return null;
  const decisions = ctx.decisions || [];
  const plan = planAt(decisions, "species.lineage[0]") || planAt(decisions, "species.lineage");
  const pose = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
  if (!pose) return null;
  const choisi = (lignagesDe(record) || []).find((o) => o && o.id === pose);
  return choisi ? choisi.name : null;
}

/** Le budget de compétences est-il ENTIÈREMENT dépensé ?
 *  ⭐ Il lit le plan, comme tout le reste de cet écran — jamais le document en
 *  direct : c'est le plan qui sait ce qu'une espèce attend. */
function budgetDepense(ctx) {
  if (!ctx) return false;
  const plan = planAt(ctx.decisions || [], "species.skillBudget");
  if (!plan) return false;
  /* ⛔ `>=` MENTAIT — trouvé par Eric le 27/08 (« tu ne peux qu'en choisir
     2 ») : trois novices (3 points pour 2) rendaient la porte « spent »
     pendant que le noyau posait `skill-budget.overspent` sur le plan. Une
     bourse est dépensée quand le compte est EXACT et que rien n'est
     verrouillé — un dépassement n'est pas une réponse, c'est une faute. */
  if (plan.lock) return false;
  const attendu = Number(plan.expected);
  return Number.isFinite(attendu) && attendu > 0 && Number(plan.answered) === attendu;
}

export const SPECIES_CATALOGUE = {
  path: "species", kind: "species", label: "Species", fiche: true, parcours: true,
  /* ⏳ LE TEXTE EST UN BROUILLON — le mien, pas celui d'Eric. Il dit ce que
     l'écran ATTEND, et il se corrige ICI, à un seul endroit. */
  /** Le lore de l'espèce regardée — ce que le livre du pied ouvre.
   *  ⛔ AUCUN TEXTE FABRIQUÉ : il vient du record, et rend `null` si le record
   *  n'en porte pas. Un livre sans lore reste éteint (voir `parcours-ecrans`). */
  livreDe: (ctx) => {
    const record = especeRetenue(ctx);
    const lore = record && record.data && record.data.lore;
    const texte = lore && typeof lore.text === "string" ? lore.text : null;
    /* 🃏 LOT 417 — le livre ouvre la carte de l'espèce ; le lore est en tête de son texte */
    if (texte) return { titre: record.name || "Lore", texte, carte: { kind: "species", id: record.slug, page: true } };
    /* 📚 LOT 387 — une espèce du livre du joueur n'a pas de lore dans la couche : son livre ouvre
       sa page chez D&D Beyond (la loi des liens). */
    const href = lienDuLivreDuJoueur(record);
    return record ? { titre: record.name || "Lore", texte: record.data.description || record.name,
      carte: { kind: "species", id: record.slug, liens: href ? [{ mot: "Its page", href }] : [] } } : null;
  },
  itemCorps: corpsDeLItem,
  resumeItem: resumeDeLItem,
  /* 🔴 LA PORTE DIT CE QU'IL Y A DERRIÈRE — Eric, 2026-08-27 : *« à la limite,
     Lineage écrit sur le bouton peut devenir High Elf »*, précisé ensuite :
     *« Lineage devient High Elf en T2, avec italique T1 en dessous "lineage" »*
     · *« quand on choisit High Elf »*.

     ⭐ CE QUE ÇA CHANGE POUR LE JOUEUR : tant que rien n'est posé, la porte
     annonce la QUESTION (« Lineage »). Une fois le lignage choisi, elle annonce
     la RÉPONSE — et garde la question en sous-titre, pour qu'on sache toujours
     de quoi « High Elf » est la réponse. **Une porte réglée n'a plus à demander,
     elle a à rendre compte.**
     ⚠️ Et ça ne vaut QUE tant que l'étape n'est pas validée : après le `Done` du
     pied, la porte disparaît et c'est le résumé qui parle *(lot 46)*.

     📌 `ctx` ÉTAIT DÉJÀ LÀ : `shell.mjs` appelle `itemLabel(item.path, ctx)`
     depuis toujours — cet écran ne s'en servait pas. Rien à câbler en amont. */
  /* 🔤 LE MOT DU BILAN — Eric, 27/08, en deux temps : « "Bound skill
     points" » puis la correction « en titre skill budget, en dessous les
     niveaux ». La TÊTE du bilan dit la question, nue — les niveaux dessous
     disent la réponse ; le « spent » de la porte n'a plus rien à dire ici. */
  /* le mot d'aiguilleur du SB1 — Eric, 27/08 : « l'aiguilleur peut préciser
     cela » (le tap/clic droit qui ouvre la fenêtre d'un lignage).
     ⚖️ ET C'EST LUI QUI PORTE L'EXCEPTION DU 02/09 : là où la table des dix a
     dégagé, la bande dit ce qu'elle disait — combien il y en a, et que le tap
     les ouvre. Eric a demandé *« plus joli »* que sa propre formulation ; le
     compte (« Ten ») est gardé contre la couche, il ne se croit pas sur
     parole. La seconde phrase est le socle de prévention, commun à tous. */
  itemAiguilleur: (chemin, ctx) => {
    const prevention = "Leaving this open marks nothing — only Done records the choice.";
    /* 🔵 LOT 194 — LE SÉLECTEUR DE COMPÉTENCE DIT SON GESTE, comme celui de la
       classe (`CLASS_CATALOGUE.itemAiguilleur`, lot 190) : une voix, un lieu.
       ⛔ La phrase n'est pas recopiée d'un écran à l'autre par hasard : c'est
       LE MÊME organe qui est derrière, donc le même geste à apprendre. */
    if (chemin === "species.skills") {
      const deja = motDesAcquis(ctx, "species.skills", planSlots((ctx && ctx.decisions) || [], "species.skills"));
      if (deja) return `Tap a skill to read it, drag it into the slot to choose. ${deja} Only Done records the choice.`;
      return `Tap a skill to read what it covers — drag it into the slot to choose. ${prevention}`;
    }
    /* 🧬 LOT 364 — la phrase de la porte du don d'origine, la même qu'à l'Inheritance. */
    if (chemin === CHEMIN_DON_D_ESPECE) {
      return `Tap a feat to read what it grants — drag it into the slot to choose. ${prevention}`;
    }
    /* 🧬 LOT 373 — la taille : deux jetons, un récepteur, et rien à lire. */
    if (chemin === CHEMIN_TAILLE) return `Drag your size into the slot. ${prevention}`;
    if (chemin !== "species.lineage") return null;
    if (LIGNAGES_SANS_TABLE.includes(idEspeceRetenue(ctx))) {
      return `Ten lineages, one element each — tap to read, drag one into the slot to choose. ${prevention}`;
    }
    return `Tap a lineage to read what it grants — drag it into the slot to choose. ${prevention}`;
  },
  /* 🚨 LE MOT DU GENDARME — le verrou du noyau, dit au joueur. Le libellé
     reprend celui du chapitre Skills (« Overspent by… ») : deux endroits,
     une même voix. */
  gendarme: (ctx) => {
    const plan = planAt(ctx.decisions || [], "species.skillBudget");
    if (plan && plan.lock) {
      /* 🔴 LA MÊME VOIX QUE PARTOUT AILLEURS — Eric, 2026-08-29 : *« processus
         idem Species »*, en demandant que la classe se comporte comme ici.
         ⚠️ En le vérifiant, l'écart était dans l'AUTRE sens : Species
         reformulait à la main un refus dont la table `REFUSAL_WORDS` porte
         déjà le mot (« Overspent by 1 — 3 of 2 spent. »). Deux voix pour un
         même verrou divergent au premier réglage — c'est donc Species qui
         rejoint la table, pas la table qui recopie Species.
         ⛔ ET LA CONDITION S'ÉLARGIT : elle ne visait que `overspent`, donc
         tout AUTRE verrou du noyau sur ce plan (palier interdit, option hors
         catalogue…) laissait le `Done` armé. Un verrou est un verrou. */
      return { mot: motDuVerrou(plan.lock), chemin: "species.skillBudget" };
    }
    return null;
  },
  bilanLabel: (chemin, ctx) => {
    /* « le titre devait être : Keen Senses… et sur le bouton tu peux laisser
       Skill budget, mais pas dans le rendu final » — Eric, 27/08. La PORTE
       garde son mot ; la tête du BILAN porte le nom du trait qui accorde la
       bourse (générique : un autre trait donnera le sien). */
    if (chemin === "species.skillBudget") {
      const plan = planAt(ctx.decisions || [], "species.skillBudget");
      const verrouille = !!(plan && plan.lock);
      /* « si tu bypass par le menu, t'as Keen Senses en ROUGE dans le
         bilan » — Eric, 27/08 : la tête s'affiche AUSSI sous verrou, et
         c'est le rendu qui la peint en rouge (data-verrou). */
      if (budgetDepense(ctx) || verrouille) {
        const record = especeRetenue(ctx);
        const trait = record ? traitQuiAccorde(record, "species.skillBudget") : null;
        return (trait && trait.name) || "Skill budget";
      }
    }
    /* 🔴 LOT 196 — ET LE CHOIX SRD FAIT PAREIL, PARCE QUE LA LOI EST LA MÊME.
       *« UN TRAIT COUVERT NE DISPARAÎT PAS, IL CHANGE DE PLACE »* — Eric,
       19/08 : *« tu aurais pu noter Keen Senses au-dessus de Delve et
       Vigilance »*. En sortant `keen-senses` du bloc accordé (voir
       `TRAITS_COUVERTS`), on le faisait disparaître de l'écran Species
       ENTIÈREMENT : mesuré, le mot passait de 1 occurrence à 0. Un joueur qui
       lit « Species skill : Perception » sans savoir D'OÙ vient cette
       compétence lit un résultat sans sa cause.
       ⭐ Il revient donc là où l'autre chemin le met déjà : en TÊTE DU BILAN,
       une fois l'item conclu — même organe (`traitQuiAccorde`), même table,
       même moment. ⛔ Et il ne remplace pas le mot de la PORTE : tant que la
       question est ouverte, la porte porte la QUESTION (« Species skill »),
       jamais sa cause. Un trait n'est pas une question.
       ⚠️ GÉNÉRIQUE, comme sa voisine : le nom sort de la TABLE, jamais d'un
       `if (trait === "keen-senses")`. Une espèce dont le trait s'appelle
       autrement affichera le sien. */
    if (chemin === "species.skills") {
      /* ⛔ ET SEULEMENT UNE FOIS LA COMPÉTENCE POSÉE — même condition que la
         bourse juste au-dessus (`budgetDepense`), et pour la même raison : une
         tête qui nomme la CAUSE d'une réponse qui n'existe pas encore annonce
         un acquis que personne n'a pris. Le plan est le seul à savoir. */
      const plan = planAt(ctx.decisions || [], "species.skills");
      const pose = plan && Array.isArray(plan.selected) && plan.selected.filter(Boolean).length > 0;
      if (!pose) return null;
      const record = especeRetenue(ctx);
      const trait = record ? traitQuiAccorde(record, "species.skills") : null;
      return (trait && trait.name) || null;
    }
    return null;
  },
  itemLabel: (chemin, ctx) => {
    /* 🧬 LOT 364 — la loi de la porte, comme le lignage : la QUESTION tant que rien
       n'est posé (le nom du trait, « Versatile »), la RÉPONSE ensuite (« Magic
       Initiate »), la question en sous-titre. */
    if (chemin === CHEMIN_DON_D_ESPECE) {
      const record = especeRetenue(ctx);
      const trait = record ? traitQuiAccorde(record, chemin) : null;
      const question = (trait && trait.name) || "Origin feat";
      const nom = donDEspecePose(ctx);
      return nom ? { mot: nom, sous: question.toLowerCase() } : question;
    }
    if (chemin === "species.lineage") {
      const nom = lignageChoisi(ctx);
      return nom ? { mot: nom, sous: "lineage" } : "Lineage";
    }
    if (chemin === "species.skillBudget") {
      /* 🔴 « spent » EN SOUS-TITRE — Eric, 2026-08-27 : *« tu peux mettre un
         spent en italique en T1 en dessous »*.
         ⭐ ET IL NE DIT PAS LA MÊME CHOSE QUE « lineage » SOUS « High Elf ».
         Là, le sous-titre porte la QUESTION sous sa réponse. Ici, le mot fort
         EST déjà la question — parce qu'un budget n'a pas une réponse, il en a
         plusieurs (« Survival +1, Vigilance +1 »), et aucune ne tient dans une
         porte. Le sous-titre porte donc l'ÉTAT : dépensé, ou rien.
         ⚠️ Il n'apparaît QUE quand tout est posé : un « spent » sous un budget
         à moitié dépensé serait un mensonge, et le voyant à gauche dit déjà
         l'inachevé. */
      return budgetDepense(ctx) ? { mot: "Skill budget", sous: "spent" } : "Skill budget";
    }
    /* 🧬 LOT 373 — la loi de la porte : la question (« Size »), puis la réponse (« Small »). */
    if (chemin === CHEMIN_TAILLE) {
      const nom = tailleChoisie(ctx);
      return nom ? { mot: nom, sous: "size" } : "Size";
    }
    return chemin === "species.skills" ? "Species skill"
      : chemin === LIGNE_ACQUIS.path ? LIGNE_ACQUIS.label : chemin;
  },
  lignesEnPlus: [LIGNE_ACQUIS],
  guideGeneral: {
    titre: "Choosing a species",
    texte: "Your species is where the character starts: it sets size, speed, senses, " +
      "and a handful of traits you never have to choose.\n\n" +
      "Scroll through the twelve below and read what each one is. When one fits, press " +
      "Choose — the next screen lists everything that species still leaves you to settle."
  }
};

/** LE CORPS D'UNE FICHE D'ESPÈCE — lot 77. ⭐ C'EST EXACTEMENT LA FICHE DE
 *  CLASS, et c'est le point : `renderFicheBody` est écrit une fois, les deux
 *  écrans ne lui passent que LEUR record. Ce qui les distingue tient
 *  entièrement dans la couche (`Type` · `Sz` · `Speed` · `Lineages` chez
 *  l'espèce, `Ability` · `HP` · `Saves` … chez la classe), plus dans le 2ᵉ
 *  palier plus bas — pas dans le dessin.
 *
 *  ✅ TRANCHÉ PAR ERIC, 2026-08-15 (lot 78) : LA MOITIÉ BASSE D'UNE ESPÈCE
 *  PORTE SES TRAITS, comme son croquis A — pas le blurb.
 *
 *  ⭐ DONC *« B3 = B2 »* NE VAUT QUE POUR LA GÉOMÉTRIE. La boîte reste fixe
 *  à 160 px et à la même place ; ce qu'on y met appartient à l'écran. Les
 *  deux croquis d'Eric ne disaient pas la même chose de cette moitié-là, et
 *  le lot 77 avait remonté l'écart au lieu de le trancher.
 *
 *  📏 LA COTE, ET ELLE EST PLUS DURE QUE CELLE DU BLURB (mesurée aux avances
 *  réelles, boîte de 226 px à T2) : une ligne porte 37 caractères, la boîte
 *  en tient 10, et le PIRE CAS est l'Elfe — 5 traits SRD + `Splinter of Anon`
 *  + `Destiny` = **7 entrées**.
 *  ⚠️ Une première cote annonçait 6 : elle comptait les traits SRD seuls et
 *  oubliait les `fh_traits` que la couche FH ajoute (l'`Outlasting` du
 *  halfling, les deux de l'Humain). Un échantillon incomplet, encore.
 *  Le garde tient maintenant la vraie propriété — des LIGNES RENDUES, pas
 *  des caractères (`tests/fiche-360.test.mjs`). */
export function renderSpeciesCardBody(query, id) {
  const view = query({ kind: "species", id });
  const data = (view && view.record && view.record.data) || {};
  if (!Array.isArray(data.fiche_stats)) return renderSpeciesCardBodySrd(query, id, data);
  return renderFicheBody({
    stats: data.fiche_stats,
    traits: data.fiche_traits,
    /* ⭐ LE BLURB REVIENT À L'ÉCRAN le 2026-08-17. Il vivait dans la couche
       depuis le lot 77 et n'était passé à personne : la moitié basse portait
       les traits. Les maquettes d'Eric remontent les traits en bloc 1, donc
       le bas est libre — et cinquante mots déjà écrits cessent d'être morts. */
    blurb: typeof data.blurb === "string" ? data.blurb : (data.blurb && data.blurb.text),
    /* `Lineages` a quitté la colonne de stats pour sa propre bande (croquis
       d'Eric) — le TRI est dans la COUCHE, pas ici : une règle du jeu ne vit
       jamais dans un écran. Sept espèces sur douze n'en ont pas, et leur
       fiche centre alors son blurb. */
    infos: data.fiche_infos,
    image: imageDeFiche(id),
    imageSecours: DOS_DE_CARTE,
    imageAlt: ""
  });
}

/** LA FICHE D'ESPÈCE D'UN PERSONNAGE SRD PUR — la couche `fh-fiche-en` débrayée.
 *
 *  📍 LOT 190 — Eric, 2026-09-09, devant les neuf fiches NUES de la pile SRD :
 *  *« Species, prends l'image Fate's Hand, le même texte de blurb. Pour le
 *  moment. Les sous-menus sont les mêmes à très peu de choses près. »*
 *
 *  📏 CE QUI ÉTAIT SERVI, MESURÉ AU LOT 187 : le corps d'avant le lot 77
 *  (`renderCardRows` + les noms des traits) — des lignes, **aucune image,
 *  aucune prose, aucun pied**, donc aucun `Choose` : le joueur SRD ne pouvait
 *  pas choisir son espèce depuis la fiche. La loi §0.12 (« un personnage SRD
 *  pur traverse-t-il l'écran ? ») était tenue à la lettre et perdue en fait.
 *
 *  ⭐ LA MÊME FICHE QUE FATE'S HAND (`renderFicheBody`, pied `LORE` /
 *  `CHOOSE`), avec :
 *    · L'IMAGE — elle n'a jamais dépendu d'une couche : `assets/fiches/<slug>`
 *      par le dernier segment de l'id (`imageDeFiche`), le dos de carte en
 *      secours. Elle n'était simplement pas demandée par ce corps-là.
 *    · LE BLURB — celui de Fate's Hand, lu SANS monter la couche
 *      (`blurbDeSecours`, `fiche-secours.mjs` : le repli est déclaré là, avec
 *      son « pour le moment »). Sans fiche de secours retenue, la prose est
 *      vide : la fiche garde son image et son pied.
 *    · LES FAITS SRD, EN FORME DE TRAITS (mot fort, effet dessous) — les
 *      lignes que ce corps montrait déjà : la forme qui se REPLIE. ⛔ Pas la
 *      colonne `fiche_stats` : « Medium (about 5–6 feet tall) » ne tient pas
 *      dans une ligne de stat (mesuré au lot 187 sur l'arrière-plan :
 *      « ities : Intelligence, Wisdom, Ch »), et les `fiche_stats` compressées
 *      sont du contenu de couche que cette pile n'a pas.
 *    ⛔ PAS LES NOMS DES TRAITS SRD : cinq de plus feraient neuf entrées dans
 *      la boîte 1, qui en tient sept (mesuré au lot 81). Ils vivent, avec leur
 *      texte, sur la ligne « gagné d'office » derrière `Choose` — le même
 *      endroit qu'en Fate's Hand.
 *
 *  ⚠️ `fiche_traits` de la couche (« Splinter of Anon ») n'entre pas ici :
 *  c'est un trait Fate's Hand, et cette fiche est celle de la pile SRD. */
function renderSpeciesCardBodySrd(query, id, data) {
  const sens = Array.isArray(data.senses)
    ? data.senses.map((s) => (s && s.range_ft ? `${s.name} ${s.range_ft} ft` : s && s.name)).filter(Boolean).join(", ")
    : null;
  const destiny = baseDeDestinee(data);
  const bump = data.skill_points && data.skill_points.by_level && data.skill_points.by_level["1"];
  /* les MÊMES lignes que ce corps montrait déjà, dans la forme des traits —
     et la Destinée passe toujours par `baseDeDestinee`, la lecture unique
     (`tests/bloc-accorde-dit-vrai.test.mjs` compte ces tuples) */
  const traits = [
    ["Size", data.size],
    ["Speed", data.speed],
    ["Creature type", data.creature_type],
    ["Senses", sens],
    ["Destiny", destiny === null ? null : String(destiny)],
    ["Skill points", Number.isFinite(bump) ? `+${bump}` : null]
  ].filter(([, effect]) => typeof effect === "string" && effect.length > 0)
    .map(([name, effect]) => ({ name, effect }));
  return renderFicheBody({
    stats: [],
    traits,
    blurb: blurbDeSecours("species", query({ kind: "species", id })) || "",
    image: imageDeFiche(id),
    imageSecours: DOS_DE_CARTE,
    imageAlt: ""
  });
}

/* ══ LA BOURSE CAPTIVE (Keen Senses…) ════════════════════════════════════
   `species.skillBudget`, ses propres verbes sur `species.skillBudget.<slug>`
   — les MÊMES chemins que `skills-step.mjs` sait déjà lire et écrire : les
   deux écrans opèrent sur le même document, aucune incohérence possible. */

/* ⚠️ L'EXCEPTION DU LOT 42, CONSERVÉE TELLE QUELLE, et sa raison : un slug
   JAMAIS CLIQUÉ ne porte AUCUNE entrée dans `decisions[]` (les sous-plans ne
   sont générés que pour les chemins déjà présents dans `build.choices`). Sur
   une espèce fraîchement choisie, il n'existe donc AUCUN endroit vivant où
   lire la paire `half`/`proficient`. Un repli à `[]` ferait disparaître les
   boutons de palier tant que le joueur n'a rien cliqué — c'est l'attaque qui
   avait trouvé ce bogue au lot 42. */
const BUDGET_TIERS = ["novice", "adept"];

function renderSpeciesBudget(ctx, budgetPlan, act) {
  const { decisions, query } = ctx;
  const wrap = el("section", "skills-budget-block");
  wrap.dataset.status = budgetPlan.status;
  wrap.append(el("h3", null, [text("Species skill budget")]));
  wrap.append(el("p", "skills-budget-note", [text(`${budgetPlan.answered} of ${budgetPlan.expected} points spent`)]));
  if (budgetPlan.lock) wrap.append(el("p", "skills-refusal", [text(decisionRefusalWord(budgetPlan.lock))]));
  const rows = el("div", "skills-rows");
  for (const slug of budgetPlan.options) {
    const path = `species.skillBudget.${slug}`;
    const step = planAt(decisions, path);
    const row = el("div", "skills-row");
    row.dataset.row = slug;
    row.append(el("span", "record-row-label", [text(maitriseLabel(query, slug))]));
    row.append(renderPicker({
      options: step ? step.options : BUDGET_TIERS,
      selected: step ? step.selected : [],
      labelOf: tierLabel,
      onSelect: (value) => act({ kind: "set", path, value }),
      onClear: () => act({ kind: "clear", path }),
      lock: step ? step.lock : null
    }));
    rows.append(row);
  }
  wrap.append(rows);
  return wrap;
}

/* ══ LE PANNEAU « CHOOSE » — LA SÉQUENCE D'ERIC ═════════════════════════════
   📐 Sa spec du 2026-08-18, mot pour mot, et c'est l'ORDRE qui compte :

       « Derrière choose :
         Choix lineages
         Line bleed
         Afficher ce qui est gagné d'office
         Line bleed
         Tous les choix à faire drag and drop
         Affiché ce qui est acquis
         Done »

   Quatre blocs séparés par des filets qui saignent, et un geste pour sortir.
   Avant ce lot, ce panneau rendait UN seul organe — la bourse captive OU le
   QCM — et ne disait ni ce que l'espèce donnait, ni ce qu'on avait pris.

   ⭐ CE QUI EST GAGNÉ D'OFFICE ET CE QUI EST ACQUIS SONT DEUX BLOCS, et la
   différence n'est pas cosmétique : l'un est ce que l'espèce DONNE (le
   joueur ne peut rien y faire), l'autre est ce que le joueur a PRIS. Les
   fondre ferait croire qu'on peut renoncer à sa Darkvision.

   ⛔ AUCUNE RÈGLE DE JEU ICI. Les traits, les lignages et les points sont lus
   dans le record et dans le carnet ; cet écran ne calcule rien. */

/** Le filet qui saigne — il déborde le panneau des deux côtés (`shell.css`),
 *  pour SÉPARER sans encadrer : un blanc seul ne se voit pas, une boîte
 *  enfermerait. */
function saignee() {
  const trait = el("hr", "saignee");
  trait.setAttribute("aria-hidden", "true");
  return trait;
}

/** L'ID de l'espèce RETENUE — lu dans le carnet, jamais deviné.
 *  ⚠️ `selected` est un TABLEAU (leçon du lot 79, tête de `renderChoixGlisses`).
 *  ⭐ Il est extrait parce qu'une EXCEPTION NOMMÉE a besoin d'un nom, et que ce
 *  nom est l'id du record — pas un `:nth-child`, pas une devinette sur la forme
 *  du contenu (la faute du lot 123, NORMES §5 bis). */
function idEspeceRetenue(ctx) {
  const plan = planAt((ctx && ctx.decisions) || [], "species");
  return plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
}

/** Le record de l'espèce RETENUE — lu dans le carnet, jamais deviné. */
function especeRetenue(ctx) {
  const id = idEspeceRetenue(ctx);
  if (!id || !ctx.query) return null;
  const view = ctx.query({ kind: "species", id });
  return view && view.record ? view.record : null;
}

/* ══ ⚖️ L'EXCEPTION NOMMÉE DU DRAGONBORN — Eric, 2026-09-02 ═══════════════
   *« Dragonborn, SB lignages : exception, on change le donné. Le texte de
   l'aiguilleur dit "il y a 10 lignées, cliquer sur les tokens de choix pour
   regarder les options". Tu fais court, tu fais plus joli que ça. C'est là
   que vivra la version synthétique pour chaque choix. »*

   📏 LA MESURE QUI LA MOTIVE (375 × 812, dalle de 500 blg) : ses DIX jetons
   occupent QUATRE rangées, et il ne reste que **74 blg** de fenêtre pour le
   texte — l'intro seule s'y voit, la table des dix demande 316 blg et vit
   entièrement sous le pli. C'est la question de NORMES §1 quater (*« qu'est-ce
   que cet écran porte EN TROP ? »*) et la réponse est : la table.

   ⛔ CE N'EST PAS UNE RÈGLE GÉNÉRALE, et surtout pas « les espèces à beaucoup
   de lignées » : le Goliath (6) et le Hoddon (3) GARDENT leur table. L'écran
   qui cède est nommé, un par un, et son argument est mesuré à côté de lui. */
const LIGNAGES_SANS_TABLE = ["srd:species:en:dragonborn"];

function lignagesDe(record) {
  const liste = record && record.data && record.data.lineages;
  return Array.isArray(liste) && liste.length > 0 ? liste : null;
}

/** Ce qu'une option de lignage APPORTE, en une ligne par palier.
 *  Le Dragonborn est le seul à porter `damage` au lieu de `levels` : sa table
 *  ne donne pas un bénéfice, elle donne le dégât que Breath Weapon lira. */
function beneficesDe(option) {
  if (option && typeof option.damage === "string") return [["Damage", option.damage]];
  const paliers = (option && option.levels) || {};
  return Object.keys(paliers)
    .sort((a, b) => Number(a) - Number(b))
    .map((niveau) => [`Level ${niveau}`, paliers[niveau]]);
}

/* ── 🔴 LA LECTURE D'UN LIGNAGE — LA SOURCE, AVANT TOUTE MISE EN MOTS ─────
   NORMES §4 quinquies promet *« UNE source, trois consommateurs »*, et le
   dépôt ne la tenait qu'à moitié : `lignesDuLignage` connaissait les DEUX
   formes d'une option (`damage` chez le Dragonborn, `levels` partout
   ailleurs), mais `renderLignageBilan` relisait l'option pour son compte et
   n'en connaissait qu'UNE. D'où le défaut d'Eric du 01/09, capture à l'appui
   (v432) : *« S bilan : erreur ! le choix de lignée est absent. »* — le titre
   et l'amorce s'écrivaient, le contenu manquait, sur les DIX lignées.

   ⭐ LA SOURCE N'EST PAS UNE PHRASE, C'EST UNE LECTURE. Les trois voix ne
   disent pas la même phrase (la fenêtre du SB1 énumère, le bilan enchaîne
   *« … at level 3 and … at level 5 »*, le popup est en texte nu) : ce qu'elles
   doivent partager est ce qu'elles LISENT dans l'option. Une seule fonction
   lit `damage`, `levels` et le format raccourci ; les trois la consomment.
   ⛔ Toute nouvelle forme d'option s'ajoute ICI, une fois — pas trois.

   La forme rendue :
     · `tete`     — le mot qui ouvre la ligne (`At level 1` · `Damage`) ;
     · `texte`    — ce que le niveau 1 accorde, ou `null` s'il n'y a rien ;
     · `suivants` — `[niveau, nomDeSort]`, triés, jamais le niveau 1. */
function contenuDuLignage(option, courts) {
  const paliers = (option && option.levels) || {};
  /* le FORMAT RACCOURCI (fh-fiche, data[fiche_lineage_lvl1]) prime sur TOUTE
     autre forme — Eric, 27/08 : « raccourcis le texte au max », « c'est un
     format raccourci pour entrer dans les fiches » ; et le 02/09 : *« la
     décision c'est d'écrire les versions minimalistes et synthétiques qui
     n'existent pas »*. La règle longue reste au SRD, intacte ; la fiche lit
     son condensé.
     🔴 IL PRIME AUSSI SUR `damage`, et c'est le point : sans ça, un condensé
     écrit pour le Dragonborn n'aurait atteint aucun des trois consommateurs. */
  const court = courts && option ? courts[option.id] : null;
  const suivants = Object.keys(paliers)
    .filter((niveau) => niveau !== "1")
    .sort((a, b) => Number(a) - Number(b))
    .map((niveau) => [niveau, paliers[niveau]]);
  if (court) return { tete: "At level 1", texte: court, suivants };
  /* ⛔ LE REPLI QUAND LE CONDENSÉ MANQUE — pile SRD nue, ou lignage neuf : le
     Dragonborn porte `damage` au lieu de `levels`, son lignage ne donne pas un
     texte de bénéfice mais le dégât que Breath Weapon lira. On le DIT plutôt
     que de rendre une ligne vide (le défaut du 01/09). */
  if (option && typeof option.damage === "string") {
    return { tete: "Damage", texte: option.damage, suivants: [] };
  }
  return { tete: "At level 1", texte: paliers["1"] || null, suivants };
}

/* ── LA MISE EN MOTS D'UN LIGNAGE — dictée d'Eric, 27/08 :
   « At level 1 : the range of your darkvision… / At subsequent levels you
   gain spells : / level 3 : Faerie Fire (lien) / level 5 : Darkness (lien) ».
   La forme : [texte, nomDeSort|null] — un sort nommé devient un lien là où
   les liens existent, du texte partout ailleurs. */
function lignesDuLignage(option, courts) {
  const { tete, texte, suivants } = contenuDuLignage(option, courts);
  const lignes = [];
  if (texte !== null && texte !== undefined) lignes.push([`${tete} : ${texte}`, null]);
  if (suivants.length > 0) {
    lignes.push(["At subsequent levels you gain spells :", null]);
    for (const [niveau, sort] of suivants) lignes.push([`level ${niveau} : `, sort]);
  }
  return lignes;
}

/** Le view d'un sort retrouvé PAR SON NOM — les lignages ne portent que le
 *  nom (« Faerie Fire »), jamais l'id. Introuvable → null, et l'appelant
 *  écrit le nom en texte simple : ⛔ un lien qui n'ouvre rien apprend à ne
 *  plus cliquer (la loi du `?`). */
function sortParNom(query, nom) {
  if (typeof query !== "function") return null;
  const liste = query({ kind: "spell" });
  if (!Array.isArray(liste)) return null;
  const vue = liste.find((v) => v && v.record && v.record.name === nom);
  if (!vue) return null;
  return vue.id !== undefined ? vue.id : (vue.record.slug || null);
}

/** Le fragment DOM des bénéfices — la fenêtre du SB et le bilan du B. Les
 *  sorts y sont des LIENS : « (lien vers le srd, format fenêtre FF) » —
 *  spellInfo compose l'action popup, le même organe que le tap d'un jeton
 *  de sort au chapitre Class (lot 79). */
function renderLignesLignage(liste, option, query, act, courts, fenetres) {
  /* 🪟 LE TEXTE DE FENÊTRE PREND LA MAIN QUAND IL EXISTE — une `<dd>` par
     ligne, et rien de recollé (voir `lignesDeFenetre`). ⛔ Sinon : la prose,
     exactement comme avant. Les deux branches vivent. */
  const fenetre = lignesDeFenetre(option, fenetres);
  if (fenetre) {
    for (const ligne of fenetre) {
      const dd = el("dd", null);
      dd.dataset.lignage = option.id;
      linkifie(dd, ligne, query, act || (() => {}));
      liste.append(dd);
    }
    return;
  }
  for (const [texte, nomSort] of lignesDuLignage(option, courts)) {
    const dd = el("dd", null, [text(texte)]);
    dd.dataset.lignage = option.id;
    if (nomSort) {
      const id = sortParNom(query, nomSort);
      if (id !== null && sortEstModifieFh(id)) {
        /* un sort MODIFIÉ par FH pointe vers le livre web — Eric, 27/08 :
           « tous les sorts au SRD, sauf sorts modifiés » */
        const lien = el("a", "lien-sort", [text(nomSort)]);
        lien.href = lienSortFhWeb();
        lien.target = "_blank"; lien.rel = "noopener";
        dd.append(lien);
      } else if (id !== null) {
        const lien = el("button", "lien-sort", [text(nomSort)]);
        lien.type = "button";
        lien.addEventListener("click", () => { const info = spellInfo(query, id); if (info) act(info); });
        dd.append(lien);
      } else {
        dd.append(text(nomSort));
      }
    }
    liste.append(dd);
  }
}

/** Le même contenu, en TEXTE — le popup du tap/clic droit sur un token.
 *  ⚠️ Les marques de lien (`[[Nom]]`, la convention des textes de fiche) sont
 *  RETIRÉES ici : le popup est du texte nu, et des crochets doubles à l'écran
 *  ne sont pas un lien, c'est une fuite de balisage. */
function texteDuLignage(option, courts, fenetres) {
  /* 🪟 LE MÊME TEXTE QUE LA FENÊTRE QUAND IL EXISTE — NORMES §4 quinquies :
     le popup RÉPÈTE ce que la fenêtre montre. Lui laisser la prose pendant
     que la fenêtre sert le texte restructuré serait rouvrir les deux voix. */
  const fenetre = lignesDeFenetre(option, fenetres);
  const lignes = fenetre
    ? fenetre.map((ligne) => [ligne, null])
    : lignesDuLignage(option, courts);
  return lignes
    .map(([texte, nomSort]) => String(texte).replace(/\[\[([^\]]+)\]\]/g, "$1") + (nomSort || ""))
    .join("\n");
}

/** LE LIEN D'UN SORT — un seul fabricant : FF interne (SRD), livre web si la
 *  couche fh le modifie, texte simple s'il est introuvable (un faux lien
 *  apprend à ne plus cliquer). */
function lienDeSort(nomSort, query, act) {
  const id = sortParNom(query, nomSort);
  if (id !== null && sortEstModifieFh(id)) {
    const lien = el("a", "lien-sort", [text(nomSort)]);
    lien.href = lienSortFhWeb();
    lien.target = "_blank"; lien.rel = "noopener";
    return lien;
  }
  if (id !== null) {
    const lien = el("button", "lien-sort", [text(nomSort)]);
    lien.type = "button";
    lien.addEventListener("click", () => { const info = spellInfo(query, id); if (info) act(info); });
    return lien;
  }
  return text(nomSort);
}

/** LINKIFIE une string de fiche : les sorts s'y marquent `[[Nom]]` (la
 *  convention des textes de fiche, 27/08 — la dictée d'Eric portait le lien
 *  DANS le texte : « prestidigitation (link) — can be replaced… »). */
function linkifie(cible, texte, query, act) {
  const morceaux = String(texte).split(/\[\[([^\]]+)\]\]/);
  morceaux.forEach((morceau, i) => {
    if (i % 2 === 1) cible.append(lienDeSort(morceau, query, act));
    else if (morceau) cible.append(text(morceau));
  });
}

/** LA LIGNE DE BILAN, UNE SEULE FOIS — Eric, 27/08 : *« mets en gras,
 *  deux-points, démarre le texte juste derrière »*. Trois blocs la dessinaient
 *  chacun pour son compte ; ils la demandent maintenant ici.
 *  ⚠️ `linkifie` et pas `text()` : un condensé écrit `[[Thaumaturgy]]`, et des
 *  crochets doubles à l'écran ne sont pas un lien, c'est une fuite de balisage.
 *  Sur une valeur sans crochets, le nœud rendu est identique. */
function ligneEnGras(mot, valeur, query, act, classe) {
  const ligne = el("p", classe ? `bilan-ligne ${classe}` : "bilan-ligne");
  ligne.append(el("strong", null, [text(`${mot} : `)]));
  linkifie(ligne, String(valeur), query, act || (() => {}));
  return ligne;
}

/** LE BILAN D'UN LIGNAGE — la dictée typographique d'Eric (27/08, devant sa
 *  capture v343) : « t'as pas besoin de répéter "Elven Lineage High Elf"
 *  deux fois · (en gras cadré à gauche) At level 1 : (texte normal à la
 *  suite) · At subsequent levels : Faerie Fire (link) at level 3 and
 *  Darkness (link) at level 5 ». Deux paragraphes, préfixe en gras, tout
 *  enchaîné. */
/* 🔴 IL CONSOMME `contenuDuLignage`, IL NE RELIT PLUS L'OPTION. C'était le
   défaut : deux lectures d'une même chose, dont une n'en connaissait qu'une
   moitié. La PHRASE reste celle qu'Eric a dictée ; seule la lecture est
   partagée. */
function renderLignageBilan(option, query, act, courts) {
  const bloc = el("div", "species-lignage-bilan");
  const { tete, texte, suivants } = contenuDuLignage(option, courts);
  /* la MÊME ligne « **Mot :** texte » que partout ailleurs (`ligneEnGras`) —
     trois blocs la dessinaient chacun pour son compte. */
  bloc.append(ligneEnGras(tete, texte || "", query, act));
  if (suivants.length > 0) {
    const p2 = el("p", "bilan-ligne");
    p2.append(el("strong", null, [text("At subsequent levels : ")]));
    suivants.forEach(([niveau, sort], i) => {
      if (i > 0) p2.append(text(i === suivants.length - 1 ? " and " : ", "));
      p2.append(lienDeSort(sort, query, act));
      p2.append(text(` at level ${niveau}`));
    });
    p2.append(text("."));
    bloc.append(p2);
  }
  return bloc;
}

/** Les condensés de niveau 1, posés par fh-fiche (data[fiche_lineage_lvl1]). */
function courtsDe(record) {
  return (record && record.data && record.data.fiche_lineage_lvl1) || null;
}

/* ══ 🪟 LE TEXTE DE FENÊTRE D'UNE LIGNÉE — UN TROISIÈME NIVEAU ═════════════
   Eric, 2026-09-02, devant la fenêtre du SB du Hoddon, qui servait la prose
   du SRD telle quelle : *« Quelle forme ? Les mêmes infos, plus court, mieux
   structuré avec les liens, comme l'Elfe. »*

   ⭐ CE N'EST NI L'UN NI L'AUTRE DES DEUX TEXTES DÉJÀ POSÉS, et c'est le
   point :
     · `fiche_lineage_lvl1` (lot 126) — le CONDENSÉ d'UNE ligne, pour le bilan
       et les fiches : il abrège, il perd des faits ;
     · la PROSE du record — la règle complète, longue, celle du livre ;
     · `fiche_lineage_text` (ici) — **l'information COMPLÈTE, restructurée** :
       rien de perdu, une ligne par fait, les sorts en `[[lien]]`.

   🔴 ET IL VIT DANS LA COUCHE DE PRÉSENTATION, JAMAIS DANS `levels["1"]`. La
   prose du record vient du convertisseur qui applique les renommages d'Eric,
   et le chapitre publié du site en dépend (`fh-phb/docs/chapters/species/
   hoddon.md`) : la réécrire changerait ce que le LIVRE imprime. Une couche de
   fiche décide comment un écran montre une règle ; elle ne décide jamais de la
   règle.

   📌 LE REPLI EST GARDÉ : une lignée sans texte de fenêtre sert sa prose comme
   avant. Un blanc serait pire que le pavé (lot 126, même arbitrage). */
function fenetresDe(record) {
  return (record && record.data && record.data.fiche_lineage_text) || null;
}

/** Le texte de fenêtre d'une lignée, EN LIGNES SÉPARÉES, ou `null`.
 *
 *  ⚠️ LES LIGNES SONT LE FOND, PAS LA MISE EN PAGE. « Darkvision 120 ft » et
 *  « Novice in tinker's tools » sont deux faits ; recollés en un paragraphe,
 *  ils redeviennent le pavé qu'Eric a refusé. La source les sépare par des
 *  sauts de ligne, et l'écran doit les rendre séparés. */
function lignesDeFenetre(option, fenetres) {
  const texte = fenetres && option ? fenetres[option.id] : null;
  if (typeof texte !== "string") return null;
  const lignes = texte.split("\n").map((ligne) => ligne.trim()).filter((ligne) => ligne.length > 0);
  return lignes.length > 0 ? lignes : null;
}

/** Les mêmes lignes, posées dans une cible — un `<p>` par ligne, les sorts
 *  linkifiés. Un seul poseur pour les deux formes de fenêtre (la table et la
 *  prose) : deux mises en page recopiées divergeraient à la première retouche. */
function poseLesLignesDeFenetre(cible, lignes, query, act) {
  for (const ligne of lignes) {
    const p = el("p", "species-lignage-ligne");
    linkifie(p, ligne, query, act || (() => {}));
    cible.append(p);
  }
}

/* ── BLOC 1 — LE CHOIX DE LIGNAGE ──────────────────────────────────────── */

/** ⭐ IL RÉUTILISE `renderChoixGlisses`, l'organe du lot 79 : mêmes gestes que
 *  les sorts mineurs du magicien — glisser pour choisir, taper pour lire.
 *  Écrire un second glisser ici, c'est deux gestes qui divergent.
 *
 *  ⚠️ ET LES BÉNÉFICES SONT AFFICHÉS, PAS CACHÉS DERRIÈRE LE TAP. Choisir
 *  entre dix ancêtres draconiques sans voir leurs dégâts n'est pas un choix,
 *  c'est un tirage. Le tap MARQUE l'option lue ; il ne la révèle pas.
 *  ⚖️ …SAUF POUR L'ÉCRAN NOMMÉ DANS `LIGNAGES_SANS_TABLE`, et c'est Eric qui
 *  l'a tranché le 02/09 en connaissance de la mesure : chez le Dragonborn les
 *  bénéfices affichés ne sont PAS visibles (74 blg de fenêtre pour 316 de
 *  table), donc l'argument ci-dessus n'y porte plus — une table sous le pli
 *  n'a jamais été un affichage. Le tap y devient la voie normale de lecture. */
function renderLineageBlock(ctx, record, act) {
  const options = lignagesDe(record);
  if (!options) return null;
  const decisions = ctx.decisions || [];
  const groupe = planAt(decisions, "species.lineage");
  if (!groupe) return null;
  /* ⚠️ `planSlots` ET PAS `planAt` : un créneau porte un `index`, que
     `renderChoixGlisses` affiche (`${mot} ${index + 1}`). Un plan lu par
     `planAt` n'en a pas — le créneau s'est affiché « Lineage NaN » dans la
     page, mesuré le soir même. Un organe partagé se nourrit avec ce qu'il
     attend, pas avec ce qui lui ressemble.

     ⭐ ET LE REPLI EXISTE parce que le chemin du choix peut être le GROUPE :
     le document d'acceptation écrit `species.lineage` sans indice, et
     `multiPlan` rend alors son entrée à ce chemin-là. Le panneau doit rendre
     ce personnage aussi. */
  const creneaux = planSlots(decisions, "species.lineage");
  const etape = creneaux.length > 0 ? creneaux : [{ ...groupe, index: 0 }];
  const nomDe = (id) => {
    const trouve = options.find((option) => option && option.id === id);
    return trouve ? trouve.name : id;
  };

  const bloc = el("section", "species-lignage");
  /* ⚖️ SUR L'ÉCRAN NOMMÉ, LE TAP OUVRE LA VERSION SYNTHÉTIQUE — Eric, 02/09 :
     *« C'est là que vivra la version synthétique pour chaque choix. »* Ailleurs
     la fenêtre du SB1 montre déjà les textes complets, et le popup les répète
     tels quels (NORMES §4 quinquies, dictée du 27/08) : rien n'y bouge. */
  const courts = LIGNAGES_SANS_TABLE.includes(idEspeceRetenue(ctx)) ? courtsDe(record) : null;
  /* 🪟 lu UNE fois, servi aux deux formes de fenêtre (table et prose). */
  const fenetres = fenetresDe(record);
  const glisse = renderChoixGlisses({
    plan: groupe, slots: etape, titre: "Lineage", mot: "Lineage",
    labelOf: nomDe, onAction: act,
    /* ⛔ plus de consigne — Eric, 27/08 : « ça dégage ». La bande d'aiguilleur
       du gabarit (posée par renderItem) est le seul texte de guidage du SB. */
    /* 🔦 LE TAP (ou clic droit) OUVRE LA FENÊTRE — Eric, 27/08 : « idem clic
       droit sur un token, ou tap sur un token ». Le marquage lu/non-lu
       d'avant est remplacé : l'info est une lecture, elle s'ouvre en FF
       comme celle d'un sort. glisser.mjs écoute déjà les deux gestes. */
    onInfo: (id) => {
      const option = options.find((o) => o && o.id === id);
      if (option) act({ kind: "popup", titre: option.name, texte: texteDuLignage(option, courts, fenetres),
        carte: { trait: { nom: option.name, x: texteDuLignage(option, courts, fenetres), niveau: 1, fam: "trait", genre: "Lineage", classe: record && record.name, kind: "species", id: record && record.slug } } });
    }
  });
  if (glisse) bloc.append(glisse);
  /* 🧬 LOT 373 — « UNE VALEUR PARMI N », DANS LA PORTE DE LA LIGNÉE : la caractéristique
     d'incantation (« choose the ability when you select the lineage »). Le carnet ne la publie
     que sous une lignée qui fait lancer un sort — son plan vit SOUS la réponse
     (`species.lineage[0].ability`), comme le cantrip du Thaumaturge (lot 372), et il retient le
     `Done` de la porte. ⛔ Aucun nom de lignée ici : le plan existe, ou pas. */
  for (const sous of sousPortesDeLignee(decisions)) {
    const blocCarac = renderCaracteristiqueGlisse(ctx, act, sous.path);
    if (blocCarac) bloc.append(blocCarac);
  }

  /* 🗒️ UN TABLEAU QUAND CHAQUE LIGNÉE TIENT EN UNE VALEUR — Eric, 28/08 :
     « le Dragonborn pourrait avoir un tableau plutôt qu'un long scroll pour
     décrire ses résistances et souffles ». Quand TOUTES les options portent
     `damage` (le seul lignage à valeur sèche), la fenêtre devient une table
     à deux colonnes — dix lignées d'un coup d'œil, sans défilement. Les
     lignages à paliers (Elf, Hoddon, Tiefling) gardent leur prose. */
  /* le critère est STRUCTUREL, pas une liste d'espèces : une lignée qui
     tient en UNE entrée (un type de dégâts, ou un unique palier) se lit en
     table — Dragonborn, Goliath (« idem tableau pour Goliath »), et Hoddon
     qui a la même forme. Les lignages à PALIERS multiples (Elf, Tiefling)
     gardent leur prose « At level 1… ». */
  /* 📖 L'INTRO AVANT LE TABLEAU — Eric, 27/08 : « un peu de texte en intro,
     pour dire que c'est des souffles, le cône, les dégâts, la résistance —
     et après le tableau pour chaque élément » ; « un petit texte pour
     expliquer le tableau c'est bien » (Goliath). La règle commune se lit en
     phrase, le tableau ne porte que ce qui varie. Le texte vit dans la
     SOURCE des espèces (LINEAGE_INTROS → data[lineage_intro]) : l'écran le
     lit, il ne l'invente pas. */
  /* 🪟 LA FENÊTRE DU SB — UN SEUL NŒUD, QUELLE QUE SOIT LA FORME DU TEXTE
     (lot 123, 2026-09-02). NORMES §4 quinquies donne au sous-écran une
     FENÊTRE qui « prend tout ce qui reste et défile », et §5 bis dit de qui
     la hauteur est : *« la boîte qui défile porte une hauteur, pas la
     dalle »*.
     ⛔ CE QUI ÉTAIT FAUX : la fenêtre n'existait que sous la forme PROSE —
     c'était le `<dl>` lui-même. La forme TABLE posait l'intro et la table
     nues dans la section, donc rien ne portait le verrou, et la dalle
     grandissait. Mesuré à 375 × 812, dalle de 500 blg : Hoddon 639
     (**+139**), Dragonborn 742 (**+242**), Goliath 775 (**+275**) — et le
     pied (Cancel · Done · le livre) tombait d'autant SOUS `.app`.
     ⚠️ La ligne de partage n'était pas l'espèce : Elf ET Tiefling allaient
     bien, parce qu'ils sont en prose. Une règle qui ne connaît qu'une des
     deux formes d'un même bloc ne protège que la moitié des écrans.
     ⭐ D'où un nœud STRUCTUREL : le corps du lignage entre dans la fenêtre
     avant qu'on sache de quoi il est fait. La forme suivante en héritera
     sans qu'on y pense. */
  const fenetre = el("div", "species-lignage-fenetre");
  /* ⭐ CE QUE LA LIGNÉE PORTE, À LA FORME GÉNÉRALE — sans l'élément, parce
     qu'ici aucun n'est encore choisi et que la règle est commune aux dix
     (voir `TRAITS_DE_LIGNEE`). C'est elle qui rend le choix lisible : on
     choisit un élément, pas un souffle. ⛔ La condition est STRUCTURELLE, pas
     l'exception nommée du Dragonborn : une autre espèce qui éclaterait son
     effet de lignée l'aurait aussi, sans qu'on y pense.

     ⚖️ ET ELLE PASSE DEVANT L'INTRO, ce qui n'est pas un choix de goût :
     mesuré à 375 × 812, la fenêtre du Dragonborn fait **74 blg** et son
     contenu **180** — l'intro seule en demandait déjà 102 pour 70 (lot 126).
     Ce que la fenêtre montre AU PREMIER COUP D'ŒIL est donc ce qu'Eric a
     demandé d'y voir, nommé trait par trait ; l'intro reste, à un défilement.
     ⛔ Elle n'est PAS retirée : c'est la prose d'Eric, et elle redit la même
     règle en d'autres mots — un doublon mesuré, mais que lui seul tranche. */
  poseLesTraitsDeLignee(fenetre, record, null, ctx.query, act);
  const intro = record && record.data && record.data.lineage_intro;
  if (intro) fenetre.append(el("p", "species-lignage-intro", [text(intro)]));

  /* ⚖️ L'EXCEPTION NOMMÉE (voir `LIGNAGES_SANS_TABLE`) : la fenêtre garde la
     règle commune — celle que l'intro porte — et RIEN d'autre. Ce que chaque
     lignée donne se lit au tap sur son jeton, par la même fenêtre FF que
     partout ailleurs (NORMES §7 ter). ⛔ Pas de repli sur la prose : le `<dl>`
     rendrait les mêmes dix entrées sous une autre forme, et le débord avec. */
  if (LIGNAGES_SANS_TABLE.includes(idEspeceRetenue(ctx))) {
    bloc.append(fenetre);
    return bloc;
  }

  const uneEntree = (o) => o && (typeof o.damage === "string" ||
    (o.levels && Object.keys(o.levels).length === 1 && o.levels["1"] !== undefined));
  if (options.every(uneEntree)) {
    const table = el("table", "species-lignage-table");
    for (const option of options) {
      const tr = el("tr", null);
      tr.dataset.lignage = option.id;
      const nom = el("th", null, [text(option.name)]);
      if (option.fh) nom.append(el("span", "species-lignage-fh", [text(MAITRE.court)]));
      tr.append(nom);
      const td = el("td", null);
      /* 🪟 LE TEXTE DE FENÊTRE D'ABORD, EN LIGNES SÉPARÉES (voir sa tête) —
         c'est la cellule que le Hoddon remplissait de prose SRD. */
      const fenetreDeLOption = lignesDeFenetre(option, fenetres);
      if (fenetreDeLOption) poseLesLignesDeFenetre(td, fenetreDeLOption, ctx.query, act);
      /* ⛔ SINON, LA MÊME SOURCE QUE LES TROIS VOIX — elle ne relit pas
         l'option pour son compte (c'est cette relecture-là qui a vidé le
         bilan du Dragonborn). */
      else linkifie(td, contenuDuLignage(option, null).texte || "", ctx.query, act);
      tr.append(td);
      table.append(tr);
    }
    fenetre.append(table);
    bloc.append(fenetre);
    return bloc;
  }
  const liste = el("dl", "species-lignage-benefices");
  for (const option of options) {
    const nom = el("dt", null, [text(option.name)]);
    nom.dataset.lignage = option.id;
    /* Le seul lignage sans équivalent SRD porte sa marque, comme le chapitre
       du vault l'écrit : `The Mole People *(FH)*` ; ici, son code de livre. */
    if (option.fh) nom.append(el("span", "species-lignage-fh", [text(MAITRE.court)]));
    liste.append(nom);
    /* la FENÊTRE garde les textes complets — Eric, 27/08 : « dans lineages
       on a la place, on peut garder le format, mais tu link les spells ».
       Le raccourci (fiche_lineage_lvl1) sert les FICHES : le bilan. */
    renderLignesLignage(liste, option, ctx.query, act, null, fenetres);
  }
  fenetre.append(liste);
  bloc.append(fenetre);
  return bloc;
}

/* ── BLOC 2 — CE QUI EST GAGNÉ D'OFFICE ───────────────────────────────── */

/** ⚠️ LES TRAITS SONT `data.traits` PUIS `data.fh_traits`, dans cet ordre, et
 *  la règle est totale : la couche FH pose ses traits à part parce qu'un
 *  chemin de patch ne crée pas d'élément de collection (voir la tête de
 *  `patchEntry` dans `gen-fh-species-layer.mjs`). Les lire à un seul endroit,
 *  c'est en perdre la moitié. */
/* REWRITTEN 2026-09-03 (lot 147) — LA LECTURE PART AU PLI, ET C'EST ELLE QUI
   ÉTAIT LA BONNE. Trois sites fusionnaient les deux tableaux, dans DEUX ordres
   contraires ; celui-ci était le seul à AFFICHER, donc le seul dont l'ordre se
   voyait. C'est le sien qui a été retenu au pli — `base` d'abord — et rien ne
   bouge à l'écran. Ce qui change n'est pas ce qui est LU mais ce qui GAGNE :
   à identité égale, le trait FH supplante le trait SRD en gardant sa place.
   ⛔ Aujourd'hui ça n'arrive jamais (zéro collision d'id, mesuré) ; c'est ce
   que la route D rendra courant. Voir `src/modules/fh/traits.mjs`. */
const traitsDe = traitsDeLEspece;

/** Les condensés de trait, posés par fh-fiche (`data[fiche_trait_text]`),
 *  indexés par l'id du trait — la même clef que `TRAITS_COUVERTS` lit déjà.
 *
 *  ⛔ CE N'EST PAS `data[fiche_traits]`, et les deux ne se remplacent pas :
 *  celui-là est une poignée de faits saillants pour la CARTE du catalogue (le
 *  Dragonborn n'y met qu'un trait sur cinq). Celui-ci dit, pour CHAQUE trait,
 *  ce que ce trait accorde. Deux consommateurs, deux données. */
function courtsDeTraits(record) {
  return (record && record.data && record.data.fiche_trait_text) || null;
}

/* ── 🔴 LA LECTURE D'UN TRAIT — LA SOURCE, AVANT TOUTE MISE EN MOTS ───────
   Même leçon que `contenuDuLignage` au lot 126, un cran plus loin : deux
   voix lisaient `trait.text` chacune pour son compte (la ligne « Granted
   automatically » du parcours, et la `<dl>` du panneau de choix). Deux
   lectures d'une même chose finissent par diverger — c'est exactement ce qui
   avait vidé le bilan du Dragonborn. Ici elles lisent LA MÊME fonction.

   ⭐ CE QU'ELLE REND — le texte que le joueur doit lire, dans l'ordre :
     1. le CONDENSÉ (`fiche_trait_text`) quand il existe. Eric, 02/09 :
        *« dragonborn S : granted texte pas conforme »* — la prose du SRD y
        était recopiée telle quelle (Breath Weapon : 833 caractères) ;
     2. sinon la PROSE du record — le REPLI. ⛔ Un trait sans condensé garde sa
        prose : un blanc serait pire que le pavé (lot 126, même arbitrage) ;
     3. `null` s'il n'y a rien du tout, et l'appelant écrit son tiret.
   ⛔ Toute nouvelle forme de texte de trait s'ajoute ICI, une fois. */
function contenuDuTrait(trait, courts) {
  const court = courts && trait ? courts[trait.id] : null;
  if (typeof court === "string" && court.length > 0) return court;
  const prose = trait && typeof trait.text === "string" ? trait.text : "";
  return prose.length > 0 ? prose : null;
}

/** L'ÉLÉMENT qu'une lignée donne aux traits qu'elle porte, ou `null`.
 *
 *  📌 IL SE LIT SUR LA LIGNÉE, IL NE SE RECOPIE JAMAIS EN LITTÉRAL. `damage`
 *  est la seule forme d'option qui porte une valeur qu'un AUTRE trait
 *  consomme (Acid · Lightning · Fire · Poison · Cold) ; une lignée à paliers
 *  n'en a pas, et ses traits portés — s'il en apparaît un jour — resteront à
 *  la forme générale plutôt que de s'inventer un élément. */
function elementDeLaLignee(option) {
  const valeur = option && option.damage;
  return typeof valeur === "string" && valeur.length > 0 ? valeur : null;
}

/** ── 🔴 UNE LECTURE, DEUX MISES EN MOTS (voir `TRAITS_DE_LIGNEE`) ─────────
 *  Rend `[nom, texte]` pour chaque trait que la lignée porte :
 *    · `element === null` → la forme GÉNÉRALE, celle du SB — le texte du trait
 *      tel que `contenuDuTrait` le lit, commun aux dix lignées ;
 *    · un élément → la forme SPÉCIFIQUE, celle du bilan de S : le MÊME texte,
 *      l'élément posé devant.
 *  ⛔ Ce n'est pas un second texte : c'est le premier, préfixé. Le jour où le
 *  condensé d'un trait change, les deux formes changent ensemble. */
function lignesDesTraitsDeLignee(record, element) {
  const courts = courtsDeTraits(record);
  const lignes = [];
  for (const trait of traitsDe(record)) {
    if (!TRAITS_DE_LIGNEE.includes(trait.id)) continue;
    const dit = contenuDuTrait(trait, courts);
    if (!dit) continue;
    lignes.push([trait.name, element ? `${element} — ${dit}` : dit]);
  }
  return lignes;
}

/** Les mêmes lignes, posées dans un bloc — la typographie d'Eric, une seule
 *  fois (`ligneEnGras`), pour que le SB et le bilan ne divergent pas non plus
 *  de forme. */
function poseLesTraitsDeLignee(cible, record, element, query, act) {
  for (const [mot, valeur] of lignesDesTraitsDeLignee(record, element)) {
    /* ⚠️ LA LIGNE DIT QUEL ORGANE L'A ÉCRITE — `trait-de-lignee`. Sans cette
       marque, le contrôle ⚔️ du lot 126 (« une lignée privée de sa matière ne
       peut RIEN écrire ») mesurerait le bloc ENTIER et resterait vert grâce à
       ces lignes-ci : un garde qui ne peut plus accuser. La marque lui rend
       son témoin, et ⛔ elle ne peint rien (aucune règle CSS ne la vise). */
    cible.append(ligneEnGras(mot, valeur, query, act, "trait-de-lignee"));
  }
}

/* ⛔ `renderGrantedBlock` A ÉTÉ RETIRÉ LE 2026-09-02 (lot 129) — Eric :
   *« organe mort dégage »*. Il peignait le bloc « Granted automatically » du
   PANNEAU du 2ᵉ palier (`renderSpeciesChoices`), et plus rien ne l'atteignait
   depuis que Species porte le parcours d'étape : `etatDeLEtape` rend `guide`
   ou `bilan` dès qu'une espèce est choisie, et la branche `state.palier === 2`
   de la coquille ne peut plus être atteinte sur cet écran. Le bloc que le
   joueur lit vraiment est celui de `resumeDeLItem` (`LIGNE_ACQUIS`).
   ⚠️ Ce qui l'a gardé en vie deux semaines, ce sont ses TESTS : trois gardes
   l'appelaient comme « voix 2 » et restaient verts sur un organe que personne
   ne voyait. Un organe qui n'a plus qu'un public de tests dérive sans bruit —
   et c'est bien ce qui était arrivé (il ne filtrait pas les traits portés par
   la lignée, mesuré au lot 128). */

/* ── BLOC 4 — CE QUI EST ACQUIS ────────────────────────────────────────── */

/** Ce que le JOUEUR a pris — le lignage posé et les compétences retenues.
 *  ⛔ Il ne recopie pas le bloc 2 : ce qui est donné n'est pas ce qui est
 *  choisi, et un joueur qui relit son écran doit voir la différence.
 *
 *  ⚠️ Quand rien n'est encore posé, il le DIT au lieu de disparaître. Un bloc
 *  qui s'évapore fait croire qu'il n'existe pas ; une phrase dit qu'il attend. */
function renderAcquiredBlock(ctx, record) {
  const decisions = ctx.decisions || [];
  const bloc = el("section", "species-acquis");
  bloc.append(el("h3", null, [text("What you have taken")]));
  const lignes = [];

  const options = lignagesDe(record);
  if (options) {
    const plan = planAt(decisions, "species.lineage[0]") || planAt(decisions, "species.lineage");
    const pose = plan && Array.isArray(plan.selected) ? plan.selected[0] : null;
    const option = pose ? options.find((o) => o && o.id === pose) : null;
    if (option) {
      const premier = beneficesDe(option)[0];
      lignes.push(["Lineage", premier ? `${option.name} — ${premier[1]}` : option.name]);
    }
  }

  const budget = planAt(decisions, "species.skillBudget");
  if (budget) {
    for (const slug of budget.options || []) {
      const etape = planAt(decisions, `species.skillBudget.${slug}`);
      const palier = etape && Array.isArray(etape.selected) ? etape.selected[0] : null;
      if (palier) lignes.push([maitriseLabel(ctx.query, slug), tierLabel(palier)]);
    }
  }

  const qcm = planAt(decisions, "species.skills");
  if (qcm) {
    for (const valeur of qcm.selected || []) lignes.push(["Skill", skillLabel(ctx.query, valeur)]);
  }

  const rows = renderCardRows(lignes);
  if (rows) bloc.append(rows);
  else bloc.append(el("p", "species-acquis-vide", [text("Nothing taken yet — your choices will appear here.")]));
  return bloc;
}

/* ── LE PANNEAU ─────────────────────────────────────────────────────────── */

/** LE MENU DU 2ᵉ PALIER — désormais la séquence entière d'Eric.
 *
 *  ⚠️ LES FILETS NE SE POSENT QU'ENTRE DEUX BLOCS PRÉSENTS. Sept espèces sur
 *  douze n'ont pas de lignage ; un filet en tête de panneau annoncerait un
 *  bloc absent. */
export function renderSpeciesChoices(ctx, onAction) {
  const decisions = ctx.decisions || [];
  const act = onAction || ctx.onAction || (() => {});
  const menu = el("div", "catalogue-choices");
  const record = especeRetenue(ctx);
  const blocs = [];

  const lignage = record ? renderLineageBlock(ctx, record, act) : null;
  if (lignage) blocs.push(lignage);

  /* LES CHOIX À FAIRE — la bourse captive OU le choix de compétence, jamais
     les deux (voir les états d'espèce en tête de fichier).
     🔴 LOT 194 — LE MÊME CORPS QUE LA DALLE D'ITEM, et c'est le point : ce
     menu est le REPLI de l'item (2ᵉ palier hors parcours). Il portait sa
     propre copie — le QCM — donc le sélecteur de jetons n'aurait vécu que
     dans une des deux portes, et le joueur qui passe par l'autre aurait eu
     l'ancien geste. *« Un organe que N écrans fabriquent sera oublié. »* */
  const budget = planAt(decisions, "species.skillBudget");
  if (budget) blocs.push(renderSpeciesBudget(ctx, budget, act));
  else {
    const choix = renderChoixDeCompetence(ctx, act);
    if (choix) blocs.push(choix);
  }

  if (record) blocs.push(renderAcquiredBlock(ctx, record));

  for (let index = 0; index < blocs.length; index += 1) {
    if (index > 0) menu.append(saignee());
    menu.append(blocs[index]);
  }

  /* DONE — le dernier mot de la spec. ⛔ Ce n'est PAS un second geste de
     validation : il émet `done`, que la coquille traduit par le même
     `pressDone()` que le palier de `Validate`. Deux portes pour une sortie
     divergeraient le jour où l'une des deux change. */
  if (blocs.length > 0) {
    const done = el("button", "species-done", [text("Done")]);
    done.type = "button";
    done.addEventListener("click", () => act({ kind: "done" }));
    menu.append(done);
  }
  return menu;
}

/** LE 2ᵉ PALIER DE SPECIES — `null` quand l'espèce n'accorde rien.
 *
 *  ⚠️ CE QU'ERIC N'A PAS DIT, ET QUI EST DONC INFÉRÉ : ERGONOMIE-BUILDER.md
 *  le signale lui-même — « le 2ᵉ palier de Validate est-il ce budget ? Sur
 *  Class, Validate 2 = features choisis. L'équivalent ici serait le budget
 *  d'espèce — inféré, pas dit par Eric ». C'est la lecture retenue : elle
 *  découle de « B3 = B2 », et elle est la seule qui donne un sens au 2ᵉ
 *  appui. Signalée ici plutôt que fondue dans le code. */
export function speciesPalier2(decisions) {
  /* 🔴 2026-08-18 — LE LIGNAGE OUVRE UN SECOND PALIER, ET CE N'EST PAS UN
     DÉTAIL : sans cette ligne, `Choose` sur un Dragonborn passait DIRECTEMENT
     à l'étape suivante — le panneau existait, personne ne pouvait l'ouvrir.
     Mesuré dans la page le soir même, pas déduit.

     ⚠️ ET LES TROIS PLANS SE CUMULENT au lieu de se remplacer. L'ancien code
     lisait « la bourse OU le QCM » et sortait au premier trouvé ; l'Elfe porte
     MAINTENANT les deux (sa bourse captive ET son lignage), et un `ready` qui
     ne regarde que le premier déclarerait l'écran fini avec un lignage vide. */
  const plans = ["species.lineage", "species.skillBudget", "species.skills", "species.size"]
    .map((chemin) => planAt(decisions, chemin))
    .filter(Boolean);
  if (plans.length === 0) return null; // Loroka & co : un seul palier
  return { ready: plans.every((plan) => plan.answered >= plan.expected) };
}
