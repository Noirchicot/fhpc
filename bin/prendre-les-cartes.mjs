#!/usr/bin/env node
/* ══ PRENDRE LES CARTES DU SITE ═══════════════════════════════════════════
   `node bin/prendre-les-cartes.mjs <dossier du module> <fh-phb/docs/characters>` recopie le module de carte de Sowlreach
   dans `ui/cartes/`, et la table des Arcanes de la fiche.

   ⭐ UN SEUL CODE DESSINE LES CARTES DU SITE (Eric, 30/12 : « standardiser ce format à l'ensemble du site »). Il appartient à la fiche
   (`fh-phb/docs/characters/`). Le builder en tient une copie servie, jamais une version à lui : un défaut se corrige là-bas, puis
   ce script se relance.

   CE QU'IL CHANGE, ET RIEN D'AUTRE, parce que la loi du graphe versionné l'exige (lot 75) :
   · `.js` devient `.mjs`, dans les noms et dans les imports ;
   · chaque import relatif et chaque `url()` porte `?v=<N>`.
   Le garde `tests/cartes.test.mjs` défait ces deux gestes et compare les empreintes de `origine.json` : une retouche à la main rougit.

   `arcanes.js` vient de la fiche : le temps, la portée et la durée des 132 Vibrations n'existent dans aucune couche du builder.

   CE QU'IL NE PREND PAS : `niveaux` et `listes`, les tables de la fiche (près de 500 Ko) ; le builder a déjà ces données dans ses
   couches. `ui/cartes/` porte à leur place deux feuilles que `ui/builder/cartes.mjs` remplit depuis le record affiché. */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const [SOURCE, FICHE] = process.argv.slice(2), CIBLE = path.join(ROOT, "ui", "cartes");
if (!SOURCE || !FICHE) { console.error("Usage : node bin/prendre-les-cartes.mjs <dossier du module de carte> <fh-phb/docs/characters>"); process.exit(1); }
const N = fs.readFileSync(path.join(ROOT, "ui", "builder", "index.html"), "utf8").match(/shell\.mjs\?v=(\d+)/)[1];
const TEXTES = ["carte.js", "carte.css", "familles.js", "faits.js", "modeles.js", "modeles-objets.js", "materiel-srd.js", "arcanes.js"];
const POLICES = ["fonts/CormorantGaramond-Bold.woff2", "fonts/CormorantGaramond-OFL.txt"];
const empreinte = (octets) => crypto.createHash("sha256").update(octets).digest("hex");

fs.mkdirSync(path.join(CIBLE, "fonts"), { recursive: true });
const origine = {};
for (const nom of TEXTES) {
  const lu = fs.readFileSync(path.join(nom === "arcanes.js" ? FICHE : SOURCE, nom), "utf8");
  origine[nom] = empreinte(lu);
  const pose = nom.endsWith(".css")
    ? lu.replace(/url\((fonts\/[^)?]+)\)/g, `url(./$1?v=${N})`)
    : lu.replace(/(from\s+")(\.\/[\w-]+)\.js"/g, `$1$2.mjs?v=${N}"`);
  fs.writeFileSync(path.join(CIBLE, nom.replace(/\.js$/, ".mjs")), pose);
}
for (const nom of POLICES) {
  const octets = fs.readFileSync(path.join(SOURCE, nom));
  origine[nom] = empreinte(octets);
  fs.writeFileSync(path.join(CIBLE, nom), octets);
}
fs.writeFileSync(path.join(CIBLE, "origine.json"), `${JSON.stringify(origine, null, 2)}\n`);
console.log(`ui/cartes : ${TEXTES.length + POLICES.length} fichiers repris, ?v=${N}.`);
