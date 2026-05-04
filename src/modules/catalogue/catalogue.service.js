const repo = require("./catalogue.repo");

exports.getLotsTree = async () => {
  const { lots, cats, pres, types } = await repo.getLots();

  // Construire arbre : lots -> categories -> prestations -> types
  const catsByLot = new Map();
  for (const c of cats) {
    if (!catsByLot.has(c.lot_id)) catsByLot.set(c.lot_id, []);
    catsByLot.get(c.lot_id).push({ ...c, prestations: [] });
  }

  const presByCat = new Map();
  for (const p of pres) {
    if (!presByCat.has(p.categorie_id)) presByCat.set(p.categorie_id, []);
    presByCat.get(p.categorie_id).push({ ...p, types: [] });
  }

  const typesByPre = new Map();
  for (const t of types) {
    if (!typesByPre.has(t.prestation_id)) typesByPre.set(t.prestation_id, []);
    typesByPre.get(t.prestation_id).push(t);
  }

  // Attacher types -> prestations
  for (const [catId, presList] of presByCat.entries()) {
    for (const p of presList) {
      p.types = typesByPre.get(p.id) || [];
    }
  }

  // Attacher prestations -> categories
  for (const [lotId, catList] of catsByLot.entries()) {
    for (const c of catList) {
      c.prestations = presByCat.get(c.id) || [];
    }
  }

  // Attacher categories -> lots
  const tree = lots.map((l) => ({
    ...l,
    categories: catsByLot.get(l.id) || [],
  }));

  return tree;
};

exports.searchPrestations = repo.searchPrestations;
exports.listLocalisations = repo.listLocalisations;
