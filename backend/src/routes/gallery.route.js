const express = require("express");
const router = express.Router();

const galleryController = require("../controllers/gallery.controller");

router.post("/create", galleryController.createGallery);

router.get("/get", galleryController.getGallery);

router.get("/get/:id", galleryController.getGalleryById);

router.put("/:id", galleryController.updateGallery);

module.exports = router;
