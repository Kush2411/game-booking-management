const express = require("express");
const router = express.Router();

const purchaseplanController = require("../controllers/purchaseplan.controller");
const { AuthVerifier } = require("../middlewares/auth.middleware");

router.post("/create", AuthVerifier, purchaseplanController.createPurchasePlan);

router.get("/get", purchaseplanController.getPurchasePlan);

router.get("/get/user", AuthVerifier, purchaseplanController.getUserPurchase);

router.get("/get/:id", purchaseplanController.getPurchasePlanById);

router.put("/:id", purchaseplanController.updatePurchasePlan);

module.exports = router;
