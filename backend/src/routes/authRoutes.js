
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

console.log("AUTH ROUTES CHARGEES :", require.resolve("../controllers/authController"));

router.post("/register", (req, res) => {
    console.log("ROUTE REGISTER APPELEE");
    return authController.register(req, res);
});

router.post("/login", (req, res) => {
    console.log("ROUTE LOGIN APPELEE");
    return authController.login(req, res);
});

module.exports = router;
