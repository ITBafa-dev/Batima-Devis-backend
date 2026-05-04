
const db = require('../../db/db');

// ✅ GET
exports.getCurrency = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM settings WHERE id = 1");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ✅ POST
exports.updateCurrency = async (req, res) => {
  try {
    const { currencySymbol, currencySingular, currencyPlural } = req.body;

    await db.query(
      "UPDATE settings SET currencySymbol=?, currencySingular=?, currencyPlural=? WHERE id=1",
      [currencySymbol, currencySingular, currencyPlural]
    );

    res.json({ message: "Devise mise à jour ✅" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur ❌" });
  }
};