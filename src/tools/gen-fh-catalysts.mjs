/* ══ LE GÉNÉRATEUR DES CATALYSEURS — lot 402 ═══════════════════════════════
   Il prend le catalogue de l'atelier du site — `fh-phb/docs/soulforge-data.js`, celui que la page
   Soulforge Workshop affiche — et il écrit DEUX genres dans `layers/fh-soulforging-en.layer.json` :
     · `catalyst` — 562 fiches : le nom, la créature, les PP, les familles, l'effet ;
     · `monster`  — les quelques créatures de ces fiches que le SRD n'a pas, réduites à ce que le
       Soulforge lit : leur type et leur CR.
   ⛔ Le reste de la couche (les plans, l'outil, les sorts, les rangements) est écrit À LA MAIN :
   ce module le relit et le rend octet pour octet.

   ⚖️ CE NE SONT PAS DES OBJETS DU CATALOGUE — Eric, 24/09 : *« je ne veux pas créer une catégorie
   dans laquelle tu as 100 catalystes »*. ⛔ Aucun rangement (`shelving`) n'est écrit ici : les
   fiches sont la DONNÉE que le plan `Catalyst` consulte.

   LES DISCIPLINES DES GÉNÉRATEURS DE COUCHE : la source et la destination sont des arguments ;
   `construire()` est pure ; un champ absent JETTE en nommant la fiche ; ⛔ la suite de tests ne lit
   pas le dépôt voisin, elle éprouve la couche commitée et les refus.

   Usage :  FH_PHB=../fh-phb node src/tools/gen-fh-catalysts.mjs
*/
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lireLaCreature, lignePP, ppDuCR } from "../build/soulforge.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = join(here, "..", "..");
export const COUCHE = join(REPO_ROOT, "layers", "fh-soulforging-en.layer.json");
export const SRD = join(REPO_ROOT, "layers", "srd-5.2.1-en.layer.json");
export const SOURCE = join(process.env.FH_PHB || join(REPO_ROOT, "..", "fh-phb"), "docs", "soulforge-data.js");
const FAMILLES = ["weapon", "armor", "body", "wondrous"];

export class CatalystError extends Error {}
const refuse = (quoi) => { throw new CatalystError(`gen-fh-catalysts : ${quoi}`); };

/** Le catalogue tel que la page le pose : `window.SF_DATA = {…};` — ⛔ lu, jamais exécuté. */
export function lireSource(texte) {
  const i = texte.indexOf("{");
  const j = texte.lastIndexOf("}");
  if (i < 0 || j < i) refuse("la source ne porte pas de catalogue.");
  let doc;
  try { doc = JSON.parse(texte.slice(i, j + 1)); } catch (e) { refuse(`la source ne se lit pas (${e.message}).`); }
  if (!Array.isArray(doc.catalysts) || !doc.catalysts.length) refuse("aucun catalyseur dans la source.");
  return doc.catalysts;
}

/** Une apostrophe courbe et une droite sont le même nom (« Will-o’-Wisp »). */
export const clefDuNom = (nom) => String(nom || "").replace(/[’‘]/g, "'").trim().toLowerCase();
export function slugDe(...mots) {
  return mots.join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’‘']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 118);
}

/** @param catalyseurs — les fiches de la source ; @param monstres — les records `monster` du SRD. */
export function construire(catalyseurs, monstres) {
  const parNom = new Map(Object.values(monstres).map((r) => [clefDuNom(r.name), r]));
  const catalyst = {};
  const monster = {};
  for (const c of catalyseurs) {
    const qui = `« ${c && c.catalyst_name} » (${c && c.creature})`;
    if (!c || !c.catalyst_name || !c.creature || !c.type) refuse(`${qui} : nom, créature ou type absent.`);
    const p = c.power || {};
    if (!lignePP(p.pp)) refuse(`${qui} : ${p.pp} PP n'est pas sur l'échelle.`);
    const effet = p.effect || p.text;
    if (!effet) refuse(`${qui} : aucun effet.`);
    const fits = FAMILLES.filter((f) => c.access && c.access[f] && c.access[f].gate !== "denied");
    if (!fits.length) refuse(`${qui} : aucune famille d'objet ne l'accepte.`);
    const srd = parNom.get(clefDuNom(c.creature));
    if (srd) {
      const lue = lireLaCreature(srd);
      if (lue.type !== c.type) refuse(`${qui} : ${c.type} dans l'atelier, ${lue.type} dans le SRD.`);
      if (lue.cr !== c.cr) refuse(`${qui} : CR ${c.cr} dans l'atelier, CR ${lue.cr} dans le SRD.`);
    } else {
      const slug = slugDe(c.creature);
      monster[`fh:monster:en:${slug}`] = { name: c.creature, slug,
        data: { cr: c.cr, creature_type: c.type, name: c.creature } };
    }
    if (p.pp > ppDuCR(c.cr)) refuse(`${qui} : ${p.pp} PP pour un CR ${c.cr}.`);
    const slug = slugDe(c.creature, c.catalyst_name);
    const id = `fh:catalyst:en:${slug}`;
    if (catalyst[id]) refuse(`${qui} : deux fiches pour ${id}.`);
    catalyst[id] = { name: c.catalyst_name, slug, data: {
      cr: c.cr, creature: srd ? srd.name : c.creature, creature_type: c.type,
      ...(p.desc ? { description: p.desc } : {}),
      effect: effet, fits, name: c.catalyst_name, power: p.name || "", pp: p.pp,
      ...(c.spirit ? { spirit: true } : {}) } };
  }
  const range = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  return { catalyst: range(catalyst), monster: range(monster) };
}

export function generer({ source = SOURCE, couche = COUCHE, srd = SRD, sortie = couche } = {}) {
  const neuf = construire(lireSource(readFileSync(source, "utf8")),
    JSON.parse(readFileSync(srd, "utf8")).records.monster);
  const doc = JSON.parse(readFileSync(couche, "utf8"));
  doc.records.catalyst = neuf.catalyst;
  doc.records.monster = neuf.monster;
  writeFileSync(sortie, JSON.stringify(doc, null, 2) + "\n");
  return neuf;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = generer();
  console.log(`fh-soulforging-en : ${Object.keys(n.catalyst).length} catalyseurs, `
    + `${Object.keys(n.monster).length} créatures hors SRD (${Object.values(n.monster).map((m) => m.name).join(", ")})`);
}
