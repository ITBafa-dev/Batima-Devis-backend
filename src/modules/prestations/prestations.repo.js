const db = require("../../config/db");

exports.list = async () => {
  const [rows] = await db.query(
    "SELECT * FROM prestations ORDER BY created_at DESC"
  );
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query(
    "SELECT * FROM prestations WHERE id = ?",
    [id]
  );
  return row || null;
};

exports.create = async (p) => {
  const [r] = await db.query(
    `INSERT INTO prestations
 (lot_id, categorie_id, designation, nom, unite,
  afficher_quantite,
  prix_unitaire_ht, prix_fourniture_ht,
  marge_pct, tva_pct,
  calcul_ouvrage, description)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`,
 [
  p.lot_id,
  p.categorie_id,
  p.designation,
  p.nom,
  p.unite,
  p.afficher_quantite ?? true, // ✅ fallback
  p.prix_unitaire_ht,
  p.prix_fourniture_ht,
  p.marge_pct,
  p.tva_pct,
  p.calcul_ouvrage,
  p.description,
]

  );
  return r.insertId;
};

exports.update = async (id, patch) => {
  const fields = [];
  const values = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    values.push(v);
  }

  if (!fields.length) return false;

  values.push(id);

  const [r] = await db.query(
    `UPDATE prestations SET ${fields.join(", ")} WHERE id = ?`,
    values
  );

  return r.affectedRows > 0;
};

exports.remove = async (id) => {
  const [r] = await db.query(
    "DELETE FROM prestations WHERE id = ?",
    [id]
  );
  return r.affectedRows > 0;
};
