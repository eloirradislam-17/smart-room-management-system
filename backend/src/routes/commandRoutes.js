
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createCommand,
    getAllCommands,
    getCommandById,
    getCommandsByEquipment,
    updateCommandStatus,
    deleteCommand
} = require("../controllers/commandController");

// Protéger toutes les routes des commandes
router.use(authMiddleware);

// Créer une commande
router.post("/", createCommand);

// Afficher toutes les commandes
router.get("/", getAllCommands);

// Afficher les commandes d'un équipement
router.get("/equipment/:equipmentId", getCommandsByEquipment);

// Afficher une commande par ID
router.get("/:id", getCommandById);

// Modifier le statut d'une commande
router.patch("/:id/status", updateCommandStatus);

// Supprimer une commande
router.delete("/:id", deleteCommand);

module.exports = router;
