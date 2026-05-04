const express = require("express");
const ctrl = require("./controller");
const router = express.Router();
router.get("/", ctrl.listAll);                 // ✅ AJOUT
router.get("/prestation/:id", ctrl.listByPrestation);
router.get("/sous-prestation/:id", ctrl.listBySousPrestation);

router.get("/:id", ctrl.getById);
router.post("/", ctrl.create);
router.patch("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
