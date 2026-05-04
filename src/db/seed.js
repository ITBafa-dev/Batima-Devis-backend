require("dotenv").config();
const db = require("../config/db");

async function main() {
  // Localisations
  const locs = ["Chambre", "Cuisine", "WC", "Salon", "Entrée", "Salle de bain"];
  for (const name of locs) {
    await db.query("INSERT INTO localisations (nom) VALUES (?)", [name]);
  }

  // Lots
  const lots = [
    { nom: "Installation", ordre: 1 },
    { nom: "Démolition & Dépose", ordre: 2 },
    { nom: "Electricité", ordre: 3 },
  ];

  const lotIds = [];
  for (const l of lots) {
    const [r] = await db.query("INSERT INTO lots (nom, ordre) VALUES (?, ?)", [
      l.nom,
      l.ordre,
    ]);
    lotIds.push(r.insertId);
  }

  // Catégories + Prestations (mini exemple)
  // Installation
  const [catR] = await db.query(
    "INSERT INTO categories (lot_id, nom, ordre) VALUES (?, ?, ?)",
    [lotIds[0], "Protections", 1]
  );
  const protectionsId = catR.insertId;

  const [p1] = await db.query(
    "INSERT INTO prestations (categorie_id, nom, unite, prix_unitaire) VALUES (?, ?, ?, ?)",
    [protectionsId, "Protection des sols", "m2", 5]
  );
  await db.query(
    "INSERT INTO prestation_types (prestation_id, nom, prix_unitaire) VALUES (?, ?, ?)",
    [p1.insertId, "Légère / Polyanne", 5]
  );
  await db.query(
    "INSERT INTO prestation_types (prestation_id, nom, prix_unitaire) VALUES (?, ?, ?)",
    [p1.insertId, "Résistante", 8]
  );

  await db.query(
    "INSERT INTO prestations (categorie_id, nom, unite, prix_unitaire) VALUES (?, ?, ?, ?)",
    [protectionsId, "Protection ascenseur", "unité", 60]
  );

  console.log("✅ Seed catalogue terminé.");
  process.exit(0);
}

main().catch((e) => {
  console.error("❌ seed error:", e);
  process.exit(1);
});
