const express = require("express");
const router = express.Router();

const userRoutes = require("./user.route");
const authRoutes = require("./authentication.route");
const categoryRoutes = require("./category.route");
const generalRoutes = require("./general.route");
const gameRoutes = require("./game.route");
const bookingRoutes = require("./booking.route");
const membershipRoutes = require("./membership.route");
const purchasePlanRoutes = require("./purchasePlan.route");
const manageMembershipRoutes = require("./managemembership.route");
const galleryRoutes = require("./gallery.route");
const bookingslotRoutes = require("./bookingslot.route");

router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/category", categoryRoutes);
router.use("/general", generalRoutes);
router.use("/game", gameRoutes);
router.use("/booking", bookingRoutes);
router.use("/membership", membershipRoutes);
router.use("/purchaseplan", purchasePlanRoutes);
router.use("/managemembership", manageMembershipRoutes);
router.use("/gallery", galleryRoutes);
router.use("/bookingslot", bookingslotRoutes);

module.exports = router;
