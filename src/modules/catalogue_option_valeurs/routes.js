const express = require("express");
const ctrl = require("./controller");
const router = express.Router();
router.get("/", ctrl.listAll);
// Liste des valeurs pour une option
router.get("/option/:id", ctrl.listByOption);

// CRUD standard
router.get("/:id", ctrl.getById);
router.post("/", ctrl.create);
router.patch("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
