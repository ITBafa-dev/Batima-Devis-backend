const express = require("express");
const router = express.Router();
const controller = require("./settings.controller");

// récupérer devise
router.get("/currency", controller.getCurrency);

// modifier devise
router.post("/currency", controller.updateCurrency);

module.exports = router;