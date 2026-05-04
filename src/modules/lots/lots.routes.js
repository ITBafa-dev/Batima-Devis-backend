const express = require("express");
const {
  listLots,
  getLot,
  createLot,
  updateLot,
  deleteLot,
} = require("./lots.controller");

const router = express.Router();

// GET /api/lots
router.get("/", listLots);

// GET /api/lots/:id
router.get("/:id", getLot);

// POST /api/lots
router.post("/", createLot);

// PUT /api/lots/:id
router.put("/:id", updateLot);

// DELETE /api/lots/:id
router.delete("/:id", deleteLot);

module.exports = router;
