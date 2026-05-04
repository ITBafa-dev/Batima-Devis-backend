const express = require("express");
const router = express.Router();
const db = require("../../db/db");

// GET dashboard data
router.get("/", async (req, res) => {
  try {
    // KPI
    const [[clients]] = await db.query("SELECT COUNT(*) as total FROM clients");
    const [[biens]] = await db.query("SELECT COUNT(*) as total FROM biens");
    const [[prestations]] = await db.query(
      "SELECT COUNT(*) as total FROM catalogue_option_valeurs"
    );

    // dernières prestations
    const [lastPrestations] = await db.query(`
      SELECT id, libelle, prix_ht, created_at
      FROM catalogue_option_valeurs
      ORDER BY created_at DESC
      LIMIT 5
    `);

    res.json({
      kpis: {
        clients: clients.total,
        projets: biens.total,
        prestations: prestations.total,
      },
      lastPrestations,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;