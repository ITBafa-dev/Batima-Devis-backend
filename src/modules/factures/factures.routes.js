// backendDevis/src/modules/factures/factures.routes.js

const express = require("express");
const router = express.Router();
const FacturesController = require("./controllers/factures.controller");

// Créer une facture depuis un devis
router.post("/from-devis/:devisId", FacturesController.createFromDevis);
router.post(
  "/",
  FacturesController.create
);
// Liste des factures
router.get("/", FacturesController.getAll);

 router.get("/vierge/:id", FacturesController.getViergeById);
// Détail d'une facture
router.get("/:id", FacturesController.getById);

// Supprimer une facture
router.delete("/:id", FacturesController.deleteFacture);

module.exports = router;
