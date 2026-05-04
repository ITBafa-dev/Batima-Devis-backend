const db = require("../../db/db");

exports.insert = async (d) => {
  const [r] = await db.query(
    `INSERT INTO catalogue_options
(
  prestation_id,
  sous_prestation_id,
  libelle,
  type_affichage,
  prix_ht,
  tva,
  unite,
  multiplier_quantite,
  ordre,
  localisation,
  add_with_prestation,
  surface_localisation
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`,
    [
      d.prestation_id ?? null,
      d.sous_prestation_id ?? null,
      d.libelle,
      d.type_affichage,
      d.prix_ht ?? 0,
      d.tva ?? 20,
      d.unite ?? null,

      // ✅ NOUVEAU CHAMP
      d.multiplier_quantite ? 1 : 0,

      d.ordre ?? 0,
      d.localisation ? 1 : 0,
      d.add_with_prestation ? 1 : 0,
      d.surface_localisation ?? null,
    ]
  );

  return r.insertId;
};

exports.listAll = async () => {
  const [rows] = await db.query(`
    SELECT
      co.id                         AS option_id,
      co.libelle                    AS option_libelle,
      co.type_affichage,
      co.prix_ht,
      co.tva,
      (co.prix_ht * (1 + co.tva / 100)) AS prix_ttc,
      co.unite,
      co.localisation,
      co.add_with_prestation,
      co.surface_localisation,
      co.multiplier_quantite,
      co.ordre,

      sp.id                         AS sous_prestation_id,
      sp.nom                        AS sous_prestation_nom,
      sp.designation                AS sous_prestation_designation,

      p.id                          AS prestation_id,
      p.nom                         AS prestation_nom,
      p.designation                 AS prestation_designation,

      c.id                          AS categorie_id,
      c.nom                         AS categorie_nom,

      l.id                          AS lot_id,
      l.nom                         AS lot_nom,

      CONCAT(
        '[',
        l.nom, ' > ', c.nom,
        '] ',
        p.nom,
        IF(sp.id IS NOT NULL,
          CONCAT(' → ', sp.nom),
          ''
        ),
        ' — Option : ',
        co.libelle
      ) AS libelle_complet

    FROM catalogue_options co
    LEFT JOIN sous_prestations sp
      ON sp.id = co.sous_prestation_id
    LEFT JOIN prestations p
      ON p.id = COALESCE(co.prestation_id, sp.prestation_id)
    LEFT JOIN categories c
      ON c.id = p.categorie_id
    LEFT JOIN lots l
      ON l.id = p.lot_id

    ORDER BY
      l.ordre,
      c.ordre,
      p.nom,
      sp.nom,
      co.ordre
  `);

  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query(
    "SELECT * FROM catalogue_options WHERE id = ?",
    [id]
  );
  return row;
};

exports.listByPrestation = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM catalogue_options WHERE prestation_id = ? ORDER BY ordre",
    [id]
  );
  return rows;
};

exports.listBySousPrestation = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM catalogue_options WHERE sous_prestation_id = ? ORDER BY ordre",
    [id]
  );
  return rows;
};

exports.update = async (id, patch) => {
  const fields = [];
  const vals = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    vals.push(v);
  }

  if (!fields.length) return;

  vals.push(id);
  await db.query(
    `UPDATE catalogue_options SET ${fields.join(", ")} WHERE id = ?`,
    vals
  );
};

exports.remove = async (id) => {
  await db.query("DELETE FROM catalogue_options WHERE id = ?", [id]);
};
