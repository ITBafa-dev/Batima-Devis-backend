// src/routes/devis.routes.js

const express = require("express");
const router = express.Router();
const c = require("./devis.controller");
const nodemailer = require("nodemailer");
const multer = require("multer");

const upload = multer();
router.get("/grouped/by-client", c.listDevisGroupesParClient);
router.get('/:devis_id/lignes/regroupees-par-prestation', c.getLignesRegroupeesParPrestation);
// === ROUTES CLASSIQUES ===
router.post("/", c.createDevis);
router.get("/", c.listDevis);
router.get("/:id", c.getDevis);
router.post("/:id/lignes", c.addLigne);
router.post("/:id/lignes/bulk", c.addLignesBulkLocalisations);
router.get("/:id/lignes", c.getLignesDevis);
router.put("/:id/lignes/:ligneId", c.updateLigne);
router.delete("/:id/lignes/:ligneId", c.deleteLigne);
router.patch("/:id/ajustements", c.updateDevisAjustements);
router.put("/:id", c.updateDevis);
router.patch("/:id/status", c.updateDevisStatus);
router.delete("/:id", c.deleteDevis);
router.delete(
  "/:id/prestations/:prestationId/lignes",
  c.deleteLignesParPrestation
);


module.exports = router;
