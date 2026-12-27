/* ══ 🖼️ LES IMAGES D'AVANCE — lot 400 ═════════════════════════════════════════════════════════════════
   ⚖️ Eric, 27/12, mot pour mot : *« Profites en pour corriger les glitch du builder au passage […] Des flickr à certains
   endroits »*.

   ── CE QUE CE MODULE RÉPARE, MESURÉ (v947, sonde d'images au premier affichage) ─────────────────────
     · l'écran des classes arrivait avec ses DOUZE portraits vides, qui se remplissaient un à un ; celui des espèces pareil.
       ⭐ Ils se chargent donc une étape PLUS TÔT, quand la page n'a rien à faire ;
     · une fiche sans portrait redemandait le fichier absent à CHAQUE repeint : un cadre vide, une erreur, puis le dos de
       carte. ⭐ Une absence se retient : la fiche suivante part tout de suite du dos de carte.

   ⛔ Rien ici ne décide QUELLES images : l'appelant donne des adresses. ⛔ Et rien n'attend une image pour peindre. */

const gardees = new Map();   // adresse → l'image tenue : le navigateur garde prête celle dont un objet vit encore
const absentes = new Set();

/** Charge ces images en coulisse, une seule fois chacune, quand la page est au repos. Muet là où il n'y a pas d'images. */
export function prechauffer(adresses, fenetre = typeof window === "undefined" ? null : window) {
  if (!fenetre || typeof fenetre.Image !== "function") return;
  const neuves = adresses.filter((a) => !gardees.has(a));
  if (!neuves.length) return;
  for (const a of neuves) gardees.set(a, null);
  const charge = () => {
    for (const a of neuves) {
      const img = new fenetre.Image();
      img.decoding = "async";
      img.addEventListener("error", () => { retenirAbsente(a); });
      img.src = a;
      gardees.set(a, img);
    }
  };
  if (typeof fenetre.requestIdleCallback === "function") fenetre.requestIdleCallback(charge, { timeout: 2000 });
  else fenetre.setTimeout(charge, 400);
}

export const retenirAbsente = (adresse) => { absentes.add(adresse); };
export const estAbsente = (adresse) => absentes.has(adresse);
