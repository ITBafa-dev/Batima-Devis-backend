// src/services/categories.service.js
const repo = require("./categories.repo");

function badRequest(msg) {
  const err = new Error(msg);
  err.status = 400;
  return err;
}

function handleMysqlDuplicate(err) {
  if (err.code === "ER_DUP_ENTRY") {
    if (err.message.includes("uniq_lot_ordre")) {
      throw badRequest("Cet ordre est déjà utilisé dans ce lot. Choisis un autre emplacement.");
    }
    if (err.message.includes("uniq_lot_parent_nom")) {
      throw badRequest("Une catégorie avec ce nom existe déjà dans ce lot (ou sous cette catégorie parent).");
    }
  }
  throw err; // on relance si autre erreur
}

exports.list = async (lotId) => {
  return await repo.list(lotId);
};

exports.getById = async (id) => {
  if (!id || isNaN(id)) throw badRequest("ID invalide");
  const cat = await repo.getById(id);
  if (!cat) throw badRequest("Catégorie introuvable");
  return cat;
};

exports.getMaxOrdre = async (lotId) => {
  if (!lotId || isNaN(lotId)) throw badRequest("lotId invalide");
  return await repo.getMaxOrdre(lotId);
};

exports.create = async (data) => {
  const { lot_id, parent_id, nom, ordre } = data;

  if (!lot_id || !nom?.trim() || ordre === undefined || ordre === null) {
    throw badRequest("lot_id, nom et ordre sont obligatoires");
  }

  if (isNaN(lot_id) || isNaN(ordre)) {
    throw badRequest("lot_id et ordre doivent être des nombres");
  }

  try {
    return await repo.create({
      lot_id: Number(lot_id),
      parent_id: parent_id ? Number(parent_id) : null,
      nom: nom.trim(),
      ordre: Number(ordre),
    });
  } catch (err) {
    handleMysqlDuplicate(err);
    throw err;
  }
};

exports.update = async (id, patch) => {
  if (!id || isNaN(id)) throw badRequest("ID invalide");

  // Au moins un champ à modifier
  if (Object.keys(patch).length === 0) {
    throw badRequest("Aucune donnée à mettre à jour");
  }

  try {
    const updated = await repo.update(Number(id), patch);
    if (!updated) throw badRequest("Catégorie introuvable");
    return true;
  } catch (err) {
    handleMysqlDuplicate(err);
    throw err;
  }
};

exports.remove = async (id) => {
  if (!id || isNaN(id)) throw badRequest("ID invalide");
  const deleted = await repo.remove(Number(id));
  if (!deleted) throw badRequest("Catégorie introuvable");
  return true;
};