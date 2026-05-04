const express = require("express");
const controller = require("./catalogueDependances.controller");

const router = express.Router();

// 🔹 Lister toutes les dépendances
router.get("/", controller.listAll);

// 🔹 Lister dépendances d’une source
router.get(
  "/source/:source_type/:source_id",
  controller.listBySource
);

// 🔹 Créer une dépendance
router.post("/", controller.create);

// 🔹 Modifier une dépendance
router.put("/:id", controller.update);

// 🔹 Supprimer
router.delete("/:id", controller.remove);

module.exports = router;
