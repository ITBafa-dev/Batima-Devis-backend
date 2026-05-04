const express = require('express');
const router = express.Router();
const ctrl = require('./controller');

// GET /api/sous-prestations/prestation/:prestationId
router.get('/prestation/:prestationId', ctrl.getAll);

// POST /api/sous-prestations
router.post('/', ctrl.create);

// PUT /api/sous-prestations/:id
router.put('/:id', ctrl.update);
router.get(
  "/with-libelle-complet",
  ctrl.listAllWithLibelleComplet
);
// DELETE /api/sous-prestations/:id
router.delete('/:id', ctrl.delete);
router.get("/", ctrl.listAll); // ✅ GET /api/sous-prestations
module.exports = router;