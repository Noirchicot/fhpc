/* ══ LE MOT D'UN CHOIX — lot 191 ══════════════════════════════════════════
   ⛔ JAMAIS UN ID NU À L'ÉCRAN. Un choix dont le record n'est plus dans la
   pile montée se NOMME, et il dit pourquoi il ne se résout pas.

   📏 LE DÉFAUT, VU EN LIGNE (v614) LE 2026-09-09 : le personnage de test
   d'Eric est un Araag (espèce Fate's Hand). Fate's Hand éteint depuis
   `Layers`, l'écran Species affichait

       fh:species:en:araag
       Granted automatically
       This step is settled. Change your mind if you want to start it over.

   — l'id nu, et un « settled » faux. C'est exactement le défaut du lot 181
   (*« une gemme achetée s'affichait `fh:gem:en:azurite` »*), réparé ce
   jour-là DANS `equipment-step.mjs` seulement.

   🔴 POURQUOI UN MODULE À PART, ET PAS `recordName` DANS `catalogue.mjs` :
   `recordName(query, kind, id)` rendait `id` quand le record manquait — et
   NEUF écrans en portaient leur propre copie (`skillLabel`, `featLabel`,
   `nomDuRecord`, `listeLabel`, `spellLabel`, `weaponLabel`, `renderFrame`,
   `nomAffiche`…), toutes avec le même repli sur l'id. *« Un organe que N
   écrans fabriquent sera oublié »* (mémoire de la maison) : le lot 181 a
   réparé UNE copie, les huit autres sont restées. Celui-ci est le SEUL
   endroit qui sait quoi dire d'un record absent, et il ne lit qu'UNE feuille
   (`interrupteurs.mjs`, qui n'importe rien) — il doit pouvoir servir
   `carnet.mjs` (le mot d'un verrou) comme `catalogue.mjs`, sans cycle.

   ⚖️ LA LOI (ARCHITECTURE.md) : *« une place réservée = présente, éteinte, un
   mot »* et *« un contenu sans sa règle s'affiche INERTE, sa règle nommée »*.
   Et l'asymétrie qu'Eric a levée le 09/09 — *« que le personnage ne se
   dissocie pas, pas trop grave »* — donc ON N'EFFACE PAS LE CHOIX : rien
   n'est effacé, tout revient quand la couche se rallume. On le MONTRE comme
   non résolu.

   ⚠️ LE NOM SAUVEGARDÉ N'EXISTE PAS DANS LE DOCUMENT : seul `ref.id` est
   écrit. Le mot affichable d'un record absent vient donc de l'id HUMANISÉ —
   dernier segment, tirets → espaces, majuscule — plus le refus nommé. Le
   même segment nomme déjà l'image de fiche (`imageDeFiche`, catalogue.mjs) :
   ce n'est pas une convention neuve.

   ⚖️ LE MOT NOMME L'INTERRUPTEUR QUI PORTE LE RECORD — Eric, 09/09, gravé
   dans `ARCHITECTURE.md` (§ « LES ESPÈCES FATE'S HAND SONT DU LORE ») :
   *« Araag comes with World — switch it on in Layers »* — c'est la FORME, et
   le nom est le LABEL de la table (rien n'est recopié ici). Ce qui rend le
   refus ACTIONNABLE : nommer la ligne de `Layers` que le joueur peut pousser.
   🔄 LOT 351 — Eric, 29/09 : *« Tout ou rien »*. `Layers` n'a plus qu'un
   interrupteur pour tout Fate's Hand, donc la phrase dit *« Araag comes with
   Fate's Hand — switch it on in Layers »* ; ⛔ nommer World, Destiny ou
   Trainings enverrait le joueur vers une ligne disparue.
   L'interrupteur se trouve par `interrupteurs.mjs` (une feuille sans import :
   dans quelle couche vit l'id, puis quel interrupteur porte cette couche —
   c'est un repli par préfixe, et sa tête dit pourquoi) ; un id dont la couche
   est inconnue retombe sur
   `MOT_HORS_PILE`, la voix de `ecran-mort.mjs` (*« a ruleset your layer
   stack no longer carries »*) — la pile est un jeu de règles pour le joueur,
   jamais « une couche ». */

import { interrupteurDUnId } from "./interrupteurs.mjs?v=981";

/** Le refus de DERNIER RECOURS — un record dont aucune couche connue ne
 *  répond (un préfixe étranger). Quand l'interrupteur se nomme, c'est lui
 *  qu'on lit, jamais ce mot. */
export const MOT_HORS_PILE = "not in this ruleset";

/** 📚 LOT 408 — le livre d'un choix que la table n'ouvre plus à ce personnage : aucun interrupteur à pousser. ⚠️ Brouillon anglais
 *  à Eric. */
export const MOT_LIVRE_FERME = "this book is no longer open to this character";
export const MOT_LIVRE_FERME_COURT = "book closed";

/** 📚 LOT 408 — L'INFO D'UNE LIGNE DE LIVRE QU'ON N'A PAS ENCORE : la fenêtre s'ouvre tout de suite, la coquille demande la ligne au
 *  serveur (`action.ligne`), puis la fenêtre se relit. `null` : le record est entier, l'appelant écrit son info comme avant.
 *  ⚠️ Brouillons anglais à Eric. */
export const MOT_LIGNE_DEMANDEE = "Opening your DM's book…";
export const MOT_LIGNE_ABSENTE = "This line could not be read. Go online, sign in, and tap it again.";
export function infoALire(view, relire) {
  const livre = view && view.record && view.record.data && view.record.data.ligne;
  return livre ? { kind: "popup", titre: view.record.name, texte: MOT_LIGNE_DEMANDEE, ligne: { id: view.id, livre, relire } } : null;
}

/** 📚 LOT 408 — le texte d'une ligne de livre, entre ce qu'elle demande et le livre d'où elle vient. ⭐ Une condition qu'on ne sait
 *  pas vérifier (« Elf ») se montre, elle ne se tait pas (`invocationInfo`). Un record qui n'est pas d'un livre : son texte, seul. */
export function avecSonLivre(id, data, texte) {
  const sw = interrupteurDUnId(id);
  return sw && sw.table ? [data.prerequisite && `Prerequisite: ${data.prerequisite}`, texte, sw.label].filter(Boolean).join("\n\n") : texte;
}

/** Le refus qui nomme l'interrupteur — la forme d'Eric (09/09) :
 *  « comes with <l'interrupteur> — switch it on in Layers » ; depuis le lot 351,
 *  « comes with Fate's Hand — switch it on in Layers ». */
export function motDuRefus(id) {
  const sw = interrupteurDUnId(id);
  if (sw && sw.table) return `comes with ${sw.label} — ${MOT_LIVRE_FERME}`;
  return sw ? `comes with ${sw.label} — switch it on in Layers` : `— ${MOT_HORS_PILE}`;
}

/** Le dernier segment d'un identifiant, humanisé : `fh:species:en:araag` →
 *  « Araag », `fh:training:en:language-elf` → « Language elf ». Un slug sans
 *  deux-points (« stealth ») passe tel quel, capitalisé.
 *  ⛔ Ce n'est PAS un nom de record — c'est le mot de secours d'un record que
 *  la pile ne porte pas. Quand le record existe, c'est SON `name` qu'on lit. */
export function motHumainDeLId(id) {
  const brut = String(id === null || id === undefined ? "" : id).split(":").pop().replace(/[-_]+/g, " ").trim();
  return brut ? brut[0].toUpperCase() + brut.slice(1) : "";
}

/** Le mot d'un record que la pile NE PORTE PAS : « Araag comes with Fate's
 *  Hand — switch it on in Layers ». ⛔ Jamais l'id. */
export function motDUnRecordAbsent(id) {
  const sw = interrupteurDUnId(id);
  if (sw && sw.table) return `${motHumainDeLId(id)} — ${MOT_LIVRE_FERME_COURT}`;   // une porte n'a qu'une ligne : le livre se lit dans le refus
  return `${motHumainDeLId(id) || "Unknown"} ${motDuRefus(id)}`;
}

/** LE MOT D'UN CHOIX — le nom du record s'il se résout, sinon le slug
 *  humanisé plus le refus nommé. Chaque écran qui affiche un choix passe
 *  par ici : Species, Class, Inheritance, Background, Equipment, le Sheet.
 *  @param {Function} query  le lecteur de couches (`layers.verbs.query`)
 *  @param {string} kind     le genre du record
 *  @param {string} id       l'identifiant écrit dans le document
 *  @returns {string} un mot — `""` sans id (rien à nommer) */
export function motDuChoix(query, kind, id) {
  if (id === null || id === undefined || id === "") return "";
  const view = typeof query === "function" ? query({ kind, id }) : null;
  const nom = view && view.record ? view.record.name : null;
  return typeof nom === "string" && nom.length > 0 ? nom : motDUnRecordAbsent(id);
}
