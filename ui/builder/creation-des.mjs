/* ══ 🎲 LOT 425 — L'ÉCRAN DES DÉS DU BUILDER, OUVERT DEPUIS LE MANAGE ══════════════════════════════════════════
   ⚖️ Eric, 31/12 : *« Serait bien de pouvoir retirer les dés si besoin : interface builder parfaite pour le refaire »*.
   La fiche découvre le cadre de `creation-pont.html` ; ce module y monte l'étape Abilities TELLE QUELLE
   (`renderAbilitiesStep` : les quatre méthodes, le plateau, le podium, les collecteurs, le bilan), et rend un seul geste.

   ⛔ RIEN N'EST REDESSINÉ. L'écran, les dés, la feuille et l'échelle sont ceux du builder ; ce qui vit ici est ce que la
      COQUILLE fait autour d'eux : tenir le lot (hors document), poser une valeur, passer d'une page à l'autre, produire la
      sortie que l'écran DÉCLARE (`data-sortie-*`). Voir `applyDecisionAction` et `renderSortieEtape` (shell.mjs).
   ⛔ POURQUOI PAS LA COQUILLE ELLE-MÊME : elle range le personnage en cours dans la mémoire de l'appareil à chaque repeint.
      Ouvrir les dés depuis le Manage écraserait donc le personnage que le joueur est en train de créer au builder.
   ⛔ IL N'ÉCRIT NULLE PART. Le document qu'il fait bouger est une copie de travail, pour que les scores finaux se lisent
      pendant qu'on pose ; seul le geste `caracs` en sort, et la fiche le renvoie au pont comme les autres. */
import { renderAbilitiesStep, abilitiesValidate, lotSansDes, emptyAbilityAssign, lotRattrape, currentAbilityValue, CHEMIN_TRAIT_TARDIF } from "./abilities-step.mjs?v=972";
import { ABILITY_KEYS } from "../../src/build/index.mjs?v=972";
import { swapContent } from "./socle.mjs?v=972";
import { mountPopup } from "./popup.mjs?v=972";
import { appliquerEchelle, poserSondeTexte } from "./echelle.mjs?v=972";
import { versionQuery } from "./version.mjs?v=972";
import { chargerRegistre, collectionServie, appliquerCollection, fondVoulu } from "./fonds.mjs?v=972";

/** L'état d'un écran qui s'ouvre : aucune méthode, aucun dé. Le trait Late Bloomer d'avant s'efface de la copie : il dit ce
 *  que les ANCIENS dés ont fait, et ceux-ci n'ont pas encore roulé. */
export function etatDesDes(document, { ote = (d) => d } = {}) {
  return { document: ote(document, CHEMIN_TRAIT_TARDIF), methode: null, palier: 1, bilan: false, lot: null, revele: 0, popup: null };
}

/** UN GESTE DE L'ÉCRAN — la moitié « Abilities » d'`applyDecisionAction`, sans la coquille. Rend l'état d'après ; le même
 *  objet quand rien ne bouge. `poser(document, chemin, valeur)` : le `set` du moteur suivi de sa dérivation. */
export function gesteDesDes(etat, action, poser) {
  const { lot } = etat;
  switch (action.kind) {
    case "abilityMethod":
      /* rouvrir la même page retrouve ses dés ; seul un CHANGEMENT de méthode jette le lot */
      return { ...etat, palier: 2, bilan: false, ...(etat.methode === action.value ? {} : { methode: action.value, lot: lotSansDes(action.value), revele: 0 }) };
    case "abilityFreeDirect": {
      const creneau = ABILITY_KEYS.indexOf(action.key);
      if (!lot || creneau < 0) return etat;
      return { ...etat, document: poser(etat.document, `abilities.${action.key}`, action.value),
        lot: { ...lot, rolls: lot.rolls.map((r) => (r.index === creneau ? { ...r, total: action.value } : r)), assign: { ...(lot.assign || {}), [action.key]: creneau } } };
    }
    case "abilityLot": return { ...etat, lot: { ...action.lot, assign: emptyAbilityAssign() } };
    case "abilityRevele": return { ...etat, revele: action.valeur };
    case "abilityClear": return { ...etat, lot: null, revele: 0, bilan: false };
    case "abilityBilanCancel": return { ...etat, bilan: false, palier: 1 };
    case "abilityPodium": {
      if (!lot || !Array.isArray(lot.rolls)) return etat;
      const gardes = lot.rolls.filter((r) => r.kept !== false).map((r) => r.index);
      const podium = Array.isArray(lot.podium) && lot.podium.length === gardes.length ? [...lot.podium] : gardes;
      const a = podium.indexOf(action.rollIndex), b = podium.indexOf(action.slotOf);
      if (a < 0 || b < 0) return etat;
      [podium[a], podium[b]] = [podium[b], podium[a]];
      const assign = { ...(lot.assign || {}) };
      if (action.key) delete assign[action.key];
      return { ...etat, lot: { ...lot, podium, assign } };
    }
    case "unassignAbilityRoll": {
      if (!lot || !lot.assign || !(action.key in lot.assign)) return etat;
      const assign = { ...lot.assign };
      delete assign[action.key];
      return { ...etat, lot: { ...lot, assign } };
    }
    case "assignAbilityRoll": {
      if (!lot) return etat;
      /* un dé déjà tenu par une autre caractéristique : les deux ÉCHANGENT */
      const tenus = lot.assign || {}, avant = tenus[action.key] ?? null;
      const autre = Object.keys(tenus).find((k) => k !== action.key && tenus[k] === action.rollIndex);
      let document = poser(etat.document, `abilities.${action.key}`, action.value);
      const rendu = autre && avant !== null ? lot.rolls.find((r) => r.index === avant) : null;
      if (rendu) document = poser(document, `abilities.${autre}`, rendu.total);
      return { ...etat, document, lot: { ...lot, assign: { ...tenus, [action.key]: action.rollIndex, ...(autre ? { [autre]: avant } : {}) } } };
    }
    case "popup": return { ...etat, popup: action.texte ? { titre: action.titre || null, texte: action.texte } : null };
    default: return etat;
  }
}

/** Les six posés d'une page de méthode, puis le bilan : ce que le bouton de droite fait. `{etat}` ou `{geste}`. */
export function avanceDesDes(etat) {
  const porte = abilitiesValidate({ document: etat.document, method: etat.methode, rollBatch: etat.lot, bilan: etat.bilan });
  if (!porte.ready) return { etat };
  if (!etat.bilan) return { etat: { ...etat, bilan: true, palier: 1 } };
  return { geste: { quoi: "caracs", methode: etat.methode, valeurs: Object.fromEntries(ABILITY_KEYS.map((k) => [k, currentAbilityValue(etat.document, k)])), tardif: lotRattrape(etat.lot) } };
}

const el = (balise, classe, enfants = []) => { const n = document.createElement(balise); if (classe) n.className = classe; n.append(...enfants); return n; };
const mot = (t) => document.createTextNode(t);
const bouton = (libelle, classe, faire) => { const b = el("button", `sortie-bouton ${classe}`, [mot(libelle)]); b.type = "button"; b.addEventListener("click", faire); return b; };

/** Le retour, armé quand il y a quelque chose à abandonner : la seule fabrique de `Cancel` de ce module. */
const leRetour = (libelle, arme, faire) => { const b = bouton(libelle, "sortie-annule", faire); b.dataset.arme = String(arme); return b; };

/** Les feuilles du builder, lues dans SA page : `index.html` reste le seul à dire lesquelles, dans quel ordre, à quelle version. */
let feuilles = null;
function habiller() {
  if (!feuilles) feuilles = (async () => {
    const page = new DOMParser().parseFromString(await (await fetch(`./index.html${versionQuery(import.meta.url)}`)).text(), "text/html");
    await Promise.all([...page.querySelectorAll('link[rel="stylesheet"]')].map((l) => new Promise((ok, non) => {
      const lien = document.createElement("link");
      lien.rel = "stylesheet"; lien.href = l.getAttribute("href");
      lien.addEventListener("load", ok); lien.addEventListener("error", () => non(new Error("a style sheet of the builder did not load")));
      document.head.append(lien);
    })));
    /* le décor que le joueur a choisi au builder ; sans registre, celui de la feuille */
    const registre = await chargerRegistre();
    if (registre) appliquerCollection(collectionServie(registre, fondVoulu()), document.documentElement);
  })().catch((e) => { feuilles = null; throw e; });
  return feuilles;
}

/** L'ÉCRAN, dans cette page. @param {{document:object, poser:Function, ote:Function}} atelier (`pourLesDes`, creation-pont.mjs)
 *  @returns {Promise<{fin:Promise<{geste?:object, annule?:true}>, fermer:() => void}>} `fin` : quand le joueur a fini */
export async function montrerLesDes({ document: personnage, poser, ote }) {
  await habiller();
  let etat = etatDesDes(personnage, { ote }), rendre;
  const fin = new Promise((ok) => { rendre = ok; });
  const topbar = el("div", "stage-topbar"), stage = el("main", "stage"), popup = el("div", "popup");
  topbar.hidden = true; popup.hidden = true; stage.dataset.scroller = "stage"; popup.setAttribute("role", "status");
  const panneau = el("section", "panneau", [el("div", "panneau-contenu", [topbar, el("div", "stage-area", [stage, popup])])]);
  panneau.dataset.actif = "true";
  const app = el("div", "app", [el("div", "panneaux", [panneau])]);
  app.id = "app";
  document.documentElement.dataset.vue = "simple";
  poserSondeTexte(document);

  const fenetre = mountPopup(popup, () => agir({ kind: "popup" }));
  const finir = (reponse) => {
    window.removeEventListener("resize", mesurer);
    fenetre.hide(); swapContent(stage, []); app.remove();   // les dés qui roulent rendent leur contexte en quittant la page
    rendre(reponse);
  };
  const annuler = () => finir({ annule: true });
  const reculer = () => { etat = { ...etat, palier: 1 }; peindre(true); };
  const avancer = () => { const suite = avanceDesDes(etat); if (suite.geste) return finir({ geste: suite.geste }); etat = suite.etat; peindre(true); };

  function agir(action) {
    const avant = etat;
    etat = gesteDesDes(etat, action, poser);
    if (etat === avant) return;
    /* ⛔ un jet ne redessine pas : les dés sont en train de tomber. Le retour, lui, s'arme dès le premier. */
    if (action.kind === "abilityRevele") { for (const b of stage.querySelectorAll(".sortie-annule")) b.dataset.arme = "true"; return; }
    if (action.kind === "popup") return montrerLePopup();
    peindre(avant.palier !== etat.palier || action.kind === "abilityClear");
  }
  function montrerLePopup() {
    if (!etat.popup) return fenetre.hide();
    popup.dataset.role = "guide";
    fenetre.show([...(etat.popup.titre ? [el("h3", "popup-titre", [mot(etat.popup.titre)])] : []), ...etat.popup.texte.split("\n").filter((l) => l.trim()).map((l) => el("p", "popup-texte", [mot(l)]))]);
  }
  /** La sortie que l'écran déclare : son retour, son avance, le livre en tête, le groupe centré (`cadrerUneRangee`). */
  function poserLaSortie(hote) {
    const d = hote.dataset, livre = hote.querySelector(".livre-de-sortie");
    const boutons = [leRetour(d.sortieMot || "Cancel", etat.revele > 0 || Boolean(etat.lot), d.sortieVerbe ? () => agir({ kind: d.sortieVerbe }) : reculer)];
    if (d.sortieSansDone !== "true") {
      const avance = bouton(d.sortieDoneMot || "Done", "sortie-done", avancer);
      const pret = abilitiesValidate({ document: etat.document, method: etat.methode, rollBatch: etat.lot, bilan: etat.bilan }).ready;
      avance.dataset.lit = String(pret); avance.disabled = !pret;
      boutons.push(avance);
    }
    hote.append(el("div", "sortie", [...(livre ? [livre] : []), el("div", "rangee-majeurs", boutons)]));
  }
  /** Le choix de la méthode n'a pas de retour au builder (la ceinture le porte) ; ici il n'y a pas de ceinture. */
  function sortirDuChoix(ecran) {
    const rangee = ecran.querySelector(".ability-methodes > [data-rangee]");
    if (!rangee) return;
    /* le livre descend dans la DERNIÈRE rangée (l'absolu du 04/09) ; les méthodes restent groupées dans la leur */
    const borne = rangee.querySelector(".fiche-livre");
    swapContent(rangee, [el("div", "rangee-majeurs", [...rangee.children].filter((n) => n !== borne))]);
    const derniere = el("div", null, [borne, el("div", "rangee-majeurs", [leRetour("Cancel", true, annuler)])].filter(Boolean));
    derniere.dataset.rangee = "sortie";
    rangee.after(derniere);
  }
  function peindre(neuf) {
    const ecran = renderAbilitiesStep({ document: etat.document, resolved: etat.document.resolved, rollBatch: etat.lot, revele: etat.revele, method: etat.methode, palier: etat.palier, bilan: etat.bilan, suivant: "Manage character" }, agir);
    const hote = ecran.querySelector("[data-sortie-ici]");
    if (hote) poserLaSortie(hote); else sortirDuChoix(ecran);
    swapContent(stage, [el("section", "decision-card", [ecran])]);
    if (neuf) stage.scrollTo({ top: 0, behavior: "instant" });
  }
  function mesurer() { appliquerEchelle(); }

  document.body.append(app);
  window.addEventListener("resize", mesurer);
  mesurer(); peindre(true);
  return { fin, fermer: annuler };
}
