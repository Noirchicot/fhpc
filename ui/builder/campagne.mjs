/* ══ 🏰 LA CAMPAGNE — le code de campagne du Menu, câblé — lot 396 ═══════════════════════════════════
   ⚖️ Eric, 27/12 (fil « Relier fiches, builder et campagne »), mot pour mot : *« Code de campagne FH2, nom du
   personnage = accès à la fiche · Code de campagne FH2, nom du DM Eric = accès à toutes les fiches · Le builder
   peut créer des fiches sur le site web · Sans code de campagne pas possible d'accéder à plus que le SRD ou
   FH »* ; puis *« Connecte le builder on peut mettre le code de campagne et créer un perso dans la campagne »*.
   Dans la ligne du 29/09 : *« si je mets un code de campagne tout se remplit »*.

   ── CE QUE CE MODULE PORTE, ET RIEN D'AUTRE ─────────────────────────────────────────────────────
     ① LE CARNET — les campagnes déjà ouvertes dans ce navigateur, et celle où l'on est. ⭐ PARTAGÉ AVEC LE
        SITE : « My characters » (fh-phb) et le builder ont la même origine, donc le même `localStorage` ; un
        code entré d'un côté vaut de l'autre. ⛔ Sa forme est un CONTRAT entre les deux dépôts (`fh-carnet`).
     ② LA PORTE — le client HTTP du serveur de campagne (fh-worker, `src/campaign.js`). Le code, le nom et la
        clé voyagent en EN-TÊTES, jamais dans une adresse : une adresse finit dans un journal.
     ③ L'ADAPTATEUR — la campagne est un LIEU de l'organe (`magasin.mjs`) : elle liste, remplace sur une
        révision, et n'efface pas (seul le MJ retire une fiche). Ses révisions sont les nombres du serveur.
     ④ LES RATTACHEMENTS — quels personnages de CET appareil jouent dans quelle campagne. ⛔ Hors du document :
        un personnage ne sait pas où il est rangé (la loi des communs, lot 377).
     ⑤ LA SYNCHRO — celle du lot 377, bornée aux personnages rattachés : une campagne n'est pas le coffre du
        joueur, ses autres personnages n'y partent JAMAIS.

   ⚖️ CE QUI LA DISTINGUE D'UN LIEU DE VAULT : elle s'AJOUTE au lieu choisi, elle ne le remplace pas. Un
   personnage retiré de la campagne par le MJ RESTE dans My characters (il se détache) ; la poubelle d'ici ne
   touche pas la campagne.
   ⛔ `fetch` et `localStorage` sont INJECTÉS : tout se prouve sous Node (`tests/campagne-396.test.mjs`).
   ⚠️ LES TEXTES SONT DES BROUILLONS en anglais : c'est Eric qui arrête les mots que le joueur lit. */

import { canonicalText } from "../../src/doc/canonical.mjs?v=975";
import { synchroniser, RAYON_REGLAGES } from "./magasin.mjs?v=975";
/* Les mots vivent avec ceux du Menu, qui en montre la moitié — et magasin.mjs lit déjà universe-step : aucun cycle. */
import { MOTS_DE_LA_CAMPAGNE } from "./universe-step.mjs?v=975";
import { motCourtDeLaTable } from "./interrupteurs.mjs?v=975";

/** L'adresse du serveur de campagne — le Worker qui sert déjà la table Destiny (fh-worker). */
export const ADRESSE_DE_LA_CAMPAGNE = "https://fh-builds.noirchicot.workers.dev/campaign";
/** En dessous de 64 Kio (Fetch Standard) : au-delà, l'envoi part sans `keepalive` et la réouverture rattrape. */
const PLAFOND_KEEPALIVE = 60000;

/* ══ ① LE CARNET ═════════════════════════════════════════════════════════════════════════════════
   `fh-carnet` : [{role:"player"|"dm", code, name, title, key?, sheet?:{id, name, quoi, …}}], la dernière en tête.
   `fh-campagne` : {role, code, name} — celle où l'on est, ou rien. */
export const CLEF_CARNET = "fh-carnet";
export const CLEF_CAMPAGNE = "fh-campagne";
const LIGNES_DU_CARNET = 24;
/* ⭐ UN PERSONNAGE, UNE LIGNE : renommé, il garde la sienne — c'est son id qui compte (la même loi que le site). */
const meme = (a, b) => a.code === b.code && a.role === b.role && (a.name === b.name || Boolean(a.sheet && a.sheet.id && b.sheet && a.sheet.id === b.sheet.id));
const estUneLigne = (x) => Boolean(x) && typeof x.code === "string" && typeof x.name === "string" && (x.role === "player" || x.role === "dm");

/** @param {Storage|null} memoire  `null`, ou un magasin qui JETTE (navigation privée) : on redemande le code. */
export function creerCarnet(memoire) {
  const lire = (clef) => { try { return JSON.parse(memoire.getItem(clef)); } catch (_) { return null; } };
  const ecrire = (clef, valeur) => { try { memoire.setItem(clef, JSON.stringify(valeur)); } catch (_) { /* on redemandera */ } };
  const lignes = () => { const l = lire(CLEF_CARNET); return Array.isArray(l) ? l.filter(estUneLigne) : []; };
  return {
    lignes,
    /** Range en tête, sans perdre ce que la page du site y avait mis (le portrait, le ton). */
    retenir(ligne) {
      const l = lignes(), avant = l.find((x) => meme(x, ligne));
      const sheet = ligne.sheet || (avant && avant.sheet) ? { ...(avant && avant.sheet), ...ligne.sheet } : undefined;
      ecrire(CLEF_CARNET, [{ ...avant, ...ligne, ...(sheet ? { sheet } : {}) }, ...l.filter((x) => !meme(x, ligne))].slice(0, LIGNES_DU_CARNET));
    },
    /** La campagne où l'on est, avec sa clé si le carnet la tient. */
    courante() {
      const c = lire(CLEF_CAMPAGNE);
      if (!estUneLigne(c)) return null;
      const tenue = lignes().find((x) => meme(x, c));
      return { role: c.role, code: c.code, name: c.name, ...(tenue && tenue.title ? { title: tenue.title } : {}), ...(tenue && tenue.key ? { key: tenue.key } : {}) };
    },
    entrer(ligne) { ecrire(CLEF_CAMPAGNE, { role: ligne.role, code: ligne.code, name: ligne.name }); },
    /** 👤 LOT 398 — `Sign out` d'un compte : le site oublie aussi les campagnes que cet appareil a ouvertes. */
    toutOublier() { for (const clef of [CLEF_CARNET, CLEF_CAMPAGNE]) try { memoire.removeItem(clef); } catch (_) { /* rien à oublier */ } },
    quitter() { try { memoire.removeItem(CLEF_CAMPAGNE); } catch (_) { /* rien à oublier */ } },
    /** 🚪 LOT 397 — SE DÉCONNECTER : on n'est plus dans la campagne, et sa ligne part aussi, clé du MJ comprise. ⛔ Les
     *  autres campagnes du carnet restent. */
    deconnecter(ligne) {
      this.quitter();
      if (ligne) ecrire(CLEF_CARNET, lignes().filter((x) => !(x.code === ligne.code && x.role === ligne.role && x.name.toLowerCase() === ligne.name.toLowerCase())));
    }
  };
}

/* ══ ② LA PORTE ══════════════════════════════════════════════════════════════════════════════════ */

/** @param {{http:Function, qui:{code:string, name:string, key?:string}, adresse?:string}} p
 *  @returns {(methode:string, chemin?:string, corps?:object, options?:{urgent?:boolean}) =>
 *    Promise<{status:number, corps:object}|{status:0, raison:string}>}  ⛔ ne jette pas : hors ligne se DIT. */
export function porteDeLaCampagne({ http, qui, adresse = ADRESSE_DE_LA_CAMPAGNE }) {
  const headers = { "X-FH-Code": qui.code, "X-FH-Name": encodeURIComponent(qui.name), ...(qui.key ? { Authorization: `Bearer ${qui.key}` } : {}) };
  return (methode, chemin, corps, options) => appelerLeServeur({ http, adresse, headers }, methode, chemin, corps, options);
}
/** UNE REQUÊTE AU SERVEUR — la même pour la campagne et pour le compte (compte.mjs). */
export async function appelerLeServeur({ http, adresse, headers }, methode, chemin = "", corps, { urgent = false } = {}) {
  const body = corps === undefined ? undefined : JSON.stringify(corps);
  let reponse;
  try {
    reponse = await http(adresse + chemin, {
      method: methode, cache: "no-store",
      headers: { ...headers, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body }),
      ...(urgent && body !== undefined && body.length < PLAFOND_KEEPALIVE ? { keepalive: true } : {})
    });
  } catch (_) { return { status: 0, raison: MOTS_DE_LA_CAMPAGNE.horsLigne }; }
  let dit = null;
  try { dit = await reponse.json(); } catch (_) { /* une page d'erreur n'est pas du JSON */ }
  return { status: reponse.status, corps: dit && typeof dit === "object" ? dit : {} };
}
export const raisonDuServeur = (r) => (r.status === 0 ? r.raison
  : r.status === 404 && !r.corps.error ? MOTS_DE_LA_CAMPAGNE.pasEnLigne
    : typeof r.corps.error === "string" ? r.corps.error : `the campaign answered ${r.status}`);

/** ⭐ UNE FICHE QUE LE BUILDER SAIT OUVRIR — un document `fh-char/1` n'a que les champs de son schéma (il est
 *  fermé). Une fiche recopiée d'ailleurs porte en plus son dessin (`fiche`) : le builder la refuserait, et l'y
 *  réécrire la perdrait. Elle s'ouvre sur le site, dans « My characters ». */
export const faiteAuBuilder = (document) => Boolean(document) && document.fiche === undefined;

/** 🚪 ENTRER — code + nom (+ clé du MJ).
 *  @returns {Promise<{etat:"ouverte", role:"player"|"dm", libre:boolean, titre:string, livres:string[],
 *     fiche:{id:string, nom:string, auBuilder:boolean}|null}
 *   | {etat:"clef"} | {etat:"refus", raison:string, horsLigne:boolean}>}
 *   `libre` : le nom est attendu, et n'a pas encore de fiche (le `guest` du serveur). */
export async function ouvrirLaCampagne({ http, qui, adresse }) {
  const r = await porteDeLaCampagne({ http, qui, adresse })("GET");
  if (r.status === 401 && r.corps.needKey) return { etat: "clef" };
  /* la porte d'entrée ne répond jamais 404 : c'est le serveur d'avant, qui ne connaît pas les campagnes */
  if (r.status === 404) return { etat: "refus", raison: MOTS_DE_LA_CAMPAGNE.pasEnLigne, horsLigne: false };
  if (r.status !== 200 || !r.corps.campaign) return { etat: "refus", raison: raisonDuServeur(r), horsLigne: r.status === 0 };
  const { role, campaign, sheet, books } = r.corps;
  return {
    etat: "ouverte",
    role: role === "dm" ? "dm" : "player",
    libre: role === "guest",
    titre: campaign.title || campaign.code,
    livres: (Array.isArray(books) ? books : []).map(motCourtDeLaTable),
    fiche: sheet && sheet.build ? { id: sheet.build.id, nom: sheet.name, auBuilder: faiteAuBuilder(sheet.build) } : null
  };
}

/* ══ ③ L'ADAPTATEUR ══════════════════════════════════════════════════════════════════════════════
   Les révisions de l'organe sont des CHAÎNES, celles du serveur des nombres : `"3"` ↔ `3`, ici et nulle part
   ailleurs. ⭐ Un joueur écrit toujours sous SON nom (le serveur l'y ramène à sa fiche) ; le MJ, sous le nom que
   la fiche porte LÀ-BAS — un personnage renommé ici s'y appelle encore comme avant. */
export function adaptateurCampagne({ http, qui, titre, adresse }) {
  const porte = porteDeLaCampagne({ http, qui, adresse });
  const exiger = (r) => { if (r.status !== 200 && r.status !== 201) throw new Error(raisonDuServeur(r)); return r.corps; };
  const voir = async () => exiger(await porte("GET"));
  const nomLaBas = async (id) => {
    if (qui.role !== "dm") return qui.name;
    const la = ((await voir()).sheets || []).find((s) => s.id === id);
    return la ? la.name : null;
  };
  const chemin = (nom, partie = "") => `/sheets/${encodeURIComponent(nom)}${partie}`;
  const adaptateur = {
    capacites: { liste: true, ecrase: true, efface: false, sansGeste: true, possede: false, rencontre: true,
      lieu: titre || "the campaign", ailleurs: "in the campaign" },
    async index() {
      const vue = await voir();
      if (vue.role === "dm") return (vue.sheets || []).map((s) => ({ id: s.id, revision: String(s.buildRevision) }));
      return vue.sheet && faiteAuBuilder(vue.sheet.build) ? [{ id: vue.sheet.build.id, revision: String(vue.sheet.buildRevision) }] : [];
    },
    async lire(id) {
      const nom = await nomLaBas(id);
      if (nom === null) return null;
      const r = await porte("GET", chemin(nom));
      if (r.status === 404) return null;
      const la = exiger(r);
      return la.build.id === id ? { texte: canonicalText(la.build), revision: String(la.buildRevision) } : null;
    },
    async ecrire(id, texte, revision, document, { urgent } = {}) {
      if (revision === null) {
        const r = await porte("POST", "/sheets", { document }, { urgent });
        if (r.status === 201) return { ok: true, revision: String(r.corps.buildRevision) };
        /* il y est déjà (un autre appareil l'a porté) : rien n'est écrasé, l'organe posera la question */
        const la = r.status === 409 ? (await adaptateur.index()).find((e) => e.id === id) : null;
        return la ? { ok: false, conflit: true, revision: la.revision } : { ok: false, raison: raisonDuServeur(r) };
      }
      const nom = await nomLaBas(id);
      if (nom === null) return { ok: false, conflit: true, revision: null };
      const r = await porte("PUT", chemin(nom, "/build"), { document, revision: Number(revision) }, { urgent });
      if (r.status === 200) return { ok: true, revision: String(r.corps.buildRevision) };
      if (r.status === 404) return { ok: false, conflit: true, revision: null };
      if (r.status === 409 && "current" in r.corps) {
        return { ok: false, conflit: true, revision: r.corps.current ? String(r.corps.current.buildRevision) : null };
      }
      return { ok: false, raison: raisonDuServeur(r) };
    }
  };
  return adaptateur;
}

/* ══ ④ LES RATTACHEMENTS — `{ [id]: {code, parti?} }`, dans les réglages de l'app ══════════════════
   `parti` : le joueur l'a mis à la poubelle ICI ; sa fiche reste dans la campagne, et ne revient pas toute seule. */
const CLEF_RATTACHES = "campagne-personnages";
export const lieuDeLaCampagne = (code) => `campagne-${code}`;

export async function lireLesRattaches(base) {
  const tenus = await base.lire(RAYON_REGLAGES, CLEF_RATTACHES);
  return tenus && typeof tenus === "object" ? tenus : {};
}
/** @param {{code:string, parti?:boolean}|null} rattachement  `null` : le personnage n'est plus d'aucune campagne */
export async function rattacher(base, id, rattachement) {
  await base.echanger(RAYON_REGLAGES, CLEF_RATTACHES, (actuels) => {
    const suivants = { ...(actuels && typeof actuels === "object" ? actuels : {}) };
    if (rattachement) suivants[id] = rattachement; else delete suivants[id];
    return suivants;
  });
}
export const estRattache = (rattaches, id, code) => Boolean(rattaches[id]) && rattaches[id].code === code && !rattaches[id].parti;

/* ══ ⑤ LA SYNCHRO, BORNÉE ════════════════════════════════════════════════════════════════════════
   ⭐ L'EXÉCUTANT EST CELUI DU LOT 377 (`synchroniser`) : on ne lui montre que ce qui est à la campagne.
   · un JOUEUR reçoit SA fiche, née sur un autre appareil ; le MJ n'en reçoit aucune toute seule : My characters
     n'est pas le classeur de la table ;
   · une fiche partie de là-bas se DÉTACHE : elle quitte la campagne, ⛔ jamais l'app.
   · `aPart(id)`, lot 398 : une fiche que le compte tient mais que le builder ne sait plus ouvrir (elle a pris un niveau
     sur le site) ⛔ n'est pas une fiche partie : elle ne bouge ni ici ni là-bas.
   @returns {Promise<{etat:"refus", raison:string}|{etat:"fait", faits:object[], questions:object[], partis:string[]}>} */
export async function synchroniserLaCampagne({ appareil, loin, base, code, role, aPart = () => false }) {
  let tenus = await lireLesRattaches(base);
  const index = await loin.revisions();
  if (index.etat !== "index") return { etat: "refus", raison: index.raison || MOTS_DE_LA_CAMPAGNE.horsLigne };
  const liste = await appareil.lister();
  if (liste.etat !== "liste") return { etat: "refus", raison: liste.raison };
  if (role !== "dm") {
    /* sa fiche, déjà dans My characters sans que ce navigateur le sache (un fichier ouvert, un autre code) */
    for (const { id } of index.entrees) if (!tenus[id] && liste.personnages.some((p) => p.id === id)) await rattacher(base, id, { code });
    tenus = await lireLesRattaches(base);
  }
  const dedans = (id) => estRattache(tenus, id, code);
  const recevable = (id) => dedans(id) || (role !== "dm" && !tenus[id]);
  const partis = [];
  const detacher = async (id) => { await rattacher(base, id, null); partis.push(id); };
  const issue = await synchroniser({
    base, lieu: lieuDeLaCampagne(code),
    appareil: { ...appareil,
      lister: async () => ({ ...liste, personnages: liste.personnages.filter((p) => dedans(p.id) && !aPart(p.id)) }),
      effacer: async (id) => { await detacher(id); return { ok: true }; } },
    loin: { ...loin, revisions: async () => ({ etat: "index", entrees: index.entrees.filter((e) => recevable(e.id)) }) }
  });
  if (issue.etat !== "fait") return issue;
  for (const f of issue.faits) if (f.ok && f.geste === "recevoir") await rattacher(base, f.id, { code });
  /* « effacé là-bas, changé ici » : la même réponse que sans changement — il se détache, son travail reste ici */
  for (const q of issue.questions) if (q.genre === "efface") await detacher(q.id);
  return { ...issue, faits: issue.faits.filter((f) => !partis.includes(f.id)), questions: issue.questions.filter((q) => q.genre !== "efface"), partis };
}

/* ══ LES FENÊTRES — des descriptions d'état que `paintPopup` (shell.mjs) sait peindre ══════════════ */

/** `Sign in` — le nom et le code, comme sur le site (lot 398). ⛔ Elle ne sait pas ce que `ouvrir` fait. */
export function popupRejoindre({ code = "", name = "", refus = null, ouvrir, annuler }) {
  return {
    titre: MOTS_DE_LA_CAMPAGNE.titre, role: refus ? "gendarme" : "aiguilleur", exigeUneReponse: true,
    champs: [{ id: "name", mot: MOTS_DE_LA_CAMPAGNE.nom, valeur: name }, { id: "code", mot: MOTS_DE_LA_CAMPAGNE.code, valeur: code, secret: true }],
    texte: refus ? enPhrase(refus) : MOTS_DE_LA_CAMPAGNE.aide,
    actions: [{ mot: "Cancel", defait: true, faire: annuler }, { mot: "Sign in", principale: true, faire: (valeurs) => ouvrir(valeurs) }]
  };
}
function enPhrase(mot) { return `${mot.charAt(0).toUpperCase()}${mot.slice(1)}${/[.!?]$/.test(mot) ? "" : "."}`; }

/** Le joueur vient d'entrer : ce qui l'attend, et le geste d'après. */
export function popupBienvenue({ titre, vue, name, enCours, faire }) {
  const plusTard = { mot: "Later", faire: () => faire("plus-tard") };
  if (vue.role === "dm") {
    return { titre, role: "aiguilleur", texte: "The campaign is open. A new character you save from here goes into it, under its own name.\nEvery sheet opens from My characters, on the site.",
      actions: [plusTard, { mot: "New character", faire: () => faire("nouveau") }] };
  }
  if (vue.fiche && !vue.fiche.auBuilder) {
    return { titre, role: "aiguilleur", texte: `${vue.fiche.nom} already plays here, on a sheet that was not made in this builder. It opens from My characters, on the site.`,
      actions: [{ mot: "OK", faire: () => faire("plus-tard") }] };
  }
  if (vue.fiche) {
    return { titre, role: "aiguilleur", texte: `${vue.fiche.nom} is in My characters. Every change you save goes back to the campaign.`,
      actions: [plusTard, { mot: "Open", faire: () => faire("ouvrir") }] };
  }
  return { titre, role: "aiguilleur",
    texte: enCours ? `${name} has no sheet yet. Bring the character you are working on, or start a new one?` : `${name} has no sheet yet. New character starts it; Save character, at the end, puts it in the campaign.`,
    actions: [plusTard, ...(enCours ? [{ mot: "Bring it", faire: () => faire("apporter") }] : []), { mot: "New character", faire: () => faire("nouveau") }] };
}

/** Un personnage d'avant, rouvert alors que le joueur n'a pas encore de fiche dans la campagne. */
export function popupApporter({ titre, nom, faire }) {
  return { titre, role: "aiguilleur", texte: `${nom} is not in this campaign, and you have no sheet there yet. Bring this one?`,
    actions: [{ mot: "Only open it", faire: () => faire("a-part") }, { mot: "Bring it", faire: () => faire("apporter") }] };
}

/** 👤 LOT 398 — le même, quand on est dans son compte. */
export function popupApporterAuCompte({ nom, faire }) {
  return { titre: "My characters", role: "aiguilleur", texte: `${nom} is only on this device. Save it in your account, to find it on every screen?`,
    actions: [{ mot: "Not now", faire: () => faire("a-part") }, { mot: "Never", faire: () => faire("hors-du-compte") }, { mot: "Save it", faire: () => faire("apporter") }] };
}

/** `Sign out` — un seul geste (lot 397) : rien ne s'efface, cet appareil oublie qui on est. */
export function popupQuitter({ titre, role, compte = false, quitter, annuler }) {
  return { titre: `Sign out of ${titre}?`, role: "aiguilleur", exigeUneReponse: true,
    texte: `This device forgets ${role === "dm" ? "the DM key" : "the code and your name"}. Nothing is deleted: every sheet stays in ${compte ? "your account" : "the campaign"}.`,
    actions: [{ mot: "Cancel", defait: true, faire: annuler }, { mot: "Sign out", defait: true, faire: quitter }] };
}

/** La ligne que la fenêtre `New character` ajoute quand on est dans une campagne — ou rien. */
export function motDuNouveau(campagne) {
  if (!campagne || campagne.etat !== "ouverte") return null;
  if (campagne.role === "dm") return `Saved in ${campagne.titre} too, under its own name.`;
  return campagne.libre ? `Saved in ${campagne.titre} too: this is ${nomPropre(campagne.name)}.`
    : `${campagne.fiche ? campagne.fiche.nom : nomPropre(campagne.name)} already plays in ${campagne.titre}: this one stays apart.`;
}

/** « maren » tapé à la hâte devient « Maren » ; un nom qui porte déjà une majuscule n'est pas touché. */
export const nomPropre = (nom) => (nom === nom.toLowerCase() ? nom.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : nom);

/* ══ L'ARRIVÉE DEPUIS LE SITE — `#open=<id>` ouvre ce personnage, `#new` ouvre `New character`,
   `#level=<id>[&class=<Class>]` le fait monter d'un niveau (lot 399), `#modify=<id>` l'ouvre pour le refaire (lot 406 :
   ⚖️ Eric, 28/12, *« Modify my character. Je peux refaire mon perso de A à Z »*) ; `#modify=<id>&spells` l'ouvre sur Class, là où
   un sort se change (lot 410 : `Manage spells`, sur la fiche) ═════
   ⛔ Un fragment, jamais une query : il ne part à aucun serveur. */
export function lireLArrivee(location) {
  const m = /^#(?:open=([^&]+)|(new)|level=([^&]+)(?:&class=([A-Z][a-z]+))?|modify=([^&]+?)(&spells)?)$/.exec((location && location.hash) || "");
  if (!m) return null;
  if (m[2]) return { geste: "nouveau" };
  try {
    if (m[5]) return { geste: "modifier", id: decodeURIComponent(m[5]), ...(m[6] ? { vers: "sorts" } : {}) };
    return m[3] ? { geste: "monter", id: decodeURIComponent(m[3]), classe: m[4] || null } : { geste: "ouvrir", id: decodeURIComponent(m[1]) };
  } catch (_) { return null; }
}
export function retirerLArrivee(location, history) {
  try { history.replaceState(null, "", location.pathname + location.search); } catch (_) { /* l'adresse garde son fragment */ }
}
