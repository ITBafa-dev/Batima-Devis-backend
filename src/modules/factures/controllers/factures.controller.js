// backendDevis/src/modules/factures/controllers/factures.controller.js

const FacturesService = require("../services/factures.service");

const FacturesController = {

  async createFromDevis(req, res) {
    try {
      const { devisId } = req.params;
      const factureId = await FacturesService.createFromDevis(devisId);
      res.json({ success: true, factureId });
    } catch (err) {
      console.error("ERREUR createFromDevis :", err);
      res.status(500).json({ error: err.message });
    }
  },

  async getAll(req, res) {
    try {
      const data = await FacturesService.getAll();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getById(req, res) {
  try {
    const data = await FacturesService.getById(req.params.id);

    if (!data) {
      return res.status(404).json({
        error: "Facture introuvable"
      });
    }

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
},

  async deleteFacture(req, res) {
    try {
      await FacturesService.delete(
        req.params.id,
        req.query.type
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async create(req, res) {

  try {

    const factureId =
      await FacturesService.create(
        req.body
      );

    res.json({
      success: true,
      factureId,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
},
 

 async getViergeById(req, res) {
  try {
    const data = await FacturesService.getViergeById(req.params.id);

    if (!data) {
      return res.status(404).json({ error: "Facture introuvable" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
};

module.exports = FacturesController;
