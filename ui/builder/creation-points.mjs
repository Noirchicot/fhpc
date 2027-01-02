/* ══ LOT 438 — LES POINTS LIBRES DU NIVEAU 1, POUR LE MANAGE DE LA FICHE ══════════════════════════════════════════
   ⚖️ Eric, 1/1/2027 : *« Je devrais théoriquement être capable de créer un perso avec l’expert (Modify) à partir du lvl 1 »*.
   Ce que l'étape Skills du builder fait au doigt (`fh.skills.spend.<slug>`, `fh.skills.train.<slug>`), dit et fait ici sans écran.

   ⛔ AUCUNE RÈGLE NI AUCUN COÛT ICI : le total et le reste sont ceux de `resolved.stats` (`fh:skill-points`), le rang acquis de
      droit est celui d'un personnage re-dérivé SANS ses achats, et ce qui est encore ouvert se DEMANDE au moteur, un essai à la fois.
   ⭐ LES POINTS NE DÉPENDENT PAS DES SIX SCORES : un personnage qui ne les a pas encore se dérive avec des scores d'attente, et
      rien de cet essai ne sort d'ici que les points. Sans classe, il n'y a pas de bourse : `null`. Au SRD non plus. */
import { motDuVerrou } from "./skills-step.mjs?v=985";

const ACHAT = "fh.skills.spend.", ENTRAINEMENT = "fh.skills.train.", BOURSE = "fh:skill-points", ACQUIS = "trained";
const RANGS = ["novice", "adept", "expert"];
const hauteur = (rang) => RANGS.indexOf(rang) + 1;
const NOMS = { novice: "Novice", adept: "Adept", expert: "Expert", [ACQUIS]: "Trained" };
const choixDe = (document, chemin) => document.build.choices.find((c) => c && c.path === chemin);
const estUnAchat = (c) => c && typeof c.path === "string" && (c.path.startsWith(ACHAT) || c.path.startsWith(ENTRAINEMENT));

/** @param {{V:object, query:Function, pourUnEssai:(document:object) => object}} p  `pourUnEssai` : le personnage avec de quoi se
 *  dériver (creation-pont.mjs). Le mot d'un refus est celui de l'étape Skills (`motDuVerrou`). */
export function creerLesPoints({ V, query, pourUnEssai }) {
  const mot = motDuVerrou;
  const genres = () => new Map(["skill", "tool", "training"].flatMap((genre) => (query({ kind: genre }) || []).map((v) => [v.record.slug || v.id, { genre, nom: v.record.name }])));
  const cheminDe = (genre, id) => (genre === "training" ? ENTRAINEMENT : ACHAT) + id;

  function lu(document) {
    const { resolved } = V.rebuild({ document }).document, stat = (resolved.stats || []).find((s) => s.id === BOURSE);
    const rangs = new Map([...(resolved.skills || []), ...(resolved.tools || [])].filter((l) => RANGS.includes(l.proficiency)).map((l) => [l.id, l.proficiency]));
    const appris = new Set((resolved.traits || []).filter((t) => t && t.category === "training").map((t) => t.id));
    const deDroit = new Set((resolved.languages || []).map((l) => (typeof l === "string" ? l : l && (l.id || l.slug))));
    return { reste: stat ? stat.value : null, rang: (genre, id) => (genre === "training" ? (appris.has(id) || deDroit.has(id) ? ACQUIS : null) : rangs.get(id) || null) };
  }
  const sansAchats = (document) => document.build.choices.filter(estUnAchat).map((c) => c.path).reduce((d, path) => V.clear({ document: d, path, kind: "choice" }).document, document);
  const refusDe = (document, chemin) => (V.validate({ document }).violations || []).find((v) => v.path === chemin);

  /** Poser ce rang : le document, ou la raison du refus. ⭐ Une bourse déjà dépassée laisse redescendre, jamais monter. */
  function pose(document, { genre, id, rang, droit, reste }) {
    const path = cheminDe(genre, id);
    const suite = rang === null || rang === droit ? (choixDe(document, path) ? V.clear({ document, path, kind: "choice" }).document : document)
      : V.set({ document, path, value: genre === "training" ? true : rang }).document;
    if (rang === null || rang === droit) return { document: suite };
    const non = refusDe(suite, path);
    if (non) return { raison: mot(non) };
    const apres = lu(suite).reste;
    return apres < 0 && apres < reste ? { raison: "Not enough free points left." } : { document: suite };
  }

  function etatDe(document) {
    if (!choixDe(document, "class")) return null;
    const entier = pourUnEssai(document), bas = lu(sansAchats(entier));
    return bas.reste === null ? null : { essai: entier, plancher: bas, tenu: lu(entier) };
  }

  function vue(document) {
    const etat = etatDe(document);
    if (!etat) return null;
    const { essai, plancher, tenu } = etat, deja = new Map();
    const lignes = [...genres()].map(([id, { genre, nom }]) => {
      const droit = plancher.rang(genre, id), rang = tenu.rang(genre, id), path = cheminDe(genre, id), ecrit = choixDe(document, path);
      let raison = ecrit ? refusDe(essai, path) : null;
      raison = raison ? mot(raison) : null;
      /* ce que le moteur répond pour une compétence vaut pour toute autre au même point (même droit, même rang) : un prix et un
         verrou sont ceux de la CLASSE, jamais ceux d'une ligne (garde : « 438 · demandé ligne à ligne »). Un entraînement porte
         son niveau et son prix dans son propre record : lui se demande seul. */
      const demande = (r) => { const cle = genre === "training" || ecrit ? `${id} ${r}` : `${droit} ${rang} ${r}`;
        if (!deja.has(cle)) deja.set(cle, pose(essai, { genre, id, rang: r, droit, reste: tenu.reste })); return deja.get(cle); };
      const rangs = (genre === "training" ? [ACQUIS] : RANGS).map((r) => {
        if (r === rang) return { id: r, nom: NOMS[r], ouvert: true };
        if (genre === "training" ? droit : hauteur(r) < hauteur(droit)) return { id: r, nom: NOMS[r], ouvert: false };   // donné de droit : ne se rend pas
        const essaye = demande(r);
        if (!essaye.document && !raison && genre === "training") raison = essaye.raison;
        return { id: r, nom: NOMS[r], ouvert: Boolean(essaye.document), ...(essaye.raison ? { mot: essaye.raison } : {}) };
      });
      return { id, nom, genre, droit, rang, ecrit: Boolean(ecrit), rangs, ...(raison ? { mot: raison } : {}) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0));
    return { attendu: plancher.reste, pris: plancher.reste - tenu.reste, reste: tenu.reste, lignes };
  }

  /** `{ quoi: "point", id, rang }` ; `rang: null` rend les points de la ligne. */
  function point(document, { id, rang }) {
    const quoi = genres().get(id), sien = quoi && etatDe(document);
    if (!quoi) throw new Error("This is not in these rules.");
    if (!sien) throw new Error(choixDe(document, "class") ? "These rules have no free points." : "Choose a class first: it gives the free points.");
    if (rang !== null && !(quoi.genre === "training" ? [ACQUIS] : RANGS).includes(rang)) throw new Error("This tier is not known here.");
    const droit = sien.plancher.rang(quoi.genre, id);
    if (rang !== null && (quoi.genre === "training" ? false : hauteur(rang) < hauteur(droit))) throw new Error("This tier comes with the character: it cannot go lower.");
    const fait = pose(sien.essai, { genre: quoi.genre, id, rang, droit, reste: sien.tenu.reste });
    if (!fait.document) throw new Error(fait.raison);
    /* l'essai a pu porter des scores d'attente : on n'en garde que le geste */
    const path = cheminDe(quoi.genre, id), ecrit = choixDe(fait.document, path);
    return ecrit ? V.set({ document, path, value: ecrit.value }).document : choixDe(document, path) ? V.clear({ document, path, kind: "choice" }).document : document;
  }
  return { vue, point };
}
