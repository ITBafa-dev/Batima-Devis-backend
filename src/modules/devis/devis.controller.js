// src/modules/devis/devis.controller.js

const service = require("./devis.service");
const repo = require("./devis.repo");
const { ZodError } = require("zod");
const db = require("../../config/db");

// 🔥 CORRECTION CRITIQUE : Import de v (tes schémas Zod)
const v = require("./devis.validators");

// === SCHÉMAS DE VALIDATION ===
const updateStatusSchema = v.updateStatusSchema || require("./devis.validators").updateStatusSchema; // au cas où

// Fonction utilitaire pour regrouper les lignes
function regrouperLignesParLotEtCategorie(lignes) {
  const map = new Map();

  for (const ligne of lignes) {
    const lotKey = ligne.lot_id
      ? `${ligne.lot_id}|${ligne.lot_nom || "Sans lot"}`
      : "null|Sans lot";
    const catKey = ligne.categorie_id
      ? `${ligne.categorie_id}|${ligne.categorie_nom || "Sans catégorie"}`
      : "null|Sans catégorie";

    if (!map.has(lotKey)) {
      const [id, nom] = lotKey.split("|");
      map.set(lotKey, {
        lot_id: id === "null" ? null : Number(id),
        lot_nom: nom,
        categories: new Map(),
      });
    }

    const lot = map.get(lotKey);

    if (!lot.categories.has(catKey)) {
      const [id, nom] = catKey.split("|");
      lot.categories.set(catKey, {
        categorie_id: id === "null" ? null : Number(id),
        categorie_nom: nom,
        lignes: [],
      });
    }

    lot.categories.get(catKey).lignes.push(ligne);
  }

  return Array.from(map.values()).map((lot) => ({
    ...lot,
    categories: Array.from(lot.categories.values()),
  }));
}

// === CONTROLLERS ===

exports.createDevis = async (req, res) => {
  try {
    const devisId = await service.createDevis(req.body);
    return res.status(201).json({ id: devisId });
  } catch (e) {
    if (e instanceof ZodError) {
      return res.status(400).json({
        message: "Payload invalide",
        issues: e.issues,
      });
    }
    console.error("❌ Erreur create devis :", e);
    return res.status(500).json({ message: "Erreur serveur", error: e.message });
  }
};

exports.updateDevis = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const result = await service.updateDevisComplet(devisId, req.body);
    res.json(result);
  } catch (e) {
    if (e instanceof ZodError) {
      return res.status(400).json({ message: "Payload invalide", issues: e.issues });
    }
    console.error("❌ Erreur update devis complet :", e);
    res.status(500).json({ message: "Erreur serveur", error: e.message });
  }
};

exports.getLignesDevis = async (req, res) => {
  try {
    const devisId = Number(req.params.id);

    const devis = await repo.getDevisById(devisId);
    if (!devis) {
      return res.status(404).json({ message: "Devis introuvable" });
    }

    const lignes = await repo.getLignesByDevisId(devisId);
    const lignesRegroupees = regrouperLignesParLotEtCategorie(lignes);

    res.json({
      lignes,
      lignesRegroupees,
    });
  } catch (err) {
    console.error("❌ Erreur récupération lignes devis :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

exports.listDevis = async (req, res) => {
  try {
    const client_id = req.query.client_id ? Number(req.query.client_id) : undefined;
    const rows = await service.listDevis({ client_id });
    res.json(rows);
  } catch (e) {
    console.error("❌ Erreur list devis :", e);
    res.status(500).json({ message: "Erreur list devis", error: e.message });
  }
};

exports.getDevis = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await service.getDevis(id);
    if (!result?.devis) return res.status(404).json({ message: "Devis introuvable" });
    res.json(result);
  } catch (e) {
    console.error("❌ Erreur get devis :", e);
    res.status(500).json({ message: "Erreur get devis", error: e.message });
  }
};

exports.addLigne = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const payload = v.addLigneSchema.parse(req.body); // ← v est maintenant défini !
    const result = await service.addLigne(devisId, payload);
    res.status(201).json(result);
  } catch (e) {
  if (e instanceof ZodError) {
    console.error("ZOD VALIDATION ERROR:", JSON.stringify(e.issues, null, 2));
    return res.status(400).json({ message: "Payload invalide", issues: e.issues });
  }
  console.error("Erreur add ligne:", e);
  res.status(500).json({ message: "Erreur serveur", error: e.message });
}
};

exports.addLignesBulkLocalisations = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const payload = v.addBulkSchema.parse(req.body);
    const result = await service.addLignesBulkLocalisations(devisId, payload);
    res.status(201).json(result);
  } catch (e) {
    if (e instanceof ZodError) {
      return res.status(400).json({ message: "Payload invalide", issues: e.issues });
    }
    console.error("❌ Erreur bulk lignes :", e);
    res.status(500).json({ message: "Erreur bulk lignes", error: e.message });
  }
};

exports.updateLigne = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const ligneId = Number(req.params.ligneId);
    const patch = v.updateLigneSchema.parse(req.body);
    const result = await service.updateLigne(ligneId, patch, devisId);
    res.json(result);
  } catch (e) {
    if (e instanceof ZodError) {
      return res.status(400).json({ message: "Payload invalide", issues: e.issues });
    }
    console.error("❌ Erreur update ligne :", e);
    res.status(500).json({ message: "Erreur update ligne", error: e.message });
  }
};

exports.deleteLigne = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const ligneIdRaw = req.params.ligneId;

    const ligneId = Number(String(ligneIdRaw).split("_")[0]);

    console.log("Suppression ligne :", ligneIdRaw, "→", ligneId);

    if (!ligneId || isNaN(ligneId)) {
      return res.status(400).json({ message: "ligneId invalide" });
    }

    const result = await service.deleteLigne(ligneId, devisId);

    res.json(result);

  } catch (e) {
    console.error("❌ Erreur delete ligne :", e);
    res.status(500).json({ message: "Erreur delete ligne", error: e.message });
  }
};

// src/modules/devis/devis.controller.js

// Backend Controller
exports.updateDevisAjustements = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const patch = v.updateAjustementsSchema.parse(req.body); // validation Zod

    const result = await service.updateDevisAjustements(devisId, patch);

    res.json({ success: true, message: "Ajustements mis à jour", result });
  } catch (e) {
    if (e instanceof ZodError) {
      return res.status(400).json({ message: "Données invalides", issues: e.issues });
    }
    console.error("Erreur update ajustements :", e);
    res.status(500).json({ message: "Erreur serveur", error: e.message });
  }
};

exports.updateDevisStatus = async (req, res) => {
  try {
    const devisId = Number(req.params.id);

    // Validation manuelle simple du status
    const { status } = req.body;
    if (!["brouillon", "envoye", "accepte", "refuse"].includes(status)) {
      return res.status(400).json({
        message: "Statut invalide",
        validValues: ["brouillon", "envoye", "accepte", "refuse"],
      });
    }

    const result = await service.updateDevisStatus(devisId, status);

    if (!result?.devis) {
      return res.status(404).json({ message: "Devis introuvable" });
    }

    res.json(result);
  } catch (e) {
    console.error("❌ Erreur update statut devis :", e);
    res.status(500).json({ message: "Erreur serveur", error: e.message });
  }
};

exports.listDevisGroupesParClient = async (req, res) => {
  try {
    const data = await service.getDevisGroupesParClient();
    res.json(data);
  } catch (e) {
    console.error("❌ Erreur regroupement devis par client :", e);
    res.status(500).json({ message: "Erreur serveur", error: e.message });
  }
};
exports.getLignesRegroupeesParPrestation = async (req, res) => {
  const { devis_id } = req.params;

  if (!devis_id || isNaN(devis_id)) {
    return res.status(400).json({
      success: false,
      message: "devis_id est requis et doit être un nombre valide",
    });
  }

  try {
    const [rows] = await db.query(
      `
      SELECT 
        COALESCE(ld.prestation_id, sp.prestation_id) AS prestation_id,
        COALESCE(p.designation, p_sp.designation)    AS prestation_nom,
        
        -- Cumuls
        SUM(ld.quantite)                             AS quantite_totale,
        MAX(ld.unite)                                AS unite,
        MAX(ld.prix_unitaire_ht)                     AS prix_unitaire_ht,
        ROUND(SUM(ld.quantite * ld.prix_unitaire_ht), 2) AS montant_ht,
        
        -- Agrégations utiles pour l'affichage
        GROUP_CONCAT(DISTINCT 
          CASE WHEN ld.type_ligne = 'localisation_detail' 
               THEN loc.nom_affichage 
               ELSE NULL END
        ) AS localisations,
        
        GROUP_CONCAT(DISTINCT 
          CASE WHEN ld.type_ligne = 'sous_prestation' 
               THEN sp.designation 
               ELSE NULL END
        ) AS sous_prestations,
        
        -- Pour debug / édition : liste des ids des lignes concernées
        GROUP_CONCAT(ld.id) AS lignes_ids,

        -- Détails plus fins (optionnel mais utile)
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'ligne_id', ld.id,
            'type_ligne', ld.type_ligne,
            'quantite', ld.quantite,
            'prix_unitaire_ht', ld.prix_unitaire_ht,
            'localisation_nom', loc.nom_affichage,
            'localisation_id', ld.localisation_id,
            'sous_prestation_nom', sp.designation,
            'sous_prestation_id', ld.sous_prestation_id,
            'created_at', ld.created_at
          )
        ) AS details_lignes

      FROM lignes_devis ld

      LEFT JOIN prestations p 
        ON p.id = ld.prestation_id

      LEFT JOIN sous_prestations sp 
        ON sp.id = ld.sous_prestation_id

      LEFT JOIN prestations p_sp 
        ON p_sp.id = sp.prestation_id

      LEFT JOIN localisations loc 
        ON loc.id = ld.localisation_id

      WHERE ld.devis_id = ?
        AND ld.type_ligne IN ('prestation', 'sous_prestation', 'localisation_detail')
        -- AND ld.est_option = 0   ← décommente si tu veux exclure les options pures

      GROUP BY 
        COALESCE(ld.prestation_id, sp.prestation_id),
        COALESCE(p.designation, p_sp.designation)

      HAVING prestation_nom IS NOT NULL

      ORDER BY 
        MIN(ld.ordre) ASC,
        MIN(ld.created_at) ASC
      `,
      [devis_id]
    );

    // Nettoyage des GROUP_CONCAT (split si besoin)
    const result = rows.map(row => ({
      ...row,
      localisations: row.localisations ? row.localisations.split(',').filter(Boolean) : [],
      sous_prestations: row.sous_prestations ? row.sous_prestations.split(',').filter(Boolean) : [],
      lignes_ids: row.lignes_ids ? row.lignes_ids.split(',').map(Number) : [],
      quantite_totale: Number(row.quantite_totale) || 0,
      montant_ht: Number(row.montant_ht) || 0,
      prix_unitaire_ht: Number(row.prix_unitaire_ht) || 0,
    }));

    return res.status(200).json({
      success: true,
      data: result,
      count: result.length,
    });
  } catch (error) {
    console.error('[getLignesRegroupeesParPrestation] Erreur:', error);
    return res.status(500).json({
      success: false,
      message: "Erreur serveur lors de la récupération des lignes groupées",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

exports.deleteDevis = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    if (!devisId || isNaN(devisId)) {
      return res.status(400).json({ message: "ID devis invalide" });
    }

    await service.deleteDevis(devisId);

    res.json({
      success: true,
      message: "Devis supprimé avec succès",
    });
  } catch (e) {
    console.error("❌ Erreur suppression devis :", e);

    if (e.message.includes("introuvable")) {
      return res.status(404).json({ message: e.message });
    }

    res.status(500).json({
      message: "Erreur suppression devis",
      error: e.message,
    });
  }
};
exports.deleteLignesParPrestation = async (req, res) => {
  try {
    const devisId = Number(req.params.id);
    const prestationRacineId = Number(req.params.prestationId);

    if (!devisId || !prestationRacineId) {
      return res.status(400).json({
        message: "devisId et prestationId requis",
      });
    }

    const result = await service.deleteLignesParPrestation(
      devisId,
      prestationRacineId
    );

    res.json(result);
  } catch (e) {
    console.error("❌ Erreur delete lignes par prestation :", e);
    res.status(500).json({
      message: "Erreur suppression lignes par prestation",
      error: e.message,
    });
  }
};
