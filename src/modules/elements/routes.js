const express = require("express");
const ctrl = require("./controller");

const router = express.Router();

// CRUD
router.get("/", ctrl.list);            // GET /elements
router.get("/:id", ctrl.getById);      // GET /elements/:id
router.post("/", ctrl.create);         // POST /elements
router.patch("/:id", ctrl.update);     // PATCH /elements/:id
router.delete("/:id", ctrl.remove);    // DELETE /elements/:id

module.exports = router;
