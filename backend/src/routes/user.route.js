const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { AuthVerifier } = require("../middlewares/auth.middleware");

router.post("/usercreate", userController.registerUser);

router.post("/send-otp", userController.sendOtp);

router.post("/verify-otp", userController.verifyOtp);

router.post("/reset-password", userController.resetPassword);

router.post("/change-password", AuthVerifier, userController.changePassword);

router.get("/get", userController.getUsers);

router.get("/get/reward", userController.getUsersReward);

router.get("/get/dashboard", userController.getDashboardCount);

router.get("/get/:id", userController.getUserById);

router.put("/:id", userController.updateUser);

module.exports = router;
