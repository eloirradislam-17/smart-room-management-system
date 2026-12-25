
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createReservation,
    getAllReservations,
    getReservationById,
    getReservationsByRoom,
    updateReservationStatus,
    deleteReservation
} = require("../controllers/reservationController");

// ProtÃ©ger toutes les routes des rÃ©servations
router.use(authMiddleware);

// CrÃ©er une rÃ©servation
router.post("/", createReservation);

// Afficher toutes les rÃ©servations
router.get("/", getAllReservations);

// Afficher les rÃ©servations d'une salle
router.get("/room/:roomId", roleMiddleware("ADMIN"), getReservationsByRoom);

// Afficher une rÃ©servation par ID
router.get("/:id", getReservationById);

// Modifier le statut d'une rÃ©servation
router.patch("/:id/status", roleMiddleware("ADMIN"), updateReservationStatus);

// Supprimer une rÃ©servation
router.delete("/:id", roleMiddleware("ADMIN", "USER"), deleteReservation);

module.exports = router;


