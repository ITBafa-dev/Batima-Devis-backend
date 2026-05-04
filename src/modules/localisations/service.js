const repo = require("./repo");

exports.create = async (data) => {
  const id = await repo.insert(data);
  return await repo.getById(id);
};

exports.getById = async (id) => {
  return await repo.getById(id);
};

exports.update = async (id, patch) => {
  await repo.update(id, patch);
  return await repo.getById(id);
};

exports.remove = async (id) => {
  await repo.remove(id);
};

exports.listByClient = async (clientId) => {
  return await repo.listByClient(clientId);
};

exports.listByClientAndDevis = async (clientId, devisId) => {
  return await repo.listByClientAndDevis(clientId, devisId);
};

exports.createMany = async (localisations) => {
  return await repo.insertMany(localisations);
};

exports.listByDevis = async (devisId) => {
  return await repo.listByDevis(devisId);
};

exports.getGroupedByDevis = async (devisId) => {
  return await repo.getGroupedByDevis(devisId);
};