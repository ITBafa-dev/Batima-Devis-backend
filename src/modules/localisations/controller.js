const service = require("./service");
const v = require("./validators");

exports.create = async (req, res) => {
  const data = v.createLocalisationSchema.parse(req.body);
  const localisation = await service.create(data);
  res.status(201).json(localisation);
};

exports.getById = async (req, res) => {
  const localisation = await service.getById(Number(req.params.id));
  if (!localisation) return res.status(404).json({ message: "Localisation non trouvée" });
  res.json(localisation);
};

exports.update = async (req, res) => {
  const patch = v.updateLocalisationSchema.parse(req.body);
  const updated = await service.update(Number(req.params.id), patch);
  if (!updated) return res.status(404).json({ message: "Localisation non trouvée" });
  res.json(updated);
};

exports.remove = async (req, res) => {
  await service.remove(Number(req.params.id));
  res.status(204).send();
};

exports.listByClient = async (req, res) => {
  const clientId = Number(req.params.clientId);
  if (isNaN(clientId)) return res.status(400).json({ message: "clientId invalide" });
  res.json(await service.listByClient(clientId));
};

exports.listByClientAndDevis = async (req, res) => {
  const clientId = Number(req.params.clientId);
  const devisId = Number(req.params.devisId);
  if (isNaN(clientId) || isNaN(devisId)) {
    return res.status(400).json({ message: "clientId ou devisId invalide" });
  }
  res.json(await service.listByClientAndDevis(clientId, devisId));
};

exports.createMany = async (req, res) => {
  try {
    const localisations = req.body;
    if (!Array.isArray(localisations) || localisations.length === 0) {
      return res.status(400).json({ message: "Le corps doit être un tableau non vide de localisations" });
    }

    // Validation simple du tableau (on peut faire mieux avec z.array() si besoin)
    const validated = localisations.map(item => v.createLocalisationSchema.parse(item));

    const result = await service.createMany(validated);
    res.status(201).json(result);
  } catch (err) {
    console.error("Erreur createMany :", err);
    if (err.name === "ZodError") {
      return res.status(400).json({ message: "Données invalides", errors: err.errors });
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.listByDevis = async (req, res) => {
  const devisId = Number(req.params.devisId);
  if (isNaN(devisId)) return res.status(400).json({ message: "devisId invalide" });
  res.json(await service.listByDevis(devisId));
};

exports.getGroupedByDevis = async (req, res) => {
  const devisId = Number(req.params.devisId);
  if (isNaN(devisId)) return res.status(400).json({ message: "devisId invalide" });
  const grouped = await service.getGroupedByDevis(devisId);
  if (!grouped) return res.status(404).json({ message: "Devis non trouvé ou sans localisations" });
  res.json(grouped);
};