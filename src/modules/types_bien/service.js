// src/modules/types_bien/service.js

const repo = require("./repo");

exports.list = async () => {
  return await repo.list();
};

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