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
  sansBase: "This character is not finished: complete its creation first, then level it up."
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

/** Les étapes à allumer : celles où il reste un choix à faire. ⭐ Rien de commencé, c'est la classe qui attend. */
export function etapesAllumees(n) {
  if (!n || !n.vue || !n.vue.vers) return [];
  return niveauEnCours(n) ? n.vue.attend : n.monte ? ["class"] : [];
}

/** Quel écran des niveaux montre cette étape ? `null` : celui de toujours (la création, le Menu, la fiche).
 *  @returns {"attente"|"depart"|"guide"|"item"|"acquis"|"bilan"|"fiche"|null} */
export function ecranDesNiveaux(n, etape) {
  if (!n || etape === "universe") return null;
  const tenu = n.tenu;
  if (!n.vue) return tenu && etape !== "class" ? null : tenu && !n.monte ? null : "attente";
  if (etape === "review") return niveauEnCours(n) && (n.monte || !tenu) ? "bilan" : tenu ? null : "fiche";
  if (!n.creation) {
    if (etapesDe(n, etape).length) return n.item && etapesDe(n, etape).some((e) => e.id === n.item) ? "item" : "guide";
    if (etape === "class") return "depart";
  }
  return tenu ? null : "acquis";
}

/** L'étape verte : le niveau n'y attend plus rien. `null` : à la création de répondre. */
export function etapeRegleeParLesNiveaux(n, etape) {
  if (!n || !n.vue || etape === "universe" || etape === "review") return null;
  if (etapesDe(n, etape).length) return !n.vue.attend.includes(etape);
  return n.tenu ? null : !etapesAllumees(n).includes(etape);
}

/** Les drapeaux de la pile d'un personnage recopié : la ceinture suit SES règles, pas celles du personnage d'à côté. */
export const drapeauxDuRecopie = (n) => (n && !n.tenu && n.vue
  ? (n.vue.rules === "srd" ? [] : ["fh.inheritance", "fh.destiny", "fh.skills"]) : null);

/** Où mène `Done` : la prochaine étape allumée, dans l'ordre de la ceinture et en tournant ; sinon Sheet. */
export function etapeSuivante(n, etape, ordre) {
  const la = etapesAllumees(n), i = ordre.indexOf(etape);
  return [...ordre.slice(i + 1), ...ordre.slice(0, i)].find((id) => la.includes(id)) || "review";
}

/** Le mot de la troisième ligne de la tuile : ce qu'on y regarde. */
export function motDeLaTuile(n, etape) {
  const ecran = ecranDesNiveaux(n, etape);
  if (["guide", "item", "bilan"].includes(ecran)) return `Level ${n.vue.vers}`;
  if (ecran === "acquis" || (n && n.creation && etape === "class")) return `Level ${n.tenu ? 1 : n.vue.base}`;
  return "";
}

/** Les choix de points : chaque rond a son numéro, un seul pas à la fois. @returns {number|null} les rangs à demander, ou rien */
export function rangsDemandes(o, rond) {
  const a = o.r + o.plus;
  if (rond <= o.r) return null;
  if (rond === a) return o.plus - 1;
  return rond === a + 1 && o.monte ? o.plus + 1 : null;
}

/* ══ ③ LA CONDUITE ═══════════════════════════════════════════════════════════════════════════════ */
/** @param {{state:object, pont:typeof ouvrirLePont, fenetre:Window, texteDe:(doc:object)=>string, ecrire:(choix:object[])=>void,
 *   repeindre:()=>void, aller:(etape:string)=>void, ordre:()=>string[], dire:(popup:object)=>void}} p
 *   `ecrire` : poser les lignes `levels…` dans le document courant · `ordre` : les étapes de la ceinture, de gauche à droite */
export function creerLesNiveaux({ state, pont = ouvrirLePont, fenetre, texteDe, ecrire, repeindre, aller, ordre, dire }) {
  let fil = null, envoye = null, minuteur = 0;
  const lesMiens = (doc) => Boolean(doc && doc.build && Array.isArray(doc.build.choices) && doc.build.choices.some((c) => RACINE_DES_NIVEAUX.test(c.path)));
  const refus = (mot) => dire({ titre: "Level up", role: "gendarme", texte: mot });

  /** Un geste part, une vue revient. ⛔ Une réponse arrivée après un changement de personnage ne s'écrit nulle part. */
  async function envoyer(gestes = [], { muet = false } = {}) {
    const n = state.niveaux, voie = fil;
    if (!n || !voie) return null;
    const corps = { gestes };
    if (n.tenu) { corps.doc = JSON.parse(texteDe(state.document)); envoye = texteDe(state.document); }
    const r = await voie.dire(corps);
    if (state.niveaux !== n || fil !== voie) return null;
    n.vue = r.vue || null;
    n.attente = false;
    if (n.tenu && r.choix && state.document && state.document.id === n.id) { ecrire(r.choix); envoye = texteDe(state.document); }
    if (!n.vue && n.monte) n.panne = r.mot || MOTS_DES_NIVEAUX.sansBase;
    else if (r.mot && !muet) refus(r.mot);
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
  async function ouvrir({ id, tenu, monte = false, classe = null }) {
    if (!state.niveaux || state.niveaux.id !== id || state.niveaux.panne) {
      fermer();
      fil = pont({ id, fenetre, surMot: refus });
      state.niveaux = { id, tenu, monte, vue: null, attente: true, panne: null, item: null, creation: false, autres: false, neufDe: false };
    }
    Object.assign(state.niveaux, { monte: monte || state.niveaux.monte, item: null, creation: false });
    await envoyer(classe ? [{ quoi: "classe", classe }] : [], { muet: !monte });
    if (state.niveaux && state.niveaux.id === id) repeindre();
  }

  /** Après chaque écran : le document a pu changer, ou n'être plus le même. ⛔ Rien ne repeint ici, sauf une réponse. */
  function suivre(etape) {
    const n = state.niveaux;
    if (!n) { if (fil) fermer(); }
    else if (n.tenu ? !state.document || state.document.id !== n.id : etape === "universe") { fermer(); }
    else if (n.tenu && !n.attente && envoye !== null && texteDe(state.document) !== envoye) {
      fenetre.clearTimeout(minuteur);
      minuteur = fenetre.setTimeout(() => { void envoyer([], { muet: true }).then((r) => r && repeindre()); }, 300);
    }
    if (!state.niveaux && state.engine && state.stockage && lesMiens(state.document)) void ouvrir({ id: state.document.id, tenu: true });
  }

  const va = (etape) => { Object.assign(state.niveaux, { item: null, creation: false }); aller(etape); };
  const geste = async (g) => { const r = await envoyer([g]); if (r) repeindre(); return r; };
  const FAIRE = {
    classe: (a) => { state.niveaux.autres = false; return geste({ quoi: "classe", classe: a.classe }); },
    autres: () => { state.niveaux.autres = !state.niveaux.autres; repeindre(); },
    ouvre: (a) => { Object.assign(state.niveaux, { item: a.id, onglet: 0 }); repeindre(); },
    ferme: () => { state.niveaux.item = null; repeindre(); },
    onglet: (a) => { state.niveaux.onglet = a.i; repeindre(); },
    montre: (a) => dire({ titre: a.titre, role: "guide", texte: a.texte || "Its text is not here yet." }),
    /* des points gardés pour plus tard sont un choix : `Done` le signe */
    signe: async (a) => { state.niveaux.item = null; if (a.garde) await geste({ quoi: "signe", id: a.id }); else repeindre(); },
    pose: (a) => geste({ quoi: "pose", id: a.id, noms: a.noms }),
    points: (a) => geste({ quoi: "points", nom: a.nom, rangs: a.rangs }),
    pv: (a) => { state.niveaux.neufDe = a.pv === "die"; return geste({ quoi: "pv", pv: a.pv }); },
    creation: () => { Object.assign(state.niveaux, { creation: true, item: null }); aller("class"); },
    chapitre: (a) => va(a.etape),
    suite: (a) => va(etapeSuivante(state.niveaux, a.etape, ordre())),
    fiche: () => va("review"),
    /* regarder la fiche telle qu'elle est : le niveau commencé reste écrit, et toucher un de ses choix y ramène */
    laisse: () => { state.niveaux.monte = false; repeindre(); },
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
      /* ⭐ un niveau rouvert rend ceux d'après : s'il en reste un à finir, on y est ; sinon, la fiche */
      if (!r.mot) Object.assign(state.niveaux, { monte: niveauEnCours(state.niveaux) && Boolean(state.niveaux.vue.suite), item: null, creation: false });
      repeindre();
    }
  };
  const REPREND = new Set(["classe", "ouvre", "pose", "points", "pv", "signe", "suite", "rouvre"]);
  return { ouvrir, fermer, suivre,
    faire(a) { if (!state.niveaux) return undefined; if (REPREND.has(a.quoi)) state.niveaux.monte = true; return FAIRE[a.quoi]?.(a); },
    /** Un tap sur la tuile où l'on est déjà ramène au premier écran de ses niveaux. */
    revenir() { if (state.niveaux) Object.assign(state.niveaux, { item: null, creation: false, autres: false }); } };
}
