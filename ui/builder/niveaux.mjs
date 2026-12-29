/* ══ ⬆️ LES NIVEAUX — monter un personnage avec le builder — lot 399 ═══════════════════════════════════
   ⚖️ Eric, 27/12, mot pour mot : *« Je voudrais qu'on utilise le builder pour faire monter le perso en niveau. T'as tous les
   outils dans le builder pour le faire »* · *« Le builder = création et level up »* · « Toutes les étapes » · *« Quand on monte
   de niveau tu as un highlight sur les étapes du builder ou il y a quelque chose à modifier »* · *« Tout joueur à accès au
   builder (pas le cheat) et refaire son perso de A à Z »*.

   ── CE QUE CE MODULE PORTE, ET RIEN D'AUTRE ─────────────────────────────────────────────────────
     ① LE PONT — la page « My characters » du site, ouverte en coulisse. Elle a les règles des niveaux 2 à 20, les livres de
        la campagne et les personnages ; on lui envoie un geste, elle rend une VUE. ⛔ Leur parole est un CONTRAT avec
        fh-phb, `docs/characters/niveaux-pont.js` : aucun des deux n'importe l'autre.
     ② LA CONDUITE — quel écran montre une étape, quelles étapes s'allument, où mène `Done`. ⛔ Aucun nœud ici : les écrans
        sont dans `niveaux-ecran.mjs`, et la coquille les pose.

   ══ ⬆️ LOT 406 — LEVEL UP ET MODIFY MY CHARACTER ═══════════════════════════════════════════════════════
   ⚖️ Eric, 28/12, mot pour mot : *« Level up : menu Level up on raccourcit le carrousel, on enlève les étapes inutiles. Etape 1 fiche
   de résumé dans le builder. Ce qui change je valide que j'ai bien vu mais où je n'ai rien à faire. Ce que je dois choisir : là on
   utilise les étapes normales du builder, quand j'ai validé mon choix je reviens à l'étape bilan, où je vois ce que j'ai encore à
   faire. Il y a des étapes optionnelles comme déplacer des free points dans skills. Je peux changer de classe… Changer un sort, ça
   varie d'une classe à l'autre. Mais il faut qu'on comprenne que c'est optionnel. Quand j'appuie sur sheet, je reviens à la fiche
   normale ! Par contre si je fais ça sans avoir validé le level up je perds mes choix donc faire un prompt pour prévenir »* ·
   *« Modify my character. Je peux refaire mon perso de A à Z »*.
     · UN NIVEAU EN COURS, c'est le LEVEL UP : le bilan est la première étape, la ceinture ne garde que les étapes de ce niveau, et
       chaque `Done` y ramène. Quitter par `Sheet` ou `Menu` demande d'abord, puis rend le niveau.
     · SANS NIVEAU EN COURS, c'est MODIFY : toute la ceinture, et dans Class les niveaux qu'on prend, qu'on rend, qu'on rouvre.
   🗄️ Lot 399 (27/12) : la montée se faisait sur toute la ceinture, `Done` menait à l'étape allumée suivante, et un onglet
   `Complete` la fermait en 9.

   ⭐ DEUX SORTES DE PERSONNAGES :
     · TENU — né dans le builder : ses niveaux sont des lignes `levels[n]…` de SON document (le moteur les garde comme un
       souvenir, `derive.mjs`), ses étapes de création restent celles de toujours, et changer la création rejoue les niveaux ;
     · RECOPIÉ — une fiche venue d'ailleurs, que ce builder ne sait pas ouvrir : la page du site la garde et l'enregistre, et
       les étapes sans niveau montrent ce que la création a donné, sans y toucher. */

import { adresseDeLaFiche } from "./sheet-hub.mjs?v=958";

export const RACINE_DES_NIVEAUX = /^levels[.[]/;
export const MOTS_DES_NIVEAUX = Object.freeze({
  /* ⚠️ brouillons anglais à Eric */
  arrive: "Opening the levels of this character…",
  muet: "The levels come from the site, and it did not answer. Try again in a moment.",
  sansBase: "This character is not finished: complete its creation first, then level it up.",
  /* un `−` qui ne peut rien rendre dit pourquoi */
  cree: "This level is the character's creation. Open Level 1 to change it, step by step.",
  recopie: "These levels came with a finished sheet, so they stay. The levels taken since are the ones you can give back.",
  dAvant: "This level was taken on the sheet itself. Give it back there: Sheet, Manage, then Undo level."
});
const DELAI = 20000;

/* ══ ① LE PONT ═══════════════════════════════════════════════════════════════════════════════════ */
/** @param {{id:string, fenetre:Window, surMot:(mot:string)=>void}} p — `surMot` : un envoi au serveur, refusé après coup
 *  @returns {{dire:(corps:object)=>Promise<object>, fermer:()=>void}} */
export function ouvrirLePont({ id, fenetre, surMot }) {
  const cadre = fenetre.document.createElement("iframe");
  cadre.className = "niveaux-coulisse";
  cadre.title = "Levels";
  cadre.tabIndex = -1;
  cadre.setAttribute("aria-hidden", "true");
  let n = 0, ouvrirLaVoie = () => {};
  const attentes = new Map(), pret = new Promise((ok) => { ouvrirLaVoie = ok; });
  const entend = (e) => {
    if (e.source !== cadre.contentWindow || e.origin !== fenetre.location.origin || !e.data) return;
    if (e.data.fh === "niveaux-prets") { ouvrirLaVoie(true); return; }
    if (e.data.fh !== "niveaux") return;
    const attend = attentes.get(e.data.n);
    if (attend) { attentes.delete(e.data.n); attend(e.data); } else if (e.data.mot) surMot(e.data.mot);
  };
  const minuteur = fenetre.setTimeout(() => ouvrirLaVoie(false), DELAI);
  fenetre.addEventListener("message", entend);
  cadre.src = adresseDeLaFiche(id, { dedans: true, niveaux: true });
  fenetre.document.body.append(cadre);
  return {
    async dire(corps) {
      if (!(await pret)) return { vue: null, mot: MOTS_DES_NIVEAUX.muet };
      fenetre.clearTimeout(minuteur);
      n += 1;
      const mien = n;
      return new Promise((ok) => {
        attentes.set(mien, ok);
        cadre.contentWindow.postMessage({ fh: "niveaux", n: mien, ...corps }, fenetre.location.origin);
      });
    },
    fermer() {
      fenetre.clearTimeout(minuteur);
      fenetre.removeEventListener("message", entend);
      cadre.remove();
    }
  };
}

/* ══ ② CE QU'UNE VUE VEUT DIRE POUR LA CEINTURE ═══════════════════════════════════════════════════ */
export const niveauEnCours = (n) => Boolean(n && n.vue && n.vue.cours);
/** L'étape du bilan : la première de la ceinture pendant un level up, et celle où chaque `Done` ramène. */
export const BILAN = "complete";
/** Ce qu'un niveau fait LIRE n'est pas un choix : le Score de Destinée qui suit le bonus de maîtrise, ce que l'espèce donne. ⚖️ Eric,
 *  28/12 : *« Ce qui change je valide que j'ai bien vu mais où je n'ai rien à faire »* — ces avis sont sur le bilan, dans `What
 *  changes`, et n'ont plus d'étape à eux. */
export const estUnAvis = (e) => e.genre === "destin" || e.genre === "espece";
/** Les choix de ce niveau, exigés ou permis. */
export const choixDuNiveau = (n) => (niveauEnCours(n) ? n.vue.etapes.filter((e) => !estUnAvis(e)) : []);
const etapesDe = (n, etape) => choixDuNiveau(n).filter((e) => e.ou === etape);
/** Ce qui change tout seul reste-t-il à lire ? ⛔ Une page du site d'avant ce lot ne dit pas `vu` : rien n'attend alors. */
/** Le don qu'on est en train de prendre hors des niveaux, une fois nommé. ⚖️ Eric, 28/12 — Modify my character : *« Ajouter enlever
 *  des feats »* : il se choisit par le même bilan qu'un niveau, sans en être un (fh-phb, rejoue.js, `don`). */
export const donEnCours = (n) => (niveauEnCours(n) && n.vue.hors ? (n.vue.etapes.find((e) => e.id === "hausse") || { pris: [] }).pris[0] || "" : null);
/** Le volet d'un échange : ce qui part (`niveaux-ecran.mjs` le dessine et rend ce nom). */
export const VOLET_DE_L_ECHANGE = "oubli";
/** ⬆️ LOT 410 — la classe dont on change un tour ou un sort hors des niveaux. ⚖️ Eric, 28/12 : *« je ne vois pas de "manage
 *  spells" »* : comme un don, l'échange a son bilan sans être un niveau (fh-phb, rejoue.js, `sorts`). */
export const echangeEnCours = (n) => (niveauEnCours(n) && n.vue.echange) || null;
/** ⭐ Un don n'a rien à lire tant qu'il n'est pas nommé. */
export const resteAVoir = (n) => niveauEnCours(n) && n.vue.vu === false && donEnCours(n) !== "";
/** Les étapes où ce niveau a quelque chose : ce sont les seules que la ceinture garde pendant un level up. */
export const etapesDuNiveau = (n) => [...new Set(choixDuNiveau(n).map((e) => e.ou))];
/** Les étapes où ce niveau ne fait que PERMETTRE : rien n'y attend, et la ceinture le dit. */
export const etapesFacultatives = (n) => etapesDuNiveau(n).filter((ou) => etapesDe(n, ou).every((e) => e.facultatif));

/** Les étapes à allumer : le bilan tant que ce qui change n'est pas lu ou que tout est choisi, et celles où un choix attend.
 *  ⭐ Rien de commencé, c'est la classe qui attend. */
export function etapesAllumees(n) {
  if (!n || !n.vue || !n.vue.vers) return [];
  if (!niveauEnCours(n)) return n.monte ? ["class"] : [];
  const attend = etapesDuNiveau(n).filter((ou) => etapesDe(n, ou).some((e) => e.attend));
  return resteAVoir(n) || !attend.length ? [BILAN, ...attend] : attend;
}

/** L'étape d'un niveau où l'on prend sa sous-classe (fh-phb, monte.js). ⚖️ Eric, 27/12 : *« pour les subclass même concept que
 *  pour les classes »* · *« elles défilent à gauche et choose »*. */
export const ETAPE_DE_SOUS_CLASSE = "sous";
/** Ce personnage a-t-il dépassé sa création ? ⚖️ Eric, 27/12 : Inheritance *« devient Évolution »*, *« une petite fiche rappèle
 *  l'inheritence, après c'est globalement un choix de feats »* · *« arcana, une fiche R rappelle les choix du perso et son
 *  évolution dans les arcanes »*. Au niveau 1, ces deux étapes sont celles de la création. */
export const evolue = (n) => Boolean(n && n.vue && (n.vue.lvl > 1 || niveauEnCours(n)));
/** Les étapes dont la racine est un rappel, puis ce que les niveaux y ont ajouté. ⚖️ Eric, 27/12 : *« Species idem, à certains niveaux
 *  certaines species ont des choses il faut le notifier et demander validation »* · *« Abilities certains événements exceptionnels
 *  peuvent augmenter les caracs. Donc une fiche bilan des caracs ici »*. */
const RAPPEL = Object.freeze({ species: "espece", background: "evolution", destiny: "arcanes", abilities: "caracs" });
/** L'écran d'une hausse venue d'ailleurs que des niveaux : *« s'il y a augmentation demander un texte pour noter »*. */
const HAUSSE = "evenement";
/** L'item de Destiny où l'on change d'Arcane majeur. ⚖️ Eric, 28/12, Modify my character : *« Changer mon arcane, changer mon
 *  nombre d'awakenings (+1 à mon score) »*. */
export const CARTE = "carte";
/** L'item du bilan où se lit ce que le niveau change tout seul : son `Done` dit que c'est vu. */
export const CE_QUI_CHANGE = "vu";
/** L'item du bilan qui liste ce que ce niveau permet sans l'exiger. */
export const CE_QUI_EST_PERMIS = "libres";
const COMME_MODIFY = ["destiny", "background", "abilities"];
/** Quel écran des niveaux montre cette étape ? `null` : celui de toujours (la création, le Menu, la fiche).
 *  @returns {"attente"|"depart"|"classes"|"guide"|"item"|"sousclasses"|"espece"|"evolution"|"arcanes"|"caracs"|"evenement"|"identite"|"acquis"|"bilan"|"change"|"libres"|"carte"|"fiche"|null} */
export function ecranDesNiveaux(n, etape) {
  if (!n || etape === "universe") return null;
  const tenu = n.tenu;
  /* ⛔ le bilan n'a pas d'écran « de toujours » : sans niveau en cours, il attend (le temps d'une réponse, ou d'un départ) */
  if (etape === BILAN) return !niveauEnCours(n) ? "attente" : n.item === CE_QUI_CHANGE ? "change" : n.item === CE_QUI_EST_PERMIS ? "libres" : "bilan";
  if (!n.vue) return tenu && (etape !== "class" || n.creation || !(n.monte || n.attente)) ? null : "attente";
  if (etape === "review") return tenu ? null : "fiche";
  /* ⚖️ Eric, 27/12 : *« Identity l'alignement peut changer, le sexe aussi, le nom aussi, plus un choix du joueur pas forcément
     dicté par le level up »* — un personnage du builder l'écrit sur l'écran de toujours, un recopié sur le même, prêté */
  if (etape === "concept" && !tenu) return "identite";
  if (!n.creation) {
    const ouvert = n.item && etapesDe(n, etape).some((e) => e.id === n.item);
    if (ouvert) return n.item === ETAPE_DE_SOUS_CLASSE ? "sousclasses" : "item";
    if (etape === "abilities" && n.item === HAUSSE) return HAUSSE;
    if (etape === "destiny" && n.item === CARTE && n.vue.destin && !niveauEnCours(n)) return CARTE;
    /* ⛔ une étape de création lâchée ou inachevée n'a rien à rappeler : c'est elle qui se montre */
    if (tenu && !etapesDe(n, etape).length && n.cree && !n.cree(etape)) return null;
    /* ⚖️ Eric, 28/12 : *« Create et modify sont juste différents dans le sens où pour l'un on part de zéro et pour l'autre d'un
       perso déjà créé »* — dès que sa création est faite, un personnage de niveau 1 a les mêmes écrans : les éveils et la carte
       sur Destiny, les dons sur Evolution, les scores sur Abilities ; `Open level 1` y rouvre la création. Une fiche recopiée
       de niveau 1 a les mêmes : Modify y corrige la carte, les éveils, les dons et les scores (décision du 28/12). */
    if (RAPPEL[etape] && (evolue(n) || COMME_MODIFY.includes(etape)) && (etape !== "destiny" || n.vue.destin)) return RAPPEL[etape];
    /* ⬆️ lot 406 — `Another class`, depuis le bilan : le catalogue passe devant le guide du niveau commencé */
    if (etape === "class" && n.catalogue) return "classes";
    if (etapesDe(n, etape).length) return "guide";
    if (etape === "class") return "depart";
  }
  return tenu ? null : "acquis";
}

/** L'étape verte : le niveau n'y attend plus rien. `null` : à la création de répondre. */
export function etapeRegleeParLesNiveaux(n, etape) {
  if (!n || !n.vue || etape === "universe" || etape === "review") return null;
  if (etape === BILAN) return false;
  if (etapesDe(n, etape).length) return !etapesDe(n, etape).some((e) => e.attend);
  return n.tenu ? null : !etapesAllumees(n).includes(etape);
}

/** Les drapeaux de la pile d'un personnage recopié : la ceinture suit SES règles, pas celles du personnage d'à côté. */
export const drapeauxDuRecopie = (n) => (n && !n.tenu && n.vue
  ? (n.vue.rules === "srd" ? [] : ["fh.inheritance", "fh.destiny", "fh.skills"]) : null);

/** Le mot de la troisième ligne de la tuile : ce qu'on y regarde. */
export function motDeLaTuile(n, etape) {
  const ecran = ecranDesNiveaux(n, etape);
  /* ⚖️ Eric, 28/12 : *« il faut qu'on comprenne que c'est optionnel »* — l'étape où rien n'attend le dit sur sa tuile */
  if (niveauEnCours(n) && etapesFacultatives(n).includes(etape)) return "Optional";
  if (ecran === CARTE) return "";
  if (["guide", "item", "sousclasses", "bilan", "change", "libres", "classes"].includes(ecran) || (RAPPEL[etape] === ecran && etapesDe(n, etape).length)) return !niveauEnCours(n) ? "" : n.vue.echange ? n.vue.echange : n.vue.hors ? "New feat" : `Level ${n.vue.vers}`;
  if (ecran === "acquis" || (n && n.creation && (etape === "class" || RAPPEL[etape]))) return `Level ${n.tenu ? 1 : n.vue.base}`;
  return "";
}

/** Pourquoi le `−` d'une classe n'a rien à rendre. */
export const motDuMoins = (n) => (n.tenu ? MOTS_DES_NIVEAUX.cree : n.vue.avant ? MOTS_DES_NIVEAUX.dAvant : MOTS_DES_NIVEAUX.recopie);

/** Les choix de points : chaque rond a son numéro, un seul pas à la fois. @returns {number|null} les rangs à demander, ou rien
 *  ⬆️ LOT 406 — le dernier rond allumé se rend aussi quand il était déjà gagné (`o.rend`, dit par le site) : ⚖️ Eric, 28/12, *« déplacer
 *  des free points dans skills »*, et la règle : *« A swap moves one free point […] never falls below Novice »*. */
export function rangsDemandes(o, rond) {
  const a = o.r + o.plus;
  if (rond === a) return o.plus > 0 || o.rend ? o.plus - 1 : null;
  return rond === a + 1 && o.monte ? o.plus + 1 : null;
}

/* ══ ③ LA CONDUITE ═══════════════════════════════════════════════════════════════════════════════ */
/** @param {{state:object, pont:typeof ouvrirLePont, fenetre:Window, texteDe:(doc:object)=>string, ecrire:(choix:object[])=>void,
 *   repeindre:()=>void, aller:(etape:string)=>void, ordre:()=>string[], dire:(popup:object)=>void, complet:()=>boolean, cree:(etape:string)=>boolean}} p
 *   `complet` : le document courant a toute sa création, donc une fiche et des niveaux · `cree` : cette étape-là a la sienne · `ecrire` : poser les lignes `levels…` dans le document courant · `ordre` : les étapes de la ceinture, de gauche à droite */
export function creerLesNiveaux({ state, pont = ouvrirLePont, fenetre, texteDe, ecrire, repeindre, aller, ordre, dire, complet = () => false, cree = () => true }) {
  let fil = null, envoye = null, minuteur = 0, peint = "", dernier = { id: null, complet: false, etape: null };
  /* tout ce que l'écran d'une étape et sa ceinture lisent des niveaux : à aspect égal, rien à repeindre (lot 400) */
  const aspect = (n, etape) => [ecranDesNiveaux(n, etape), etapesAllumees(n).join(), etapesDuNiveau(n).join(), evolue(n), motDeLaTuile(n, etape), n && n.volet, n && n.feuillet, n && n.suite].join("|");
  const lesMiens = (doc) => Boolean(doc && doc.build && Array.isArray(doc.build.choices) && doc.build.choices.some((c) => RACINE_DES_NIVEAUX.test(c.path)));
  const ferme = (nom, raison) => dire({ titre: nom, role: "gendarme", texte: `${raison}.` });
  const refus = (mot, titre = "Level up") => dire({ titre, role: "gendarme", texte: mot });

  /** Un geste part, une vue revient. ⛔ Une réponse arrivée après un changement de personnage ne s'écrit nulle part. */
  async function envoyer(gestes = [], { muet = false, identite, titre } = {}) {
    const n = state.niveaux, voie = fil;
    if (!n || !voie) return null;
    const corps = identite ? { gestes, identite } : { gestes };
    if (n.tenu) { corps.doc = JSON.parse(texteDe(state.document)); envoye = texteDe(state.document); }
    const r = await voie.dire(corps);
    if (state.niveaux !== n || fil !== voie) return null;
    n.vue = r.vue || null;
    n.attente = false;
    if (n.tenu && r.choix && state.document && state.document.id === n.id) { ecrire(r.choix); envoye = texteDe(state.document); }
    if (!n.vue && n.monte) n.panne = r.mot || MOTS_DES_NIVEAUX.sansBase;
    else if (r.mot && !muet) refus(r.mot, titre);
    return r;
  }

  function fermer() {
    fenetre.clearTimeout(minuteur);
    if (fil) fil.fermer();
    fil = null;
    envoye = null;
    state.niveaux = null;
  }

  /** @param {{id:string, tenu:boolean, monte?:boolean, classe?:string|null}} p — `monte` : quelqu'un a touché Level up
   *  ⬆️ LOT 406 — `Level up` COMMENCE le niveau : dans la classe donnée, sinon dans la première des siennes qui peut encore monter.
   *  ⛔ Un niveau déjà commencé garde sa classe et ses choix : on y revient, on ne le recommence pas. */
  async function ouvrir({ id, tenu, monte = false, classe = null, creation = false }) {
    if (!state.niveaux || state.niveaux.id !== id || state.niveaux.panne) {
      fermer();
      fil = pont({ id, fenetre, surMot: refus });
      state.niveaux = { id, tenu, monte, vue: null, attente: true, panne: null, item: null, creation: false, catalogue: false, duBilan: false, vient: null, textes: {}, neufDe: false, cree };
    }
    Object.assign(state.niveaux, { monte: monte || state.niveaux.monte, item: null, creation, catalogue: false, duBilan: false, ...(monte ? { vient: "fiche" } : {}) });
    await envoyer(classe ? [{ quoi: "classe", classe }] : [], { muet: !monte });
    const m = state.niveaux;
    if (monte && m && m.id === id && m.vue && m.vue.vers && !niveauEnCours(m)) {
      const sienne = m.vue.classes.siennes.find((c) => !c.plein);
      if (sienne) await envoyer([{ quoi: "classe", classe: sienne.nom }]);
    }
    /* ⛔ LOT 400 — les niveaux s'ouvrent aussi EN COULISSE, dès qu'une création est complète : l'étape sous les yeux n'en montre
       alors rien, et la repeindre la faisait clignoter une seconde après son arrivée. */
    const n = state.niveaux;
    if (!n || n.id !== id) return;
    /* au niveau 20, ou sans réponse du site, il n'y a pas de bilan : Class dit pourquoi */
    if (monte && n.vue && !niveauEnCours(n) && dernier.etape === BILAN) { aller("class"); return; }
    if (monte || ecranDesNiveaux(n, dernier.etape) || aspect(n, dernier.etape) !== peint) repeindre();
  }

  /** Après chaque écran : le document a pu changer, ou n'être plus le même. ⛔ Rien ne repeint ici, sauf une réponse, et
   *  seulement si l'écran courant en vit.
   *  ⭐ UN PERSONNAGE FINI A SES NIVEAUX DANS CLASS, même au niveau 1 (Eric, 27/12) : ils s'ouvrent dès que sa création est
   *  complète. ⛔ Celui qui finit sa création SUR l'écran de Class y reste : rien ne change sous son doigt. */
  function suivre(etape) {
    const n = state.niveaux;
    peint = aspect(n, etape);
    if (!n) { if (fil) fermer(); }
    else if (n.tenu ? !state.document || state.document.id !== n.id : etape === "universe") { fermer(); }
    else if (n.tenu && !n.attente && envoye !== null && texteDe(state.document) !== envoye) {
      fenetre.clearTimeout(minuteur);
      minuteur = fenetre.setTimeout(() => {
        const avant = etapesAllumees(n).join();
        void envoyer([], { muet: true }).then((r) => { if (r && (etapesAllumees(n).join() !== avant || ecranDesNiveaux(n, etape))) repeindre(); });
      }, 300);
    }
    const doc = state.document, fini = Boolean(state.engine && state.stockage && doc) && (lesMiens(doc) || (etape !== "universe" && complet()));
    if (!state.niveaux && fini) void ouvrir({ id: doc.id, tenu: true, creation: etape === "class" && dernier.id === doc.id && !dernier.complet && dernier.etape === etape });
    dernier = { id: doc ? doc.id : null, complet: fini, etape };
  }

  /** Aller à une étape, sur l'écran voulu. ⛔ `revenir` (quitter une étape) ne défait pas ce qu'on vient de demander. */
  const va = (etape, plus = {}) => {
    const n = state.niveaux;
    Object.assign(n, { item: null, creation: false, catalogue: false, duBilan: false, volet: null, rang: null, feuillet: 0, suite: 0, ...plus, tient: true });
    try { aller(etape); } finally { n.tient = false; }
  };
  /** ⚖️ Eric, 28/12 : *« quand j'ai validé mon choix je reviens à l'étape bilan, où je vois ce que j'ai encore à faire »*. */
  const auBilan = () => va(niveauEnCours(state.niveaux) ? BILAN : "class");
  /** Les fiches des sous-classes ont besoin de leurs textes : chacun vient seul, comme quand on touche un nom. */
  async function lireLesTextes(id) {
    const n = state.niveaux, e = n.vue.etapes.find((x) => x.id === id), manque = e ? e.options.map((o) => o.nom).filter((nom) => !n.textes[nom]) : [];
    if (!manque.length) return;
    const lus = await Promise.all(manque.map((nom) => fil.dire({ lis: { id, nom } })));
    lus.forEach((r, i) => { if (r && r.texte) n.textes[manque[i]] = r.texte; });
    if (state.niveaux === n && n.item === id) repeindre();
  }
  const geste = async (g) => { const r = await envoyer([g]); if (r) repeindre(); return r; };
  /** Rendre le niveau en cours. Un niveau NEUF s'efface ; un niveau ROUVERT se referme tel qu'il était (fh-phb, rejoue.js, `referme`).
   *  @returns {Promise<boolean>} il n'y a plus de niveau en cours */
  async function rendre() {
    const v = state.niveaux.vue, r = await envoyer([v.rouvert ? { quoi: "referme" } : { quoi: "defait", n: v.vers }]);
    if (!r || !state.niveaux) return false;
    state.niveaux.monte = false;
    return !niveauEnCours(state.niveaux);
  }
  const ouSortir = () => ({ classe: "class", evolution: "background" }[state.niveaux.vient] || "review");
  const FAIRE = {
    /* ⚖️ Eric, 27/12 : *« si on clique choose another class on revient dans le menu classique avec les classe qui défilent »* */
    async classe(a) {
      if (a.non) { ferme(a.classe, a.non); return; }
      const n = state.niveaux;
      if (!niveauEnCours(n)) n.vient = "classe";   /* un `+` de Class, dans Modify : c'est là qu'on reviendra */
      const r = await envoyer([{ quoi: "classe", classe: a.classe }]);
      if (r && state.niveaux) auBilan();
    },
    /* `Another class`, sur le bilan ; `Choose another class`, sur la fiche de Class */
    catalogue: () => { state.cursor = 0; va("class", { catalogue: true }); },
    revient: () => { if (niveauEnCours(state.niveaux)) auBilan(); else { Object.assign(state.niveaux, { catalogue: false, item: null }); repeindre(); } },
    ouvre: (a) => { Object.assign(state.niveaux, { item: a.id, onglet: 0, duBilan: false, volet: a.volet || null, rang: null }); if (a.id === ETAPE_DE_SOUS_CLASSE) { state.cursor = 0; void lireLesTextes(a.id); } repeindre(); },
    /* une porte du bilan : l'étape normale du builder. ⭐ Un seul choix à y faire, et c'est lui qui s'ouvre. */
    etape(a) {
      const ceux = choixDuNiveau(state.niveaux).filter((e) => e.ou === a.etape && (!e.facultatif || e.attend)), reste = ceux.filter((e) => e.attend);
      if (reste.length === 1) FAIRE.choix({ id: reste[0].id, etape: a.etape });
      else if (ceux.length === 1) FAIRE.choix({ id: ceux[0].id, etape: a.etape }); else va(a.etape);
    },
    libres: () => { state.niveaux.item = CE_QUI_EST_PERMIS; repeindre(); },
    /* ⬆️ lot 410 — l'échange permis, en deux pages : de ce qui part à ce qui prend sa place, et retour */
    place: () => { Object.assign(state.niveaux, { volet: null, rang: null, onglet: 0 }); repeindre(); },
    part: () => { Object.assign(state.niveaux, { volet: VOLET_DE_L_ECHANGE }); repeindre(); },
    /* un choix, ouvert d'ailleurs que de son étape : `Back` y ramène */
    choix(a) {
      if (a.id === ETAPE_DE_SOUS_CLASSE) { state.cursor = 0; void lireLesTextes(a.id); }
      va(a.etape, { item: a.id, onglet: 0, duBilan: true, volet: a.volet || null });
    },
    /* `What changes`, sur le bilan : on le lit, `Done` dit que c'est vu */
    lit: () => { Object.assign(state.niveaux, { item: CE_QUI_CHANGE, feuillet: 0 }); repeindre(); },
    /* ses feuillets : les chiffres, les sorts, ce qui est nouveau ; `Next` mène au suivant */
    feuillet: (a) => { state.niveaux.feuillet = a.i; repeindre(); },
    async vu() {
      const avis = state.niveaux.vue.etapes.filter(estUnAvis).map((e) => ({ quoi: "signe", id: e.id }));
      const r = await envoyer([...avis, { quoi: "signe", id: CE_QUI_CHANGE }]);
      if (r && state.niveaux) { state.niveaux.item = null; repeindre(); }
    },
    /* `Choose` d'une fiche : pris, et de retour au bilan */
    async choisit(a) {
      if (a.non) { ferme(a.nom, a.non); return; }
      const r = await envoyer([{ quoi: "pose", id: a.id, noms: [a.nom] }, { quoi: "signe", id: a.id }]);
      if (r && state.niveaux) auBilan();
    },
    pourquoi: () => dire({ titre: "Level down", role: "guide", texte: motDuMoins(state.niveaux) }),
    descend(a) {
      const plusHauts = state.niveaux.vue.niveaux.some((x) => x.n > a.n);
      dire({ titre: `Drop ${a.classe} ${a.rang}?`, role: "gendarme", exigeUneReponse: true,
        texte: `It is level ${a.n} of this character. Its choices are cleared${plusHauts ? "; the levels after it move down by one and keep theirs" : ""}. A die already rolled stays rolled. Gear, coin and Destiny stay as they are.`,
        actions: [{ mot: "Keep it", faire: repeindre }, { mot: `Drop ${a.classe} ${a.rang}`, defait: true, faire: async () => {
          const r = await envoyer([{ quoi: "retire", classe: a.classe }]);
          /* un niveau d'après peut ne plus tenir (un point de moins, une condition perdue) : le bilan montre où finir */
          if (r && state.niveaux) { state.niveaux.monte = niveauEnCours(state.niveaux); if (niveauEnCours(state.niveaux)) { state.niveaux.vient = "classe"; auBilan(); } else repeindre(); }
        } }] });
    },
    /* `Back` d'un item : sans rien signer, là d'où l'on venait */
    ferme: () => { if (state.niveaux.duBilan) auBilan(); else { Object.assign(state.niveaux, { item: null, volet: null }); repeindre(); } },
    /* une hausse exceptionnelle : combien, et ce qui l'a donnée */
    hausse: (a) => { Object.assign(state.niveaux, { item: HAUSSE, saisie: { ab: a.ab, nom: a.nom, score: a.score, plus: a.plus < 0 ? -1 : 1, note: "" } }); repeindre(); },
    combien: (a) => { state.niveaux.saisie.plus = a.plus; repeindre(); },
    note: (a) => { state.niveaux.saisie.note = a.texte; },
    async evenement() {
      const { ab, nom, plus, note } = state.niveaux.saisie, r = await envoyer([{ quoi: "evenement", ab, plus, note }], { titre: nom });
      if (r && !r.mot && state.niveaux) { state.niveaux.item = null; repeindre(); }
    },
    /* ⚖️ Eric, 28/12 — Modify my character : la carte se choisit, `Done` la change ; un éveil de plus ou de moins s'écrit aussitôt */
    eveils: (a) => { void geste({ quoi: "eveils", n: a.n }); },
    carte: () => { Object.assign(state.niveaux, { item: CARTE, saisie: { carte: state.niveaux.vue.destin.clef } }); repeindre(); },
    prendCarte: (a) => { state.niveaux.saisie.carte = a.clef; repeindre(); },
    async changeDeCarte() {
      const r = await envoyer([{ quoi: "arcane", arc: state.niveaux.saisie.carte || "none" }], { titre: "Major Arcana" });
      if (r && !r.mot && state.niveaux) { state.niveaux.item = null; repeindre(); }
    },
    /* ⚖️ Eric, 28/12 — Modify my character : *« Ajouter enlever des feats »*. Ajouter ouvre le bilan d'un don ; retirer demande. */
    async don() {
      const r = await envoyer([{ quoi: "don" }]);
      if (!r || !state.niveaux) return;
      if (!niveauEnCours(state.niveaux)) { repeindre(); return; }
      state.niveaux.vient = "evolution";
      va(BILAN);
    },
    /* ⬆️ LOT 410 — Modify my character, Class : changer un tour ou un sort de cette classe hors des niveaux ; défaire le dernier */
    async sorts(a) {
      const r = await envoyer([{ quoi: "sorts", classe: a.classe }]);
      if (!r || !state.niveaux) return;
      if (!niveauEnCours(state.niveaux)) { repeindre(); return; }
      state.niveaux.vient = "classe";
      va(BILAN);
    },
    defaitEchange: (a) => dire({ titre: "Undo this change?", role: "gendarme", exigeUneReponse: true, texte: `${a.vient} leaves, ${a.part} comes back.`,
      actions: [{ mot: "Keep it", faire: repeindre }, { mot: "Undo", defait: true, faire: () => { void geste({ quoi: "efface", k: a.k }); } }] }),
    retireDon: (a) => dire({ titre: `Remove ${a.nom}?`, role: "gendarme", exigeUneReponse: true,
      texte: a.k !== undefined ? "It was added here, outside of the levels. What it gave leaves with it."
        : "It came with the sheet. Its line, its text and its uses leave; what it added to a score or to Hit Points stays, so correct those on Abilities.",
      actions: [{ mot: "Keep it", faire: repeindre }, { mot: "Remove", defait: true, faire: () => { void geste(a.k !== undefined ? { quoi: "efface", k: a.k } : { quoi: "lache", nom: a.nom }); } }] }),
    rendDon: (a) => { void geste({ quoi: "efface", k: a.k }); },
    efface: (a) => dire({ titre: `Take ${a.nom} back down by ${a.plus}?`, role: "gendarme", exigeUneReponse: true, texte: `It came from: ${a.note}`,
      actions: [{ mot: "Keep it", faire: repeindre }, { mot: "Take it back", defait: true, faire: () => { void geste({ quoi: "efface", k: a.k }); } }] }),
    identite: async (a) => { const r = await envoyer([], { identite: a.champs, titre: "Identity" }); if (r) repeindre(); },
    onglet: (a) => { Object.assign(state.niveaux, { onglet: a.i, suite: 0 }); repeindre(); },
    suite: (a) => { state.niveaux.suite = a.i; repeindre(); },
    /* ⚖️ Eric, 28/12 : *« un tri des sorts par niveau »* — le niveau de sort qu'on regarde */
    rang: (a) => { state.niveaux.rang = a.rang; repeindre(); },
    montre: (a) => dire({ titre: a.titre, role: "guide", texte: a.texte || "Its text is not here yet." }),
    /* ⚖️ Eric, 27/12 : *« Souviens toi du « done » qui remplit le point vert »* : poser un jeton ne règle rien, `Done` signe —
       et, depuis le 28/12, ramène au bilan */
    valide: async (a) => { const r = await envoyer([{ quoi: "signe", id: a.id }]); if (r && state.niveaux) auBilan(); },
    /* `Done` d'un item : signé ; tant que son étape a un autre choix qui attend, on reste sur son menu, sinon le bilan */
    async signe(a) {
      if (a.garde) { const r = await envoyer([{ quoi: "signe", id: a.id }]); if (!r || !state.niveaux) return; }
      const n = state.niveaux;
      if (choixDuNiveau(n).some((e) => e.ou === a.etape && e.attend)) { Object.assign(n, { item: null, duBilan: false, volet: null }); repeindre(); } else auBilan();
    },
    pose: (a) => geste({ quoi: "pose", id: a.id, noms: a.noms }),
    points: (a) => geste({ quoi: "points", nom: a.nom, rangs: a.rangs }),
    pv: (a) => { state.niveaux.neufDe = a.pv === "die"; return geste({ quoi: "pv", pv: a.pv }); },
    creation: () => { Object.assign(state.niveaux, { creation: true, item: null }); repeindre(); },
    chapitre: (a) => va(a.etape),
    suite: () => auBilan(),
    fiche: () => va("review"),
    async rouvre(a) {
      state.niveaux.vient = "classe";
      const r = await envoyer([{ quoi: "rouvre", n: a.n }]);
      if (r && state.niveaux) auBilan();
    },
    async lis(a) {
      const n = state.niveaux, r = fil && (await fil.dire({ lis: { id: a.id, nom: a.nom } }));
      if (!r || !r.texte || state.niveaux !== n) return;
      dire({ titre: r.texte.titre, role: "guide", texte: [r.texte.sous, r.texte.x].filter(Boolean).join("\n\n") || "Its text is not here yet." });
    },
    /* `Cancel`, sur le bilan : le niveau neuf s'efface, le niveau rouvert se referme tel qu'il était */
    demandeDefait() {
      const v = state.niveaux.vue, apres = v.niveaux.some((x) => x.n > v.vers) || v.suite;
      if (v.hors) { dire({ titre: v.echange ? "Drop this change?" : "Drop this feat?", role: "gendarme", exigeUneReponse: true, texte: "Nothing of it is kept: the sheet stays as it is.",
        actions: [{ mot: "Keep it", faire: repeindre }, { mot: "Drop it", defait: true, faire: async () => { if (await rendre()) va(ouSortir()); else repeindre(); } }] }); return; }
      dire({ titre: v.rouvert ? `Close level ${v.vers} as it was?` : `Drop level ${v.vers}?`, role: "gendarme", exigeUneReponse: true,
        texte: v.rouvert ? "What you changed in it since you opened it is lost. The level and those after it stay as they were."
          : `Its choices are cleared${apres ? ", and so is every level after it" : ""}. A die already rolled stays rolled. Gear, coin and Destiny stay as they are.`,
        actions: [{ mot: "Keep it", faire: repeindre }, { mot: v.rouvert ? "Close it" : `Drop level ${v.vers}`, defait: true, faire: async () => { if (await rendre()) va(ouSortir()); else repeindre(); } }] });
    },
    /* ⚖️ Eric, 28/12 : *« Quand j'appuie sur sheet, je reviens à la fiche normale ! Par contre si je fais ça sans avoir validé le
       level up je perds mes choix donc faire un prompt pour prévenir »*. */
    quitte(a) {
      const v = state.niveaux.vue;
      dire({ titre: v.echange ? "Leave this change?" : v.hors ? "Leave this feat?" : "Leave this level up?", role: "gendarme", exigeUneReponse: true,
        texte: v.echange ? "This change is not confirmed. If you leave, your spells stay as they are." : v.hors ? "This feat is not confirmed. If you leave, it is not added." : v.rouvert ? `Level ${v.vers} is open and not confirmed. If you leave, it closes as it was: what you changed in it is lost.`
          : `Level ${v.vers} is not confirmed. If you leave, what you chose for it is lost. A die already rolled stays rolled.`,
        actions: [{ mot: "Stay", faire: repeindre }, { mot: "Leave", defait: true, faire: async () => { if (await rendre()) va(a.etape); else repeindre(); } }] });
    },
    async confirme() {
      const r = await envoyer([{ quoi: "confirme" }]);
      if (!r) return;
      if (r.mot) { repeindre(); return; }
      /* ⭐ un niveau rouvert rend ceux d'après : s'il en reste un à finir, on y est ; sinon la fiche, ou Class d'où l'on venait */
      state.niveaux.monte = niveauEnCours(state.niveaux) && Boolean(state.niveaux.vue.suite);
      va(niveauEnCours(state.niveaux) ? BILAN : ouSortir());
    }
  };
  const REPREND = new Set(["ouvre", "choix", "etape", "pose", "points", "pv", "signe", "valide", "suite", "rouvre"]);
  return { ouvrir, fermer, suivre,
    faire(a) { if (!state.niveaux) return undefined; if (REPREND.has(a.quoi) || (a.quoi === "classe" && !a.non)) state.niveaux.monte = true; return FAIRE[a.quoi]?.(a); },
    /** Quitter une étape, ou toucher la tuile où l'on est déjà : ses niveaux reviennent à leur premier écran.
     *  @returns {boolean} cette étape montrait un écran des niveaux, ou la création d'où l'on y revient */
    revenir(etape) {
      const n = state.niveaux, siens = Boolean(n) && (n.creation || ecranDesNiveaux(n, etape) !== null);
      if (n && !n.tient) Object.assign(n, { item: null, creation: false, catalogue: false, duBilan: false });
      return siens;
    },
    /** ⬆️ LOT 406 — aller à la fiche ou au Menu pendant un level up : le niveau n'est pas validé, on demande d'abord.
     *  @returns {boolean} la question est posée : on ne bouge pas */
    retenir(etape) {
      const n = state.niveaux;
      if (!niveauEnCours(n) || n.tient || !["review", "universe"].includes(etape)) return false;
      FAIRE.quitte({ etape });
      return true;
    } };
}
