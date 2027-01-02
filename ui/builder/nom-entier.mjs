/* ══ LE NOM D'UN JETON D'OBJET, TOUJOURS ENTIER ═══════════════════════════════
   Lot 440. ⚖️ Eric, 2027-01-02 : *« Je veux les noms entiers, quitte à réduire la taille des icônes elles aussi de 10% »*, et la
   veille *« tout en maintenant la taille des caractères »* (NORMES `equipement-nom-entier`).

   Le jeton a perdu 10 % et l'encre n'en perd pas : un nom long n'y tient plus par les seules lignes de la feuille. ⛔ On ne coupe pas,
   on ne rétrécit pas le caractère. On essaie dans l'ordre, et on s'arrête au premier essai où toute l'encre tient dans le jeton et
   ses coins ronds sans toucher une marque :
     1. le nom sous la bande des marques, tel quel, puis les lignes un peu plus serrées ;
     2. le nom centré, à côté des marques ;
     3. les marques à cheval sur l'arête du haut (`data-nom-marques="bord"`) ;
     4. en dernier, les lettres un rien plus proches.

   ⭐ MODULE FEUILLE : Gear, Pack et Wares le lisent, la fiche le reprend tel quel. Il ne mesure que des nœuds EN PAGE : c'est la coquille
   qui l'appelle après avoir posé l'écran, comme `poserLesDalles`. ⛔ Il n'écrit aucun style en ligne (garde 7) : il pose des ATTRIBUTS, et
   `feuilleDuNom` est la feuille qui les lit. ⛔ Les autres jetons du builder (dons, sorts, recettes) ne sont pas concernés : *« Pour les choix
   inhérents à tout le reste du builder […] on attend déjà voir comment ça se goupille dans gear »*. */

/** les jetons d'objet posés sur les trois écrans, ceux du craft exceptés */
export const JETONS_NOMMES = ".gear-emplacement[data-occupe], .gear-collecteur[data-occupe], .sac-case[data-occupe], .wares-jeton:not(.x5-sort):not(.x5-jeton)";

const INTERLIGNES = [1, 0.94, 0.9, 0.87];
const SERRES = [0, 1, 2, 3];          /* × −0,03 em */
const PAS_DU_HAUT = 0.5;              /* le haut du nom se règle au demi-blg */
const HAUTS = 64;

/* les essais, du plus proche du dessin au plus serré : [interligne, serré, centré, marques à cheval] */
const PROCHES = [[1, 0], [0.94, 0], [0.94, 1], [0.9, 0], [0.9, 1]];
const LOINTAINS = [[0.87, 0], [0.87, 1], [0.9, 2], [0.87, 2], [0.87, 3]];
export const ESSAIS = Object.freeze([
  ...PROCHES.slice(0, 3).map(([l, s]) => [l, s, false, false]),
  ...PROCHES.map(([l, s]) => [l, s, true, false]),
  ...PROCHES.map(([l, s]) => [l, s, true, true]),
  ...LOINTAINS.map(([l, s]) => [l, s, true, true]),
]);

const ESSAIS_SANS_MARQUE = Object.freeze([...PROCHES, ...LOINTAINS].map(([l, s]) => [l, s, true, false]));

/** La feuille des attributs, une règle par valeur possible. Elle n'écrit que des propriétés personnelles : `shell.css` les lit avec leur
 *  repli, donc un jeton jamais mesuré (sans mise en page) garde la pose du dessin. */
export function feuilleDuNom() {
  const r = [];
  for (const l of INTERLIGNES) r.push(`[data-nom-ligne="${l}"]{--nom-ligne:${l}}`);
  for (const s of SERRES) if (s) r.push(`[data-nom-serre="${s}"]{--nom-serre:${-0.03 * s}em;--nom-cote:0px}`);
  for (let h = 0; h <= HAUTS; h += 1) r.push(`[data-nom-haut="${h}"]{--nom-haut:${h * PAS_DU_HAUT}px}`);
  return r.join("\n");
}

const ATTRIBUTS = ["data-nom-ligne", "data-nom-serre", "data-nom-haut", "data-nom-marques"];
const poser = (c, [ligne, serre, , bord], haut) => {
  c.setAttribute("data-nom-ligne", String(ligne));
  if (serre) c.setAttribute("data-nom-serre", String(serre)); else c.removeAttribute("data-nom-serre");
  if (bord) c.setAttribute("data-nom-marques", "bord"); else c.removeAttribute("data-nom-marques");
  if (haut === null) c.removeAttribute("data-nom-haut"); else c.setAttribute("data-nom-haut", String(haut));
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

/** tout le nom tient-il dans le jeton, coins ronds compris, sans toucher une marque allumée ? */
function tient(c, nom, essai, k) {
  const lu = lignesPeintes(nom, essai[1]);
  if (!lu) return false;
  const b = c.getBoundingClientRect();
  const rayon = (parseFloat(getComputedStyle(c).borderTopLeftRadius) || 0) * k;
  const rentre = (d) => (d >= rayon ? 0 : rayon - Math.sqrt(Math.max(0, rayon * rayon - (rayon - d) * (rayon - d))));
  for (const l of lu.lignes) {
    const haut = l.h - b.top, bas = b.bottom - l.pied;
    if (haut < 2.6 * k || bas < 3.6 * k || b.bottom - l.b < 2.4 * k) return false;
    const cote = Math.max(rentre(haut), rentre(bas), 1.8 * k) + 0.04 * lu.corps;
    if (l.g < b.left + cote || l.d > b.right - cote) return false;
  }
  if (!essai[2]) return true;
  const air = 0.08 * lu.corps;
  for (const m of c.querySelectorAll('.jeton-marque[data-etat="oui"], .jeton-qte')) {
    const q = m.getBoundingClientRect();
    if (lu.lignes.some((l) => l.g < q.right + air && l.d > q.left - air && l.h < q.bottom + air && l.b > q.top)) return false;
  }
  return true;
}

/* ⭐ CE QU'UN NOM A TROUVÉ SE GARDE : un repeint refait tout l'écran à chaque geste, et Wares porte douze jetons par étagère. La clef est
   le nom, ses marques, et la taille à laquelle il est peint. */
const trouves = new Map();

const suiteDe = (de, a) => { const r = []; for (let h = de; de <= a ? h <= a : h >= a; h += de <= a ? 1 : -1) r.push(h); return r; };

function ajuster(c, k) {
  const nom = c.querySelector(".jeton-nom");
  if (!nom) return;
  const marques = [...c.querySelectorAll('.jeton-marque[data-etat="oui"]')].map((m) => m.dataset.marque).join("+");
  const qte = c.querySelector(".jeton-qte");
  /* ⭐ sans marque ni quantité, rien à éviter : le nom se centre dans tout le jeton (Wares entier, la plupart du sac) */
  const essais = marques || qte ? ESSAIS : ESSAIS_SANS_MARQUE;
  const clef = `${nom.textContent}|${marques}|${qte ? qte.textContent : ""}|${c.classList.contains("gear-collecteur") ? "c" : ""}|${Math.round(k * 200)}`;
  c.setAttribute("data-nom", "entier");
  const su = trouves.get(clef);
  if (su) { poser(c, su.essai, su.haut); return; }
  const interieur = c.clientHeight;
  let dernier = null;
  for (const essai of essais) {
    if (!essai[2]) {
      poser(c, essai, null);
      if (tient(c, nom, essai, k)) { trouves.set(clef, { essai, haut: null }); return; }
      continue;
    }
    poser(c, essai, 0);
    const libre = interieur - nom.offsetHeight;
    const milieu = Math.max(0, Math.round(libre / 2 / PAS_DU_HAUT));
    dernier = { essai, haut: Math.min(HAUTS, milieu) };
    /* du milieu vers le bas, puis vers le haut : la dernière ligne a besoin de plus d'air que la première */
    const fond = Math.min(HAUTS, Math.ceil((libre + 1.5) / PAS_DU_HAUT));
    for (const h of [...suiteDe(milieu, fond), ...suiteDe(milieu - 1, Math.max(0, milieu - 8))]) {
      poser(c, essai, h);
      if (tient(c, nom, essai, k)) { trouves.set(clef, { essai, haut: h }); return; }
    }
  }
  /* rien ne convient tout à fait (un téléphone de 360, quatre noms sur 1 030) : le plus serré, centré — ⛔ jamais coupé */
  if (dernier) { poser(c, dernier.essai, dernier.haut); trouves.set(clef, dernier); }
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
