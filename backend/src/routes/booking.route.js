const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/booking.controller");
const { AuthVerifier } = require("../middlewares/auth.middleware");

router.post("/create", bookingController.createBooking);

router.post("/search", bookingController.getBookingsByCategoryDateSlot);

router.get("/get", bookingController.getBooking);

router.get("/get/user", AuthVerifier, bookingController.getUserBooking);

router.get("/countries", bookingController.getCountries);

router.get("/get/screensize", bookingController.checkDuplicateSlots);

router.get("/get/category", bookingController.checkDuplicateSlotsByCategory);

router.get(
  "/get/category/one/:screensize",
  bookingController.getSingleSlotsScreenByCategory
);

router.get("/get/category/one", bookingController.getSingleSlotsByCategory);

router.get("/:id", bookingController.getBookingById);

router.put("/:id", bookingController.updateBooking);

module.exports = router;
