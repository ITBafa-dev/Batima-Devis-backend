const db = require("../../db/db");

exports.insert = async (d) => {
  const [r] = await db.query(
    `INSERT INTO catalogue_option_valeurs
     (
       option_id,
       groupe_id,
       libelle,
       prix_ht,
       unite,
       localisation,
       surface_localisation,
       type,
       input_type
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      d.option_id,
      d.groupe_id ?? null,
      d.libelle,
      d.prix_ht,
      d.unite ?? null,
      d.localisation ?? false,
      d.surface_localisation ?? null, // ✅ NOUVEAU
      d.type,
      d.input_type,
    ]
  );

  return r.insertId;
};

exports.listByOption = async (optionId) => {
  const [rows] = await db.query(
    `SELECT *
     FROM catalogue_option_valeurs
     WHERE option_id = ?
     ORDER BY
       COALESCE(groupe_id, 0),
       id`,
    [optionId]
  );
  return rows;
};

exports.getById = async (id) => {
  const [[row]] = await db.query(
    `SELECT *
     FROM catalogue_option_valeurs
     WHERE id = ?`,
    [id]
  );
  return row;
};
exports.listAll = async () => {
  const [rows] = await db.query(`
    SELECT
      v.id                            AS valeur_id,
      v.libelle                       AS valeur_libelle,
      v.type,
      v.input_type,
      v.prix_ht,
      v.unite,
      v.localisation,
      v.surface_localisation,
      v.groupe_id,

      o.id                            AS option_id,
      o.libelle                       AS option_libelle,

      sp.id                           AS sous_prestation_id,
      sp.nom                          AS sous_prestation_nom,

      p.id                            AS prestation_id,
      p.nom                           AS prestation_nom,

      c.id                            AS categorie_id,
      c.nom                           AS categorie_nom,

      l.id                            AS lot_id,
      l.nom                           AS lot_nom,

      -- 🔥 LIBELLÉ COMPLET
      CONCAT(
        '[', l.nom, ' > ', c.nom, '] ',
        p.nom,
        IF(sp.id IS NOT NULL, CONCAT(' → ', sp.nom), ''),
        ' — Option : ', o.libelle,
        ' → Valeur : ', v.libelle
      ) AS libelle_complet

    FROM catalogue_option_valeurs v

    JOIN catalogue_options o
      ON o.id = v.option_id

    LEFT JOIN sous_prestations sp
      ON sp.id = o.sous_prestation_id

    JOIN prestations p
      ON p.id = COALESCE(o.prestation_id, sp.prestation_id)

    JOIN categories c
      ON c.id = p.categorie_id

    JOIN lots l
      ON l.id = p.lot_id

    ORDER BY
      p.lot_id,
      p.categorie_id,
      p.id,
      o.id,
      COALESCE(v.groupe_id, 0),
      v.id
  `);

  return rows;
};

exports.update = async (id, patch) => {
  const fields = [];
  const vals = [];

  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    vals.push(v ?? null); // accepte null pour groupe_id
  }

  if (!fields.length) return;

  vals.push(id);

  await db.query(
    `UPDATE catalogue_option_valeurs
     SET ${fields.join(", ")}
     WHERE id = ?`,
    vals
  );
};

exports.remove = async (id) => {
  await db.query(
    `DELETE FROM catalogue_option_valeurs
     WHERE id = ?`,
    [id]
  );
};
