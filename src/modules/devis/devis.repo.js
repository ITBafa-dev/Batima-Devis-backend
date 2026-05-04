const db = require("../../config/db");

// INSERT DEVIS
exports.insertDevis = async (data) => {
  const [rows] = await db.query("SELECT * FROM settings LIMIT 1");
  const settings = rows[0] || {};

  const sql = `
    INSERT INTO devis (
      client_id,
      titre,
      date,
      status,
      tva_pct,
      marge_pct,
      remise_pct,
      frais_fixe_ht,
      ajustement_ttc,
      montant_ajoute,
      montant_elimine,
      libelle_ajoute,
      libelle_elimine,
      total_ht,
      montant_tva,
      total_ttc,
      currency_symbol
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    data.client_id,
    data.titre,
    data.date || new Date().toISOString().split("T")[0],
    data.status || "brouillon",
    data.tva_pct ?? 20,
    data.marge_pct ?? 0,
    data.remise_pct ?? 0,
    data.frais_fixe_ht ?? 0,
    data.ajustement_ttc ?? 0,
    data.montant_ajoute ?? 0,
    data.montant_elimine ?? 0,
    data.libelle_ajoute ?? "",
    data.libelle_elimine ?? "",
    data.total_ht ?? 0,
    data.montant_tva ?? 0,
    data.total_ttc ?? 0,
    settings.currencySymbol || "EUR"
  ];

  const [result] = await db.query(sql, values);

  return result.insertId;
};

exports.getLignesByDevisId = async (devis_id) => {
  if (!devis_id) throw new Error("devis_id requis");

  // =========================================================
  // ✅ NOUVEAU : SI OPTION FORFAIT => quantite = 1
  // =========================================================
  await db.query(
    `
    UPDATE lignes_devis ld
    JOIN catalogue_options co ON co.id = ld.catalogue_option_id
    SET ld.quantite = 1
    WHERE ld.devis_id = ?
      AND ld.type_ligne = 'option'
      AND ld.catalogue_option_id IS NOT NULL
      AND co.multiplier_quantite = 0
    `,
    [devis_id]
  );

  // =========================================================
  // ✅ 1) UPDATE AUTO : ligne (option + valeur) => prix = somme
  // =========================================================
  await db.query(
    `
    UPDATE lignes_devis ld
    JOIN catalogue_options co ON co.id = ld.catalogue_option_id
    JOIN catalogue_option_valeurs cov ON cov.id = ld.catalogue_option_valeur_id
    SET ld.prix_unitaire_ht = ROUND(
      (COALESCE(ld.quantite, 0) * COALESCE(co.prix_ht, 0)) +
      (COALESCE(ld.quantite, 0) * COALESCE(cov.prix_ht, 0)),
      2
    )
    WHERE ld.devis_id = ?
      AND ld.catalogue_option_id IS NOT NULL
      AND ld.catalogue_option_valeur_id IS NOT NULL
    `,
    [devis_id]
  );

  // =========================================================
  // ✅ 2) SELECT (TON CODE ORIGINAL INTACT)
  // =========================================================
  const [rows] = await db.query(
    `
    SELECT
      ld.id,
      ld.devis_id,
      ld.prestation_id,
      ld.sous_prestation_id,
      ld.catalogue_option_id,
      ld.catalogue_option_valeur_id,
      ld.quantite,
      ld.unite,
      ROUND(ld.prix_unitaire_ht, 4) AS prix_unitaire_ht,
      ld.tva_pct,
      ld.localisation_id,
      ld.est_option,
      ld.incluse,
      ld.lot_id,
      ld.ordre,
      ld.type_ligne,
      ld.parent_ligne_id,
      ld.created_at,
      ld.updated_at,

      loc.nom_affichage AS localisation_nom,

      COALESCE(co.prix_ht, 0)  AS option_prix_ht,
      COALESCE(cov.prix_ht, 0) AS valeur_prix_ht,
      co.libelle               AS option_nom,
      cov.libelle              AS option_valeur_libelle,
      co.unite                 AS option_unite,
      cov.unite                AS valeur_unite,

      COALESCE(
        ld.prestation_id,
        sp.prestation_id,
        co.prestation_id,
        co_souspresta.prestation_id
      ) AS prestation_racine_id,

      COALESCE(
        p.nom,
        p_sp.nom,
        co_p.nom,
        co_souspresta_p.designation,
        co.libelle,
        '[Prestation sans nom]'
      ) AS prestation_racine_nom,

      p.nom  AS prestation_nom_direct,
      sp.nom AS sous_prestation_nom,

      COALESCE(
        p.categorie_id,
        p_sp.categorie_id,
        co_p.categorie_id,
        co_souspresta_p.categorie_id
      ) AS categorie_id,

      COALESCE(cat.nom, cat_sp.nom, cat_co.nom, cat_co_sous.nom) AS categorie_nom,
      COALESCE(lot.nom, lot_sp.nom, lot_co.nom, lot_co_sous.nom) AS lot_nom,

      TRIM(CONCAT(
        CASE
          WHEN ld.type_ligne = 'prestation' THEN
            COALESCE(p.nom, p_sp.nom, co_souspresta_p.designation, co_p.nom, '')
          ELSE ''
        END,
        CASE 
          WHEN ld.type_ligne = 'sous_prestation' AND sp.nom IS NOT NULL
          THEN CONCAT('→ ', sp.nom)
          ELSE ''
        END,
        CASE 
          WHEN ld.type_ligne = 'option' AND co.libelle IS NOT NULL
          THEN CONCAT(' + ', co.libelle)
          ELSE ''
        END,
        CASE 
          WHEN ld.type_ligne = 'option' AND cov.libelle IS NOT NULL
          THEN CONCAT(' : ', cov.libelle)
          ELSE ''
        END,
        CASE 
          WHEN ld.type_ligne = 'localisation_detail' AND loc.nom_affichage IS NOT NULL
          THEN CONCAT(' (', loc.nom_affichage, ')')
          ELSE ''
        END
      )) AS libelle_ligne_affichage

    FROM lignes_devis ld
    LEFT JOIN prestations p ON p.id = ld.prestation_id
    LEFT JOIN sous_prestations sp ON sp.id = ld.sous_prestation_id
    LEFT JOIN prestations p_sp ON p_sp.id = sp.prestation_id
    LEFT JOIN catalogue_options co ON co.id = ld.catalogue_option_id
    LEFT JOIN prestations co_p ON co_p.id = co.prestation_id
    LEFT JOIN sous_prestations co_souspresta ON co_souspresta.id = co.sous_prestation_id
    LEFT JOIN prestations co_souspresta_p ON co_souspresta_p.id = co_souspresta.prestation_id
    LEFT JOIN catalogue_option_valeurs cov ON cov.id = ld.catalogue_option_valeur_id
    LEFT JOIN localisations loc ON loc.id = ld.localisation_id
    LEFT JOIN categories cat ON cat.id = p.categorie_id
    LEFT JOIN lots lot ON lot.id = p.lot_id
    LEFT JOIN categories cat_sp ON cat_sp.id = p_sp.categorie_id
    LEFT JOIN lots lot_sp ON lot_sp.id = p_sp.lot_id
    LEFT JOIN categories cat_co ON cat_co.id = co_p.categorie_id
    LEFT JOIN lots lot_co ON lot_co.id = co_p.lot_id
    LEFT JOIN categories cat_co_sous ON cat_co_sous.id = co_souspresta_p.categorie_id
    LEFT JOIN lots lot_co_sous ON lot_co_sous.id = co_souspresta_p.lot_id

    WHERE ld.devis_id = ?

    ORDER BY 
      COALESCE(ld.ordre, 999999) ASC,
      CASE ld.type_ligne
        WHEN 'prestation'          THEN 1
        WHEN 'sous_prestation'     THEN 2
        WHEN 'localisation_detail' THEN 3
        WHEN 'option'              THEN 4
        ELSE 5
      END ASC,
      ld.created_at ASC
    `,
    [devis_id]
  );

  // =========================================================
  // ✅ 3) TON SPLIT EXISTANT (INTOUCHÉ)
  // =========================================================
  const result = [];

  for (const r of rows) {
    const hasBoth =
      r.catalogue_option_id != null && r.catalogue_option_valeur_id != null;

    if (!hasBoth) {
      result.push(r);
      continue;
    }

    const qty = Number(r.quantite || 0);
    const optUnit = Number(r.option_prix_ht || 0);
    const valUnit = Number(r.valeur_prix_ht || 0);

    const optTotal = Number((qty * optUnit).toFixed(2));
    const valTotal = Number((qty * valUnit).toFixed(2));

    result.push({
      ...r,
      id: `${r.id}_OPT`,
      _source_ligne_id: r.id,
      _split_type: "option",
      type_ligne: "option",
      catalogue_option_valeur_id: null,
      libelle_ligne_affichage: `+ ${r.option_nom || "Option"}`,
      unite: r.option_unite || r.unite || "unité",
      prix_unitaire_ht: optTotal,
    });

    result.push({
      ...r,
      id: `${r.id}_VAL`,
      _source_ligne_id: r.id,
      _split_type: "valeur",
      type_ligne: "option",
      catalogue_option_id: null,
      libelle_ligne_affichage: `${r.option_valeur_libelle || "Valeur option"}`,
      unite: r.valeur_unite || r.unite || "unité",
      prix_unitaire_ht: valTotal,
    });
  }

  return result;
};


exports.getLignesRegroupeesParPrestation = async (devis_id) => {
  const [rows] = await db.query(
    `
    SELECT 
      COALESCE(ld.prestation_id, sp.prestation_id) AS prestation_id,
      COALESCE(p.nom, p_sp.nom)    AS prestation_nom,
      
      GROUP_CONCAT(DISTINCT sp.nom)        AS sous_prestations,
      GROUP_CONCAT(DISTINCT loc.nom_affichage)     AS localisations,
      
      SUM(ld.quantite)                             AS quantite_totale,
      MAX(ld.unite)                                AS unite,
      MAX(ld.prix_unitaire_ht)                     AS prix_unitaire_ht,
      ROUND(SUM(ld.quantite * ld.prix_unitaire_ht), 2) AS montant_ht,

      JSON_ARRAYAGG(
        JSON_OBJECT(
          'id', ld.id,
          'type_ligne', ld.type_ligne,
          'quantite', ld.quantite,
          'localisation_nom', loc.nom_affichage,
          'sous_prestation_nom', sp.nom
        )
      ) AS lignes_detaillees

    FROM lignes_devis ld
    LEFT JOIN prestations p ON p.id = ld.prestation_id
    LEFT JOIN sous_prestations sp ON sp.id = ld.sous_prestation_id
    LEFT JOIN prestations p_sp ON p_sp.id = sp.prestation_id
    LEFT JOIN localisations loc ON loc.id = ld.localisation_id

    WHERE ld.devis_id = ?
      AND ld.type_ligne IN ('prestation', 'sous_prestation', 'localisation_detail')

    GROUP BY 
      COALESCE(ld.prestation_id, sp.prestation_id),
      COALESCE(p.nom, p_sp.nom)

    ORDER BY MIN(ld.ordre), MIN(ld.created_at)
    `,
    [devis_id]
  );

  return rows;
};

async function computeQuantiteFromLocalisations(devis_id, prestation_id) {
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total
     FROM lignes_devis
     WHERE devis_id = ?
       AND prestation_id = ?
       AND type_ligne = 'localisation_detail'
       AND localisation_id IS NOT NULL`,
    [devis_id, prestation_id]
  );

  return Number(rows[0]?.total || 0);
}

async function computeQuantiteFromPrestationLocalisations(devis_id, prestation_id) {
  const [rows] = await db.query(
    `
    SELECT COALESCE(SUM(quantite), 0) AS total
    FROM lignes_devis
    WHERE devis_id = ?
      AND prestation_id = ?
      AND type_ligne = 'localisation_detail'
    `,
    [devis_id, prestation_id]
  );

  return Number(rows[0]?.total || 0);
}



exports.insertLigne = async (devis_id, data) => {
  // Vérifications rapides (inchangées)
  if (data.prestation_id) {
    const [exists] = await db.query(
      "SELECT 1 FROM prestations WHERE id = ? LIMIT 1",
      [data.prestation_id]
    );
    if (!exists.length) {
      throw new Error(`Prestation ID ${data.prestation_id} n'existe pas`);
    }
  }
  if (data.sous_prestation_id) {
    const [exists] = await db.query(
      "SELECT 1 FROM sous_prestations WHERE id = ? LIMIT 1",
      [data.sous_prestation_id]
    );
    if (!exists.length) {
      throw new Error(`Sous-prestation ID ${data.sous_prestation_id} n'existe pas`);
    }
  }
  if (data.catalogue_option_id) {
    const [exists] = await db.query(
      "SELECT 1 FROM catalogue_options WHERE id = ? LIMIT 1",
      [data.catalogue_option_id]
    );
    if (!exists.length) {
      throw new Error(`Option catalogue ID ${data.catalogue_option_id} n'existe pas`);
    }
  }
  // Vérif supplémentaire pour la nouvelle colonne (optionnel mais cohérent)
  if (data.catalogue_option_valeur_id) {
    const [exists] = await db.query(
      "SELECT 1 FROM catalogue_option_valeurs WHERE id = ? LIMIT 1",
      [data.catalogue_option_valeur_id]
    );
    if (!exists.length) {
      throw new Error(`Valeur d'option ID ${data.catalogue_option_valeur_id} n'existe pas`);
    }
  }

  // ────────────────────────────────────────────────
  // NOUVELLE LOGIQUE : ajout automatique de la prestation liée
  // (logique précédente conservée telle quelle)
  // ────────────────────────────────────────────────
  let prestationToAddId = null;

  if (data.sous_prestation_id) {
    const [rows] = await db.query(
      `SELECT sp.add_with_prestation, sp.prestation_id
       FROM sous_prestations sp
       WHERE sp.id = ?`,
      [data.sous_prestation_id]
    );
    if (rows.length > 0 && rows[0].add_with_prestation === 1) {
      prestationToAddId = rows[0].prestation_id;
    }
  }

  if (!prestationToAddId && data.catalogue_option_id) {
    const [rows] = await db.query(
      `SELECT co.add_with_prestation, co.prestation_id
       FROM catalogue_options co
       WHERE co.id = ?`,
      [data.catalogue_option_id]
    );
    if (rows.length > 0 && rows[0].add_with_prestation === 1) {
      prestationToAddId = rows[0].prestation_id;
    }
  }

  let insertedPrestationLigneId = null;
  if (prestationToAddId) {
    const [prestaRows] = await db.query(
      `SELECT unite, prix_unitaire_ht, tva_pct
       FROM prestations
       WHERE id = ?`,
      [prestationToAddId]
    );

    if (prestaRows.length === 0) {
      console.warn(`Prestation ${prestationToAddId} introuvable pour ajout auto`);
    } else {
      const presta = prestaRows[0];

      const [rPresta] = await db.query(
        `INSERT INTO lignes_devis
          (devis_id, prestation_id, sous_prestation_id, catalogue_option_id,
           quantite, unite, prix_unitaire_ht, tva_pct,
           est_option, incluse, lot_id, type_ligne, ordre)
         VALUES (?, ?, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          devis_id,
          prestationToAddId,
          1,
          presta.unite || "unité",
          presta.prix_unitaire_ht || 0,
          presta.tva_pct || 20,
          0,
          1,
          data.lot_id ?? null,
          "prestation",
          data.ordre ? data.ordre - 1 : 0
        ]
      );

      insertedPrestationLigneId = rPresta.insertId;
    }
  }

  // ────────────────────────────────────────────────
  // Insertion de la ligne DEMANDÉE (inchangée)
  // ────────────────────────────────────────────────
  const [r] = await db.query(
    `INSERT INTO lignes_devis
      (devis_id, prestation_id, sous_prestation_id, catalogue_option_id, catalogue_option_valeur_id,
       quantite, unite, prix_unitaire_ht, tva_pct, localisation_id,
       est_option, incluse, lot_id, type_ligne, ordre)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      devis_id,
      data.prestation_id ?? null,
      data.sous_prestation_id ?? null,
      data.catalogue_option_id ?? null,
      data.catalogue_option_valeur_id ?? null,
      data.quantite ?? 1,
      data.unite ?? "unité",
      data.prix_unitaire_ht ?? 0,
      data.tva_pct ?? 20,
      data.localisation_id ?? null,
      data.est_option ? 1 : 0,
      data.incluse !== false ? 1 : 0,
      data.lot_id ?? null,
      data.type_ligne ?? "prestation",
      data.ordre ?? 0,
    ]
  );

  const mainInsertedId = r.insertId;
  // ────────────────────────────────────────────────
// 🆕 CAS SPÉCIAL : OPTION SEULE + LOCALISATIONS PRESTATION
// ────────────────────────────────────────────────
if (
  data.catalogue_option_id &&
  !data.catalogue_option_valeur_id &&
  !data.sous_prestation_id &&
  !data.localisation_id
) {
  // 1️⃣ Trouver la prestation liée à l’option
  const [optRows] = await db.query(
    `SELECT prestation_id FROM catalogue_options WHERE id = ?`,
    [data.catalogue_option_id]
  );

  const prestationId = optRows[0]?.prestation_id;

  if (prestationId) {
    // 2️⃣ Calculer la somme des localisations de la prestation
    const totalQty = await computeQuantiteFromPrestationLocalisations(
      devis_id,
      prestationId
    );

    // 3️⃣ Si on a une quantité > 0 → on l’applique à l’option
    if (totalQty > 0) {
      await db.query(
        `
        UPDATE lignes_devis
        SET quantite = ?
        WHERE id = ?
        `,
        [totalQty, mainInsertedId]
      );
    }
  }
}

  // 🧠 RECALCUL DE LA QUANTITÉ DE LA PRESTATION MÈRE
  // uniquement si elle a été auto-ajoutée via option
  if (insertedPrestationLigneId && data.catalogue_option_id) {
    const totalQty = await computeQuantiteFromLocalisations(
      devis_id,
      prestationToAddId
    );

    if (totalQty > 0) {
      await db.query(
        `UPDATE lignes_devis
        SET quantite = ?
        WHERE id = ?`,
        [totalQty, insertedPrestationLigneId]
      );
    }
  }

  // ────────────────────────────────────────────────
  // NOUVEAU : Gestion des dépendances (catalogue_dependances)
  // ────────────────────────────────────────────────
  const addedDependencyLineIds = [];

  // On cherche toutes les dépendances où la ligne qu’on vient d’ajouter est la SOURCE
  const sourceCandidates = [];

  if (data.sous_prestation_id) {
    sourceCandidates.push({ type: 'sous_prestation', id: data.sous_prestation_id });
  }
  if (data.catalogue_option_id) {
    sourceCandidates.push({ type: 'option', id: data.catalogue_option_id });
  }
  if (data.catalogue_option_valeur_id) {
    sourceCandidates.push({ type: 'option_valeur', id: data.catalogue_option_valeur_id });
  }

  if (sourceCandidates.length > 0) {
    for (const src of sourceCandidates) {
      const [deps] = await db.query(
        `SELECT target_type, target_id, auto_add
         FROM catalogue_dependances
         WHERE source_type = ?
           AND source_id = ?
           AND auto_add = TRUE`,
        [src.type, src.id]
      );

      for (const dep of deps) {
        let targetPrestationId = null;
        let targetQuantite = 1;
        let targetUnite = 'unité';
        let targetPrixHt = 0;
        let targetTva = 20;

        // Récupérer les informations nécessaires selon le type cible
        if (dep.target_type === 'sous_prestation') {
          const [rows] = await db.query(
            `SELECT sp.prestation_id, sp.quantite, sp.unite, sp.prix_unitaire_ht, sp.tva_pct
             FROM sous_prestations sp WHERE sp.id = ?`,
            [dep.target_id]
          );
          if (rows.length > 0) {
            const item = rows[0];
            targetPrestationId = item.prestation_id;
            targetQuantite = item.quantite || 1;
            targetUnite = item.unite || 'unité';
            targetPrixHt = item.prix_unitaire_ht || 0;
            targetTva = item.tva_pct || 20;
          }
        } else if (dep.target_type === 'option') {
          const [rows] = await db.query(
            `SELECT co.prestation_id, co.prix_ht, co.unite
             FROM catalogue_options co WHERE co.id = ?`,
            [dep.target_id]
          );
          if (rows.length > 0) {
            const item = rows[0];
            targetPrestationId = item.prestation_id;
            targetPrixHt = item.prix_ht || 0;
            targetUnite = item.unite || 'unité';
          }
        } else if (dep.target_type === 'option_valeur') {
          const [rows] = await db.query(
            `SELECT ov.prix_ht, ov.unite
             FROM catalogue_option_valeurs ov WHERE ov.id = ?`,
            [dep.target_id]
          );
          if (rows.length > 0) {
            const item = rows[0];
            targetPrixHt = item.prix_ht || 0;
            targetUnite = item.unite || 'unité';
            // Note : option_valeur n'a pas directement prestation_id → on peut vouloir lier via option parent
          }
        }

        // Si on a assez d'infos → on insère la ligne dépendante
        if (targetPrestationId || targetPrixHt > 0) {
          const ordreDep = data.ordre ? data.ordre + 1 + addedDependencyLineIds.length : 0;

          const [resDep] = await db.query(
            `INSERT INTO lignes_devis
              (devis_id, prestation_id, sous_prestation_id, catalogue_option_id, catalogue_option_valeur_id,
               quantite, unite, prix_unitaire_ht, tva_pct, localisation_id,
               est_option, incluse, lot_id, type_ligne, ordre, parent_ligne_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              devis_id,
              targetPrestationId ?? null,
              dep.target_type === 'sous_prestation' ? dep.target_id : null,
              dep.target_type === 'option' ? dep.target_id : null,
              dep.target_type === 'option_valeur' ? dep.target_id : null,
              targetQuantite,
              targetUnite,
              targetPrixHt,
              targetTva,
              data.localisation_id ?? null,
              1,  // est_option = true pour les dépendances ?
              1,  // incluse
              data.lot_id ?? null,
              dep.target_type === 'sous_prestation' ? 'sous_prestation' : 'option',
              ordreDep,
              mainInsertedId   // ← on lie la dépendance à la ligne principale
            ]
          );

          addedDependencyLineIds.push(resDep.insertId);
        }
      }
    }
  }

  // Retour enrichi (tu peux simplifier si tu veux)
  return {
    mainLigneId: mainInsertedId,
    autoPrestationLigneId: insertedPrestationLigneId,
    autoDependencyLineIds: addedDependencyLineIds
  };
};

exports.deleteLigne = async (ligneId, devisId) => {

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();

    console.log("🔎 Recherche ligne :", ligneId);

    const [rows] = await connection.query(`
      SELECT
        ld.id,
        ld.devis_id,
        ld.type_ligne,

        COALESCE(
          ld.prestation_id,
          sp.prestation_id,
          co.prestation_id,
          co_souspresta.prestation_id
        ) AS prestation_racine_id

      FROM lignes_devis ld
      LEFT JOIN sous_prestations sp
        ON sp.id = ld.sous_prestation_id
      LEFT JOIN catalogue_options co
        ON co.id = ld.catalogue_option_id
      LEFT JOIN sous_prestations co_souspresta
        ON co_souspresta.id = co.sous_prestation_id

      WHERE ld.id = ?
      AND ld.devis_id = ?
    `, [ligneId, devisId]);

    if (rows.length === 0) {

      console.log("❌ Ligne introuvable :", ligneId);

      throw new Error("Ligne introuvable");
    }

    const ligne = rows[0];
    const prestationRacineId = ligne.prestation_racine_id;

    console.log("✅ Ligne trouvée :", ligne.id);

    /*
    SUPPRESSION DES LOCALISATIONS
    */

    if (ligne.type_ligne === 'option' && prestationRacineId) {

      await connection.query(`
        DELETE FROM lignes_devis
        WHERE
          devis_id = ?
          AND type_ligne = 'localisation_detail'
          AND prestation_id = ?
      `, [devisId, prestationRacineId]);

    }

    /*
    SUPPRESSION DE LA LIGNE
    */

    await connection.query(`
      DELETE FROM lignes_devis
      WHERE id = ?
      AND devis_id = ?
    `, [ligneId, devisId]);

    /*
    RECALCUL TOTAL
    */

    const [totaux] = await connection.query(`
      SELECT
        COALESCE(SUM(quantite * prix_unitaire_ht),0) total_ht,
        COALESCE(SUM(quantite * prix_unitaire_ht * (tva_pct/100)),0) montant_tva
      FROM lignes_devis
      WHERE devis_id = ?
    `, [devisId]);

    const totalHT = Number(totaux[0].total_ht);
    const montantTVA = Number(totaux[0].montant_tva);
    const totalTTC = Number((totalHT + montantTVA).toFixed(2));

    await connection.query(`
      UPDATE devis
      SET
        total_ht = ?,
        montant_tva = ?,
        total_ttc = ?
      WHERE id = ?
    `, [totalHT, montantTVA, totalTTC, devisId]);

    await connection.commit();

    console.log("🗑 Ligne supprimée :", ligneId);

  } catch (err) {

    await connection.rollback();
    throw err;

  } finally {

    connection.release();

  }
};

// src/modules/devis/devis.repo.js

// Backend Service
exports.updateDevisAjustements = async (devisId, patch) => {
  const allowedFields = [
    "tva_pct",
    "marge_pct",
    "remise_pct",
    "libelle_remise",
    "frais_fixe_ht",
    "ajustement_ttc",
    "montant_ajoute",
    "libelle_ajoute",
    "montant_elimine",
    "libelle_elimine",
  ];

  const fields = [];
  const values = [];

  for (const [key, value] of Object.entries(patch)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (!fields.length) return;

  values.push(devisId);

  await db.query(
    `UPDATE devis SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
};
exports.updateDevisTotals = async (devisId, totals) => {
  await db.query(
    `UPDATE devis SET total_ht = ?, montant_tva = ?, total_ttc = ? WHERE id = ?`,
    [totals.total_ht, totals.montant_tva, totals.total_ttc, devisId]
  );
};


exports.getDevisById = async (devisId) => {
  const [[row]] = await db.query(
    `SELECT
        d.*,
        c.nom AS client_nom,
        c.email AS client_email, c.telephone AS client_telephone, c.adresse AS client_adresse
     FROM devis d
     LEFT JOIN clients c ON c.id = d.client_id
     WHERE d.id = ?`,
    [devisId]
  );
  return row || null;
};

exports.updateDevisStatus = async (devisId, status) => {
  const allowed = ["brouillon", "envoye", "accepte", "refuse"];
  if (!allowed.includes(status)) throw new Error("Statut invalide");
  await db.query(`UPDATE devis SET status = ? WHERE id = ?`, [status, devisId]);
};

exports.listDevis = async ({ client_id } = {}) => {
  const params = [];
  let sql = `SELECT d.* FROM devis d`;
  if (client_id) {
    sql += ` WHERE d.client_id = ?`;
    params.push(client_id);
  }
  sql += ` ORDER BY d.created_at DESC`;
  const [rows] = await db.query(sql, params);
  return rows;
};

exports.updateLigne = async (ligneId, patch) => {
  const fields = [];
  const values = [];
  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    values.push(v);
  }
  if (!fields.length) return;
  values.push(ligneId);
  await db.query(`UPDATE lignes_devis SET ${fields.join(", ")} WHERE id = ?`, values);
};


exports.listDevisAvecLignesParClient = async () => {
  const [rows] = await db.query(`
    SELECT
      c.id AS client_id,
      c.nom AS client_nom,

      d.id AS devis_id,
      d.titre,
      d.status,
      d.total_ht,
      d.total_ttc,
      d.created_at,

      ld.id AS ligne_id,
      ld.type_ligne,
      ld.quantite,
      ld.prix_unitaire_ht,
      ld.tva_pct,
      ld.localisation_id,

      p.nom AS prestation_nom,
      sp.designation AS sous_prestation_nom,
      co.libelle AS option_nom,
      cov.libelle AS option_valeur

    FROM clients c
    LEFT JOIN devis d ON d.client_id = c.id
    LEFT JOIN lignes_devis ld ON ld.devis_id = d.id

    LEFT JOIN prestations p ON p.id = ld.prestation_id
    LEFT JOIN sous_prestations sp ON sp.id = ld.sous_prestation_id
    LEFT JOIN catalogue_options co ON co.id = ld.catalogue_option_id
    LEFT JOIN catalogue_option_valeurs cov ON cov.id = ld.catalogue_option_valeur_id

    ORDER BY c.id, d.created_at DESC, ld.ordre ASC
  `);

  return rows;
};
exports.deleteDevis = async (devisId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1️⃣ Supprimer les lignes du devis
    await connection.query(
      "DELETE FROM lignes_devis WHERE devis_id = ?",
      [devisId]
    );

    // 2️⃣ Supprimer le devis
    const [result] = await connection.query(
      "DELETE FROM devis WHERE id = ?",
      [devisId]
    );

    if (result.affectedRows === 0) {
      throw new Error("Devis introuvable");
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

exports.deleteLignesByPrestationRacine = async (devisId, prestationRacineId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(`
      DELETE ld
      FROM lignes_devis ld

      LEFT JOIN sous_prestations sp
        ON sp.id = ld.sous_prestation_id

      LEFT JOIN catalogue_options co
        ON co.id = ld.catalogue_option_id

      LEFT JOIN sous_prestations co_souspresta
        ON co_souspresta.id = co.sous_prestation_id

      WHERE
        ld.devis_id = ?
        AND COALESCE(
          ld.prestation_id,
          sp.prestation_id,
          co.prestation_id,
          co_souspresta.prestation_id
        ) = ?
    `, [devisId, prestationRacineId]);

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};
