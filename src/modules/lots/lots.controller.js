const db = require("../../config/db");

// GET all lots
exports.listLots = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM lots ORDER BY ordre ASC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET one lot
exports.getLot = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM lots WHERE id = ?",
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ message: "Lot non trouvé" });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE lot
exports.createLot = async (req, res) => {
  const { nom, ordre = 0 } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO lots (nom, ordre) VALUES (?, ?)",
      [nom, ordre]
    );
    res.status(201).json({ id: result.insertId, nom, ordre });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE lot
exports.updateLot = async (req, res) => {
  const { nom, ordre } = req.body;
  try {
    await db.query(
      "UPDATE lots SET nom = ?, ordre = ? WHERE id = ?",
      [nom, ordre, req.params.id]
    );
    res.json({ message: "Lot mis à jour" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE lot
exports.deleteLot = async (req, res) => {
  try {
    await db.query(
      "DELETE FROM lots WHERE id = ?",
      [req.params.id]
    );
    res.json({ message: "Lot supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
