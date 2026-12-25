
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createAlert,
    getAllAlerts,
    getAlertById,
    markAlertAsRead,
    resolveAlert,
    deleteAlert
} = require("../controllers/alertController");

// Protéger toutes les routes des alertes
router.use(authMiddleware);

// Créer une alerte
router.post("/", createAlert);

// Afficher toutes les alertes
router.get("/", getAllAlerts);

// Afficher une alerte par ID
router.get("/:id", getAlertById);

// Marquer une alerte comme lue
router.patch("/:id/read", markAlertAsRead);

// Résoudre une alerte
router.patch("/:id/resolve", resolveAlert);

// Supprimer une alerte
router.delete("/:id", deleteAlert);

module.exports = router;
