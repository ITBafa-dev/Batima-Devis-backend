const repo = require("./prestations.repo");
const v = require("./prestations.validators");
const { ZodError } = require("zod");

function badRequest(msg) {
  const e = new Error(msg);
  e.status = 400;
  return e;
}

exports.list = async () => repo.list();

exports.getById = async (id) => {
  if (!id) throw badRequest("id invalide");
  return repo.getById(id);
};

exports.create = async (payload) => {
  let data;
  try {
    data = v.createPrestationSchema.parse(payload);
  } catch (e) {
    if (e instanceof ZodError) {
      throw badRequest("Payload invalide");
    }
    throw e;
  }

  const id = await repo.create(data);
  return repo.getById(id);
};

exports.update = async (id, payload) => {
  if (!id) throw badRequest("id invalide");

  let patch;
  try {
    patch = v.updatePrestationSchema.parse(payload);
  } catch {
    throw badRequest("Payload invalide");
  }

  const ok = await repo.update(id, patch);
  if (!ok) return null;
  return repo.getById(id);
};

exports.remove = async (id) => {
  if (!id) throw badRequest("id invalide");
  return repo.remove(id);
};
