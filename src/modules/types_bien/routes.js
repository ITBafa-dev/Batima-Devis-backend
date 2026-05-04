// src/modules/types_bien/routes.js

const express = require("express");
const ctrl = require("./controller");

const router = express.Router();

router.get("/", ctrl.list);           // GET    /api/types-bien
router.post("/", ctrl.create);        // POST   /api/types-bien
router.get("/:id", ctrl.getById);     // GET    /api/types-bien/1
router.patch("/:id", ctrl.update);   // PATCH  /api/types-bien/1
router.delete("/:id", ctrl.remove);  // DELETE /api/types-bien/1

module.exports = router;