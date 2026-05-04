const router = require("express").Router();
const c = require("./catalogue.controller");

router.get("/lots", c.getLotsTree);
router.get("/prestations", c.searchPrestations); // ?search=
router.get("/localisations", c.listLocalisations);

module.exports = router;
