const db = require("../../config/db");

exports.getLots = async () => {
  const [lots] = await db.query("SELECT * FROM lots ORDER BY ordre ASC, nom ASC");
  const [cats] = await db.query("SELECT * FROM categories ORDER BY ordre ASC, nom ASC");
  const [pres] = await db.query("SELECT * FROM prestations ORDER BY nom ASC");
  const [types] = await db.query("SELECT * FROM prestation_types ORDER BY nom ASC");
  return { lots, cats, pres, types };
};

exports.searchPrestations = async (search) => {
  const s = `%${search}%`;
  const [rows] = await db.query(
    `SELECT p.*,
            c.id as categorie_id, c.nom as categorie_nom,
            l.id as lot_id, l.nom as lot_nom
     FROM prestations p
     JOIN categories c ON c.id = p.categorie_id
     JOIN lots l ON l.id = c.lot_id
     WHERE p.nom LIKE ?
     ORDER BY p.nom ASC`,
    [s]
  );
  return rows;
};

exports.listLocalisations = async () => {
  const [rows] = await db.query("SELECT * FROM localisations ORDER BY nom ASC");
  return rows;
};
