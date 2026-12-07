const express = require("express");
const router = express.Router();

const membershipController = require("../controllers/membership.controller");

router.post("/create", membershipController.createMembership);

router.post("/create-payment", membershipController.createMembershipPayment);

router.post("/verify-payment", membershipController.verifyPayment);

router.get("/get", membershipController.getMembership);

router.get("/get/:id", membershipController.getMembershipById);

router.put("/:id", membershipController.updateMembership);

module.exports = router;
