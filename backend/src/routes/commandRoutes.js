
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
// Commander les LED physiques via MQTT
const mqttClient = require("../config/mqttClient");

router.post("/led", (req, res) => {
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Acces reserve a l'administrateur."
        });
    }

    const allowedCommands = [
        "LED1_ON", "LED1_OFF",
        "LED2_ON", "LED2_OFF",
        "LED3_ON", "LED3_OFF"
    ];

    const { command } = req.body;

    if (!allowedCommands.includes(command)) {
        return res.status(400).json({
            message: "Commande LED invalide."
        });
    }

    if (!mqttClient.connected) {
        return res.status(503).json({
            message: "Connexion MQTT indisponible. Verifie le broker."
        });
    }

    mqttClient.publish(
        "kit-esp32/10/A/04/command",
        command,
        { qos: 0 },
        (error) => {
            if (error) {
                return res.status(500).json({
                    message: "Echec de l'envoi MQTT."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Commande envoyee a l'ESP32.",
                command
            });
        }
    );
});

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
