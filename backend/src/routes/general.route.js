const express = require("express");
const router = express.Router();
const { uploadImageTo } = require("../middlewares/upload.middleware");
const generalController = require("../controllers/general.controller");

router.post("/upload-image", uploadImageTo, generalController.uploadImage);

module.exports = router;
