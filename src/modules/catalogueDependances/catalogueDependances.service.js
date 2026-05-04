const db = require("../../db/db");

class CatalogueDependancesService {

  async listAll() {
    const [rows] = await db.query(
      `SELECT * FROM catalogue_dependances ORDER BY created_at DESC`
    );
    return rows;
  }

async listBySource(source_type, source_id) {
  const [rows] = await db.query(
    `
    SELECT
      d.*,

      -- libellé lisible selon le type
      CASE d.target_type

        WHEN 'sous_prestation' THEN
          CONCAT(
            p.nom, ' > ',
            sp.nom
          )

        WHEN 'option' THEN
          CONCAT(
            p2.nom, ' > ',
            o.libelle
          )

        WHEN 'option_valeur' THEN
          CONCAT(
            p3.nom, ' > ',
            o2.libelle, ' > ',
            ov.libelle
          )

      END AS target_label_complet

    FROM catalogue_dependances d

    -- ───── sous-prestation
    LEFT JOIN sous_prestations sp
      ON d.target_type = 'sous_prestation'
     AND d.target_id = sp.id
    LEFT JOIN prestations p
      ON sp.prestation_id = p.id

    -- ───── option
    LEFT JOIN catalogue_options o
      ON d.target_type = 'option'
     AND d.target_id = o.id
    LEFT JOIN prestations p2
      ON o.prestation_id = p2.id

    -- ───── option valeur
    LEFT JOIN catalogue_option_valeurs ov
      ON d.target_type = 'option_valeur'
     AND d.target_id = ov.id
    LEFT JOIN catalogue_options o2
      ON ov.option_id = o2.id
    LEFT JOIN prestations p3
      ON o2.prestation_id = p3.id

    WHERE d.source_type = ?
      AND d.source_id = ?
    `,
    [source_type, source_id]
  );

  return rows;
}


  async create(data) {
    const {
      source_type,
      source_id,
      target_type,
      target_id,
      auto_add = true,
      commentaire = null,
    } = data;

    const [res] = await db.query(
      `INSERT INTO catalogue_dependances
       (source_type, source_id, target_type, target_id, auto_add, commentaire)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        source_type,
        source_id,
        target_type,
        target_id,
        auto_add ? 1 : 0,
        commentaire,
      ]
    );

    return { id: res.insertId, ...data };
  }

  async update(id, patch) {
    const fields = [];
    const values = [];

    for (const [k, v] of Object.entries(patch)) {
      fields.push(`${k} = ?`);
      values.push(v);
    }

    if (fields.length === 0) return null;

    values.push(id);

    await db.query(
      `UPDATE catalogue_dependances
       SET ${fields.join(", ")}
       WHERE id = ?`,
      values
    );

    return { id, ...patch };
  }

  async remove(id) {
    await db.query(
      `DELETE FROM catalogue_dependances WHERE id = ?`,
      [id]
    );
    return true;
  }
}

module.exports = new CatalogueDependancesService();
