/* ══ 🎒 LOT 401 — UN CHOIX N'OFFRE PAS CE QU'ON A DÉJÀ ═════════════════════════════
   Eric, 27/12 : *« Repasse en revue la création de perso en mode SRD »*. Le relevé a trouvé
   Perception prise deux fois — par Skilled, puis par Skillful — et la seconde maîtrise perdue
   sans un mot : le livre ne donne rien pour une maîtrise en double.

   ⭐ TROIS ÉCRANS, UN SEUL LECTEUR : Class, Species et le don d'origine posent la même question
   (« qu'est-ce qu'il n'a pas encore ? ») ; ils la posent ici, et la réponse vient du moteur
   (`acquisAilleurs`, src/build/acquis.mjs).
   ⛔ ON RETIRE DU VIVIER, ON NE VERROUILLE RIEN : un doublon déjà posé (l'arrière-plan changé
   après coup) reste au document, et le résumé le dit (`motDuDoublon`). ⛔ Et le vivier ne se vide
   jamais sous un choix à faire : quand il resterait moins de jetons que de cases, tout est offert.
   ⛔ L'ORGANE DU GLISSER N'EN SAIT RIEN (`glisser.mjs`) : il reçoit des créneaux aux options
   déjà triées. */
import { acquisAilleurs } from "../../src/build/acquis.mjs?v=970";

const choixDe = (ctx) => {
  const b = ctx && ctx.document && ctx.document.build;
  return b && Array.isArray(b.choices) ? b.choices : [];
};
const poseDans = (slot) => (Array.isArray(slot.selected) ? slot.selected[0] : slot.selected) || null;

function ailleurs(ctx, chemin) {
  if (!ctx || typeof ctx.query !== "function") return new Map();
  return acquisAilleurs({ query: ctx.query, choices: choixDe(ctx), chemin });
}

/** Les créneaux d'un choix, sans les options acquises ailleurs : `{slots, retires}`.
 *  Un jeton posé ici reste dans son créneau et dans le vivier (éteint) : il se rend au doigt. */
export function sansLesAcquis(ctx, chemin, slots) {
  const liste = Array.isArray(slots) ? slots : [];
  const options = (liste[0] && liste[0].options) || [];
  const pris = ailleurs(ctx, chemin);
  const poses = new Set(liste.map(poseDans).filter(Boolean));
  const gardees = options.filter((id) => poses.has(id) || !pris.has(id));
  if (gardees.length === options.length || gardees.length < liste.length) return { slots: liste, retires: [] };
  return {
    slots: liste.map((slot) => ({ ...slot, options: gardees })),
    retires: options.filter((id) => !gardees.includes(id)).map((id) => pris.get(id))
  };
}

/** Ce que l'aiguilleur en dit, ou `null` : deux noms au plus — sa boîte a trois lignes. */
export function motDesAcquis(ctx, chemin, slots) {
  const noms = sansLesAcquis(ctx, chemin, slots).retires.map((a) => a.nom);
  if (noms.length === 0) return null;
  if (noms.length === 1) return `${noms[0]} is already yours, so it is not listed.`;
  if (noms.length === 2) return `${noms[0]} and ${noms[1]} are already yours, so they are not listed.`;
  return `The ${noms.length} you already have are not listed.`;
}

/** Le mot du résumé pour une réponse en double (« already from Sage »), ou `null`. */
export function motDuDoublon(ctx, chemin, id) {
  const autre = ailleurs(ctx, chemin).get(id);
  return autre ? `already from ${autre.source}` : null;
}
