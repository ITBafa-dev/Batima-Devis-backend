const service = require('./service');

exports.getAll = async (req, res) => {
  try {
    const { prestationId } = req.params;
    const sousPrestations = await service.getAllByPrestation(prestationId);
    res.json(sousPrestations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.listAll = async (req, res) => {
  const rows = await service.getAll();
  res.json(rows);
};

exports.listAllWithLibelleComplet = async (req, res) => {
  try {
    const rows = await service.listAllWithLibelleComplet();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.create = async (req, res) => {
  try {
    const data = req.body;
    if (!data.prestation_id || !data.designation || !data.nom || !data.unite) {
      return res.status(400).json({ error: 'Champs obligatoires manquants' });
    }
    const nouvelle = await service.create(data);
    res.status(201).json(nouvelle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await service.update(id, req.body);
    if (!updated) return res.status(400).json({ error: 'Rien à mettre à jour' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await service.delete(id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};