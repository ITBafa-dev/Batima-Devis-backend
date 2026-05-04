const express = require("express");
const router = express.Router();
const db = require("../../db/db");

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query("SELECT * FROM users WHERE id = 1");
    const user = rows[0];

    if (user && user.email === email && user.password === password) {
      res.json({ success: true, message: "Connexion réussie" });
    } else {
      res.json({ success: false, message: "Email ou mot de passe incorrect" });
    }
  } catch (err) {
    console.error("Erreur login:", err);
    res.status(500).json({ success: false, message: "Erreur serveur ❌", error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE id = 1");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;