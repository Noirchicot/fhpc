/* LOT 414 — UNE VERSION PLUS NEUVE ARRIVE PENDANT QUE LE SITE DEMANDE UN NIVEAU.
   📏 MESURÉ dans un vrai navigateur, avec le vrai serveur : un niveau pris hors du builder (la vue globale de la fiche, un autre
   appareil), puis `Level up` : le builder s'ouvrait sur son Menu. Le geste se jouait sur l'ancienne version, effaçait le
   fragment, et la version reçue rechargeait la page sans lui. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { stripComments } from "./source-scan.mjs";

const shell = stripComments(fs.readFileSync(new URL("../ui/builder/shell.mjs", import.meta.url), "utf8"));
const corps = (nom) => { const i = shell.indexOf(`async function ${nom}(`); assert.ok(i >= 0, nom); return shell.slice(i, shell.indexOf("\n}\n", i)); };

test("1 — la version reçue du personnage en cours se dit AVANT de le rouvrir, pour la campagne et pour le lieu", () => {
  const dites = [...shell.matchAll(/f\.geste === "recevoir" && f\.id === courant\)\) \{\s*([^\n]*)\s*([^\n]*)/g)];
  assert.equal(dites.length, 2, "les deux synchros");
  for (const [, un, deux] of dites) { assert.equal(un.trim(), "versionRecueRouvre = true;"); assert.match(deux, /kind: "ouvrirUnPersonnage", id: courant/); }
});

test("2 — l'arrivée du site attend alors le rechargement : elle n'efface pas le fragment, et ne joue aucun geste", () => {
  const c = corps("arriverDuSite"), garde = c.indexOf("if (versionRecueRouvre) return;");
  assert.ok(garde > 0, "la garde est là");
  for (const geste of ["retirerLArrivee(", "versLeManage(", "goToStep(", "applyDecisionAction("]   /* lot 417 : plus de niveaux ici, `#level` mène à Manage */) assert.ok(c.indexOf(geste) > garde, geste);
});
