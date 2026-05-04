const service = require("./catalogue.service");

exports.getLotsTree = async (req, res) => {
  const tree = await service.getLotsTree();
  res.json(tree);
};

exports.searchPrestations = async (req, res) => {
  const search = req.query.search?.toString() || "";
  if (!search.trim()) return res.json([]);
  const rows = await service.searchPrestations(search.trim());
  res.json(rows);
};

exports.listLocalisations = async (req, res) => {
  const rows = await service.listLocalisations();
  res.json(rows);
};
