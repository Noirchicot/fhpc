/* ══ LE NOM D'UN JETON D'OBJET, TOUJOURS ENTIER ═══════════════════════════════
   Lot 440. ⚖️ Eric, 2027-01-02 : *« Je veux les noms entiers, quitte à réduire la taille des icônes elles aussi de 10% »*, et la
   veille *« tout en maintenant la taille des caractères »* (NORMES `equipement-nom-entier`).

   Le jeton a perdu 10 % et l'encre n'en perd pas : un nom long n'y tient plus par les seules lignes de la feuille. ⛔ On ne coupe
   que ce qui dépasserait (lot 442, plus bas), on ne rétrécit pas le caractère, et ⚖️ LE NOM NE QUITTE PAS SA PLACE — Eric, 02/01, 00:54 : *« Le texte reste toujours placé comme
   avant »*, *« elles ne doivent jamais toucher le bord sup ni le texte »* (NORMES `jeton-marques-dans-un-cercle`). Il commence sous la
   bande des marques, qu'il y en ait ou non. On essaie dans l'ordre, et on s'arrête au premier essai où toute l'encre tient dans le
   jeton et ses coins ronds sans toucher une marque :
     1. le nom à sa place, tel quel, puis ses lignes un peu plus serrées ;
     2. trois lignes : elles commencent juste sous les marques, 2 plus haut ;
     3. en dernier, les lettres un rien plus proches.
   🗄️ La version du matin centrait le nom ou montait les marques à cheval sur l'arête : il a vu les deux et n'en veut pas.

   ⭐ MODULE FEUILLE : Gear, Pack et Wares le lisent, la fiche le reprend tel quel. Il ne mesure que des nœuds EN PAGE : c'est la coquille
   qui l'appelle après avoir posé l'écran, comme `poserLesDalles`. ⛔ Il n'écrit aucun style en ligne (garde 7) : il pose des ATTRIBUTS, et
   `feuilleDuNom` est la feuille qui les lit. ⛔ Les autres jetons du builder (dons, sorts, recettes) ne sont pas concernés : *« Pour les choix
   inhérents à tout le reste du builder […] on attend déjà voir comment ça se goupille dans gear »*. */

/** les jetons d'objet posés sur les trois écrans, ceux du craft exceptés */
export const JETONS_NOMMES = ".gear-emplacement[data-occupe], .gear-collecteur[data-occupe], .sac-case[data-occupe], .wares-jeton:not(.x5-sort):not(.x5-jeton)";

const INTERLIGNES = [1, 0.94, 0.9, 0.87];
const SERRES = [0, 1, 2, 3];          /* × −0,03 em */

/* les essais, du dessin au plus serré : [interligne, serré, sous les marques] */
export const ESSAIS = Object.freeze([
  ...[[1, 0], [0.94, 0], [0.94, 1]].map(([l, s]) => [l, s, false]),
  ...[[0.94, 0], [0.94, 1], [0.9, 0], [0.9, 1], [0.87, 0], [0.87, 1], [0.9, 2], [0.87, 2], [0.87, 3]].map(([l, s]) => [l, s, true]),
]);

/** La feuille des attributs, une règle par valeur possible. Elle n'écrit que des propriétés personnelles : `shell.css` les lit avec leur
 *  repli, donc un jeton jamais mesuré (sans mise en page) garde la pose du dessin. */
export function feuilleDuNom() {
  const r = [];
  for (const l of INTERLIGNES) r.push(`[data-nom-ligne="${l}"]{--nom-ligne:${l}}`);
  for (const s of SERRES) if (s) r.push(`[data-nom-serre="${s}"]{--nom-serre:${-0.03 * s}em;--nom-cote:0px}`);
  r.push('[data-nom-haut="marques"]{--nom-haut:var(--objet-bande-serree)}');
  return r.join("\n");
}

const ATTRIBUTS = ["data-nom-ligne", "data-nom-serre", "data-nom-haut"];
const poser = (c, [ligne, serre, haut]) => {
  c.setAttribute("data-nom-ligne", String(ligne));
  if (serre) c.setAttribute("data-nom-serre", String(serre)); else c.removeAttribute("data-nom-serre");
  if (haut) c.setAttribute("data-nom-haut", "marques"); else c.removeAttribute("data-nom-haut");
};

/* L'ENCRE D'UNE LIGNE, en em autour de son milieu (Inter, mesuré) : une capitale monte et descend de 0,38, un jambage descend à 0,54.
   La boîte d'une ligne de texte vaut 1,21 em quel que soit l'interligne : c'est elle qui dit le corps PEINT, zoom et compensation compris. */
const BOITE_EM = 1.21, CAPITALE = 0.38, JAMBAGE = 0.54;

/** les lignes peintes d'un nom, ou `null` si un mot a été coupé en deux */
function lignesPeintes(nom, serre) {
  const plage = document.createRange();
  const out = [];
  let corps = 0;
  for (const noeud of textesDe(nom)) {
    let p = 0;
    for (const mot of noeud.data.split(/(?<=[\s-])/)) {
      const net = mot.trimEnd();
      if (net) {
        plage.setStart(noeud, p);
        plage.setEnd(noeud, p + net.length);
        const r = plage.getBoundingClientRect();
        const boites = plage.getClientRects();
        if (boites.length) corps = corps || boites[0].height / BOITE_EM;
        if (corps && r.height > corps * 1.8) return null;
        const y = (r.top + r.bottom) / 2;
        const d = out[out.length - 1];
        if (d && Math.abs(d.y - y) <= corps * 0.3) { d.g = Math.min(d.g, r.left); d.d = Math.max(d.d, r.right); d.t += net; }
        else out.push({ y, g: r.left, d: r.right, t: net });
      }
      p += mot.length;
    }
  }
  return corps ? { lignes: out.map((l) => ({ ...l, d: l.d + serre * 0.03 * corps, h: l.y - CAPITALE * corps,
    b: l.y + (/[gjpqyQ(),;]/.test(l.t) ? JAMBAGE : CAPITALE) * corps, pied: l.y + CAPITALE * corps })), corps } : null;
}
function* textesDe(n) {
  for (const e of n.childNodes) { if (e.nodeType === 3) yield e; else if (e.childNodes) yield* textesDe(e); }
}

/** ce qu'un jeton montre d'un nom trop long : trois lignes, la dernière finie par une ellipse */
export const LIGNES_MAX = 3;

/** tout le nom tient-il dans le jeton, coins ronds compris, sans toucher une marque allumée ? `coupe` : ses trois premières lignes seulement */
function tient(c, nom, essai, k, coupe = false) {
  const lu = lignesPeintes(nom, essai[1]);
  if (!lu) return false;
  if (coupe) lu.lignes = lu.lignes.slice(0, LIGNES_MAX);
  const b = c.getBoundingClientRect();
  const rayon = (parseFloat(getComputedStyle(c).borderTopLeftRadius) || 0) * k;
  const rentre = (d) => (d >= rayon ? 0 : rayon - Math.sqrt(Math.max(0, rayon * rayon - (rayon - d) * (rayon - d))));
  for (const l of lu.lignes) {
    const haut = l.h - b.top, bas = b.bottom - l.pied;
    if (haut < 2.6 * k || bas < 3.6 * k || b.bottom - l.b < 2.4 * k) return false;
    const cote = Math.max(rentre(haut), rentre(bas), 1.8 * k) + 0.04 * lu.corps;
    if (l.g < b.left + cote || l.d > b.right - cote) return false;
  }
  const air = 0.04 * lu.corps;
  for (const m of c.querySelectorAll('.jeton-marque[data-etat="oui"], .jeton-qte')) {
    const q = m.getBoundingClientRect();
    if (lu.lignes.some((l) => l.g < q.right + air && l.d > q.left - air && l.h < q.bottom + air && l.b > q.top)) return false;
  }
  return true;
}

/* ⭐ CE QU'UN NOM A TROUVÉ SE GARDE : un repeint refait tout l'écran à chaque geste, et Wares porte douze jetons par étagère. La clef est
   le nom, ses marques, et la taille à laquelle il est peint. */
const trouves = new Map();

/** le premier essai où le nom tient entier. Rien ne convient : à trois lignes ou moins, le plus serré, entier (un téléphone de 360, quelques noms
 *  sur 1 030) ; à quatre, on coupe — ⚖️ Eric, 02/01, 17:00 : *« Non pas d'exception pour les noms les plus longs, juste tu coupes pour pas que
 *  ça dépasse »*. La coupe prend l'essai le moins serré où ses trois lignes tiennent. */
function trouver(c, nom, k) {
  const entier = ESSAIS.find((essai) => { poser(c, essai); return tient(c, nom, essai, k); });
  if (entier) return { essai: entier, coupe: false };
  const dernier = ESSAIS[ESSAIS.length - 1], lu = lignesPeintes(nom, dernier[1]);
  if (!lu || lu.lignes.length <= LIGNES_MAX) return { essai: dernier, coupe: false };
  return { essai: ESSAIS.find((essai) => { poser(c, essai); return tient(c, nom, essai, k, true); }) || dernier, coupe: true };
}

function ajuster(c, k) {
  const nom = c.querySelector(".jeton-nom");
  if (!nom) return;
  const marques = [...c.querySelectorAll('.jeton-marque[data-etat="oui"]')].map((m) => m.dataset.marque).join("+");
  const qte = c.querySelector(".jeton-qte");
  const clef = `${nom.textContent}|${marques}|${qte ? qte.textContent : ""}|${c.classList.contains("gear-collecteur") ? "c" : ""}|${Math.round(k * 200)}`;
  c.setAttribute("data-nom", "entier");
  const su = trouves.get(clef) || trouver(c, nom, k);
  trouves.set(clef, su);
  c.setAttribute("data-nom", su.coupe ? "coupe" : "entier");
  poser(c, su.essai);
}

/* Une police qui arrive, une fenêtre ou un zoom qui change : la place n'est plus la même. Une seule écoute, posée au premier écran. */
let veille = false;
function veiller() {
  if (veille) return;
  veille = true;
  let prevu = false;
  const refaire = () => {
    if (prevu) return;
    prevu = true;
    requestAnimationFrame(() => { prevu = false; ajusterLesNoms(document); });
  };
  if (document.fonts) {
    const arrivee = () => { trouves.clear(); refaire(); };
    if (document.fonts.ready && document.fonts.status !== "loaded") document.fonts.ready.then(arrivee);
    if (typeof document.fonts.addEventListener === "function") document.fonts.addEventListener("loadingdone", arrivee);
  }
  addEventListener("resize", refaire);
  new MutationObserver(refaire).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-texte-suit-zoom"] });
}

/** Pose le nom de chaque jeton d'objet sous `racine` (le document par défaut). À appeler une fois l'écran EN PAGE ; muet sans moteur de
 *  mise en page (les tests), muet sur un nœud détaché. */
export function ajusterLesNoms(racine = document) {
  if (typeof document.createRange !== "function" || typeof getComputedStyle !== "function") return;
  let vus = 0;
  for (const c of racine.querySelectorAll(JETONS_NOMMES)) {
    if (c.classList.contains("glisse-fantome") || !c.isConnected) continue;
    const l = parseFloat(getComputedStyle(c).width), r = c.getBoundingClientRect();
    if (!(l > 0) || !(r.width > 0)) continue;
    ajuster(c, r.width / l);
    vus += 1;
  }
  /* le choix de la destination (`destinationDEnvoi`) : une ligne se centre dans la case, deux laissent sa ligne au mot « Destination » */
  for (const m of racine.querySelectorAll(".destination-choix")) {
    const l = parseFloat(getComputedStyle(m).lineHeight);
    if (l > 0 && m.isConnected) m.setAttribute("data-lignes", m.offsetHeight > l * 1.6 ? "2" : "1");
  }
  if (vus) veiller();
}

export const ATTRIBUTS_DU_NOM = Object.freeze(["data-nom", ...ATTRIBUTS]);
