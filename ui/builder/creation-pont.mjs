/* ══ 🧬 LOT 415 — LA CRÉATION, POUR LE MANAGE DE LA FICHE ═══════════════════════════════════════════════════════
   ⚖️ Eric, 29/12, devant le Manage en ligne : *« On doit pouvoir changer la species dans modify »* ; *« Le builder n'est
   utile que pour la découverte au lvl 1 »*.
   Le Manage vit sur la fiche du site (fh-phb, `docs/characters/gestion.js`) ; ce qui sait changer une espèce — la pile, le
   carnet, la dérivation — vit ici. La fiche ouvre donc `creation-pont.html` en coulisse et lui parle par messages, comme
   le builder le fait avec elle pour les niveaux (`niveaux.mjs` ↔ `niveaux-pont.js`) : aucun des deux n'importe l'autre.

   de la fiche : { fh: "creation", n, doc, gestes?, livres?, lignes? }
                                                       doc : le document entier, à CHAQUE message — le pont ne garde rien
                                                             du personnage ;
                                                       gestes : { quoi: "espece", id } · { quoi: "fond", id } ·
                                                                { quoi: "pose", path, id } · { quoi: "ote", path }
                                                       livres : { id, name, version, lines } — les NOMS d'un livre de la table
                                                       lignes : { id, data } — UNE ligne prise, telle que le serveur la donne
   d'ici       : { fh: "creation", n, doc?, vue?, mot?, refus?, livres?, manque? }
                                                       doc : le document re-dérivé ; vue : ce qui se choisit ;
                                                       refus : pourquoi CE personnage ne se change pas ici ; avec `livres`,
                                                       les livres de la table qu'il déclare et que cette page n'a pas ;
                                                       manque : { id, livre } — les lignes qu'il a prises et qu'elle n'a pas :
                                                       RIEN n'est rendu tant qu'il en manque (un personnage re-dérivé sans la
                                                       ligne de son don perdrait ce don à l'écriture)

   ⛔ AUCUNE RÈGLE ICI. `decisions` dit ce qui se choisit, `rebuild` ce qui en sort ; ce module range et nomme. Même ce
      qu'une bourse permet encore se DEMANDE au carnet (`permis`), jamais à une table de coûts recopiée.
   ⛔ IL N'ÉCRIT NULLE PART — ni l'appareil, ni la campagne. C'est le `Save` du Manage qui écrit, par le serveur.
   ⛔ IL SUIT LA PILE DU DOCUMENT et ne la change pas : un livre en plus ou en moins est le geste de `Layers`, ou de la
      campagne. Il la RECALE seulement (lot 367) quand le builder a été mis à jour depuis. Un livre que cette page ne tient
      pas → `refus`. ⭐ LE SECOND APPAREIL (trouvé à l'essai avec le vrai serveur, 29/12) : le livre de campagne se déclare
      dans tout personnage né au builder, et l'iPad où le builder n'a jamais ouvert ce personnage ne l'a pas. Eric veut se
      passer du builder après le niveau 1 : la FICHE, qui lit déjà les livres ouverts à ce personnage, apporte donc leurs
      noms (`livres`) et les lignes prises (`lignes`). Ils se montent comme au démarrage (lot 408), pour la vie de la page ;
      rien n'entre au rayon de l'appareil. Reste refusé : le livre du joueur (son Dropbox), que seul le builder va chercher.
   ⭐ DEUX RACINES, PAS PLUS : `species` et `background` (l'Inheritance à Fate's Hand, l'arrière-plan au SRD) — ce que la vue
      d'Eric liste sous « Species » et « Feats & Inheritance ». La classe de départ et les caractéristiques restent aux étapes
      du builder : en changer défait bien plus qu'une ligne.
   ⭐ CHANGER D'ESPÈCE EST LE `I changed my mind` DE L'ÉTAPE (`parcoursCancel`) SUIVI DU CHOIX : tout ce qui vivait sous
      `species` tombe, la nouvelle se pose. Les signatures des étapes ne bougent pas : le Manage ne sauve qu'un personnage
      dont rien ne reste à choisir. */
import { bootEngine } from "./engine.mjs?v=957";
import { gestesDAlignement, manifesteDeLaPile } from "./layers-ecran.mjs?v=957";
import { recalageDeLaPile } from "./recalage.mjs?v=957";
import { baseIndexedDb } from "./magasin.mjs?v=957";
import { lireLesLivresDeLaTable, avecLesLignes, octetsDuLivre, lignesAPrendre } from "./livres-de-la-table.mjs?v=957";
import { coucheDuLivre, estUnLivreDeLaTable } from "./interrupteurs.mjs?v=957";
import { motDuChoix } from "./mot-du-choix.mjs?v=957";
import { traitsDeLEspece } from "../../src/modules/fh/traits.mjs?v=957";

export const MOT_PAS_NE_ICI = "This character was copied from elsewhere: it has no creation to change.";
export const MOT_LIVRE_AILLEURS = "This character uses a book that is not on this device. Open it in the builder to change its creation.";
export const MOT_LIGNE_ABSENTE = "This character took something from a book whose line could not be read here. Open it in the builder to change its creation.";
export const MOT_SANS_CLASSE = "This character has no class yet: finish it in the builder.";
const CARACS = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
const majuscule = (t) => String(t).replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const sous = (racine) => (chemin) => typeof chemin === "string" && (chemin.startsWith(`${racine}.`) || chemin.startsWith(`${racine}[`));
const RACINES = ["species", "background"];
/** La racine sous laquelle vit un chemin — `undefined` : ce pont n'y touche pas. Une racine elle-même en est une. */
const racineDe = (chemin) => (typeof chemin === "string" ? RACINES.find((r) => chemin === r || sous(r)(chemin)) : undefined);
/** De quoi choisir, en une ligne : les premières phrases, jamais un texte entier dans une liste. */
const court = (t) => { if (typeof t !== "string" || !t) return ""; if (t.length <= 220) return t; const coupe = t.slice(0, 220), fin = coupe.lastIndexOf(". "); return fin > 80 ? coupe.slice(0, fin + 1) : `${coupe.slice(0, coupe.lastIndexOf(" "))}…`; };

/** Une règle de la maison : née dans une couche Fate's Hand, ou RENOMMÉE par elle (le Hoddon porte l'id du Gnome). La fiche
 *  la cite alors FHD, pas SRD. ⛔ On lit la provenance que la pile rend, on ne compare aucun nom. */
const deLaMaison = (vue) => Boolean(vue && (/^fh:/.test(vue.id) || ((vue.provenance && vue.provenance.patchedBy) || []).some((p) => /^fh-/.test(p.by) && (p.applied || []).some((a) => a.path === "name"))));

/** @param {{engine:{build:{verbs:object}, layers:{verbs:object}}, lignes?:Map<string, object>}} p  le moteur, monté comme la
 *  page le monte ; `lignes` : la table que `avecLesLignes` lit (les lignes ouvertes), où entrent celles que la fiche apporte */
export function creerLePontDeCreation({ engine, lignes = new Map() }) {
  const V = engine.build.verbs, pile = engine.layers.verbs, query = pile.query;
  const donnees = (kind, id) => { const v = id ? query({ kind, id }) : null; return (v && v.record && v.record.data) || {}; };
  const competences = () => new Map((query({ kind: "skill" }) || []).map((v) => [v.record.slug || v.id.split(":").pop(), v.record.name]));

  /** Les livres de la table que la fiche apporte : celui que cette page n'a pas se monte, ÉTEINT, comme au démarrage (lot
   *  408) ; c'est le document qui l'allume (`accorde`). Celui qu'elle tient déjà reste : une couche ne se monte pas deux fois. */
  function monte(livres) {
    const bons = (Array.isArray(livres) ? livres : []).filter((l) => l && typeof l.id === "string" && Array.isArray(l.lines));
    for (const l of bons.sort((a, b) => (a.id < b.id ? -1 : 1))) {
      const id = coucheDuLivre(l.id);
      if (pile.stack().some((c) => c.id === id)) continue;
      let octets = null;
      try { octets = octetsDuLivre({ id: l.id, name: typeof l.name === "string" ? l.name : l.id, version: typeof l.version === "string" ? l.version : null, lines: l.lines }); } catch (_) { octets = null; }
      if (octets) try { pile.disable({ id: pile.register({ bytes: octets, origin: id }).id }); } catch (_) { /* une couche que le moteur refuse n'entre pas */ }
    }
  }

  /** La pile suit le document ; `{absents}` : les couches qu'il déclare et qui ne sont pas montées ici. */
  function accorde(document) {
    const declares = document.build.layers.map((c) => c.id);
    if (declares.length === 0) return { document };                   // jamais construit : `rebuild` adopte la pile montée
    const montes = new Set(pile.stack().map((c) => c.id)), absents = declares.filter((id) => !montes.has(id));
    if (absents.length) return { absents };
    const gestes = gestesDAlignement(pile.stack(), declares);
    for (const id of gestes.eteindre) pile.disable({ id });
    for (const id of gestes.allumer) pile.enable({ id });
    const recale = recalageDeLaPile(document.build.layers, manifesteDeLaPile(pile.stack()));
    return { document: recale ? { ...document, build: { ...document.build, layers: recale.layers } } : document };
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
        : /^(species|background)\.originFeat\[\d+\]$/.test(chemin) ? "Origin feat"
          : /^species\.skills\[\d+\]$/.test(chemin) ? "Skill"
            : /skillBudget$/.test(chemin) ? "Skill points"
              : /^background\.boost$/.test(chemin) ? "Ability boosts"
                : /anguages\[\d+\]$/.test(chemin) ? "Language"
                  : majuscule(chemin.replace(/\[\d+\]/g, "").split(".").pop().replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()));

  function optionDe(chemin, id, espece, noms) {
    if (/^species\.lineage\[\d+\]$/.test(chemin)) {
      const l = (Array.isArray(espece.lineages) ? espece.lineages : []).find((x) => x && x.id === id);
      return { id, nom: (l && l.name) || majuscule(id), sous: (l && l.levels && l.levels["1"]) || "" };
    }
    if (/\.ability\[\d+\]$/.test(chemin)) return { id, nom: CARACS[id] || majuscule(id), sous: "" };
    if (typeof id === "string" && /^[a-z0-9-]+:[a-z-]+:/.test(id)) {
      const kind = id.split(":")[1], data = donnees(kind, id);
      return { id, kind, nom: motDuChoix(query, kind, id), sous: court(data.description), ...(deLaMaison(query({ kind, id })) ? { maison: true } : {}), ...(data.ligne ? { livre: data.ligne } : {}) };
    }
    if (typeof id !== "string") return { id, nom: "", sous: "" };          // une valeur comptée (un boost) ne porte pas de nom
    return { id, nom: noms.get(id) || majuscule(id.replace(/-/g, " ")), sous: "" };
  }

  /** Ce qui se choisit sous l'espèce et sous l'arrière-plan, rangé pour une liste : une ligne par question, une par bourse. */
  function vueDe(document, decisions) {
    const par = new Map(decisions.map((d) => [d.path, d])), sp = par.get("species"), choisie = sp && sp.selected && sp.selected[0];
    const bg = par.get("background"), fondChoisi = bg && bg.selected && bg.selected[0];
    const espece = donnees("species", choisie), noms = competences();
    const especes = ((sp && sp.options) || []).map((id) => {
      const v = query({ kind: "species", id }), d = donnees("species", id);
      /* ⛔ la préséance des traits n'a qu'un lieu (`traitsDeLEspece`) : on y lit les noms, on ne refusionne rien ici */
      const traits = (v && v.record ? traitsDeLEspece(v.record) : []).map((t) => t && t.name).filter(Boolean);
      return { id, nom: motDuChoix(query, "species", id), sous: [...new Set(traits)].join(", "),
        texte: (d.blurb && d.blurb.text) || "", ...(deLaMaison(v) ? { maison: true } : {}), ...(d.ligne ? { livre: d.ligne } : {}) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0));
    /* un seul arrière-plan (l'Inheritance, livrée) ne se choisit pas : la liste reste vide, et la vue n'en fait pas une ligne */
    const fonds = bg && (bg.options || []).length > 1 ? bg.options.map((id) => {
      const d = donnees("background", id), dit = (x) => (Array.isArray(x) ? x.join(", ") : typeof x === "string" ? x.replace(/\s*\(see [^)]*\)/, "") : "");
      return { id, nom: motDuChoix(query, "background", id), sous: [dit(d.skill_proficiencies), dit(d.tool_proficiency), dit(d.feat)].filter(Boolean).join(" · "), ...(d.ligne ? { livre: d.ligne } : {}) };
    }).sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0)) : [];
    /* ce que tient une place sœur (`languages[0]` pour `languages[1]`) ne s'offre pas une seconde fois : le moteur refuse le
       document qui le porterait deux fois (ses invariants), et une liste n'offre pas ce qui sera refusé */
    const desSoeurs = (chemin) => { const m = /^(.*)\[\d+\]$/.exec(chemin); return new Set(m ? decisions.filter((x) => x.path !== chemin && x.path.startsWith(`${m[1]}[`) && /^\[\d+\]$/.test(x.path.slice(m[1].length))).flatMap((x) => x.selected || []) : []); };
    const lignes = [];
    for (const d of decisions) {
      const racine = racineDe(d.path);
      if (!racine || racine === d.path) continue;
      const fige = d.status === "locked";
      if (/skillBudget$/.test(d.path)) {
        lignes.push({ path: d.path, racine, genre: "bourse", titre: titreDe(d.path), etat: d.status, attendu: d.expected, pris: d.answered, reste: d.remaining,
          competences: (d.options || []).map((slug) => {
            const tenu = par.get(`${d.path}.${slug}`), rang = (tenu && tenu.selected && tenu.selected[0]) || null;
            return { id: slug, nom: noms.get(slug) || majuscule(slug), rang, rangs: ["novice", "adept", "expert"].map((r) => ({ id: r, nom: majuscule(r), ouvert: r === rang || permis(document, `${d.path}.${slug}`, r, d.path) })) };
          }) });
      } else if (d.path === "background.boost") {
        const points = (k) => { const c = document.build.choices.find((x) => x && x.path === `${d.path}.${k}`); return c && Number.isInteger(c.value) ? c.value : 0; };
        lignes.push({ path: d.path, racine, genre: "hausses", titre: titreDe(d.path), etat: d.status, attendu: d.expected, pris: d.answered, reste: d.remaining,
          caracs: (d.options || []).map((k) => ({ id: k, nom: CARACS[k] || majuscule(k), valeur: points(k), ouverts: [1, 2].filter((n) => n === points(k) || permis(document, `${d.path}.${k}`, n, d.path)) })) });
      } else if (/\]$/.test(d.path)) {
        lignes.push({ path: d.path, racine, genre: "un", titre: titreDe(d.path), etat: d.status,
          pris: (d.selected || []).map((id) => optionDe(d.path, id, espece, noms)), options: (d.options || []).filter((id) => !desSoeurs(d.path).has(id)).map((id) => optionDe(d.path, id, espece, noms)),
          ...(fige ? { mot: (d.options || []).length ? "This choice is no longer offered: pick another." : "This choice no longer applies: remove it." } : {}) });
      }
    }
    return { espece: choisie ? { id: choisie, nom: motDuChoix(query, "species", choisie) } : null, especes,
      fond: fondChoisi ? { id: fondChoisi, nom: motDuChoix(query, "background", fondChoisi) } : null, fonds, lignes,
      reste: lignes.filter((l) => l.etat !== "answered").length };
  }

  /** Changer ce qu'une racine désigne : tout ce qui vivait sous l'ancienne tombe, la nouvelle se pose (`parcoursCancel` puis le choix). */
  function change(document, racine, id) {
    if (typeof id !== "string" || !query({ kind: racine, id })) throw new Error(racine === "species" ? "This species is not in these rules." : "This background is not in these rules.");
    for (const chemin of document.build.choices.map((c) => c && c.path).filter(sous(racine))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
    return V.choose({ document, path: racine, ref: { kind: racine, id }, label: motDuChoix(query, racine, id) }).document;
  }

  const HORS = "Only the species, the background and their choices change here.";
  const geste = {
    espece: (document, { id }) => change(document, "species", id),
    fond: (document, { id }) => change(document, "background", id),
    pose(document, { path, id }) {
      if (!racineDe(path) || RACINES.includes(path)) throw new Error(HORS);
      /* une réponse qui change emporte ce qui vivait sous elle (la caractéristique d'une lignée), comme un don qu'on reprend */
      const tenu = document.build.choices.find((c) => c && c.path === path), valeur = tenu && (tenu.ref ? tenu.ref.id : tenu.value);
      if (tenu && valeur !== id) for (const chemin of document.build.choices.map((c) => c && c.path).filter(sous(path))) document = V.clear({ document, path: chemin, kind: "choice" }).document;
      const o = optionDe(path, id, donnees("species", (document.build.choices.find((c) => c && c.path === "species") || { ref: {} }).ref.id), competences());
      return (o.kind ? V.choose({ document, path, ref: { kind: o.kind, id }, label: o.nom }) : V.set({ document, path, value: id, ...(o.nom ? { label: o.nom } : {}) })).document;
    },
    ote(document, { path }) {
      if (!racineDe(path) || RACINES.includes(path)) throw new Error(HORS);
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
  function repond({ doc, gestes = [], livres, lignes: apportees }) {
    if (!doc || typeof doc !== "object" || !doc.build || !Array.isArray(doc.build.choices) || !Array.isArray(doc.build.layers) || doc.fiche !== undefined) return { refus: MOT_PAS_NE_ICI };
    monte(livres);
    for (const l of Array.isArray(apportees) ? apportees : []) if (l && typeof l.id === "string" && l.data && typeof l.data === "object" && !Array.isArray(l.data)) lignes.set(l.id, l.data);
    const accord = accorde(structuredClone(doc));
    /* seuls les livres de la table se demandent à la fiche ; celui du joueur reste l'affaire du builder */
    if (accord.absents) return { refus: MOT_LIVRE_AILLEURS, ...(accord.absents.every(estUnLivreDeLaTable) ? { livres: accord.absents.map((id) => id.slice(coucheDuLivre("").length)) } : {}) };
    let document = accord.document, mot;
    for (const demande of Array.isArray(gestes) ? gestes : []) {
      const fait = applique(document, demande);
      if (fait.mot) mot = fait.mot; else document = fait.document;
    }
    /* ⛔ une ligne prise et pas lue : on ne re-dérive pas à moitié. La fiche la demande au serveur et repose sa question. */
    const manque = lignesAPrendre(document, query);
    if (manque.length) return { manque, refus: MOT_LIGNE_ABSENTE };
    let sorti;
    try { sorti = V.rebuild({ document }); } catch (e) {
      if (!e || e.name !== "BuildError") throw e;
      /* un GESTE que le moteur refuse (ses invariants) n'est pas un personnage refusé : il ne se fait pas, on le dit, et le
         personnage d'avant le geste reste celui qu'on tient */
      if (Array.isArray(gestes) && gestes.length) {
        const avant = repond({ doc, livres, lignes: apportees });
        if (avant.doc) return { ...avant, mot: "This choice cannot be made: the builder’s rules refuse the character it would give." };
      }
      return { refus: /classe|class/i.test(e.message) && !document.build.choices.some((c) => c && c.path === "class") ? MOT_SANS_CLASSE : `The builder cannot rebuild this character here: ${e.message.split("\n")[0].slice(0, 200)}` };
    }
    const fautes = (V.validate({ document: sorti.document }).violations || []).filter((v) => !racineDe(v.path)).map((v) => v.path || v.key);   // ce que l'espèce ou l'arrière-plan doit encore est déjà dit par ses lignes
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
  try { pont = creerLePontDeCreation({ engine: await bootEngine({ livresDeLaTable, completer: (verbs) => avecLesLignes(verbs, lignes) }), lignes }); } catch (e) {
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
