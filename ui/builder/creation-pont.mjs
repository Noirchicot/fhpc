/* ══ 🧬 LOT 415 — LA CRÉATION, POUR LE MANAGE DE LA FICHE ═══════════════════════════════════════════════════════
   ⚖️ Eric, 29/12, devant le Manage en ligne : *« On doit pouvoir changer la species dans modify »* ; *« Le builder n'est
   utile que pour la découverte au lvl 1 »*.
   Le Manage vit sur la fiche du site (fh-phb, `docs/characters/gestion.js`) ; ce qui sait changer une espèce — la pile, le
   carnet, la dérivation — vit ici. La fiche ouvre donc `creation-pont.html` en coulisse et lui parle par messages, comme
   le builder le fait avec elle pour les niveaux (`niveaux.mjs` ↔ `niveaux-pont.js`) : aucun des deux n'importe l'autre.

   de la fiche : { fh: "creation", n, doc, gestes? }   doc : le document entier, à CHAQUE message — le pont ne garde rien ;
                                                       gestes : { quoi: "espece", id } · { quoi: "pose", path, id } ·
                                                                { quoi: "ote", path }
   d'ici       : { fh: "creation", n, doc?, vue?, mot?, refus? }   doc : le document re-dérivé ; vue : ce qui se choisit ;
                                                       refus : pourquoi CE personnage ne se change pas ici

   ⛔ AUCUNE RÈGLE ICI. `decisions` dit ce qui se choisit, `rebuild` ce qui en sort ; ce module range et nomme. Même ce
      qu'une bourse permet encore se DEMANDE au carnet (`permis`), jamais à une table de coûts recopiée.
   ⛔ IL N'ÉCRIT NULLE PART — ni l'appareil, ni la campagne. C'est le `Save` du Manage qui écrit, par le serveur.
   ⛔ IL SUIT LA PILE DU DOCUMENT et ne la change pas : un livre en plus ou en moins est le geste de `Layers`, ou de la
      campagne. Il la RECALE seulement (lot 367) quand le builder a été mis à jour depuis. Un livre que cette page ne tient
      pas (celui du joueur, dans son Dropbox ; un livre de la table que cet appareil n'a jamais reçu) → `refus`, et le
      Manage renvoie au builder, qui sait aller le chercher.
   ⭐ CHANGER D'ESPÈCE EST LE `I changed my mind` DE L'ÉTAPE (`parcoursCancel`) SUIVI DU CHOIX : tout ce qui vivait sous
      `species` tombe, la nouvelle se pose. Les signatures des étapes ne bougent pas : le Manage ne sauve qu'un personnage
      dont rien ne reste à choisir. */
import { bootEngine } from "./engine.mjs?v=957";
import { gestesDAlignement, manifesteDeLaPile } from "./layers-ecran.mjs?v=957";
import { recalageDeLaPile } from "./recalage.mjs?v=957";
import { baseIndexedDb } from "./magasin.mjs?v=957";
import { lireLesLivresDeLaTable, avecLesLignes } from "./livres-de-la-table.mjs?v=957";
import { motDuChoix } from "./mot-du-choix.mjs?v=957";
import { traitsDeLEspece } from "../../src/modules/fh/traits.mjs?v=957";

export const MOT_PAS_NE_ICI = "This character was copied from elsewhere: it has no creation to change.";
export const MOT_LIVRE_AILLEURS = "This character uses a book that is not on this device. Open it in the builder to change its creation.";
export const MOT_SANS_CLASSE = "This character has no class yet: finish it in the builder.";
const CARACS = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
const majuscule = (t) => String(t).replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const sous = (racine) => (chemin) => typeof chemin === "string" && (chemin.startsWith(`${racine}.`) || chemin.startsWith(`${racine}[`));
const sousLEspece = sous("species");
/** De quoi choisir, en une ligne : les premières phrases, jamais un texte entier dans une liste. */
const court = (t) => { if (typeof t !== "string" || !t) return ""; if (t.length <= 220) return t; const coupe = t.slice(0, 220), fin = coupe.lastIndexOf(". "); return fin > 80 ? coupe.slice(0, fin + 1) : `${coupe.slice(0, coupe.lastIndexOf(" "))}…`; };

/** @param {{engine:{build:{verbs:object}, layers:{verbs:object}}}} p  le moteur, monté comme la page le monte */
export function creerLePontDeCreation({ engine }) {
  const V = engine.build.verbs, pile = engine.layers.verbs, query = pile.query;
  const donnees = (kind, id) => { const v = id ? query({ kind, id }) : null; return (v && v.record && v.record.data) || {}; };
  const competences = () => new Map((query({ kind: "skill" }) || []).map((v) => [v.record.slug || v.id.split(":").pop(), v.record.name]));

  /** La pile suit le document ; `null` : un livre qu'il déclare n'est pas monté ici. */
  function accorde(document) {
    const declares = document.build.layers.map((c) => c.id);
    if (declares.length === 0) return document;                       // jamais construit : `rebuild` adopte la pile montée
    const montes = new Set(pile.stack().map((c) => c.id));
    if (declares.some((id) => !montes.has(id))) return null;
    const gestes = gestesDAlignement(pile.stack(), declares);
    for (const id of gestes.eteindre) pile.disable({ id });
    for (const id of gestes.allumer) pile.enable({ id });
    const recale = recalageDeLaPile(document.build.layers, manifesteDeLaPile(pile.stack()));
    return recale ? { ...document, build: { ...document.build, layers: recale.layers } } : document;
  }

  /** Ce que le carnet permet encore sous une bourse : on pose, on relit, on ne garde rien. */
  function permis(document, chemin, valeur, plan) {
    try {
      const essai = V.decisions({ document: V.set({ document, path: chemin, value: valeur }).document }).decisions;
      return [plan, chemin].every((p) => { const e = essai.find((x) => x.path === p); return e && e.status !== "locked"; });
    } catch (_) { return false; }
  }

  const titreDe = (chemin) => (/^species\.lineage\[\d+\]$/.test(chemin) ? "Lineage"
    : /\.ability\[\d+\]$/.test(chemin) ? "Spellcasting ability"
      : /^species\.size\[\d+\]$/.test(chemin) ? "Size"
        : /^species\.originFeat\[\d+\]$/.test(chemin) ? "Origin feat"
          : /^species\.skills\[\d+\]$/.test(chemin) ? "Skill"
            : /skillBudget$/.test(chemin) ? "Skill points"
              : majuscule(chemin.replace(/^species\./, "").replace(/\[\d+\]/g, "").split(".").pop().replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()));

  function optionDe(chemin, id, espece, noms) {
    if (/^species\.lineage\[\d+\]$/.test(chemin)) {
      const l = (Array.isArray(espece.lineages) ? espece.lineages : []).find((x) => x && x.id === id);
      return { id, nom: (l && l.name) || majuscule(id), sous: (l && l.levels && l.levels["1"]) || "" };
    }
    if (/\.ability\[\d+\]$/.test(chemin)) return { id, nom: CARACS[id] || majuscule(id), sous: "" };
    if (typeof id === "string" && /^[a-z0-9-]+:[a-z-]+:/.test(id)) {
      const kind = id.split(":")[1], data = donnees(kind, id);
      return { id, kind, nom: motDuChoix(query, kind, id), sous: court(data.description) };
    }
    return { id, nom: noms.get(id) || majuscule(id), sous: "" };
  }

  /** Ce qui se choisit sous l'espèce, rangé pour une liste : une ligne par question, une par bourse. */
  function vueDe(document, decisions) {
    const par = new Map(decisions.map((d) => [d.path, d])), sp = par.get("species"), choisie = sp && sp.selected && sp.selected[0];
    const espece = donnees("species", choisie), noms = competences();
    const especes = ((sp && sp.options) || []).map((id) => {
      const v = query({ kind: "species", id }), d = donnees("species", id);
      /* ⛔ la préséance des traits n'a qu'un lieu (`traitsDeLEspece`) : on y lit les noms, on ne refusionne rien ici */
      const traits = (v && v.record ? traitsDeLEspece(v.record) : []).map((t) => t && t.name).filter(Boolean);
      return { id, nom: motDuChoix(query, "species", id), sous: [...new Set(traits)].join(", "),
        texte: (d.blurb && d.blurb.text) || "", ...(d.ligne ? { livre: d.ligne } : {}) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0));
    const lignes = [];
    for (const d of decisions) {
      if (!sousLEspece(d.path)) continue;
      const fige = d.status === "locked";
      if (/skillBudget$/.test(d.path)) {
        lignes.push({ path: d.path, genre: "bourse", titre: titreDe(d.path), etat: d.status, attendu: d.expected, pris: d.answered, reste: d.remaining,
          competences: (d.options || []).map((slug) => {
            const tenu = par.get(`${d.path}.${slug}`), rang = (tenu && tenu.selected && tenu.selected[0]) || null;
            return { id: slug, nom: noms.get(slug) || majuscule(slug), rang, rangs: ["novice", "adept", "expert"].map((r) => ({ id: r, nom: majuscule(r), ouvert: r === rang || permis(document, `${d.path}.${slug}`, r, d.path) })) };
          }) });
      } else if (/\]$/.test(d.path)) {
        lignes.push({ path: d.path, genre: "un", titre: titreDe(d.path), etat: d.status,
          pris: (d.selected || []).map((id) => optionDe(d.path, id, espece, noms)), options: (d.options || []).map((id) => optionDe(d.path, id, espece, noms)),
          ...(fige ? { mot: (d.options || []).length ? "This choice is no longer offered: pick another." : "This choice no longer applies: remove it." } : {}) });
      }
    }
    return { espece: choisie ? { id: choisie, nom: motDuChoix(query, "species", choisie) } : null, especes, lignes,
      reste: lignes.filter((l) => l.etat !== "answered").length };
  }

  const geste = {
    espece(document, { id }) {
      if (typeof id !== "string" || !query({ kind: "species", id })) throw new Error("This species is not in these rules.");
      for (const chemin of document.build.choices.map((c) => c && c.path).filter(sousLEspece)) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      return V.choose({ document, path: "species", ref: { kind: "species", id }, label: motDuChoix(query, "species", id) }).document;
    },
    pose(document, { path, id }) {
      if (!sousLEspece(path)) throw new Error("Only the species and its choices change here.");
      /* une réponse qui change emporte ce qui vivait sous elle (la caractéristique d'une lignée), comme un don qu'on reprend */
      const tenu = document.build.choices.find((c) => c && c.path === path), valeur = tenu && (tenu.ref ? tenu.ref.id : tenu.value);
      if (tenu && valeur !== id) for (const chemin of document.build.choices.map((c) => c && c.path).filter(sous(path))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      const o = optionDe(path, id, donnees("species", (document.build.choices.find((c) => c && c.path === "species") || { ref: {} }).ref.id), competences());
      return (o.kind ? V.choose({ document, path, ref: { kind: o.kind, id }, label: o.nom }) : V.set({ document, path, value: id, label: o.nom })).document;
    },
    ote(document, { path }) {
      if (!sousLEspece(path)) throw new Error("Only the species and its choices change here.");
      for (const chemin of document.build.choices.map((c) => c && c.path).filter((c) => c === path || sous(path)(c))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      return document;
    }
  };

  /** Un geste, ou le mot qui le refuse : le document d'avant reste alors celui qu'on tient. */
  function applique(document, demande) {
    const quoi = demande && demande.quoi;
    if (!Object.hasOwn(geste, quoi)) return { mot: "This cannot be done here." };
    try { return { document: geste[quoi](document, demande) }; } catch (e) { return { mot: e && e.message ? e.message : String(e) }; }
  }

  /** UNE question de la fiche, UNE réponse. @returns {{doc?:object, vue?:object, mot?:string, refus?:string}} */
  function repond({ doc, gestes = [] }) {
    if (!doc || typeof doc !== "object" || !doc.build || !Array.isArray(doc.build.choices) || !Array.isArray(doc.build.layers) || doc.fiche !== undefined) return { refus: MOT_PAS_NE_ICI };
    let document = accorde(structuredClone(doc)), mot;
    if (!document) return { refus: MOT_LIVRE_AILLEURS };
    for (const demande of Array.isArray(gestes) ? gestes : []) {
      const fait = applique(document, demande);
      if (fait.mot) mot = fait.mot; else document = fait.document;
    }
    let sorti;
    try { sorti = V.rebuild({ document }); } catch (e) {
      if (!e || e.name !== "BuildError") throw e;
      return { refus: /classe|class/i.test(e.message) && !document.build.choices.some((c) => c && c.path === "class") ? MOT_SANS_CLASSE : `The builder cannot rebuild this character here: ${e.message.split("\n")[0].slice(0, 200)}` };
    }
    const fautes = (V.validate({ document: sorti.document }).violations || []).filter((v) => v.path !== "species" && !sousLEspece(v.path)).map((v) => v.path || v.key);   // ce que l'espèce doit encore est déjà dit par ses lignes
    return { doc: sorti.document, vue: { ...vueDe(sorti.document, sorti.decisions), ailleurs: [...new Set(fautes)] }, ...(mot ? { mot } : {}) };
  }
  return { repond };
}

/* ══ LE CÂBLAGE — dans la page `creation-pont.html`, ouverte en coulisse par la fiche ═══════════════════════════════
   ⭐ LES LIVRES DE LA TABLE que l'appareil garde se montent comme au builder (lot 408) : sans eux, le personnage d'une
   campagne qui en ouvre déclare une couche que cette page n'aurait pas, et tout finirait en `refus`.
   ⛔ MÊME ORIGINE SEULEMENT : les lignes d'un livre ouvert par le MJ ne se disent pas à une page d'ailleurs. */
export async function servirLaCreation(fenetre) {
  const lignes = new Map();
  const livresDeLaTable = async () => {
    let livres = [];
    try { livres = await lireLesLivresDeLaTable(baseIndexedDb(fenetre.indexedDB)); } catch (_) { livres = []; }
    for (const l of livres) for (const [id, data] of Object.entries(l.lignes || {})) lignes.set(id, data);
    return livres;
  };
  const dit = (plus) => fenetre.parent.postMessage({ fh: "creation", ...plus }, fenetre.location.origin);
  let pont = null;
  try { pont = creerLePontDeCreation({ engine: await bootEngine({ livresDeLaTable, completer: (verbs) => avecLesLignes(verbs, lignes) }) }); } catch (e) {
    dit({ n: 0, refus: `The builder's rules could not be loaded: ${e && e.message ? e.message : e}` }); return;
  }
  fenetre.addEventListener("message", (e) => {
    if (e.source !== fenetre.parent || e.origin !== fenetre.location.origin || !e.data || e.data.fh !== "creation") return;
    let reponse;
    try { reponse = pont.repond(e.data); } catch (x) { reponse = { mot: `This did not work: ${x && x.message ? x.message : x}` }; }
    dit({ n: e.data.n, ...reponse });
  });
  dit({ n: 0, pret: true });
}
if (typeof window !== "undefined" && window.parent !== window && /creation-pont\.html$/.test(window.location.pathname)) servirLaCreation(window);
