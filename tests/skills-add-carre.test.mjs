/* LOT 427 — Eric, 31/12 : « Les boutons verts criants sont extrèmement moches, tu peux faire beaucoup mieux ! », puis son
   choix sur image : « Carré sombre, liseré vert ». Le `Add` de Tools & Trainings est un carré de la famille des boutons ;
   la coche d'un outil ou d'un training n'est plus un disque vert. NORMES `skills-add-carre-et-coche-sans-disque-vert`. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { stripComments } from "./source-scan.mjs";

const lis = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), "utf8");
const css = stripComments(lis("ui/builder/shell.css"));
const regle = (selecteur) => {
  const i = css.indexOf(`\n${selecteur} {`);
  assert.notEqual(i, -1, `la règle « ${selecteur} » existe`);
  return css.slice(i, css.indexOf("}", i) + 1);
};

test("1 — le Add est un carré de la famille : dans les trois listes du patron, à la cote d'un carré", () => {
  for (const s of [".skills-ajout,", ".skills-ajout::before,", ".skills-ajout::after,"]) {
    assert.ok(css.includes(`\n${s}\n`), `« ${s} » entre dans une liste du patron`);
  }
  const corps = regle("button.skills-ajout");
  for (const d of ["inline-size: var(--touch);", "min-inline-size: var(--touch);", "block-size: var(--touch);", "min-height: 0;", "padding: 0;",
    "--bouton-fond: var(--positive);", "justify-self: end;", "margin: var(--skills-deborde) 0;"]) {
    assert.ok(corps.includes(d), `le carré déclare « ${d} »`);
  }
  assert.match(css, /\nbutton\.skills-ajout::before \{ inset: var\(--bouton-retrait-v\); \}/, "corps peint de 40 dans la cible de 44");
  assert.match(css, /\nbutton\.skills-ajout::after \{ inset: calc\(var\(--bouton-retrait-v\) \+ var\(--bouton-lisere-marge\)\); \}/, "le liseré suit le corps");
});

test("2 — ⛔ plus de disque vert : ni rond, ni fond vert, ni relief à la main sur le Add", () => {
  const tout = [...css.matchAll(/([^{}]*skills-ajout[^{}]*)\{([^{}]*)\}/g)].filter(([, s]) => !/,\s*\n/.test(s)).map(([, s, c]) => `${s.trim()} { ${c} }`).join("\n");
  assert.doesNotMatch(tout, /border-radius: 50%/, "⛔ le Add n'est plus un rond");
  assert.doesNotMatch(tout, /background: var\(--positive\)/, "⛔ le vert ne remplit plus le bouton : il est le liseré");
  assert.doesNotMatch(tout, /box-shadow/, "⛔ le relief est celui du patron, pas un relief à la main");
  assert.doesNotMatch(tout, /--on-accent/, "l'encre est celle du bouton");
});

test("3 — le + est tracé dans l'encre du bouton, jamais un glyphe", () => {
  const signe = regle(".skills-ajout-signe");
  assert.match(signe, /linear-gradient\(currentColor, currentColor\) center \/ 100% 2px no-repeat,\s*linear-gradient\(currentColor, currentColor\) center \/ 2px 100% no-repeat;/);
  assert.doesNotMatch(signe, /font-size|content:/);
  const src = stripComments(lis("ui/builder/skills-step.mjs"));
  assert.match(src, /bouton\("skills-ajout", \[el\("span", "skills-ajout-signe"\)\], \(\)/, "le signe est un span vide");
  assert.doesNotMatch(src, /skills-ajout-signe", \[text\(/, "⛔ un « + » en texte");
});

test("4 — la coche : anneau vert et coche verte une fois acquise, rien à voir sinon, et les lunes ne sont pas touchées", () => {
  assert.doesNotMatch(css, /\.skills-rond\[data-active="true"\]::before \{[^}]*background: var\(--positive\)/, "⛔ le rond acquis n'est plus rempli de vert");
  assert.match(css, /\n\.skills-rond\[data-active="true"\]::before \{ border-color: var\(--positive\); \}/);
  assert.match(css, /\n\.skills-rond > \.skills-rond-marque:not\(\[data-signe\]\) \{ opacity: 0; font-size: var\(--t4\); font-weight: 700; \}/, "pas acquise : la coche garde sa place sans se voir");
  assert.match(css, /\n\.skills-rond\[data-active="true"\] > \.skills-rond-marque:not\(\[data-signe\]\) \{ opacity: 1; color: var\(--positive\); \}/);
  assert.match(css, /\n\.skills-rond\[data-lie="oui"\]::before \{ box-shadow: 0 0 0 3px var\(--lie\); \}/, "le halo du lié ne change pas");
  const coche = [...css.matchAll(/([^{}]*skills-rond-marque[^{}]*)\{([^{}]*)\}/g)].map(([, , c]) => c).join("\n");
  assert.doesNotMatch(coche, /display: none/, "⛔ une coche ne se retire pas de la page");
});

test("5 — le carré est déclaré à l'inventaire des boutons", () => {
  assert.match(lis("tests/bouton-inventaire.test.mjs"), /\n {2}"\.skills-ajout",\n/);
});
