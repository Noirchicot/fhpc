/* ══ UNE FAUSSE CAMPAGNE — lot 396 ════════════════════════════════════════════════════════════════
   ⭐ EXACTEMENT LA SURFACE HTTP QUE `ui/builder/campagne.mjs` APPELLE, et rien de plus : `GET /campaign`,
   `POST /campaign/sheets`, `GET /campaign/sheets/:nom`, `PUT /campaign/sheets/:nom/build`.
   ⚖️ SES RÉPONSES SUIVENT LE VRAI SERVEUR (dépôt `fh-worker`, `src/campaign.js`) : noms attendus, un prénom suffit, une
   fiche par joueur, une révision qui s'annonce, 409 avec la fiche tenue (`current`). Le trajet entier a été rejoué au
   navigateur contre le vrai code ; ici, on garde les décisions du builder.
   ⭐ Il note chaque requête (`requetes`) : les gardes y cherchent un code, une clé, une adresse. */

const plier = (s) => String(s).toLowerCase().trim();
export function fausseCampagne({ code = "FH2", titre = "Fate's Hand", mj = "Eric", clef = "clef-fausse", noms = ["Maren", "Sorrel"], livres = [] } = {}) {
  const fiches = [];
  const requetes = [];
  let coupee = false;
  const rep = (status, corps) => ({ status, ok: status < 300, json: async () => JSON.parse(JSON.stringify(corps)) });
  const attendu = (nom) => noms.find((n) => plier(nom) === plier(n) || plier(nom).startsWith(`${plier(n)} `));
  const deNom = (nom) => fiches.find((f) => plier(f.nom) === plier(nom)) || fiches.find((f) => plier(f.nom).startsWith(`${plier(nom)} `));
  const pleine = (f) => ({ name: f.nom, build: f.document, buildRevision: f.revision, play: null, playRevision: 0 });
  return {
    fiches, requetes,
    couper(v) { coupee = v; },
    retirer(id) { fiches.splice(fiches.findIndex((f) => f.document.id === id), 1); },
    poser(document, revision = 1) { fiches.push({ nom: document.name, document, revision }); },
    http: async (url, init = {}) => {
      requetes.push({ url, ...init });
      if (coupee) throw new TypeError("Failed to fetch");
      const h = init.headers || {}, u = new URL(url);
      const nom = decodeURIComponent(h["X-FH-Name"]), chemin = u.pathname.split("/").slice(2).map(decodeURIComponent);
      if (h["X-FH-Code"] !== code) return rep(403, { error: "unknown campaign code" });
      const dm = plier(nom) === plier(mj);
      if (dm && h.Authorization !== `Bearer ${clef}`) return h.Authorization ? rep(401, { error: "this is not the DM's key" }) : rep(401, { error: "the DM's key is needed", needKey: true });
      if (!dm && !attendu(nom)) return rep(403, { error: "this name is not in the campaign" });
      const mienne = dm ? null : deNom(nom);
      const campaign = { code, title: titre }, books = livres.map((name) => ({ id: plier(name), name }));
      const corps = init.body ? JSON.parse(init.body) : null;
      if (init.method === "GET" && chemin.length === 0) {
        if (dm) return rep(200, { role: "dm", campaign, books, sheets: fiches.map((f) => ({ id: f.document.id, name: f.nom, buildRevision: f.revision })) });
        return rep(200, mienne ? { role: "player", campaign, books, sheet: pleine(mienne) } : { role: "guest", campaign, books, sheet: null });
      }
      if (init.method === "POST" && chemin.length === 1) {
        const d = corps.document;
        if (fiches.some((f) => f.document.id === d.id)) return rep(409, { error: "this character is already in the campaign" });
        if (!dm && attendu(d.name) !== attendu(nom)) return rep(403, { error: `save this character under your own name, not ${d.name}` });
        if (!dm && mienne) return rep(409, { error: `${attendu(nom)} already has a sheet in this campaign` });
        fiches.push({ nom: d.name, document: d, revision: 1 });
        return rep(201, pleine(fiches.at(-1)));
      }
      const f = dm ? deNom(chemin[1]) : mienne;
      if (!f) return rep(404, { error: "no character has this name in the campaign" });
      if (init.method === "GET") return rep(200, pleine(f));
      if (corps.document.id !== f.document.id) return rep(409, { error: "this is another character" });
      if (corps.revision !== f.revision) return rep(409, { error: "conflict", current: pleine(f) });
      Object.assign(f, { nom: corps.document.name, document: corps.document, revision: f.revision + 1 });
      return rep(200, { ok: true, name: f.nom, buildRevision: f.revision });
    }
  };
}
