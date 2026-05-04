const repo = require("./repo");
const db = require("../../db/db");

exports.create = async (data) => {
  // règle métier
  if (!data.prestation_id && !data.sous_prestation_id) {
    throw new Error(
      "Une option doit être liée à une prestation ou une sous-prestation"
    );
  }

  if (data.prestation_id && data.sous_prestation_id) {
    throw new Error(
      "Une option ne peut pas être liée aux deux"
    );
  }

  // 🔒 CONTRÔLE EXISTENCE EN BASE
  if (data.prestation_id) {
    const [[row]] = await db.query(
      "SELECT id FROM prestations WHERE id = ?",
      [data.prestation_id]
    );
    if (!row) {
      throw new Error("La prestation référencée n’existe pas");
    }
  }

  if (data.sous_prestation_id) {
    const [[row]] = await db.query(
      "SELECT id FROM sous_prestations WHERE id = ?",
      [data.sous_prestation_id]
    );
    if (!row) {
      throw new Error("La sous-prestation référencée n’existe pas");
    }
  }

  const id = await repo.insert(data);
  return repo.getById(id);
};

exports.listByPrestation = repo.listByPrestation;
exports.listBySousPrestation = repo.listBySousPrestation;
exports.getById = repo.getById;

exports.update = async (id, patch) => {
  await repo.update(id, patch);
  return repo.getById(id);
};
exports.listAll = repo.listAll;

exports.remove = repo.remove;
