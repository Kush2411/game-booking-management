const express = require("express");
const router = express.Router();
const authController = require("../controllers/authentication.controller");

router.post("/all/login", authController.login);

router.post("/all/login-phone", authController.loginPhone);

module.exports = router;
