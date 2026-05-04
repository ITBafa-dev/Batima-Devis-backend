const express = require("express");
const ctrl = require("./controller");

const router = express.Router();

// ⚠️ TOUJOURS les routes spécifiques AVANT /:id
router.get("/client/:clientId", ctrl.listByClient);

// CRUD standard
router.get("/:id", ctrl.getById);
router.post("/", ctrl.create);
router.patch("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;