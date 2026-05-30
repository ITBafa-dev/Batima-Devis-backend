// backendDevis/src/modules/factures/services/factures.service.js

const db = require("../../../config/db");

const FacturesService = {

  async createFromDevis(devisId) {

    const [rows] = await db.query(
      "SELECT * FROM devis WHERE id = ?",
      [devisId]
    );

    const devis = rows[0];
    if (!devis) throw new Error("Devis introuvable");

    const [lignesDevis] = await db.query(
      "SELECT * FROM lignes_devis WHERE devis_id = ? ORDER BY ordre ASC, id ASC",
      [devisId]
    );

    // ===================== PRESTATIONS =====================

    const prestationIds = [
      ...new Set(
        lignesDevis
          .map(l => l.prestation_id)
          .filter(Boolean)
      )
    ];

    let prestationsMap = new Map();

    if (prestationIds.length) {

      const placeholders = prestationIds
        .map(() => "?")
        .join(",");

      const [rows] = await db.query(
        `SELECT id, nom FROM prestations
         WHERE id IN (${placeholders})`,
        prestationIds
      );

      rows.forEach(p => {
        prestationsMap.set(p.id, p.nom);
      });
    }

    // ===================== SOUS PRESTATIONS =====================

    const sousPrestIds = [
      ...new Set(
        lignesDevis
          .map(l => l.sous_prestation_id)
          .filter(Boolean)
      )
    ];

    let sousPrestMap = new Map();

    if (sousPrestIds.length) {

      const placeholders = sousPrestIds
        .map(() => "?")
        .join(",");

      const [rows] = await db.query(
        `SELECT id, nom FROM sous_prestations
         WHERE id IN (${placeholders})`,
        sousPrestIds
      );

      rows.forEach(sp => {
        sousPrestMap.set(sp.id, sp.nom);
      });
    }

    // ===================== OPTIONS =====================

    const optionIds = [
      ...new Set(
        lignesDevis
          .map(l => l.catalogue_option_valeur_id)
          .filter(Boolean)
      )
    ];

    let optionsMap = new Map();

    if (optionIds.length) {

      const placeholders = optionIds
        .map(() => "?")
        .join(",");

      const [rows] = await db.query(
        `SELECT id, libelle
         FROM catalogue_option_valeurs
         WHERE id IN (${placeholders})`,
        optionIds
      );

      rows.forEach(o => {
        optionsMap.set(o.id, o.libelle);
      });
    }

    // ===================== LOCALISATIONS =====================

    const localisationIds = [
      ...new Set(
        lignesDevis
          .map(l => l.localisation_id)
          .filter(Boolean)
      )
    ];

    let localisationsMap = new Map();

    if (localisationIds.length) {

      const placeholders = localisationIds
        .map(() => "?")
        .join(",");

      const [rows] = await db.query(
        `SELECT id, nom_affichage
         FROM localisations
         WHERE id IN (${placeholders})`,
        localisationIds
      );

      rows.forEach(loc => {
        localisationsMap.set(loc.id, loc.nom_affichage);
      });
    }

    const numeroFacture = `FAC-${Date.now()}`;

    const [result] = await db.query(
      `INSERT INTO factures (
        devis_id,
        client_id,
        titre,
        date_creation,
        total_ht,
        montant_tva,
        total_ttc,
        tva_pct,
        currency_symbol,
        created_at,
        updated_at,
        numero_facture
      ) VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?, NOW(), NOW(), ?)`,
      [
        devisId,
        devis.client_id,
        devis.titre,
        devis.total_ht,
        devis.montant_tva,
        devis.total_ttc,
        devis.tva_pct,
        devis.currency_symbol || "€",
        numeroFacture,
      ]
    );

    const factureId = result.insertId;

    for (const item of lignesDevis) {

      const quantite = Number(item.quantite || 1);
      const prixUnitaire = Number(item.prix_unitaire_ht || 0);
      const total = quantite * prixUnitaire;

      let designation = "Ligne";

      // ===================== DESIGNATION =====================

      if (item.type_ligne === "prestation") {

        designation =
          prestationsMap.get(item.prestation_id)
          || `Prestation ${item.id}`;
      }

      else if (item.type_ligne === "sous_prestation") {

        designation =
          sousPrestMap.get(item.sous_prestation_id)
          || `Sous prestation ${item.id}`;
      }

      else if (item.type_ligne === "option") {

        designation =
          optionsMap.get(item.catalogue_option_valeur_id)
          || `Option ${item.id}`;
      }

      else if (item.type_ligne === "localisation_detail") {

        designation =
          localisationsMap.get(item.localisation_id)
          || prestationsMap.get(item.prestation_id)
          || `Localisation ${item.id}`;
      }

      await db.query(
        `INSERT INTO facture_lignes (
          facture_id,
          designation,
          description,
          quantite,
          prix_unitaire,
          tva_pct,
          total,
          lot_id,
          ordre,
          prestation_id,
          sous_prestation_id,
          catalogue_option_id,
          catalogue_option_valeur_id,
          unite,
          type_ligne,
          parent_ligne_id,
          marge_pct,
          localisation_id,
          devis_ligne_id,
          est_option,
          incluse,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          factureId,
          designation,
          null,
          quantite,
          prixUnitaire,
          item.tva_pct || 20,
          total,
          item.lot_id || null,
          item.ordre || 0,
          item.prestation_id || null,
          item.sous_prestation_id || null,
          item.catalogue_option_id || null,
          item.catalogue_option_valeur_id || null,
          item.unite || null,
          item.type_ligne || "prestation",
          item.parent_ligne_id || null,
          item.marge_pct || 0,
          item.localisation_id || null,
          item.id,
          item.est_option || 0,
          item.incluse ?? 1,
        ]
      );
    }

    return factureId;
  },

  async getAll() {

    const [rows] = await db.query(`
      SELECT
        f.id,
        f.numero_facture,
        f.total_ht,
        f.montant_tva,
        f.total_ttc,
        f.created_at,
        f.client_id,
        f.tva_pct,
        f.currency_symbol,
        f.titre,
        'facture' AS type_facture,
        NULL AS client_nom
      FROM factures f

      UNION ALL

      SELECT
        fv.id,
        fv.numero_facture,
        fv.total_ht,
        fv.total_tva AS montant_tva,
        fv.total_ttc,
        fv.created_at,
        NULL AS client_id,
        NULL AS tva_pct,
        fv.devise AS currency_symbol,
        'Facture vierge' AS titre,
        'facture_vierge' AS type_facture,
        fv.client_nom
      FROM facture_vierge fv

      ORDER BY created_at DESC
    `);

    return rows;
  },

  async getById(id) {

    const [factureRows] = await db.query(
      `SELECT
        f.*,
        c.nom AS client_nom,
        c.email AS client_email,
        c.telephone AS client_telephone,
        c.adresse AS client_adresse,
        d.marge_pct,
        d.remise_pct,
        d.frais_fixe_ht,
        d.ajustement_ttc,
        d.montant_ajoute,
        d.montant_elimine,
        d.libelle_ajoute,
        d.libelle_elimine
       FROM factures f
       LEFT JOIN clients c ON c.id = f.client_id
       LEFT JOIN devis d ON d.id = f.devis_id
       WHERE f.id = ?`,
      [id]
    );

    const facture = factureRows[0];
    if (!facture) return null;

    const [lignes] = await db.query(`
      SELECT
        fl.*,

        l.nom AS lot_nom,

        p.nom AS prestation_nom,

        sp.nom AS sous_prestation_nom,

        cov.libelle AS option_nom,

        loc.nom_affichage AS localisation_nom

      FROM facture_lignes fl

      LEFT JOIN lots l
        ON l.id = fl.lot_id

      LEFT JOIN prestations p
        ON p.id = fl.prestation_id

      LEFT JOIN sous_prestations sp
        ON sp.id = fl.sous_prestation_id

      LEFT JOIN catalogue_option_valeurs cov
        ON cov.id = fl.catalogue_option_valeur_id

      LEFT JOIN localisations loc
        ON loc.id = fl.localisation_id

      WHERE fl.facture_id = ?

      ORDER BY
        fl.lot_id ASC,
        fl.ordre ASC,
        fl.id ASC
    `, [id]);

    return { facture, lignes };
  },

  async create(data) {

    const { facture, prestations } = data;

    let totalHT = 0;
    let totalTVA = 0;

    prestations.forEach((p) => {
      const total = Number(p.quantite) * Number(p.prix_unitaire);
      totalHT += total;
      totalTVA += total * (Number(p.tva) / 100);
    });

    const totalTTC = totalHT + totalTVA;

    const [result] = await db.query(
      `
      INSERT INTO facture_vierge (
        numero_facture,
        client_nom,
        client_email,
        client_tel,
        client_ville,
        date_facture,
        total_ht,
        total_tva,
        total_ttc,
        devise,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `,
      [
        `FAC-${Date.now()}`,
        facture.client_nom,
        facture.client_email,
        facture.client_tel,
        facture.client_ville,
        facture.date_facture || new Date(),
        totalHT,
        totalTVA,
        totalTTC,
        facture.devise || "TND",
      ]
    );

    const factureId = result.insertId;

    for (const p of prestations) {

      const total = Number(p.quantite) * Number(p.prix_unitaire);

      await db.query(
        `
        INSERT INTO facture_prestations (
          facture_id,
          designation,
          description,
          quantite,
          prix_unitaire,
          tva,
          total_ligne,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        `,
        [
          factureId,
          p.designation,
          p.description,
          p.quantite,
          p.prix_unitaire,
          p.tva,
          total,
        ]
      );
    }

    return factureId;
  },

  async getViergeById(id) {

    const [factureRows] = await db.query(
      "SELECT * FROM facture_vierge WHERE id = ?",
      [id]
    );

    const facture = factureRows[0];
    if (!facture) return null;

    const [prestations] = await db.query(
      "SELECT * FROM facture_prestations WHERE facture_id = ?",
      [id]
    );

    return { facture, prestations };
  },

  async delete(id, type) {

    if (type === "facture") {

      await db.query(
        "DELETE FROM facture_lignes WHERE facture_id = ?",
        [id]
      );

      await db.query(
        "DELETE FROM factures WHERE id = ?",
        [id]
      );

      return true;
    }

    if (type === "facture_vierge") {

      await db.query(
        "DELETE FROM facture_prestations WHERE facture_id = ?",
        [id]
      );

      await db.query(
        "DELETE FROM facture_vierge WHERE id = ?",
        [id]
      );

      return true;
    }

    throw new Error("Type de facture invalide");
  }
};

module.exports = FacturesService;