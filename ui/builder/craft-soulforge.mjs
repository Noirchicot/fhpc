/* ══ LES PIÈCES DU SOULFORGE — CE QUE LE FORMULAIRE OFFRE — lot 402 ════════════════════
   ⛔ MODULE FEUILLE : aucun DOM, aucune cote. L'échelle, le nom et le texte viennent du moteur
   (`src/build/soulforge.mjs`) ; ceci ne fait que TRIER les records pour les menus et la grille.

   ⚖️ Eric, 23/09, pour le catalyseur : *« choisir rareté, type de créature, nom de créature »*.
   ⚖️ Et 24/09, pour la Soulgem : la gemme borne la rareté.
   ⭐ LA MÊME RÈGLE POUR LES TROIS : un menu ne montre que ce qui existe sous les autres choix —
   ⛔ jamais une grille vide pour une combinaison que le jeu ne connaît pas. */
import { lireLaCreature, ppDeLaGemme, motDuPP } from "../../src/build/soulforge.mjs?v=952";
import { parseCout } from "./equipement-pipeline.mjs?v=952";

/** La valeur d'un menu qui ne filtre pas. */
export const TOUT = "";
/** Le « type » qui ne montre que les créatures dont le personnage tient l'Essence. */
export const LES_SIENNES = "mine";

/** La fiche d'une créature, prête à trier — une passe par rendu. */
export function creaturesDuSoulforge(monstres) {
  return (monstres || []).map((record) => ({ record, slug: record.slug, ...lireLaCreature(record) }))
    .filter((c) => c.pp !== null && c.type)
    .sort((a, b) => a.nom.localeCompare(b.nom));
}
/** Les catalyseurs, dans la même forme : `nom` est la PART, `creature` d'où elle vient. */
export function catalyseursDuSoulforge(records) {
  return (records || []).map((record) => ({ record, slug: record.slug, nom: record.name,
    creature: record.data.creature, type: record.data.creature_type, cr: record.data.cr, pp: record.data.pp }))
    .sort((a, b) => a.pp - b.pp || a.nom.localeCompare(b.nom) || a.creature.localeCompare(b.creature));
}
/** Les gemmes qui peuvent porter une Essence (⛔ sous 50 GP : aucune), les siennes d'abord.
 *  @param possedees — `Map(slug → quantité)` de son équipement. */
export function gemmesDuSoulforge(records, possedees = new Map()) {
  return (records || []).map((record) => ({ record, slug: record.slug, nom: record.name, pp: ppDeLaGemme(record.data),
    cout: record.data.cost, valeur: record.data.value_gp, siennes: possedees.get(record.slug) || 0 }))
    .filter((g) => g.pp !== null)
    .sort((a, b) => (b.siennes > 0) - (a.siennes > 0) || a.valeur - b.valeur || a.nom.localeCompare(b.nom));
}

const uniques = (liste, clef) => [...new Set(liste.map(clef))];

/** ⭐ LES CHOIX, REMIS D'ACCORD ENTRE EUX. Un choix que les autres rendent impossible retombe sur
 *  « tout » — ⛔ il ne vide pas la grille en silence.
 *  @param {object} o — `pieces` (créatures ou catalyseurs) · `choix` `{ rarete, type, creature, sort }`
 *    · `ppMax` : ce que la gemme peut porter · `parCreature` : le menu CREATURE compte ·
 *    `siennes` : `Map(slug → quantité)` des Essences qu'il tient — elles s'offrent en premier. */
export function offreDuFormulaire({ pieces, choix = {}, ppMax = Infinity, parCreature = false, siennes = new Map() }) {
  const possibles = pieces.filter((p) => p.pp <= ppMax);
  const tenues = possibles.some((p) => siennes.has(p.slug));
  const types = uniques(possibles, (p) => p.type).sort((a, b) => a.localeCompare(b));
  const connu = choix.type === TOUT || types.includes(choix.type) || (choix.type === LES_SIENNES && tenues);
  /* ⭐ sans choix, ses Essences, sinon le premier type : 562 parts sur une grille de neuf feraient
     soixante pages */
  const type = connu ? choix.type : tenues ? LES_SIENNES : (types[0] ?? TOUT);
  const duType = possibles.filter((p) => (type === LES_SIENNES ? siennes.has(p.slug) : type === TOUT || p.type === type));
  const paliers = uniques(duType, (p) => p.pp).sort((a, b) => a - b);
  const voulu = Number.parseInt(choix.rarete, 10);
  const rarete = paliers.includes(voulu) ? voulu : null;
  const duPalier = duType.filter((p) => rarete === null || p.pp === rarete);
  const creatures = parCreature
    ? [...new Map(duPalier.map((p) => [p.creature, { nom: p.creature, cr: p.cr }])).values()]
      .sort((a, b) => a.nom.localeCompare(b.nom)) : [];
  const creature = creatures.some((c) => c.nom === choix.creature) ? choix.creature : TOUT;
  const offerts = duPalier.filter((p) => creature === TOUT || p.creature === creature);
  return { tenues, types, type, paliers, rarete, creatures, creature, offerts,
    choisi: offerts.find((p) => p.slug === choix.sort) || null };
}

/** ⭐ LA GEMME DU FORMULAIRE : celle qu'on a choisie ; sinon la première (la sienne, ou la moins
 *  chère) qui peut porter une des Essences qu'il tient, s'il en tient. */
export function gemmeChoisie(gemmes, choix, essencesTenues = []) {
  const besoin = essencesTenues.length ? Math.min(...essencesTenues.map((e) => e.pp)) : 0;
  return gemmes.find((g) => g.slug === choix.gemme) || gemmes.find((g) => g.pp >= besoin) || gemmes[0] || null;
}

/** ⚖️ CE QU'UNE SOULGEM COÛTE : ses gemmes d'abord, la bourse pour le reste. ⛔ Le sort Transfer
 *  Essence ne coûte rien de plus — la gemme EST sa composante.
 *  @returns `{ prises, achetees, essences, cout }` — `cout` en pièces, `null` s'il n'y a rien à payer. */
export function coteDUneSoulgem({ gemme, qte = 1, essences = 0 }) {
  if (!gemme) return { prises: 0, achetees: 0, essences: 0, cout: null };
  const prises = Math.min(qte, gemme.siennes);
  const achetees = qte - prises;
  const unite = parseCout(gemme.cout || "");
  const cout = achetees > 0 && unite ? Object.fromEntries(Object.entries(unite).map(([k, v]) => [k, v * achetees])) : null;
  return { prises, achetees, essences: Math.min(qte, essences), cout };
}

export { motDuPP };
