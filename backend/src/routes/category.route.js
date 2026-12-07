const express = require("express");
const router = express.Router();

const categoryController = require("../controllers/category.controller");

router.post("/create", categoryController.createCategory);

router.get("/get", categoryController.getCategory);

router.get("/dropdown", categoryController.getCategoryDropdown);

router.get("/dropdown/active", categoryController.getActiveGameCategory);

router.get("/get/:id", categoryController.getCategoryById);

router.put("/:id", categoryController.updateCategory);

module.exports = router;
