// src/repositories/categories.repo.js
const db = require("../../config/db");

exports.list = async (lotId) => {
  if (lotId) {
    const [rows] = await db.query(
      `SELECT id, lot_id, parent_id, nom, ordre
       FROM categories
       WHERE lot_id = ?
       ORDER BY ordre ASC`,
      [lotId]
    );
    return rows;
  }

  const [rows] = await db.query(
    `SELECT id, lot_id, parent_id, nom, ordre
     FROM categories
     ORDER BY lot_id ASC, ordre ASC`
  );
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.query(
    `SELECT id, lot_id, parent_id, nom, ordre
     FROM categories
     WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
};

exports.getMaxOrdre = async (lotId) => {
  const [rows] = await db.query(
    `SELECT COALESCE(MAX(ordre), 0) AS maxOrdre
     FROM categories
     WHERE lot_id = ?`,
    [lotId]
  );
  return rows[0].maxOrdre;
};

exports.create = async ({ lot_id, parent_id, nom, ordre }) => {
  const [result] = await db.query(
    `INSERT INTO categories (lot_id, parent_id, nom, ordre)
     VALUES (?, ?, ?, ?)`,
    [lot_id, parent_id ?? null, nom, ordre]
  );
  return result.insertId;
};

exports.update = async (id, patch) => {
  const fields = [];
  const values = [];

  if (patch.lot_id !== undefined) {
    fields.push("lot_id = ?");
    values.push(patch.lot_id);
  }
  if (patch.parent_id !== undefined) {
    fields.push("parent_id = ?");
    values.push(patch.parent_id ?? null);
  }
  if (patch.nom !== undefined) {
    fields.push("nom = ?");
    values.push(patch.nom);
  }
  if (patch.ordre !== undefined) {
    fields.push("ordre = ?");
    values.push(patch.ordre);
  }

  if (fields.length === 0) return false;

  values.push(id);

  const [result] = await db.query(
    `UPDATE categories SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
  return result.affectedRows > 0;
};

exports.remove = async (id) => {
  const [result] = await db.query("DELETE FROM categories WHERE id = ?", [id]);
  return result.affectedRows > 0;
};