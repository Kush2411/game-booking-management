const express = require("express");
const router = express.Router();

const managemembershipController = require("../controllers/managemembership.controller");

router.post("/create", managemembershipController.createManageMembership);

router.get("/:userId", managemembershipController.getManageMembershipByUser);

module.exports = router;
