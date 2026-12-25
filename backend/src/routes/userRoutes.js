const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../controllers/userController");

// Vérifier le token
router.use(authMiddleware);

// Autoriser uniquement les administrateurs
router.use(roleMiddleware("ADMIN"));

// Routes utilisateurs
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;