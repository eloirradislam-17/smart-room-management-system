const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createRoom,
    getAllRooms,
    getRoomById,
    updateRoom,
    deleteRoom
} = require("../controllers/roomController");

router.use(authMiddleware);

// Consultation : ADMIN et USER
router.get("/", getAllRooms);
router.get("/:id", getRoomById);

// Gestion : ADMIN uniquement
router.post("/", roleMiddleware("ADMIN"), createRoom);
router.put("/:id", roleMiddleware("ADMIN"), updateRoom);
router.delete("/:id", roleMiddleware("ADMIN"), deleteRoom);

module.exports = router;
