
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createEquipment,
    getAllEquipments,
    getEquipmentById,
    updateEquipment,
    deleteEquipment
} = require("../controllers/equipmentController");

// Protéger toutes les routes des équipements
router.use(authMiddleware);

// Créer un équipement
router.post("/", createEquipment);

// Afficher tous les équipements
router.get("/", getAllEquipments);

// Afficher un équipement par ID
router.get("/:id", getEquipmentById);

// Modifier un équipement
router.put("/:id", updateEquipment);

// Supprimer un équipement
router.delete("/:id", deleteEquipment);

module.exports = router;
