const db = require("../../config/db");

exports.insert = async (data) => {
  const [r] = await db.query(
    `INSERT INTO biens
     (client_id, type_bien_id, nom, adresse, surface_totale)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.client_id,
      data.type_bien_id,
      data.nom ?? null,
      data.adresse ?? null,
      data.surface_totale ?? null,
    ]
  );
  return r.insertId;
};

exports.listByClient = async (clientId) => {
  const [rows] = await db.query(
    "SELECT * FROM biens WHERE client_id = ? ORDER BY created_at DESC",
    [clientId]
  );
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query("SELECT * FROM biens WHERE id = ?", [id]);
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

  await db.query(`UPDATE biens SET ${fields.join(", ")} WHERE id = ?`, vals);
};

exports.remove = async (id) => {
  await db.query("DELETE FROM biens WHERE id = ?", [id]);
};