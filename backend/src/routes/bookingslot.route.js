const express = require("express");
const router = express.Router();

const bookingslotController = require("../controllers/bookingslot.controller");

router.post("/create", bookingslotController.createBookingSlot);

router.put("/:id", bookingslotController.updateBookingSlot);

router.get("/get", bookingslotController.getBookingSlot);

router.get("/get/:id", bookingslotController.getBookingSlotById);

module.exports = router;
