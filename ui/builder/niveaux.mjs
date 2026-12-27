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

   ⭐ DEUX SORTES DE PERSONNAGES :
     · TENU — né dans le builder : ses niveaux sont des lignes `levels[n]…` de SON document (le moteur les garde comme un
       souvenir, `derive.mjs`), ses étapes de création restent celles de toujours, et changer la création rejoue les niveaux ;
     · RECOPIÉ — une fiche venue d'ailleurs, que ce builder ne sait pas ouvrir : la page du site la garde et l'enregistre, et
       les étapes sans niveau montrent ce que la création a donné, sans y toucher. */

import { adresseDeLaFiche } from "./sheet-hub.mjs?v=947";

export const RACINE_DES_NIVEAUX = /^levels[.[]/;
export const MOTS_DES_NIVEAUX = Object.freeze({
  /* ⚠️ brouillons anglais à Eric */
  arrive: "Opening the levels of this character…",
  muet: "The levels come from the site, and it did not answer. Try again in a moment.",
  sansBase: "This character is not finished: complete its creation first, then level it up.",
  /* un `−` qui ne peut rien rendre dit pourquoi */
  cree: "This level is the character's creation. Open Level 1 to change it, step by step.",
  recopie: "These levels came with a finished sheet, so they stay. The levels taken since are the ones you can give back.",
  dAvant: "This level was taken on the sheet itself. Give it back there: Sheet, Manage, Level up, then Undo."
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
const etapesDe = (n, etape) => (niveauEnCours(n) ? n.vue.etapes.filter((e) => e.ou === etape) : []);

/** Les étapes à allumer : celles où il reste un choix à faire, puis l'onglet de complétion quand il n'en reste plus.
 *  ⭐ Rien de commencé, c'est la classe qui attend. */
export function etapesAllumees(n) {
  if (!n || !n.vue || !n.vue.vers) return [];
  return niveauEnCours(n) ? (n.vue.attend.length ? n.vue.attend : ["complete"]) : n.monte ? ["class"] : [];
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
/** Quel écran des niveaux montre cette étape ? `null` : celui de toujours (la création, le Menu, la fiche).
 *  @returns {"attente"|"depart"|"classes"|"guide"|"item"|"sousclasses"|"espece"|"evolution"|"arcanes"|"caracs"|"evenement"|"identite"|"acquis"|"bilan"|"fiche"|null} */
export function ecranDesNiveaux(n, etape) {
  if (!n || etape === "universe") return null;
  const tenu = n.tenu;
  if (!n.vue) return tenu && (etape !== "class" || n.creation || !(n.monte || n.attente)) ? null : "attente";
  if (etape === "complete") return niveauEnCours(n) ? "bilan" : null;
  if (etape === "review") return tenu ? null : "fiche";
  /* ⚖️ Eric, 27/12 : *« Identity l'alignement peut changer, le sexe aussi, le nom aussi, plus un choix du joueur pas forcément
     dicté par le level up »* — un personnage du builder l'écrit sur l'écran de toujours, un recopié sur le même, prêté */
  if (etape === "concept" && !tenu) return "identite";
  if (!n.creation) {
    const ouvert = n.item && etapesDe(n, etape).some((e) => e.id === n.item);
    if (ouvert) return n.item === ETAPE_DE_SOUS_CLASSE ? "sousclasses" : "item";
    if (etape === "abilities" && n.item === HAUSSE) return HAUSSE;
    /* ⛔ une étape de création lâchée ou inachevée n'a rien à rappeler : c'est elle qui se montre */
    if (tenu && !etapesDe(n, etape).length && n.cree && !n.cree(etape)) return null;
    if (RAPPEL[etape] && evolue(n) && (etape !== "destiny" || n.vue.destin)) return RAPPEL[etape];
    if (etapesDe(n, etape).length) return "guide";
    if (etape === "class") return n.catalogue ? "classes" : "depart";
  }
  return tenu ? null : "acquis";
}

/** L'étape verte : le niveau n'y attend plus rien. `null` : à la création de répondre. */
export function etapeRegleeParLesNiveaux(n, etape) {
  if (!n || !n.vue || etape === "universe" || etape === "review") return null;
  if (etape === "complete") return false;
  if (etapesDe(n, etape).length) return !n.vue.attend.includes(etape);
  return n.tenu ? null : !etapesAllumees(n).includes(etape);
}

/** Les drapeaux de la pile d'un personnage recopié : la ceinture suit SES règles, pas celles du personnage d'à côté. */
export const drapeauxDuRecopie = (n) => (n && !n.tenu && n.vue
  ? (n.vue.rules === "srd" ? [] : ["fh.inheritance", "fh.destiny", "fh.skills"]) : null);

/** Où mène `Done` : la prochaine étape allumée, dans l'ordre de la ceinture et en tournant ; sinon l'onglet de complétion. */
export function etapeSuivante(n, etape, ordre) {
  const la = etapesAllumees(n), i = ordre.indexOf(etape);
  return [...ordre.slice(i + 1), ...ordre.slice(0, i)].find((id) => la.includes(id)) || "complete";
}

/** Le mot de la troisième ligne de la tuile : ce qu'on y regarde. */
export function motDeLaTuile(n, etape) {
  const ecran = ecranDesNiveaux(n, etape);
  if (["guide", "item", "sousclasses", "bilan"].includes(ecran) || (RAPPEL[etape] === ecran && etapesDe(n, etape).length)) return `Level ${n.vue.vers}`;
  if (ecran === "acquis" || (n && n.creation && (etape === "class" || RAPPEL[etape]))) return `Level ${n.tenu ? 1 : n.vue.base}`;
  return "";
}

/** Pourquoi le `−` d'une classe n'a rien à rendre. */
export const motDuMoins = (n) => (n.tenu ? MOTS_DES_NIVEAUX.cree : n.vue.avant ? MOTS_DES_NIVEAUX.dAvant : MOTS_DES_NIVEAUX.recopie);

/** Les choix de points : chaque rond a son numéro, un seul pas à la fois. @returns {number|null} les rangs à demander, ou rien */
export function rangsDemandes(o, rond) {
  const a = o.r + o.plus;
  if (rond <= o.r) return null;
  if (rond === a) return o.plus - 1;
  return rond === a + 1 && o.monte ? o.plus + 1 : null;
}

/* ══ ③ LA CONDUITE ═══════════════════════════════════════════════════════════════════════════════ */
/** @param {{state:object, pont:typeof ouvrirLePont, fenetre:Window, texteDe:(doc:object)=>string, ecrire:(choix:object[])=>void,
 *   repeindre:()=>void, aller:(etape:string)=>void, ordre:()=>string[], dire:(popup:object)=>void, complet:()=>boolean, cree:(etape:string)=>boolean}} p
 *   `complet` : le document courant a toute sa création, donc une fiche et des niveaux · `cree` : cette étape-là a la sienne · `ecrire` : poser les lignes `levels…` dans le document courant · `ordre` : les étapes de la ceinture, de gauche à droite */
export function creerLesNiveaux({ state, pont = ouvrirLePont, fenetre, texteDe, ecrire, repeindre, aller, ordre, dire, complet = () => false, cree = () => true }) {
  let fil = null, envoye = null, minuteur = 0, peint = "", dernier = { id: null, complet: false, etape: null };
  /* tout ce que l'écran d'une étape et sa ceinture lisent des niveaux : à aspect égal, rien à repeindre (lot 400) */
  const aspect = (n, etape) => [ecranDesNiveaux(n, etape), etapesAllumees(n).join(), evolue(n), motDeLaTuile(n, etape)].join("|");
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

  /** @param {{id:string, tenu:boolean, monte?:boolean, classe?:string|null}} p — `monte` : quelqu'un a touché Level up */
  async function ouvrir({ id, tenu, monte = false, classe = null, creation = false }) {
    if (!state.niveaux || state.niveaux.id !== id || state.niveaux.panne) {
      fermer();
      fil = pont({ id, fenetre, surMot: refus });
      state.niveaux = { id, tenu, monte, vue: null, attente: true, panne: null, item: null, creation: false, catalogue: false, textes: {}, neufDe: false, cree };
    }
    Object.assign(state.niveaux, { monte: monte || state.niveaux.monte, item: null, creation, catalogue: false });
    await envoyer(classe ? [{ quoi: "classe", classe }] : [], { muet: !monte });
    /* ⛔ LOT 400 — les niveaux s'ouvrent aussi EN COULISSE, dès qu'une création est complète : l'étape sous les yeux n'en montre
       alors rien, et la repeindre la faisait clignoter une seconde après son arrivée. */
    const n = state.niveaux;
    if (n && n.id === id && (monte || ecranDesNiveaux(n, dernier.etape) || aspect(n, dernier.etape) !== peint)) repeindre();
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

  const va = (etape) => { Object.assign(state.niveaux, { item: null, creation: false, catalogue: false }); aller(etape); };
  /** Les fiches des sous-classes ont besoin de leurs textes : chacun vient seul, comme quand on touche un nom. */
  async function lireLesTextes(id) {
    const n = state.niveaux, e = n.vue.etapes.find((x) => x.id === id), manque = e ? e.options.map((o) => o.nom).filter((nom) => !n.textes[nom]) : [];
    if (!manque.length) return;
    const lus = await Promise.all(manque.map((nom) => fil.dire({ lis: { id, nom } })));
    lus.forEach((r, i) => { if (r && r.texte) n.textes[manque[i]] = r.texte; });
    if (state.niveaux === n && n.item === id) repeindre();
  }
  const geste = async (g) => { const r = await envoyer([g]); if (r) repeindre(); return r; };
  const FAIRE = {
    /* ⚖️ Eric, 27/12 : *« si on clique choose another class on revient dans le menu classique avec les classe qui défilent »* */
    classe(a) {
      if (a.non) { ferme(a.classe, a.non); return undefined; }
      state.niveaux.catalogue = false;
      return geste({ quoi: "classe", classe: a.classe });
    },
    catalogue: () => { Object.assign(state.niveaux, { catalogue: true, creation: false }); state.cursor = 0; repeindre(); },
    revient: () => { Object.assign(state.niveaux, { catalogue: false, item: null }); repeindre(); },
    ouvre: (a) => { Object.assign(state.niveaux, { item: a.id, onglet: 0 }); if (a.id === ETAPE_DE_SOUS_CLASSE) { state.cursor = 0; void lireLesTextes(a.id); } repeindre(); },
    /* `Choose` d'une fiche : pris, et de retour aux choix du niveau */
    async choisit(a) {
      if (a.non) { ferme(a.nom, a.non); return; }
      const r = await envoyer([{ quoi: "pose", id: a.id, noms: [a.nom] }, { quoi: "signe", id: a.id }]);
      if (r && state.niveaux) { state.niveaux.item = null; repeindre(); }
    },
    pourquoi: () => dire({ titre: "Level down", role: "guide", texte: motDuMoins(state.niveaux) }),
    descend(a) {
      const plusHauts = state.niveaux.vue.niveaux.some((x) => x.n > a.n);
      dire({ titre: `Drop ${a.classe} ${a.rang}?`, role: "gendarme", exigeUneReponse: true,
        texte: `It is level ${a.n} of this character. Its choices are cleared${plusHauts ? "; the levels after it move down by one and keep theirs" : ""}. A die already rolled stays rolled. Gear, coin and Destiny stay as they are.`,
        actions: [{ mot: "Keep it", faire: repeindre }, { mot: `Drop ${a.classe} ${a.rang}`, defait: true, faire: async () => {
          const r = await envoyer([{ quoi: "retire", classe: a.classe }]);
          /* un niveau d'après peut ne plus tenir (un point de moins, une condition perdue) : la ceinture montre où finir */
          if (r && state.niveaux) { state.niveaux.monte = niveauEnCours(state.niveaux); repeindre(); }
        } }] });
    },
    ferme: () => { state.niveaux.item = null; repeindre(); },
    /* une hausse exceptionnelle : combien, et ce qui l'a donnée */
    hausse: (a) => { Object.assign(state.niveaux, { item: HAUSSE, saisie: { ab: a.ab, nom: a.nom, score: a.score, plus: 1, note: "" } }); repeindre(); },
    combien: (a) => { state.niveaux.saisie.plus = a.plus; repeindre(); },
    note: (a) => { state.niveaux.saisie.note = a.texte; },
    async evenement() {
      const { ab, nom, plus, note } = state.niveaux.saisie, r = await envoyer([{ quoi: "evenement", ab, plus, note }], { titre: nom });
      if (r && !r.mot && state.niveaux) { state.niveaux.item = null; repeindre(); }
    },
    efface: (a) => dire({ titre: `Take ${a.nom} back down by ${a.plus}?`, role: "gendarme", exigeUneReponse: true, texte: `It came from: ${a.note}`,
      actions: [{ mot: "Keep it", faire: repeindre }, { mot: "Take it back", defait: true, faire: () => { void geste({ quoi: "efface", k: a.k }); } }] }),
    identite: async (a) => { const r = await envoyer([], { identite: a.champs, titre: "Identity" }); if (r) repeindre(); },
    onglet: (a) => { state.niveaux.onglet = a.i; repeindre(); },
    montre: (a) => dire({ titre: a.titre, role: "guide", texte: a.texte || "Its text is not here yet." }),
    /* ⚖️ Eric, 27/12 : *« Souviens toi du « done » qui remplit le point vert »* : poser un jeton ne règle rien, `Done` signe */
    /* le Score de Destinée a bougé, l'espèce donne quelque chose : `Done` dit que c'est lu, et mène à la suite */
    valide: async (a) => { const r = await envoyer([{ quoi: "signe", id: a.id }]); if (r && state.niveaux) va(etapeSuivante(state.niveaux, a.etape, ordre())); },
    signe: async (a) => { state.niveaux.item = null; if (a.garde) await geste({ quoi: "signe", id: a.id }); else repeindre(); },
    pose: (a) => geste({ quoi: "pose", id: a.id, noms: a.noms }),
    points: (a) => geste({ quoi: "points", nom: a.nom, rangs: a.rangs }),
    pv: (a) => { state.niveaux.neufDe = a.pv === "die"; return geste({ quoi: "pv", pv: a.pv }); },
    creation: () => { Object.assign(state.niveaux, { creation: true, item: null }); repeindre(); },
    chapitre: (a) => va(a.etape),
    suite: (a) => va(etapeSuivante(state.niveaux, a.etape, ordre())),
    fiche: () => va("review"),
    rouvre: (a) => geste({ quoi: "rouvre", n: a.n }),
    async lis(a) {
      const n = state.niveaux, r = fil && (await fil.dire({ lis: { id: a.id, nom: a.nom } }));
      if (!r || !r.texte || state.niveaux !== n) return;
      dire({ titre: r.texte.titre, role: "guide", texte: [r.texte.sous, r.texte.x].filter(Boolean).join("\n\n") || "Its text is not here yet." });
    },
    demandeDefait(a) {
      const v = state.niveaux.vue, apres = v.niveaux.some((x) => x.n > a.n) || v.suite;
      dire({ titre: `Drop level ${a.n}?`, role: "gendarme", exigeUneReponse: true,
        texte: `Its choices are cleared${apres ? ", and so is every level after it" : ""}. A die already rolled stays rolled. Gear, coin and Destiny stay as they are.`,
        actions: [{ mot: "Keep it", faire: repeindre }, { mot: `Drop level ${a.n}`, defait: true, faire: () => { state.niveaux.item = null; void geste({ quoi: "defait", n: a.n }).then(() => va("class")); } }] });
    },
    async confirme() {
      const r = await envoyer([{ quoi: "confirme" }]);
      if (!r) return;
      if (r.mot) { repeindre(); return; }
      /* ⭐ un niveau rouvert rend ceux d'après : s'il en reste un à finir, on y est ; sinon, la fiche */
      state.niveaux.monte = niveauEnCours(state.niveaux) && Boolean(state.niveaux.vue.suite);
      va(niveauEnCours(state.niveaux) ? etapeSuivante(state.niveaux, "complete", ordre()) : "review");
    }
  };
  const REPREND = new Set(["ouvre", "pose", "points", "pv", "signe", "valide", "suite", "rouvre"]);
  return { ouvrir, fermer, suivre,
    faire(a) { if (!state.niveaux) return undefined; if (REPREND.has(a.quoi) || (a.quoi === "classe" && !a.non)) state.niveaux.monte = true; return FAIRE[a.quoi]?.(a); },
    /** Quitter une étape, ou toucher la tuile où l'on est déjà : ses niveaux reviennent à leur premier écran.
     *  @returns {boolean} cette étape montrait un écran des niveaux, ou la création d'où l'on y revient */
    revenir(etape) {
      const n = state.niveaux, siens = Boolean(n) && (n.creation || ecranDesNiveaux(n, etape) !== null);
      if (n) Object.assign(n, { item: null, creation: false, catalogue: false });
      return siens;
    } };
}
