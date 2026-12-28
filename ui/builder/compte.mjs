/* ══ 👤 LE COMPTE — le joueur (ou le MJ) connecté, et ses personnages sur le site — lot 398 ═════════════
   ⚖️ Eric, 27/12, mot pour mot : *« le DM décide du nom du joueur et du code perso »* · *« Chaque joueur a jusqu'à 10
   persos »* · *« Une campagne : a des joueurs et est compatible FH/SRD »* ; puis, devant la page de création du site :
   *« Le joueur peut choisir une campagne (dans ce cas livres et règles imposés) · Choisir les règles les livres et
   creee un perso hors campagne · Un fois cela validé on va dans le builder »* · *« Et connecte au builder »*.

   ── CE QUE CE MODULE PORTE, ET RIEN D'AUTRE ─────────────────────────────────────────────────────
     ① CE QUE LE SITE NOUS TEND — `fh-compte` (qui est connecté) et `fh-naissance` (ce qui a été choisi pour le
        personnage à naître). ⛔ Leur forme est un CONTRAT avec « My characters » (fh-phb, `carnet.js`).
     ② LA PORTE — le client HTTP du compte (fh-worker, `src/accounts.js`) : nom et code en EN-TÊTES, jamais dans une adresse.
     ③ L'ADAPTATEUR — le compte est un LIEU de l'organe (`magasin.mjs`), comme la campagne du lot 396 : il liste,
        remplace sur une révision, n'efface pas. La synchro est la MÊME (`synchroniserLaCampagne`), sous le code `@compte`.

   ⚖️ CE QUI LE DISTINGUE D'UNE CAMPAGNE : on y range TOUS les personnages qu'on y fait naître, chacun à SA place (une
   campagne, ou aucune) ; la place se choisit sur le site, le builder la lit et ne la change pas.
   ⛔ UNE FICHE RECOPIÉE (elle porte son dessin, `fiche`) N'EST PAS UN DOCUMENT DE BUILDER : on ne l'écrase pas et on ne la
   détache pas, on le dit. ⭐ Lot 399 : un niveau pris sur le site, lui, reste une ligne du document (`levels[n]…`) — un
   personnage né ici s'ouvre ici à tout niveau.
   ⚠️ LES TEXTES SONT DES BROUILLONS en anglais : c'est Eric qui arrête les mots que le joueur lit. */

import { canonicalText } from "../../src/doc/canonical.mjs?v=956";
import { appelerLeServeur, raisonDuServeur } from "./campagne.mjs?v=956";

export const ADRESSE_DU_COMPTE = "https://fh-builds.noirchicot.workers.dev/account";
/** Le code sous lequel les rattachements et la synchro rangent le compte : ⛔ aucun code de campagne ne porte de `@`. */
export const CODE_DU_COMPTE = "@compte";
/** Un personnage que le joueur a choisi de garder hors du compte : on ne lui repose pas la question. */
export const CODE_A_PART = "@a-part";

/* ══ ① CE QUE LE SITE TEND ════════════════════════════════════════════════════════════════════════ */
export const CLEF_COMPTE = "fh-compte";
export const CLEF_NAISSANCE = "fh-naissance";
const JOUR = 86400000;
const lireLaClef = (memoire, clef) => { try { return JSON.parse(memoire.getItem(clef)); } catch (_) { return null; } };
const oublierLaClef = (memoire, clef) => { try { memoire.removeItem(clef); } catch (_) { /* rien à oublier */ } };
const mot = (v) => (typeof v === "string" && v.trim() ? v : null);

/** @returns {{name:string, code:string, role:"player"|"dm"}|null} */
export function lireLeCompte(memoire) {
  const c = lireLaClef(memoire, CLEF_COMPTE);
  return c && mot(c.name) && mot(c.code) ? { name: c.name, code: c.code, role: c.role === "dm" ? "dm" : "player" } : null;
}
export function retenirLeCompte(memoire, { name, code, role }) {
  try { memoire.setItem(CLEF_COMPTE, JSON.stringify({ name, code, role })); } catch (_) { /* on redemandera */ }
}
export const oublierLeCompte = (memoire) => oublierLaClef(memoire, CLEF_COMPTE);

/** CE QUI A ÉTÉ CHOISI SUR LE SITE, LU UNE FOIS : la clé s'efface à la lecture, sinon le personnage d'après naîtrait là aussi.
 *  @returns {{campaign:string|null, title:string|null, rules:"fh"|"srd", books:{id:string,name:string}[], player:number|null}|null} */
export function prendreLaNaissance(memoire, maintenant = Date.now()) {
  const n = lireLaClef(memoire, CLEF_NAISSANCE);
  oublierLaClef(memoire, CLEF_NAISSANCE);
  if (!n || (n.rules !== "fh" && n.rules !== "srd") || !(maintenant - n.at < JOUR)) return null;
  const campaign = mot(n.campaign);
  return { campaign, title: campaign ? mot(n.title) || campaign : null, rules: n.rules,
    books: (Array.isArray(n.books) ? n.books : []).filter((b) => b && mot(b.id) && mot(b.name)).map(({ id, name }) => ({ id, name })),
    player: Number.isSafeInteger(n.player) ? n.player : null };
}

/* ══ ② LA PORTE ══════════════════════════════════════════════════════════════════════════════════ */

/** @param {{http:Function, qui:{name:string, code:string}, adresse?:string}} p — la même réponse que `porteDeLaCampagne` */
export function porteDuCompte({ http, qui, adresse = ADRESSE_DU_COMPTE }) {
  /* un en-tête ne porte que de l'ASCII : un code mal tapé doit être REFUSÉ par le serveur, pas faire jeter `fetch` */
  const headers = { "X-FH-Player": encodeURIComponent(qui.name), Authorization: `Bearer ${qui.code.replace(/[^ -~]/g, "?")}` };
  return (methode, chemin, corps, options) => appelerLeServeur({ http, adresse, headers }, methode, chemin, corps, options);
}

/** Ce que le compte tient, réduit à ce que le builder en lit. */
function vueDuCompte(corps) {
  const campagnes = (Array.isArray(corps.campaigns) ? corps.campaigns : []).map((c) => ({ code: c.code, title: c.title, rules: c.rules === "srd" ? "srd" : "fh", books: c.books || [] }));
  const nomme = new Map([...campagnes.flatMap((c) => c.books), ...(corps.available || [])].map((b) => [b.id, b]));
  const livre = ({ id, name, version }) => ({ id, name: name || id, version: version || null });
  const fiches = (Array.isArray(corps.sheets) ? corps.sheets : []).filter((s) => !s.deletedAt).map((s) => {
    const c = campagnes.find((x) => x.code === s.campaign);
    return { id: s.doc, numero: s.id, nom: s.name, revision: String(s.buildRevision), auBuilder: !s.copied,
      place: { campaign: c ? c.code : null, title: c ? c.title : null, rules: c ? c.rules : null,
        books: c ? c.books.map(livre) : (s.books || []).map((id) => livre(nomme.get(id) || { id })) } };
  });
  return { role: corps.role === "dm" ? "dm" : "player", name: corps.name, max: corps.max, campagnes, fiches, livres: [...nomme.values()].map(livre) };
}

/** 🚪 ENTRER — le nom et le code du joueur ; le nom du MJ et sa clé.
 *  @returns {Promise<{etat:"ouvert", role:string, name:string, campagnes:object[], fiches:object[]}
 *   | {etat:"refus", raison:string, horsLigne:boolean, inconnu:boolean, absent:boolean}>}
 *   `inconnu` : ce nom et ce code ne vont pas ensemble · `absent` : un serveur d'avant les comptes */
export async function ouvrirLeCompte({ http, qui, adresse }) {
  const r = await porteDuCompte({ http, qui, adresse })("GET");
  if (r.status !== 200 || !Array.isArray(r.corps.sheets)) return { etat: "refus", raison: raisonDuServeur(r), horsLigne: r.status === 0, inconnu: r.status === 401, absent: r.status === 404 };
  return { etat: "ouvert", ...vueDuCompte(r.corps) };
}

/* ══ ③ L'ADAPTATEUR ══════════════════════════════════════════════════════════════════════════════ */

export const MOT_D_UNE_FICHE_RECOPIEE = "it was copied from a finished sheet, so its creation cannot be redone here; its levels can";

/** @param {{http:Function, qui:object, placeDe:(id:string)=>Promise<object|null>, suivre?:(vue:object)=>void, adresse?:string}} p
 *   `placeDe` : où naît un personnage que le compte ne connaît pas · `suivre` : ce que le compte vient de répondre */
export function adaptateurDuCompte({ http, qui, placeDe, suivre = () => {}, adresse }) {
  const porte = porteDuCompte({ http, qui, adresse });
  const exiger = (r) => { if (r.status !== 200 && r.status !== 201) throw new Error(raisonDuServeur(r)); return r.corps; };
  const voir = async () => { const vue = vueDuCompte(exiger(await porte("GET"))); suivre(vue); return vue; };
  const trouver = async (id) => (await voir()).fiches.find((f) => f.id === id) || null;
  return {
    capacites: { liste: true, ecrase: true, efface: false, sansGeste: true, possede: false, rencontre: true,
      lieu: "your account", ailleurs: "in your account" },
    async index() { return (await voir()).fiches.filter((f) => f.auBuilder).map(({ id, revision }) => ({ id, revision })); },
    async lire(id) {
      const f = await trouver(id);
      if (!f || !f.auBuilder) return null;
      const r = await porte("GET", `/sheets/${f.numero}`);
      if (r.status === 404) return null;
      const { sheet } = exiger(r);
      return { texte: canonicalText(sheet.build), revision: String(sheet.buildRevision) };
    },
    async ecrire(id, texte, revision, document, { urgent } = {}) {
      const f = await trouver(id);
      if (f && !f.auBuilder) return { ok: false, raison: MOT_D_UNE_FICHE_RECOPIEE };
      if (revision === null) {
        if (f) return { ok: false, conflit: true, revision: f.revision };
        const p = (await placeDe(id)) || {};
        const r = await porte("POST", "/sheets", { document, campaign: p.campaign || null,
          ...(p.campaign ? {} : { books: (p.books || []).map((b) => b.id) }), ...(p.player ? { player: p.player } : {}) }, { urgent });
        if (r.status !== 201) return { ok: false, raison: raisonDuServeur(r) };
        const vue = vueDuCompte(r.corps), ne = vue.fiches.find((x) => x.id === id);
        suivre(vue);
        return { ok: true, revision: ne ? ne.revision : "1" };
      }
      if (!f) return { ok: false, conflit: true, revision: null };
      const r = await porte("PUT", `/sheets/${f.numero}/build`, { document, revision: Number(revision) }, { urgent });
      if (r.status === 200) return { ok: true, revision: String(r.corps.buildRevision) };
      if (r.status === 404) return { ok: false, conflit: true, revision: null };
      if (r.status === 409 && "current" in r.corps) {
        return { ok: false, conflit: true, revision: r.corps.current ? String(r.corps.current.buildRevision) : null };
      }
      return { ok: false, raison: raisonDuServeur(r) };
    }
  };
}

/** Ce que la fenêtre `New character` du builder ajoute quand on est connecté. */
export const motDuNouveauAuCompte = (role) => (role === "dm" ? "Saved in your table too, in no campaign. " : "Saved in your account too, on its own. ")
  + "To start in a campaign, use New character on the My characters page.";
