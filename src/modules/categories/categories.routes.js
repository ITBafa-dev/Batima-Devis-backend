const router = require("express").Router();
const c = require("./categories.controller");

// GET /api/categories?lotId=1
router.get("/", c.list);

// GET /api/categories/:id
router.get("/:id", c.getById);

// POST /api/categories
router.post("/", c.create);

// PUT /api/categories/:id
router.put("/:id", c.update);

// DELETE /api/categories/:id
router.delete("/:id", c.remove);

module.exports = router;
