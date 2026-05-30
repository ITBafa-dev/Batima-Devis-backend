 

//C:\Users\user\Desktop\IT-BAFA-Devis - Copie\backendDevis\src\app.js
const express = require("express");
const cors = require("cors");

// ROUTES
const clientsRoutes = require("./modules/clients/clients.routes");
const catalogueRoutes = require("./modules/catalogue/catalogue.routes");
const devisRoutes = require("./modules/devis/devis.routes");
const lotsRoutes = require("./modules/lots/lots.routes"); 
const categoriesRoutes = require("./modules/categories/categories.routes");
const prestationsRoutes = require("./modules/prestations/prestations.routes");
const sous_prestationsRoutes = require("./modules/sous_prestations/routes");
const catalogueDependancesRoutes =
  require("./modules/catalogueDependances/catalogueDependances.routes");
const settingsRoutes = require("./modules/settings/settings.routes");

const facturesRoutes = require("./modules/factures/factures.routes");


const app = express();
const db = require("./db/db");

 // ✅ BON FICHIER

app.use(cors());
app.use(express.json());

const path = require("path");

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
// HEALTHCHECK
app.get("/health", (req, res) => {
  res.json({ ok: true });
});
app.get("/db-test", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT DATABASE()");
    res.json({ db: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// API ROUTES
// API ROUTES
app.use("/api/clients", clientsRoutes);
app.use("/api/catalogue", catalogueRoutes);
app.use("/api/devis", devisRoutes);
app.use("/api/lots", lotsRoutes); 
app.use("/api/categories", categoriesRoutes);
app.use("/api/prestations", prestationsRoutes);
app.use("/api/sous-prestations", sous_prestationsRoutes);

// ✅ CORRECTION ICI (PAS DE "'")
app.use("/api/types-bien", require("./modules/types_bien/routes"));
app.use("/api/biens", require("./modules/biens/routes"));
app.use("/api/elements", require("./modules/elements/routes"));
app.use("/api/localisations", require("./modules/localisations/routes"));
app.use("/api/catalogue-option-valeurs", require("./modules/catalogue_option_valeurs/routes"));
app.use("/api/catalogue-options", require("./modules/catalogue_options/routes"));
app.use("/api/sous-prestations-groupe", require("./modules/sousPrestationGroupes/routes"));
app.use(
  "/api/option-valeur-groupes",
  require("./modules/optionValeurGroupes/routes")
);

app.use("/api/catalogue-dependances", catalogueDependancesRoutes);
app.use("/api/users", require("./modules/users/users.routes"));
app.use("/api/profil", require("./modules/profil/profil.routes"));
app.use("/api/dashboard", require("./modules/dashboard/dashboard.routes"));
app.use("/api/settings", settingsRoutes);
app.use("/api/factures", facturesRoutes);



module.exports = app;
