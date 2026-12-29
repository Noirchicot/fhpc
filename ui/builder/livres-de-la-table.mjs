/* ══ 📚 LES LIVRES DE LA TABLE — ceux que le MJ ouvre, proposés dans les étapes du builder — lot 408 ═════════════
   ⚖️ Eric, 28/12, mot pour mot : *« Les feats des livres n'apparaissent pas dans le builder »* ; et la loi d'où ils
   viennent (27/12) : *« Les livres c'est moi qui décide lesquels sont associés à la campagne. Mes joueur en profitent. »*

   📏 LE DÉFAUT : à la création, le builder ne montait que ce que le site public sert (le SRD, Fate's Hand). Un livre ouvert
   par le MJ n'arrivait qu'aux montées de niveau, par la fiche du site ; le Menu l'écrivait dans `Books`, et aucune étape
   ne le proposait.

   ⚖️ CE QUE LE JOUEUR REÇOIT — la règle des livres, réglée avec Eric le 27/12 : il voit des NOMS (et de quoi choisir : la
   catégorie d'un don, le niveau et les classes d'un sort), il en ouvre UN, il reçoit CETTE ligne, dans nos mots. ⛔ Jamais
   le livre entier, ni la suite de ses effets : le serveur ne donne qu'une ligne à la fois (fh-worker, `readBook`).

   ── CE QUE CE MODULE PORTE, ET RIEN D'AUTRE ─────────────────────────────────────────────────────
     ① LA COUCHE — les noms d'un livre, ceux qu'un personnage de niveau 1 peut choisir, en octets `fh-layer/1`. ⭐ Déterministe :
        la même version du livre rend les mêmes octets partout, donc la même empreinte dans le document, chez le joueur et
        chez le MJ. Un record dont la ligne n'est pas là le dit : `data.ligne` porte le livre à qui la demander.
     ② LES LIGNES — celles qu'il a ouvertes ou prises. ⭐ Elles complètent le record À LA LECTURE (`avecLesLignes`), sans
        toucher à la couche : son empreinte ne bouge pas parce qu'un joueur a lu quelque chose.
     ③ LE RAYON — le tout gardé sur l'appareil, à côté des livres du joueur : monté au démarrage sans attendre le réseau, et
        redemandé seulement quand le MJ a une version plus neuve.
     ④ CE QUI CHANGE — quelles couches allumer, éteindre, oublier, pour LE personnage ouvert (pur).

   ⛔ UN LIVRE DE LA TABLE N'EST NI UN LIVRE DU JOUEUR NI UN CATALOG : pas d'interrupteur, pas de poubelle ; c'est la
   campagne (ou la page de création du site) qui décide. Son id porte un POINT (`table.phb-2024`) : la forme d'un catalog
   et celle d'un fichier de livre (`ID_DE_LIVRE`) l'interdisent, aucun des deux ne peut donc prendre sa place. */

import { canonicalText } from "../../src/doc/canonical.mjs?v=958";
import { readLayer } from "../../src/layers/document.mjs?v=958";
import { RAYON_LIVRES } from "./magasin.mjs?v=958";
import { coucheDuLivre, estUnLivreDeLaTable } from "./interrupteurs.mjs?v=958";

/* ══ ① LA COUCHE ══════════════════════════════════════════════════════════════════════════ */

/** Ce qu'un personnage choisit à sa naissance ; le reste du livre se prend en montant de niveau, sur la fiche. */
const A_LA_CREATION = {
  species: () => true,
  background: () => true,
  feat: (l) => ["origin", "dragonmark", "fighting-style"].includes(l.category),
  spell: (l) => l.level <= 1
};
const ATTRIBUTION = { license: "all-rights-reserved", text: "Names and short notes in our own words, opened to this table by its DM. No text of the book." };
const enCouche = (id, version, nom, records) => new TextEncoder().encode(canonicalText({ schema: "fh-layer/1", id, version, name: nom, lang: "en", flags: [], attribution: ATTRIBUTION, records }));

/** @param {{id:string, name:string, version:string|null, lines:object[]}} livre  `lines` : la réponse du serveur, des noms
 *  @returns {Uint8Array|null} les octets de la couche ; `null` : ce livre n'a rien pour un personnage de niveau 1 */
export function octetsDuLivre({ id, name, version, lines }) {
  const records = {};
  for (const l of [...lines].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (!Object.hasOwn(A_LA_CREATION, l.kind) || !A_LA_CREATION[l.kind](l)) continue;
    const data = { name: l.name, ligne: id };
    for (const champ of ["category", "prerequisite", "level", "class_keys"]) if (l[champ] !== undefined) data[champ] = l[champ];
    if (l.kind === "spell") Object.assign(data, { classes: l.class_keys || [], cantrip: l.level === 0 });
    (records[l.kind] = records[l.kind] || {})[l.id] = { name: l.name, data };
  }
  return Object.keys(records).length === 0 ? null : enCouche(coucheDuLivre(id), version || "0", name || id, records);
}

/* ══ ② LES LIGNES ═════════════════════════════════════════════════════════════════════════ */

/** LA MÊME LECTURE, chaque record de la table complété par sa ligne quand on l'a.
 *  🔴 LOT 411 — ET SON NOM COURT (`slug`), que la couche ne porte pas : sans lui, la dérivation écartait tout sort d'un livre
 *  pris à la création (`underived.spell-record-invalid`), et la fiche ne le montrait pas. ⛔ Posé à la lecture, pas dans la
 *  couche : la même version d'un livre doit rendre les mêmes octets chez tous, appareils d'avant ce lot compris.
 *  ⛔ À Fate's Hand, un arrière-plan de livre n'existe pas : l'Inheritance est LIVRÉE, et elle ne l'est que seule de son genre
 *  (`resolvedRef`, lot 43) ; la couche FH éteint ceux du SRD pour la même raison. Au SRD, ils se proposent.
 *  @param {{query:Function, flags:Function}} verbs  @param {Map<string, object>} lignes id → `data` */
export function avecLesLignes({ query, flags }, lignes) {
  const faites = new WeakMap(), absente = (vue) => vue && vue.record.data && vue.record.data.ligne && vue.kind === "background" && flags().includes("fh.inheritance");
  const complete = (vue) => {
    if (!vue || !vue.record.data || !vue.record.data.ligne) return vue;
    const ligne = lignes.get(vue.id), tenue = faites.get(vue);
    if (tenue && tenue.ligne === ligne) return tenue.vue;
    const faite = Object.freeze({ ...vue, record: Object.freeze({ ...vue.record, slug: vue.record.slug || vue.id.split(":").pop(), data: ligne || vue.record.data }) });
    faites.set(vue, { ligne, vue: faite });
    return faite;
  };
  return (demande) => {
    const rendu = query(demande);
    return Array.isArray(rendu) ? Object.freeze(rendu.filter((v) => !absente(v)).map(complete)) : absente(rendu) ? null : complete(rendu);
  };
}

/** Les lignes que ce personnage a PRISES et que l'appareil n'a pas encore — avec le don que son arrière-plan lui impose.
 *  @returns {{id:string, livre:string}[]} */
export function lignesAPrendre(document, query) {
  const refs = ((document && document.build && document.build.choices) || []).map((c) => c && c.ref).filter((r) => r && typeof r.id === "string");
  const dataDe = ({ kind, id }) => { const v = query({ kind, id }); return (v && v.record.data) || {}; };
  for (const r of refs.filter((x) => x.kind === "background")) if (typeof dataDe(r).feat_id === "string") refs.push({ kind: "feat", id: dataDe(r).feat_id });
  return refs.map((r) => ({ id: r.id, livre: dataDe(r).ligne })).filter((l) => l.livre);
}

/** ✉️ UNE ligne, et elle entre au rayon. @returns {Promise<object|null>} son `data` ; `null` : pas de réponse, ou plus ouverte */
export async function demanderUneLigne({ base, porte, livre, id }) {
  const r = await porte("GET", `/books/${encodeURIComponent(livre)}/${encodeURIComponent(id)}`);
  if (r.status !== 200 || !r.corps || r.corps.id !== id) return null;
  const { kind, name, data } = r.corps;
  try { readLayer(enCouche(coucheDuLivre(livre), "0", name, { [kind]: { [id]: { name, data } } }), id); } catch (_) { return null; }
  await base.echanger(RAYON_LIVRES, coucheDuLivre(livre), (v) => (v ? { ...v, lignes: { ...v.lignes, [id]: data } } : undefined));
  return data;
}

/* ══ ③ LE RAYON ═══════════════════════════════════════════════════════════════════════════ */

/** Ce que l'appareil garde ; `prefixes` rend son nom à un choix qui ne se résout plus (`frhof:…`).
 *  @returns {Promise<{id:string, nom:string, version:string|null, prefixes:string[], octets:Uint8Array|null, lignes:object}[]>} */
export async function lireLesLivresDeLaTable(base) {
  return (await base.tout(RAYON_LIVRES)).filter(({ clef, valeur }) => estUnLivreDeLaTable(clef) && valeur)
    .map(({ clef, valeur }) => ({ ...valeur, id: clef })).sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** ✉️ DEMANDER LES NOMS QUI MANQUENT : un livre déjà là dans la version du MJ ne se redemande pas.
 *  ⛔ Un livre que le serveur ne donne pas (fermé entre-temps, ou un serveur d'avant ce lot) n'est pas une panne ; un réseau
 *  muet non plus : on garde ce qu'on a, et on redemandera. Une couche que le moteur refuserait n'entre pas au rayon.
 *  @param {{base:object, porte:Function, livres:{id:string, name:string, version?:string|null}[], ici:{id:string, version:string|null}[]}} p
 *  @returns {Promise<string[]>} les ids des couches reçues */
export async function demanderLesLivres({ base, porte, livres, ici }) {
  const recus = [];
  for (const livre of livres) {
    const id = coucheDuLivre(livre.id), tenu = ici.find((l) => l.id === id), version = livre.version || null;
    if (tenu && (!version || tenu.version === version)) continue;
    const r = await porte("GET", `/books/${encodeURIComponent(livre.id)}`);
    if (r.status !== 200 || !r.corps || !Array.isArray(r.corps.lines)) continue;
    const nom = r.corps.name || livre.name, octets = octetsDuLivre({ id: livre.id, name: nom, version, lines: r.corps.lines });
    if (octets) try { readLayer(octets, id); } catch (_) { continue; }
    await base.ecrire(RAYON_LIVRES, id, { nom, version, prefixes: [...new Set(r.corps.lines.map((l) => l.id.split(":")[0]))], octets, lignes: {} });
    recus.push(id);
  }
  return recus;
}

/* ══ ④ CE QUI CHANGE ══════════════════════════════════════════════════════════════════════ */

/** Les livres d'un personnage que le compte ne connaît pas encore : ceux de sa campagne AUJOURD'HUI ; hors campagne, ceux
 *  qu'il a choisis, tant que le MJ les lui ouvre.
 *  @param {{campagnes:object[], livres:object[]}} compte @param {{campaign:string|null, books:object[]}} naissance */
export function livresDUneNaissance(compte, naissance) {
  const campagne = naissance.campaign && compte.campagnes.find((x) => x.code === naissance.campaign);
  if (campagne) return campagne.books;
  return (naissance.books || []).filter((b) => compte.livres.some((l) => l.id === b.id));
}

/** POUR CE PERSONNAGE — ce qui s'allume, ce qui s'éteint, et ce qu'il cesse de déclarer.
 *  ⭐ `oublies` : un livre qu'il déclare, que la table n'ouvre plus, et que cet appareil n'a pas ; ⛔ un livre OUVERT mais pas
 *  encore arrivé ici (hors ligne) reste déclaré : rien ne se perd (`garderLesLivresAbsents`).
 *  @param {{pile:object[], declares:string[], livres:{id:string}[]}} p  `livres` : ceux que sa place lui ouvre */
export function accordDesLivres({ pile, declares, livres }) {
  const voulus = new Set(livres.map((l) => coucheDuLivre(l.id)));
  const montes = pile.filter((c) => estUnLivreDeLaTable(c.id));
  return {
    allumer: montes.filter((c) => !c.enabled && voulus.has(c.id)).map((c) => c.id),
    eteindre: montes.filter((c) => c.enabled && !voulus.has(c.id)).map((c) => c.id),
    oublies: declares.filter((id) => estUnLivreDeLaTable(id) && !voulus.has(id) && !montes.some((c) => c.id === id))
  };
}
