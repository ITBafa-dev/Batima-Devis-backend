const router = require("express").Router();
const c = require("./clients.controller");

router.post("/", c.create);
router.get("/", c.list); // ?search=
router.get("/:id", c.getById);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
