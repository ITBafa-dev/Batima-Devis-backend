const db = require("../../config/db");

// Champs interdits en mise à jour (calculés automatiquement)
const FORBIDDEN_FIELDS = ["id", "longueur_murs", "surface_sol", "surface_murs", "created_at"];

// Insertion unique
exports.insert = async (data) => {
  const [result] = await db.query(
    `INSERT INTO localisations
     (element_id, devis_id, nom_affichage, longueur_sol, largeur_sol, hauteur_plafond, calcul_surface_auto)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.element_id,
      data.devis_id,
      data.nom_affichage,
      data.longueur_sol ?? null,
      data.largeur_sol ?? null,
      data.hauteur_plafond ?? null,
      data.calcul_surface_auto ?? true,
    ]
  );
  return result.insertId;
};

// Récupération par ID
exports.getById = async (id) => {
  const [[row]] = await db.query("SELECT * FROM localisations WHERE id = ?", [id]);
  return row || null;
};

// Mise à jour
exports.update = async (id, patch) => {
  const fields = [];
  const values = [];

  for (const [key, value] of Object.entries(patch)) {
    if (FORBIDDEN_FIELDS.includes(key)) continue;
    fields.push(`${key} = ?`);
    values.push(value ?? null);
  }

  if (fields.length === 0) return;

  values.push(id);

  await db.query(
    `UPDATE localisations SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
};

// Suppression
exports.remove = async (id) => {
  await db.query("DELETE FROM localisations WHERE id = ?", [id]);
};

// Liste toutes les localisations d'un devis
exports.listByDevis = async (devisId) => {
  const [rows] = await db.query(
    `SELECT * FROM localisations WHERE devis_id = ? ORDER BY nom_affichage`,
    [devisId]
  );
  return rows;
};

// Liste par client (via les devis du client)
exports.listByClient = async (clientId) => {
  const [rows] = await db.query(
    `SELECT l.*
     FROM localisations l
     JOIN devis d ON d.id = l.devis_id
     WHERE d.client_id = ?
     ORDER BY l.nom_affichage`,
    [clientId]
  );
  return rows;
};

// Liste par client ET devis spécifique
exports.listByClientAndDevis = async (clientId, devisId) => {
  const [rows] = await db.query(
    `SELECT l.*
     FROM localisations l
     JOIN devis d ON d.id = l.devis_id
     WHERE d.client_id = ? AND l.devis_id = ?
     ORDER BY l.nom_affichage`,
    [clientId, devisId]
  );
  return rows;
};

// Insertion en batch avec upsert (ON DUPLICATE KEY UPDATE)
exports.insertMany = async (localisations) => {
  if (!Array.isArray(localisations) || localisations.length === 0) {
    return [];
  }

  const values = localisations.map((loc) => [
    loc.element_id,
    loc.devis_id,
    loc.nom_affichage,
    loc.longueur_sol ?? null,
    loc.largeur_sol ?? null,
    loc.hauteur_plafond ?? null,
    loc.calcul_surface_auto ?? true,
  ]);

  const placeholders = localisations.map(() => "(?, ?, ?, ?, ?, ?, ?)").join(", ");

  const sql = `
    INSERT INTO localisations
      (element_id, devis_id, nom_affichage, longueur_sol, largeur_sol, hauteur_plafond, calcul_surface_auto)
    VALUES ${placeholders}
    ON DUPLICATE KEY UPDATE
      nom_affichage = VALUES(nom_affichage),
      longueur_sol = VALUES(longueur_sol),
      largeur_sol = VALUES(largeur_sol),
      hauteur_plafond = VALUES(hauteur_plafond),
      calcul_surface_auto = VALUES(calcul_surface_auto)
  `;

  try {
    await db.query(sql, values.flat());

    // Retourner les localisations créées/mises à jour
    const devisId = localisations[0].devis_id;
    const elementIds = [...new Set(localisations.map((l) => l.element_id))];

    const [rows] = await db.query(
      `SELECT * FROM localisations
       WHERE devis_id = ? AND element_id IN (${elementIds.map(() => "?").join(", ")})
       ORDER BY nom_affichage`,
      [devisId, ...elementIds]
    );

    return rows;
  } catch (error) {
    console.error("Erreur insertMany localisations :", error);
    throw error;
  }
};

// Récupère les localisations d'un devis avec infos du devis (pratique pour le front)
exports.getGroupedByDevis = async (devisId) => {
  const [rows] = await db.query(
    `SELECT 
       l.*,
       d.client_id,
       d.nom AS devis_nom,
       d.date_creation AS devis_date_creation
     FROM localisations l
     JOIN devis d ON d.id = l.devis_id
     WHERE l.devis_id = ?
     ORDER BY l.nom_affichage`,
    [devisId]
  );

  if (rows.length === 0) return null;

  const first = rows[0];
  return {
    devis_id: devisId,
    client_id: first.client_id,
    devis_nom: first.devis_nom,
    devis_date_creation: first.devis_date_creation,
    localisations: rows.map(({ client_id, devis_nom, devis_date_creation, ...loc }) => loc),
  };
};