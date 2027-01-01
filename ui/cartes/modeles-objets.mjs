/* ══ LES OBJETS, LES RÈGLES ET LES VIBRATIONS EN CARTES ═════════════════════════
   La suite de modeles.js pour ce qui se porte, s'achète ou se consulte. Rien n'est lu ici : l'appelant donne l'article du catalogue
   (boutique.js), l'arme ou l'armure de l'arsenal (arsenal.js), et les textes des règles qu'il connaît.
   ⛔ Même loi que modeles.js : une case qu'on ne sait pas remplir garde son tiret. */
import { base, corps, grand, case1, duree, temps, FORMES, outil } from "./modeles.mjs?v=978";
import { OUTILS } from "./faits.mjs?v=978";

/** Un prix dans une case ; au-dessus de 1 000 GP, la monnaie ne se dit plus. */
export const dirPrix = (c) => { if (c == null) return ""; if (c >= 100000) c = Math.round(c / 100) * 100; const l = [[Math.floor(c / 100), "GP"], [Math.floor((c % 100) / 10), "SP"], [Math.round(c % 10), "CP"]].filter(([n]) => n); return l.map(([n, m]) => `${n.toLocaleString("en-US")} ${m}`).join(" ") || "0 GP"; };
export const dirPoids = (n) => (n == null ? "" : `${Math.round(n * 100) / 100} lb.`);
const libelles = (l) => (l || []).flatMap(([nom, x]) => { const [p, ...r] = corps(x); return p ? [`**${nom}.** ${p}`, ...r] : []; });
const tiret = (t) => String(t).replace("/", " / ");

/* ── ce qu'un objet magique ajoute à la carte d'une arme ou d'une armure : sa rareté et son harmonisation, en étiquettes ── */
/** La rareté sur une ligne ; celle d'un objet qui en a plusieurs suit son bonus, ou se lit dans le texte. */
const rarete = (m, plus) => { if (!m) return ""; if (plus) { const s = new RegExp(`([A-Z][A-Za-z ]+?) \\(\\+${plus}\\)`).exec(m); if (s) return s[1].replace(/^or /, ""); } return /,/.test(m) ? "Varies" : m.replace(/^Rarity /, ""); };
const enPlus = (o) => (o.m ? [rarete(o.m, o.plus), o.at && (o.tenu ? "Attuned" : "Requires Attunement")] : []);

/* ── les armes ── */
/** Ce que l'arsenal dit d'une arme. a : { d, t, m, cat, p, v, rg, loin } ; plus : le bonus magique */
const jetDe = (d, plus) => (d ? `${d}${plus ? ` + ${plus}` : ""}` : String(1 + (plus || 0)));
const portee = (a) => (a.loin ? `${tiret(a.rg)} ft.` : a.p.includes("Reach") ? "10 ft." : "5 ft.");
const proprietes = (a, munition) => a.p.map((p) => (p === "Versatile" && a.v ? `Versatile (${a.v})` : p === "Thrown" && a.rg ? `Thrown (${tiret(a.rg)})` : p === "Ammunition" && munition ? `Ammunition (${munition})` : p)).filter((p) => p !== "Range");
/** Une arme, magique (`m`, sa rareté) ou non.
    @param o { nom, src, a, plus, prix, lb, munition, x, regles: [[nom, texte]], m, at, tenu, sous, tags } */
export const arme = (o) => base("weapon", o, { kind: o.m || o.magie ? "Magic Weapon" : undefined, sub: o.sous || (o.base && o.base !== o.nom ? o.base : o.a.loin ? "Ranged weapon" : o.a.p.includes("Thrown") ? "Melee or thrown weapon" : "Melee weapon"),
  facts: { Damage: jetDe(o.a.d, o.plus), Type: grand(o.a.t), Range: portee(o.a), Mastery: o.a.m || "", Category: o.a.cat || "", Hands: o.a.p.includes("Two-Handed") ? "Two" : o.a.v || o.a.p.includes("Versatile") ? "One or two" : "One", Weight: dirPoids(o.lb), Cost: dirPrix(o.prix) },
  tags: [...enPlus(o), ...proprietes(o.a, o.munition), ...(o.tags || [])].filter(Boolean), body: [...corps(o.x), ...libelles(o.regles)] });

/* ── les armures ── */
const HABILLE = { Light: ["1 min", "1 min"], Medium: ["5 min", "1 min"], Heavy: ["10 min", "5 min"] };
const classeDe = (a, plus) => { const n = a.ac + (plus || 0); return a.dex === 0 ? String(n) : `${n} + DEX${a.dex ? `, max ${a.dex}` : ""}`; };
/** Une armure ou un bouclier, magique ou non. @param o { nom, src, a: {ac, cat, dex, str, stealth}, bouclier, plus, prix, lb, x, m, at, tenu, base, sous, tags } */
export function armure(o) {
  const commun = { kind: o.m || o.magie ? (o.bouclier ? "Magic Shield" : "Magic Armor") : undefined }, tags = (...l) => [...enPlus(o), ...l, ...(o.tags || [])].filter(Boolean), de = o.sous || (o.base && o.base !== o.nom && !o.nom.startsWith(o.base) ? o.base : null);
  if (o.bouclier) return base("armor", o, { ...commun, sub: de || "Held in one hand", facts: { "Armor Class": `+${2 + (o.plus || 0)}`, Category: "Shield", Don: "Utilize", Doff: "Utilize", Weight: dirPoids(o.lb), Cost: dirPrix(o.prix) }, tags: tags(),
    body: [...corps(o.x), "**Training.** You gain the bonus only with Shield training, and from one Shield at a time."] });
  const [met, ote] = HABILLE[o.a.cat] || [];
  return base("armor", o, { ...commun, sub: de || `${o.a.cat} armor`, facts: { "Armor Class": classeDe(o.a, o.plus), Category: o.a.cat, Strength: o.a.str ? String(o.a.str) : "None", Stealth: o.a.stealth ? "Disadvantage" : "No penalty", Don: met, Doff: ote, Weight: dirPoids(o.lb), Cost: dirPrix(o.prix) }, tags: tags(),
    body: [...corps(o.x), ...(o.a.str ? [`**Strength ${o.a.str}.** Below it, your Speed drops by 10 feet.`] : []), ...(o.a.stealth ? ["**Stealth.** You have Disadvantage on Dexterity (Stealth) checks."] : []), `**Training.** Without training with ${o.a.cat} armor, you have Disadvantage on every D20 Test with Strength or Dexterity, and you can’t cast spells.`] });
}

/* ── les objets magiques qui ne sont ni une arme ni une armure ── */
const GENRES = { armor: "Armor", weapon: "Weapon", "wondrous-item": "Wondrous Item", potion: "Potion", rod: "Rod", ring: "Ring", scroll: "Scroll", staff: "Staff", wand: "Wand" };
const PORTE = /^(Amulet|Belt|Boots|Bracers|Brooch|Cape|Cap|Circlet|Cloak|Eyes|Gauntlets|Gloves|Goggles|Hat|Headband|Helm|Mantle|Medallion|Necklace|Periapt|Ring|Robe|Robes|Scarab|Slippers|Winged Boots)\b/;
/* une seule façon de l'activer, dite par son texte ou par sa nature ; plusieurs : le texte les dit mieux qu'une case */
function activation(o, x) {
  if (o.genre === "potion") return /^(Oil|Philter)/.test(o.nom) ? "In the text" : "Bonus Action"; if (o.genre === "scroll") return "Casting";
  const l = new Set((x.match(/\b(Bonus Action|Reaction|Magic action|Utilize action)\b/g) || []).map((m) => m.replace("Magic action", "Magic Action").replace("Utilize action", "Utilize")));
  if (/\b(?:to|can|and) cast\b/.test(x)) l.add("Casting");
  return l.size > 1 ? "In the text" : l.size ? [...l][0] : o.genre === "armor" || PORTE.test(o.nom) ? "Worn" : ["weapon", "rod", "staff", "wand"].includes(o.genre) ? "Held" : "";
}
/* les charges d'abord, puis une seule fois par jour, puis ce qui agit tant qu'on le porte */
const usages = (o, x, quand) => { const c = /\bha(?:s|ve) (\d+) charges\b/.exec(x); if (o.charges) return `${o.charges[0]} of ${o.charges[1]}`; if (c) return `${c[1]} charges`; if (o.genre === "potion") return "One dose"; if (o.genre === "scroll") return "One casting";
  if (/can’t be used again until the next dawn|can’t use (?:it|this property|this benefit)[^.]* again until the next dawn/.test(x)) return "1 / Dawn"; return quand === "Worn" || quand === "Held" ? "Constant" : ""; };
/** @param o { nom, src, genre, m, plus, at, tenu (harmonisé), charges: [reste, max], x, prix, lb, regles, sous, tags } */
export function magique(o) {
  const x = o.x || "", quand = activation(o, x), genre = GENRES[o.genre] || "";
  return base("magic", o, { sub: o.sous || genre, facts: { Rarity: rarete(o.m, o.plus), Attunement: o.at ? (o.tenu ? "Attuned" : "Required") : "None", Activation: quand, Uses: usages(o, x, quand) },
    tags: [o.prix != null && dirPrix(o.prix), o.lb && dirPoids(o.lb), ...(o.tags || [])].filter(Boolean), body: [...corps(x), ...libelles(o.regles)] });
}

/* ── le reste de l'équipement ── */
/* les rayons de la boutique, en un mot : la case est étroite sur un téléphone */
const RAYONS = { "Scrolls Foci Components": "Foci", "Consumables and Potions": "Consumables", "Containers and Vehicles": "Containers", "Writing and Reading": "Writing", "Ropes and Climbing": "Climbing", "Watch and Signal": "Signals", "Force and Trap": "Force, traps", "Light and Fire": "Light, fire", "Ranged Weapons": "Ammunition" };
/** @param o { nom, src, rayon, prix, lb, dedans: [[nom, combien]], x, quoi } */
export function materiel(o) {
  if (OUTILS[o.nom]) return outil(o);
  const tout = o.dedans?.map(([n, q]) => { const i = n.lastIndexOf(", "), dit = i > 0 ? `${n.slice(i + 2)} ${n.slice(0, i)}` : n; return q > 1 ? `${dit} ×${q}` : dit; }).join(", ");
  return base("gear", o, { sub: o.sous || (tout ? "Equipment pack" : o.rayon ? "Adventuring gear" : "Personal item"), facts: { Shelf: RAYONS[o.rayon] || o.rayon || "", Weight: dirPoids(o.lb), Cost: dirPrix(o.prix) }, tags: o.tags || [],
    body: [...corps(o.x), ...(tout ? [`**Inside.** ${tout}.`] : [])] });
}

/* ── les règles : sans grille ── */
/** @param o { nom, genre (« Condition », « Action », « Weapon Property »), sous, x } */
export const regle = (o) => base("rule", o, { kind: o.genre, sub: o.sous || "", body: corps(o.x) });

/* ── les vibrations ── */
/** @param o { nom, arcane, vp, c: { time, range, duration, spell, text } } */
export function vibration(o) {
  const c = o.c, x = c.text || "", sauve = /\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) sav(?:ing throw|e)/.exec(x)?.[1], de = /(\d+d\d+)(?: \+ \d+)?(?: extra)? ([A-Z][a-z]+) damage/.exec(x), soin = /regains? (?:a number of Hit Points equal to |Hit Points equal to )?(\d+d\d+)/.exec(x), zone = FORMES.exec(x);
  const loin = String(c.range || "").replace(/ feet\b/, " ft.").replace(/ \((\d+) feet\)/, " ($1 ft.)").replace(/ \((\d+)-foot [a-z]+\)/, " ($1 ft.)"), effet = de ? `${de[1]} ${de[2]}` : soin ? `${soin[1]} healing` : "";
  return base("vibration", { src: "FHD", ...o }, { or: true, sub: `Arcane Vibration${o.arcane ? ` · ${o.arcane}` : ""}`, conc: /^Conc/.test(c.duration || ""),
    facts: { Vibration: `VP ${o.vp}`, "Casting time": temps(c.time), "Range / Area": case1(zone && !/\(/.test(loin) ? `${loin} (${zone[1]} ft.)` : loin, 18), Duration: duree(c.duration), "Attack / Save": sauve ? `${sauve.slice(0, 3).toUpperCase()} save` : /spell attack/.test(x) ? "Spell attack" : "", Effect: effet.length > 14 ? de?.[1] || soin?.[1] : effet, Cost: "1 Point", Spell: case1(c.spell || "None", 17) },
    tags: [grand(zone?.[2] || ""), de && "Damage", soin && "Healing", /or Ritual/.test(c.time || "") && "Ritual"].filter(Boolean), body: corps(x) });
}
