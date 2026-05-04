const db = require("../../config/db");

class SousPrestationService {
  async getAllByPrestation(prestationId) {
    const [rows] = await db.query(
      `SELECT sp.*, spg.titre AS groupe_titre 
       FROM sous_prestations sp 
       LEFT JOIN sous_prestation_groupes spg ON sp.groupe_id = spg.id 
       WHERE sp.prestation_id = ? 
       ORDER BY sp.groupe_id, sp.id`,
      [prestationId]
    );
    return rows;
  }

async create(data) {
  const {
    prestation_id,
    designation,
    nom,
    unite,
    quantite = 1,
    prix_unitaire_ht = 0,
    prix_fourniture_ht = 0,
    tva_pct = 20,
    description,
    groupe_id = null,
    add_with_prestation = true // ✅ AJOUT
  } = data;

  const [result] = await db.query(
    `INSERT INTO sous_prestations 
     (
       prestation_id,
       designation,
       nom,
       unite,
       quantite,
       add_with_prestation,
       prix_unitaire_ht,
       prix_fourniture_ht,
       tva_pct,
       description,
       groupe_id
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      prestation_id,
      designation,
      nom,
      unite,
      quantite,
      add_with_prestation,
      prix_unitaire_ht,
      prix_fourniture_ht,
      tva_pct,
      description || null,
      groupe_id
    ]
  );

  return { id: result.insertId, ...data, groupe_id, add_with_prestation };
}


  async update(id, data) {
    const fields = [];
    const values = [];

    if (data.designation !== undefined) { fields.push('designation = ?'); values.push(data.designation); }
    if (data.nom !== undefined) { fields.push('nom = ?'); values.push(data.nom); }
    if (data.unite !== undefined) { fields.push('unite = ?'); values.push(data.unite); }
    if (data.quantite !== undefined) { fields.push('quantite = ?'); values.push(data.quantite); }
    if (data.prix_unitaire_ht !== undefined) { fields.push('prix_unitaire_ht = ?'); values.push(data.prix_unitaire_ht); }
    if (data.prix_fourniture_ht !== undefined) { fields.push('prix_fourniture_ht = ?'); values.push(data.prix_fourniture_ht); }
    if (data.tva_pct !== undefined) { fields.push('tva_pct = ?'); values.push(data.tva_pct); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description || null); }
    if (data.add_with_prestation !== undefined) {
        fields.push('add_with_prestation = ?');
        values.push(data.add_with_prestation);
      }

    // ✅ AJOUT : gestion du groupe_id
    if (data.groupe_id !== undefined) {
      fields.push('groupe_id = ?');
      values.push(data.groupe_id === "" ? null : data.groupe_id); // "" → null en base
    }

    if (fields.length === 0) return null;

    values.push(id);

    await db.query(
      `UPDATE sous_prestations SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return { id: Number(id), ...data };
  }

  async delete(id) {
    await db.query('DELETE FROM sous_prestations WHERE id = ?', [id]);
    return true;
  }

  async getAll() {
    const [rows] = await db.query(
      `SELECT sp.*, spg.titre AS groupe_titre 
       FROM sous_prestations sp 
       LEFT JOIN sous_prestation_groupes spg ON sp.groupe_id = spg.id 
       ORDER BY sp.prestation_id, sp.groupe_id, sp.id`
    );
    return rows;
  }
  async listAllWithLibelleComplet() {
  const [rows] = await db.query(`
    SELECT
      sp.id                         AS id,
      sp.nom                        AS sous_prestation_nom,
      sp.designation                AS sous_prestation_designation,
      sp.unite,
      sp.quantite,
      sp.prix_unitaire_ht,
      sp.tva_pct,
      sp.add_with_prestation,

      spg.id                        AS groupe_id,
      spg.titre                     AS groupe_titre,

      p.id                          AS prestation_id,
      p.nom                         AS prestation_nom,
      p.designation                 AS prestation_designation,

      c.id                          AS categorie_id,
      c.nom                         AS categorie_nom,

      l.id                          AS lot_id,
      l.nom                         AS lot_nom,

      -- 🔥 LIBELLÉ COMPLET MÉTIER
      CONCAT(
        '[', l.nom, ' > ', c.nom, '] ',
        p.nom,
        ' → ',
        sp.nom
      ) AS libelle_complet

    FROM sous_prestations sp

    JOIN prestations p
      ON p.id = sp.prestation_id

    JOIN categories c
      ON c.id = p.categorie_id

    JOIN lots l
      ON l.id = p.lot_id

    LEFT JOIN sous_prestation_groupes spg
      ON spg.id = sp.groupe_id

    ORDER BY
      l.ordre,
      c.ordre,
      p.id,
      COALESCE(sp.groupe_id, 0),
      sp.id
  `);

  return rows;
}

}

module.exports = new SousPrestationService();