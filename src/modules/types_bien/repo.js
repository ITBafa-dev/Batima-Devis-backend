// src/modules/types_bien/repo.js

const db = require("../../config/db");

exports.list = async () => {
  const [rows] = await db.query("SELECT id, nom, description FROM types_bien ORDER BY nom ASC");
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query("SELECT id, nom, description FROM types_bien WHERE id = ?", [id]);
  return row || null;
};

exports.insert = async (data) => {
  const [result] = await db.query(
    "INSERT INTO types_bien (nom, description) VALUES (?, ?)",
    [data.nom, data.description || null]
  );
  return result.insertId;
};

exports.update = async (id, patch) => {
  const fields = [];
  const values = [];

  if (patch.nom !== undefined) {
    fields.push("nom = ?");
    values.push(patch.nom);
  }
  if (patch.description !== undefined) {
    fields.push("description = ?");
    values.push(patch.description);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.query(
    `UPDATE types_bien SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
};

exports.remove = async (id) => {
  await db.query("DELETE FROM types_bien WHERE id = ?", [id]);
};