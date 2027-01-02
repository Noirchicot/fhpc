/* ══ LOT 438 — L'ÉQUIPEMENT DE DÉPART, POUR LE MANAGE DE LA FICHE ═════════════════════════════════════════════════
   Le questionnaire de l'étape Equipment (X0), dit et répondu sans écran : mêmes lecteurs (`butinDuDepart`), même écrivain
   (`appliquerLeButin`). ⛔ Rien n'est lu ni posé autrement ici. Le module se charge à la première demande : il amène l'étape entière.

   ⭐ CE QUE LE BUILDER NE FAIT PAS, ET QUE LE MANAGE DEMANDE : CHANGER D'AVIS. X0 se répond une fois ; ici on choisit dans une liste,
      la classe peut changer après, et l'outil du kit vient d'un choix fait ailleurs. Le kit se REPREND donc quand on peut prouver
      qu'il est intact : on refait l'inventaire depuis rien avec les réponses écrites, et s'il est le même, c'est que rien d'autre n'y
      est entré ni sorti. On le retire, on fait le geste, on le repose. Sinon le sac reste tel quel (`touche`) : on ne reprend jamais
      un objet que le joueur a bougé, acheté ou dépensé. */
import { butinDuDepart, appliquerLeButin, cheminDuDepart, cheminDeLOutil, departRepondu, motDuLot, nomCourtDOutil } from "./equipment-step.mjs?v=983";

const SOURCES = ["class", "background"], CLEFS = SOURCES.flatMap((g) => [g, cheminDeLOutil(g)]);
const INVENTAIRE = /^(gear\[|currency\.|backpack\b|depart\b)/;
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const refDe = (document, racine) => { const c = document.build.choices.find((x) => x && x.path === racine); return (c && c.ref && c.ref.id) || null; };

/** @param {{V:object, query:Function}} p */
export function creerLeDepart({ V, query }) {
  const inventaire = (document) => JSON.stringify(document.build.choices.filter((c) => c && INVENTAIRE.test(c.path)).map(({ path, ref, value }) => [path, ref ? ref.id : value]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  const sans = (document) => document.build.choices.filter((c) => c && INVENTAIRE.test(c.path)).map((c) => c.path).reduce((d, path) => V.clear({ document: d, path, kind: "choice" }).document, document);
  const ecrites = (document) => Object.fromEntries(CLEFS.map((clef) => [clef, (document.build.choices.find((c) => c && c.path === cheminDuDepart(clef)) || {}).value]).filter(([, v]) => typeof v === "string"));
  /** Le butin de ces réponses. ⛔ Une source illisible parce que sa racine n'est pas choisie n'est pas une réponse : elle ne s'écrit pas. */
  const butinDe = (document, reponses) => {
    const b = butinDuDepart({ query, document, reponses }), muettes = new Set(b.sources.filter((s) => !s.options.length && !refDe(document, s.genre)).map((s) => s.genre));
    return { ...b, aEcrire: b.aEcrire.filter((e) => !muettes.has(e.genre)) };
  };
  /* ce qui n'est pas un choix (les 50 GP de l'Inheritance, seule option) suit le choix fait à côté, comme au builder : jamais seul */
  const pose = (document, reponses) => (reponses.class || (reponses.background && reponses.background !== "only") ? appliquerLeButin({ document, verbs: V, query, butin: butinDe(document, reponses) }) : document);
  /** Rien de répondu : rien à reprendre. Répondu : intact si l'inventaire refait de zéro est celui qu'on tient. */
  const touche = (document) => departRepondu(document) && ((document.build.overrides || []).some((o) => o && /^resolved\.(gear|currency)/.test(o.path)) || inventaire(pose(sans(document), ecrites(document))) !== inventaire(document));

  /** Un geste qui change de quoi le kit dépend (la classe, l'arrière-plan, un outil) : le kit intact suit. Une racine qui change perd sa réponse. */
  function autour(document, faire) {
    if (!departRepondu(document) || touche(document)) return faire(document);
    const reponses = ecrites(document), apres = faire(sans(document));
    for (const g of SOURCES) if (refDe(document, g) !== refDe(apres, g)) { delete reponses[g]; delete reponses[cheminDeLOutil(g)]; }
    return pose(apres, reponses);
  }

  /** `{ quoi: "depart", racine, id }` ; `id: null` rend le choix. `racine` : `class`, `background`, ou leur outil (`class-tool`). */
  function depart(document, { racine, id }) {
    if (!CLEFS.includes(racine)) throw new Error("This is not a starting equipment choice.");
    if (!refDe(document, "class")) throw new Error("Choose a class first: the starting equipment comes with it.");
    if (touche(document)) throw new Error("The gear changed since the starting equipment was taken: change it in Gear.");
    const deja = departRepondu(document), reponses = ecrites(document);
    if (id === null) delete reponses[racine]; else reponses[racine] = id;
    if (SOURCES.includes(racine) && (id === null || ecrites(document)[racine] !== id)) delete reponses[cheminDeLOutil(racine)];
    if (id !== null) {
      const ligne = lignesDe(butinDe(deja ? sans(document) : document, reponses)).find((l) => l.racine === racine);
      if (!ligne || !ligne.options.some((o) => o.id === id)) throw new Error("This starting equipment is not offered.");
    }
    /* une première réponse s'ajoute à ce que le personnage porte déjà, comme au builder ; une suivante repart du sac d'avant le kit */
    return pose(deja ? sans(document) : document, reponses);
  }

  const lignesDe = (butin) => butin.sources.flatMap((s) => {
    if (!s.options.length) return [];
    const manquent = (o) => o.refus.map((m) => `${m}: not in these rules, take it in Wares.`);
    const outils = (o) => (o.outils || []).filter((u) => (u.candidats || []).length !== 1).map((u) => (u.candidats.length ? `${u.texte}: to choose next.` : `${u.texte}: none chosen yet.`));
    const q = butin.questions.find((x) => x.clef === cheminDeLOutil(s.genre));
    const avecOutil = (o) => [motDuLot(o), ...(o.outils || []).filter((u) => (u.candidats || []).length === 1).map((u) => u.candidats[0].nom)].filter((x, _, t) => x !== "nothing" || t.length === 1).join(", ");
    return [{ racine: s.genre, titre: s.genre === "class" ? "Class equipment" : "Background equipment", source: s.mot, unique: s.unique,
      options: s.options.map((o) => ({ id: o.lettre || "only", nom: o.lettre ? `Option ${o.lettre}` : motDuLot(o), sous: avecOutil(o), x: [avecOutil(o), ...outils(o), ...manquent(o)].join("\n\n") })) },
    ...(q ? [{ racine: q.clef, titre: "Tool of the kit", source: q.source, unique: false, options: q.candidats.map((c) => ({ id: c.cle || c.ref.id, nom: majuscule(c.nom), sous: nomCourtDOutil(c.nom) === c.nom ? "" : majuscule(nomCourtDOutil(c.nom)), x: "" })) }] : [])];
  });

  function vue(document) {
    if (!refDe(document, "class")) return { touche: false, lignes: [], reste: 0 };
    const reponses = ecrites(document), bouge = touche(document);
    const lignes = lignesDe(butinDe(document, reponses)).map((l) => ({ ...l, pris: l.options.some((o) => o.id === reponses[l.racine]) ? reponses[l.racine] : null }));
    return { touche: bouge, ...(bouge ? { mot: "The gear changed since the starting equipment was taken: change it in Gear." } : {}), lignes, reste: bouge ? 0 : lignes.filter((l) => l.pris === null && (!l.unique || l.racine === "class")).length };
  }
  return { vue, depart, autour };
}
