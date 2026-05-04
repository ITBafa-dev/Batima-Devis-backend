// src/modules/types_bien/controller.js

const service = require("./service");

exports.list = async (req, res) => {
  try {
    const types = await service.list();
    res.json(types);
  } catch (err) {
    console.error("Erreur list types_bien:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.create = async (req, res) => {
  const { nom, description } = req.body;

  if (!nom || typeof nom !== "string" || nom.trim().length === 0) {
    return res.status(400).json({ message: "Le nom est obligatoire" });
  }

  try {
    const newType = await service.create({
      nom: nom.trim(),
      description: description?.trim() || null,
    });
    res.status(201).json(newType);
  } catch (err) {
    console.error("Erreur création type_bien:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Ce nom existe déjà" });
    }
    res.status(500).json({ message: "Erreur lors de la création" });
  }
};

exports.getById = async (req, res) => {
  const type = await service.getById(Number(req.params.id));
  if (!type) return res.status(404).json({ message: "Type non trouvé" });
  res.json(type);
};

exports.update = async (req, res) => {
  const { nom, description } = req.body;
  const id = Number(req.params.id);

  if (nom === undefined && description === undefined) {
    return res.status(400).json({ message: "Aucun champ à mettre à jour" });
  }

  const patch = {};
  if (nom !== undefined) patch.nom = nom.trim();
  if (description !== undefined) patch.description = description?.trim() || null;

  try {
    const updated = await service.update(id, patch);
    if (!updated) return res.status(404).json({ message: "Type non trouvé" });
    res.json(updated);
  } catch (err) {
    console.error("Erreur update type_bien:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Ce nom existe déjà" });
    }
    res.status(500).json({ message: "Erreur mise à jour" });
  }
};

exports.remove = async (req, res) => {
  try {
    const existing = await service.getById(Number(req.params.id));
    if (!existing) return res.status(404).json({ message: "Type non trouvé" });

    await service.remove(Number(req.params.id));
    res.status(204).send();
  } catch (err) {
    console.error("Erreur remove type_bien:", err);
    res.status(500).json({ message: "Erreur suppression" });
  }
};