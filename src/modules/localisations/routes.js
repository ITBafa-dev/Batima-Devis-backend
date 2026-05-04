const express = require("express");
const ctrl = require("./controller");

const router = express.Router();

// Routes par devis
router.get("/devis/:devisId/localisations", ctrl.listByDevis);
router.get("/devis/:devisId/grouped", ctrl.getGroupedByDevis);

// Routes par client
router.get("/clients/:clientId/localisations", ctrl.listByClient);
router.get("/clients/:clientId/devis/:devisId/localisations", ctrl.listByClientAndDevis);

// Batch
router.post("/batch", ctrl.createMany);

// CRUD classique
router.post("/", ctrl.create);
router.get("/:id", ctrl.getById);
router.patch("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;