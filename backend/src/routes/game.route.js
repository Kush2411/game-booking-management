const express = require("express");
const router = express.Router();

const gameController = require("../controllers/game.controller");

router.post("/create", gameController.createGame);

router.post("/create-payment", gameController.createGamePayment);

router.post("/verify-payment", gameController.verifyGamePayment);

router.get("/get", gameController.getGame);

router.get("/get/:id", gameController.getGameById);

router.put("/:id", gameController.updateGame);

module.exports = router;
