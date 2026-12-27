/* ══ LE SOULFORGE — L'ÉCHELLE, LES CRÉATURES, LES TROIS PIÈCES — lot 402 ═══════════════
   ⚖️ Eric, 2026-12-27 : *« Le Soulforging les catalystes, essences, gemmes, soulgems, doivent
   apparaître dans le builder »*.

   ⚖️ LA RÈGLE QUI FAIT FOI : le chapitre `Soulforge Crafting` du site (décembre 2026), §2 et §3 —
   une échelle de PP de 1 à 11 ; le CR d'une créature donne les PP de son Essence et le plafond de
   ses catalyseurs ; la valeur d'une gemme donne le plus fort PP qu'elle peut contenir.
   ⛔ L'ancienne échelle (465 fiches, cinq raretés, des « Structure Parts » à PP) est MORTE avec ce
   chapitre : une structure n'est plus qu'une matière, sans PP.

   ⭐ TROIS PIÈCES, TROIS PLANS, ET LA LIGNE GARDE LA RECETTE (le patron du parchemin, lot 285) :
     · Essence      `gear[N]` → le plan · `gear[N].creature` → la créature (`monster`) ;
     · Catalyst     `gear[N]` → le plan · `gear[N].catalyst` → la fiche du catalyseur ;
     · Soulgem      `gear[N]` → le plan · `gear[N].creature` + `gear[N].gem` → la pierre.
   ⛔ Ni nom, ni PP, ni prix écrits dans le personnage : ils se relisent dans les records. Un
   chapitre qui change une valeur change alors toutes les pièces déjà en sac.

   ⭐ LE PLAN DIT SA PIÈCE (`data.blueprint.yields`) — ⛔ jamais son nom.
   ⛔ MODULE FEUILLE : aucun import. Le moteur (`derive.mjs`) et l'écran lisent la même chose. */

/** ⚖️ §2 « The PP ladder » — PP, palier, valeur minimale de la gemme, coût de forge. */
export const ECHELLE_PP = Object.freeze([
  { pp: 1, palier: "Common", gemme: 50, forge: 25, maturation: "a few hours" },
  { pp: 2, palier: "Uncommon", gemme: 100, forge: 100, maturation: "1 day" },
  { pp: 3, palier: "Uncommon+", gemme: 250, forge: 300, maturation: "2 days" },
  { pp: 4, palier: "Rare", gemme: 500, forge: 1000, maturation: "3 days" },
  { pp: 5, palier: "Rare+", gemme: 750, forge: 3000, maturation: "5 days" },
  { pp: 6, palier: "Very Rare", gemme: 1000, forge: 10000, maturation: "1 week" },
  { pp: 7, palier: "Very Rare+", gemme: 2500, forge: 22500, maturation: "2 weeks" },
  { pp: 8, palier: "Legendary", gemme: 5000, forge: 50000, maturation: "1 month" },
  { pp: 9, palier: "Legendary+", gemme: 10000, forge: 110000, maturation: "6 weeks" },
  { pp: 10, palier: "Epic", gemme: 25000, forge: 250000, maturation: "2 months" },
  { pp: 11, palier: "Epic+", gemme: 50000, forge: 560000, maturation: "3 months" },
].map(Object.freeze));
export const PP_MAX = 11;

/** La ligne de l'échelle d'un PP, ou `null`. */
export function lignePP(pp) { return ECHELLE_PP.find((l) => l.pp === pp) || null; }

/** « PP 3 · Uncommon+ » — le mot d'un menu et d'une fiche. */
export function motDuPP(pp) {
  const l = lignePP(pp);
  return l ? `PP ${l.pp} · ${l.palier}` : "";
}

/** Le CR en nombre : « 5 (XP 1,800; PB +3) » → 5 · « 1/2 (…) » → 0,5. ⛔ Illisible → `null`. */
export function lireLeCR(cr) {
  const m = /^\s*(\d+)(?:\s*\/\s*(\d+))?/.exec(String(cr ?? ""));
  if (!m) return null;
  const n = m[2] ? Number(m[1]) / Number(m[2]) : Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

/** ⚖️ « 1–2 → 1 PP, 3–4 → 2 PP … 21–22 → 11 PP » ; « A creature of CR 0 to ½ gives only
 *  materials » → `null`. Au-delà de 22, le chapitre s'arrête à 11 (« Epic+ »). */
export function ppDuCR(cr) {
  const n = typeof cr === "number" ? cr : lireLeCR(cr);
  if (n === null || n < 1) return null;
  return Math.min(PP_MAX, Math.ceil(n / 2));
}

/** ⚖️ « any gemstone worth at least this value » → le plus fort PP qu'une pierre peut porter,
 *  ou `null` sous 50 GP. */
export function ppDeLaGemme(data) {
  const v = Number(data && data.value_gp);
  if (!Number.isFinite(v)) return null;
  let pp = null;
  for (const l of ECHELLE_PP) if (v >= l.gemme) pp = l.pp;
  return pp;
}

const TAILLES = /^(?:(?:Tiny|Small|Medium|Large|Huge|Gargantuan)\s+(?:or\s+)?)+/i;
/** Le type d'une créature : « Medium or Small Humanoid (Elf) » → « Humanoid ».
 *  ⭐ Une NUÉE rend le type de ses bêtes (« Swarm of Tiny Beasts » → « Beast »). */
export function typeDeCreature(data) {
  const d = data || {};
  if (typeof d.creature_type === "string" && d.creature_type) return d.creature_type;
  const s = String(d.size_type || "").replace(TAILLES, "").split(/[(,]/)[0].trim();
  const nuee = /^Swarm of \w+ (\w+)$/i.exec(s);
  if (!nuee) return s || null;
  return nuee[1] === "Undead" ? "Undead" : nuee[1].replace(/s$/, "");
}

/** ⚖️ L'appendice du chapitre : l'ORGANE qui porte l'Essence, par type de créature. */
export const ORGANE_DE_L_ESSENCE = Object.freeze({
  Aberration: "main eye", Beast: "heart", Celestial: "divine spark", Construct: "lifespark",
  Dragon: "heart", Elemental: "elemental core", Fey: "psyche", Fiend: "infernal spark",
  Giant: "marrow", Humanoid: "eye", Monstrosity: "heart", Ooze: "vesicle", Plant: "sap",
  Undead: "undying heart",
});

/** Ce qu'un record de créature dit au Soulforge — `{ nom, type, cr, pp }`. `pp: null` = pas
 *  d'Essence (CR sous 1). */
export function lireLaCreature(record) {
  const d = (record && record.data) || {};
  const m = /^\s*(\d+(?:\s*\/\s*\d+)?)/.exec(String(d.cr ?? ""));
  return { nom: (record && record.name) || d.name || "", type: typeDeCreature(d),
    cr: m ? m[1].replace(/\s/g, "") : "", pp: ppDuCR(d.cr) };
}

/* ── LES PIÈCES ─────────────────────────────────────────────────────────────────── */
export const PIECES = Object.freeze(["essence", "catalyst", "soulgem"]);

/** La pièce qu'un plan rend, ou `null` — lue dans `data.blueprint.yields`. */
export function pieceDuPlan(data) {
  const y = data && data.blueprint && data.blueprint.yields;
  return PIECES.includes(y) ? y : null;
}

/** Le nom de la ligne posée : « Soulgem (Ogre) », « Catalyst (Churning Vial) ».
 *  @param nomPlan — le nom du plan ; @param nom — la créature, ou le catalyseur. */
export function nomDUnePiece(nomPlan, nom) {
  const tete = String(nomPlan || "").trim();
  const quoi = String(nom || "").trim();
  const entier = quoi ? `${tete} (${quoi})` : tete;
  return entier.length <= 100 ? entier : `${entier.slice(0, 99)}…`;
}

const MOT_DE_FAMILLE = { weapon: "Weapon", armor: "Armor", body: "Body Forging", wondrous: "Wondrous" };
/** Les familles d'objets qu'un catalyseur accepte : « Weapon, Armor » ; les quatre = « Versatile ». */
export function famillesDuCatalyseur(data) {
  const f = (Array.isArray(data && data.fits) ? data.fits : []).filter((x) => MOT_DE_FAMILLE[x]);
  if (f.length === 4) return "every family (Versatile)";
  return f.map((x) => MOT_DE_FAMILLE[x]).join(", ");
}

/** ⚖️ LE TEXTE D'UNE PIÈCE — l'appendice « Writing an ingredient », ligne à ligne : le palier,
 *  l'origine, la tenue, l'effet, puis la description. ⛔ Rien d'inventé : une donnée absente
 *  n'a pas de ligne.
 *  @param {{ piece, creature?: {nom,type,cr,pp}, catalyseur?: object, gemme?: object }} o
 *         `catalyseur` et `gemme` : les `data` des records. */
export function texteDUnePiece({ piece, creature = null, catalyseur = null, gemme = null }) {
  const lignes = [];
  const origine = (c) => c && c.nom
    ? `Origin: ${c.nom}${c.type ? ` (${c.type}${c.cr ? `, CR ${c.cr}` : ""})` : ""}` : null;
  if (piece === "catalyst" && catalyseur) {
    const d = catalyseur;
    lignes.push(motDuPP(d.pp), origine({ nom: d.creature, type: d.creature_type, cr: d.cr }),
      "Stability: 30 days, or as long as Gentle Repose is cast on it every 10 days");
    const pour = famillesDuCatalyseur(d);
    if (pour) lignes.push(`Fits: ${pour}`);
    if (d.effect) lignes.push(`Effect${d.power ? ` (${d.power})` : ""}: ${d.effect}`);
    if (d.description) lignes.push(d.description);
  } else if (creature) {
    const l = lignePP(creature.pp);
    lignes.push(motDuPP(creature.pp), origine(creature));
    if (piece === "essence") {
      const organe = ORGANE_DE_L_ESSENCE[creature.type];
      if (organe) lignes.push(`Organ: ${organe}`);
      lignes.push("Stability: 1 hour, or 10 hours under Gentle Repose");
      if (l) lignes.push(`To infuse: cast Transfer Essence on a gem worth at least ${l.gemme.toLocaleString("en-US")} GP`);
    } else if (piece === "soulgem") {
      if (gemme && gemme.name) lignes.push(`Gem: ${gemme.name}${gemme.cost ? ` (${gemme.cost})` : ""}`);
      lignes.push("Stability: forever");
      if (l) lignes.push(`Carries one catalyst of at most ${l.pp} PP`);
    }
  }
  return lignes.filter(Boolean).join("\n");
}
