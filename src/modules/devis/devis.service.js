// src/modules/devis/devis.service.js

const db = require("../../config/db"); // ← AJOUT CRUCIAL : import de la connexion DB
const repo = require("./devis.repo");
const v = require("./devis.validators");

function computeTotals(lignes, devis) {
  let base_ht = 0;

  for (const l of lignes) {
    base_ht += (Number(l.quantite) || 0) * (Number(l.prix_unitaire_ht) || 0);
  }

  const marge_pct = Number(devis.marge_pct || 0);
  const remise_pct = Number(devis.remise_pct || 0);
  const tva_pct = Number(devis.tva_pct || 0);
  const frais_fixe_ht = Number(devis.frais_fixe_ht || 0);
  const ajustement_ttc = Number(devis.ajustement_ttc || 0);
  const montant_ajoute = Number(devis.montant_ajoute || 0);
  const montant_elimine = Number(devis.montant_elimine || 0);

  const marge_ht = (base_ht * marge_pct) / 100;
  const total_apres_marge = base_ht + marge_ht;

  const remise_ht = (total_apres_marge * remise_pct) / 100;

  const total_ht =
    total_apres_marge -
    remise_ht +
    frais_fixe_ht +
    montant_ajoute -
    montant_elimine;

  const montant_tva = (total_ht * tva_pct) / 100;
  const total_ttc = total_ht + montant_tva + ajustement_ttc;

  return {
    total_ht: Number(total_ht.toFixed(2)),
    montant_tva: Number(montant_tva.toFixed(2)),
    total_ttc: Number(total_ttc.toFixed(2)),
  };
}


const recalcAndPersist = async (devisId) => {
  // Récupère les lignes
  const lignes = await repo.getLignesByDevisId(devisId);

  // Calcul sécurisé du total HT
  let totalHT = 0;
  for (const ligne of lignes) {
    const quantite = Number(ligne.quantite) || 0;
    const prix = Number(ligne.prix_unitaire_ht) || 0;
    totalHT += quantite * prix;
  }
  totalHT = Number(totalHT.toFixed(2)); // Arrondi à 2 décimales

  // Récupère le devis pour la TVA
 const devis = await repo.getDevisById(devisId);

if (!devis) {
  throw new Error(`Devis ${devisId} introuvable`);
}

const tvaPct = Number(devis.tva_pct) || 20;

  const montantTVA = Number((totalHT * (tvaPct / 100)).toFixed(2));
  const totalTTC = Number((totalHT + montantTVA).toFixed(2));

  // Mise à jour avec valeurs sécurisées (jamais NaN)
  await repo.updateDevisTotals(devisId, {
    total_ht: totalHT,
    montant_tva: montantTVA,
    total_ttc: totalTTC,
  });
};

exports.createDevis = async (data) => {
  const validated = v.createDevisSchema.parse(data);

  // Extraire les lignes
  const lignes = validated.lignes || [];
  delete validated.lignes; // ne pas les passer à insertDevis

  // Créer le devis principal
  const devisId = await repo.insertDevis(validated);

  // Insérer les lignes
  if (lignes.length > 0) {
    for (const ligne of lignes) {
      await repo.insertLigne(devisId, ligne);
    }
  }

  // Recalculer les totaux
  await recalcAndPersist(devisId);

  return devisId;
};

exports.getDevis = async (id) => {
  const devis = await repo.getDevisById(id);
  if (!devis) return { devis: null, lignes: [], totals: null };
  const lignes = await repo.getLignesByDevisId(id);
  const totals = computeTotals(lignes, devis);
  return { devis, lignes, totals };
};

exports.listDevis = async (filter) => repo.listDevis(filter);

exports.addLigne = async (devisId, payload) => {
  // 1️⃣ insertion → récupérer l’ID
  const ligneId = await repo.insertLigne(devisId, payload);

  // 2️⃣ recalcul (si nécessaire)
  await recalcAndPersist(devisId);

  // 3️⃣ 🔥 RETOURNER L’ID AU CONTROLLER
  return {
    id: ligneId,
  };
};


exports.addLignesBulkLocalisations = async (devisId, payload) => {
  for (const locId of payload.localisations) {
    await repo.insertLigne(devisId, { ...payload, localisation_id: locId });
  }
  return recalcAndPersist(devisId);
};

exports.updateLigne = async (ligneId, patch, devisId) => {
  await repo.updateLigne(ligneId, patch);
  return recalcAndPersist(devisId);
};

exports.deleteLigne = async (ligneId, devisId) => {
  await repo.deleteLigne(ligneId, devisId);

  return {
    success: true,
    ligne_supprimee: ligneId
  };
};

exports.updateDevisComplet = async (devisId, data) => {
  const validated = v.createDevisSchema.parse(data);
  const lignes = validated.lignes || [];
  delete validated.lignes;

  // Mise à jour des champs principaux
  await repo.updateDevisAjustements(devisId, {
    client_id: validated.client_id,
    titre: validated.titre,
    tva_pct: validated.tva_pct,
    montant_ajoute: validated.montant_ajoute,
    libelle_ajoute: validated.libelle_ajoute,
    montant_elimine: validated.montant_elimine,
    libelle_elimine: validated.libelle_elimine,
  });

  // Supprimer anciennes lignes
  await db.query("DELETE FROM lignes_devis WHERE devis_id = ?", [devisId]); // ← Maintenant db est défini !

  // Ajouter les nouvelles
  if (lignes.length > 0) {
    for (const ligne of lignes) {
      await repo.insertLigne(devisId, ligne);
    }
  }

  return await recalcAndPersist(devisId);
};

// Mise à jour des ajustements manuels
// src/modules/devis/devis.service.js

exports.updateDevisAjustements = async (devisId, patch) => {
  // Appelle le repo avec le patch
  await repo.updateDevisAjustements(devisId, patch);

  // Recalcule les totaux après modification
  return recalcAndPersist(devisId);
};
exports.updateDevisStatus = async (devisId, status) => {
  await repo.updateDevisStatus(devisId, status);

  const devis = await repo.getDevisById(devisId);
  if (!devis) {
    throw new Error("Devis introuvable après mise à jour du statut");
  }

  let lignes = [];
  let totals = null;
  try {
    lignes = await repo.getLignesByDevisId(devisId);
    totals = computeTotals(lignes, devis);
  } catch (err) {
    console.warn("⚠️ Erreur recalcul lignes/totaux après changement statut :", err.message);
  }

  return { devis, lignes, totals };
};

exports.getDevisGroupesParClient = async () => {
  const rows = await repo.listDevisAvecLignesParClient();

  const clientsMap = new Map();

  for (const r of rows) {
    if (!clientsMap.has(r.client_id)) {
      clientsMap.set(r.client_id, {
        client_id: r.client_id,
        client_nom: r.client_nom,
        devis: new Map(),
      });
    }

    const client = clientsMap.get(r.client_id);

    if (r.devis_id) {
      if (!client.devis.has(r.devis_id)) {
        client.devis.set(r.devis_id, {
          id: r.devis_id,
          titre: r.titre,
          status: r.status,
          total_ht: r.total_ht,
          total_ttc: r.total_ttc,
          created_at: r.created_at,
          lignes: [],
        });
      }

      if (r.ligne_id) {
        client.devis.get(r.devis_id).lignes.push({
          id: r.ligne_id,
          type_ligne: r.type_ligne,
          quantite: r.quantite,
          prix_unitaire_ht: r.prix_unitaire_ht,
          tva_pct: r.tva_pct,
          localisation_id: r.localisation_id,
          prestation: r.prestation_nom,
          sous_prestation: r.sous_prestation_nom,
          option: r.option_nom,
          option_valeur: r.option_valeur,
        });
      }
    }
  }

  return Array.from(clientsMap.values()).map(c => ({
    ...c,
    devis: Array.from(c.devis.values()),
  }));
};
exports.deleteDevis = async (devisId) => {
  // (Optionnel mais recommandé)
  const devis = await repo.getDevisById(devisId);
  if (!devis) {
    throw new Error("Devis introuvable");
  }
  await repo.deleteDevis(devisId);

  return { success: true };
};
exports.deleteLignesParPrestation = async (devisId, prestationRacineId) => {
  if (!devisId || !prestationRacineId) {
    throw new Error("devisId et prestationRacineId requis");
  }

  // 1️⃣ Suppression métier
  await repo.deleteLignesByPrestationRacine(devisId, prestationRacineId);

  // 2️⃣ Recalcul des totaux
  await recalcAndPersist(devisId);

  return {
    success: true,
    devis_id: devisId,
    prestation_racine_id: prestationRacineId,
  };
};
