// src/controllers/categories.controller.js
const service = require("./categories.service");

exports.list = async (req, res) => {
  try {
    const lotId = req.query.lotId ? Number(req.query.lotId) : undefined;
    const rows = await service.list(lotId);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors du chargement des catégories" });
  }
};

exports.getById = async (req, res) => {
  try {
    const category = await service.getById(req.params.id);
    res.json(category);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const newId = await service.create(req.body);
    res.status(201).json({ id: newId });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    await service.update(req.params.id, req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await service.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
};