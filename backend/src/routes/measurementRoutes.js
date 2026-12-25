
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createMeasurement,
    getAllMeasurements,
    getMeasurementById,
    getMeasurementsByRoom,
    deleteMeasurement
} = require("../controllers/measurementController");

// Protéger toutes les routes des mesures
router.use(authMiddleware);

// Créer une mesure
router.post("/", createMeasurement);

// Afficher toutes les mesures
router.get("/", getAllMeasurements);

// Afficher les mesures d'une salle
router.get("/room/:roomId", getMeasurementsByRoom);

// Afficher une mesure par ID
router.get("/:id", getMeasurementById);

// Supprimer une mesure
router.delete("/:id", deleteMeasurement);

module.exports = router;
