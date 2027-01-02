/* ══ QUI PORTE CE CONTENEUR — LE POPUP ════════════════════════════════════════
   Lot 440. ⚖️ Eric, 2027-01-01 : *« J'avais demandé plus tôt de pouvoir décider qui porte, le party inventory »*, et *« Les party bags
   auront leur propre poids et qui le porte ; Idem pour les External Storage »* (NORMES `equipement-porteur-du-conteneur`). Son dessin :
   un portrait et un nom par personnage, celui qui porte cerclé, puis « Other, fill in, weight not counted ».

   ⭐ MODULE FEUILLE : il PEINT ce qu'on lui donne et rend un choix. ⛔ Il ne sait ni ce que pèse un conteneur, ni où le choix s'écrit : le
   builder le range au document, la fiche peut le demander au serveur. */

function el(balise, classe, texte) {
  const n = document.createElement(balise);
  if (classe) n.className = classe;
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/** la longueur d'un porteur écrit à la main — celle que l'en-tête montre entière */
export const PORTEUR_MAX = 18;

/** @param {object} o
 *   `titre` — la question ; `note` — une phrase sous les choix, facultative ;
 *   `gens` — [{ valeur, nom, image, sous, choisi }], dans l'ordre à montrer ; sans `image`, le portrait est l'initiale du nom ;
 *   `autre` — `null`, ou { valeur, sous } : le porteur écrit à la main ;
 *   `surChoix(valeur)` · `surFermer()`. */
export function popupDuPorteur({ titre = "Who carries it?", note = "", gens = [], autre = null, surChoix = null, surFermer = null } = {}) {
  const voile = el("div", "gear-voile sac-porteurs-voile");
  voile.dataset.organe = "porteurs-voile";
  const choisir = (v) => { if (surChoix) surChoix(v); };
  const fermer = () => { if (surFermer) surFermer(); };
  const p = el("div", "sac-porteurs");
  p.setAttribute("role", "dialog");
  p.setAttribute("aria-label", titre);
  p.append(el("h3", "gear-bourse-titre sac-porteurs-titre", titre));

  const grille = el("div", "sac-porteurs-grille");
  for (const g of gens) {
    const b = el("button", "sac-porteurs-qui");
    b.type = "button";
    b.dataset.valeur = g.valeur;
    b.setAttribute("aria-pressed", g.choisi ? "true" : "false");
    if (g.image) {
      const i = el("img", "sac-porteurs-portrait");
      i.src = g.image; i.alt = "";
      b.append(i);
    } else if (!g.sansPortrait) {
      const i = el("span", "sac-porteurs-portrait", String(g.nom).trim().slice(0, 1).toUpperCase());
      i.setAttribute("aria-hidden", "true");
      b.append(i);
    }
    b.append(el("span", "sac-porteurs-nom", g.nom));
    if (g.sous) b.append(el("span", "sac-porteurs-sous", g.sous));
    b.addEventListener("click", () => choisir(g.valeur));
    grille.append(b);
  }
  let champ = null;
  const ecrit = () => (champ ? String(champ.value || "").trim().slice(0, PORTEUR_MAX) : "");
  const ecrire = () => { const v = ecrit(); if (v && v !== (autre.valeur || "")) choisir(v); else fermer(); };
  if (autre) {
    const a = el("label", "sac-porteurs-qui sac-porteurs-autre");
    a.dataset.choisi = autre.valeur ? "oui" : "non";
    a.append(el("span", "sac-porteurs-nom", "Other"));
    champ = el("input", "sac-porteurs-champ");
    champ.type = "text";
    champ.maxLength = PORTEUR_MAX;
    champ.value = autre.valeur || "";
    champ.placeholder = "Mule, cart…";
    champ.setAttribute("aria-label", "Other carrier");
    champ.addEventListener("keydown", (ev) => { if (ev && ev.key === "Enter") { ev.preventDefault(); ecrire(); } });
    a.append(champ);
    if (autre.sous) a.append(el("span", "sac-porteurs-sous", autre.sous));
    grille.append(a);
  }
  p.append(grille);
  if (note) p.append(el("p", "sac-porteurs-note", note));
  const pied = el("div", "sac-porteurs-pied");
  const fini = el("button", "gear-porte", "Done");
  fini.type = "button";
  fini.dataset.porte = "done";
  fini.addEventListener("click", () => (champ ? ecrire() : fermer()));
  pied.append(fini);
  p.append(pied);
  /* ⭐ comme la bourse : taper à côté ferme, et un nom déjà écrit n'est pas perdu */
  voile.addEventListener("click", (e) => { if (!e || e.target === voile) { if (champ) ecrire(); else fermer(); } });
  voile.append(p);
  return voile;
}
