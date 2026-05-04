const db = require("../../config/db");

exports.insert = async (data) => {
  const [r] = await db.query(
    `INSERT INTO clients 
     (nom, type_client, adresse, email, telephone, informations_supplementaires)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.nom,
      data.type_client ?? "particulier",
      data.adresse ?? null,
      data.email ?? null,
      data.telephone ?? null,
      data.informations_supplementaires ?? null,
    ]
  );
  return r.insertId;
};

exports.list = async (search) => {
  if (!search) {
    const [rows] = await db.query(
      "SELECT * FROM clients ORDER BY created_at DESC"
    );
    return rows;
  }

  const s = `%${search}%`;
  const [rows] = await db.query(
    `SELECT * FROM clients
     WHERE nom LIKE ?
        OR email LIKE ?
        OR telephone LIKE ?
        OR adresse LIKE ?
        OR informations_supplementaires LIKE ?
     ORDER BY created_at DESC`,
    [s, s, s, s, s]
  );
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query(
    "SELECT * FROM clients WHERE id = ?",
    [id]
  );
  return row;
};

exports.update = async (id, patch) => {
  const fields = [];
  const vals = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    vals.push(v ?? null);
  }

  if (!fields.length) return;

  vals.push(id);
  await db.query(
    `UPDATE clients SET ${fields.join(", ")} WHERE id = ?`,
    vals
  );
};

/* ✅ MANQUAIT ICI */
exports.remove = async (id) => {
  await db.query("DELETE FROM clients WHERE id = ?", [id]);
};
