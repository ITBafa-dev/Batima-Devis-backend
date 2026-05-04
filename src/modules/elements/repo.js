const db = require("../../config/db");

exports.insert = async (data) => {
  const [r] = await db.query(
    "INSERT INTO elements (nom) VALUES (?)",
    [data.nom]
  );
  return r.insertId;
};

exports.list = async () => {
  const [rows] = await db.query("SELECT * FROM elements ORDER BY nom");
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query("SELECT * FROM elements WHERE id = ?", [id]);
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

  await db.query(`UPDATE elements SET ${fields.join(", ")} WHERE id = ?`, vals);
};

exports.remove = async (id) => {
  await db.query("DELETE FROM elements WHERE id = ?", [id]);
};
