const db = require("../../config/db");

exports.insert = async (d) => {
  const [r] = await db.query(
    `INSERT INTO catalogue_option_valeur_groupes (titre, ordre)
     VALUES (?, ?)`,
    [d.titre, d.ordre]
  );
  return r.insertId;
};

exports.getById = async (id) => {
  const [[row]] = await db.query(
    "SELECT * FROM catalogue_option_valeur_groupes WHERE id = ?",
    [id]
  );
  return row;
};

exports.listAll = async () => {
  const [rows] = await db.query(
    `SELECT * FROM catalogue_option_valeur_groupes
     ORDER BY ordre, id`
  );
  return rows;
};

exports.update = async (id, patch) => {
  const fields = [];
  const values = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    values.push(v);
  }

  if (!fields.length) return;

  values.push(id);

  await db.query(
    `UPDATE catalogue_option_valeur_groupes
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );
};

exports.remove = async (id) => {
  await db.query(
    "DELETE FROM catalogue_option_valeur_groupes WHERE id = ?",
    [id]
  );
};
