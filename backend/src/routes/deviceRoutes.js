const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createDevice,
    getAllDevices,
    getDeviceById,
    updateDevice,
    deleteDevice
} = require("../controllers/deviceController");

router.use(authMiddleware);

// Consultation : ADMIN et USER
router.get("/", getAllDevices);
router.get("/:id", getDeviceById);

// Gestion : ADMIN uniquement
router.post("/", roleMiddleware("ADMIN"), createDevice);
router.put("/:id", roleMiddleware("ADMIN"), updateDevice);
router.delete("/:id", roleMiddleware("ADMIN"), deleteDevice);

module.exports = router;
