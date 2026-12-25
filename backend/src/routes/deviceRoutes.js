import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import { envoyerCommande } from "../controllers/commandController.js";

import {
  createDevice,
  getDevices,
  getDeviceById,
  updateDevice,
  deleteDevice
} from "../controllers/deviceController.js";

const router = express.Router();

// Toutes les routes necessitent une connexion ADMIN
router.use(protect, authorizeRoles("ADMIN"));

// Ajouter un equipement
router.post("/", createDevice);

// Afficher tous les equipements
router.get("/", getDevices);

// Afficher un equipement par son ID
router.get("/:id", getDeviceById);

// Modifier un equipement
router.put("/:id", updateDevice);

// Supprimer un equipement
router.delete("/:id", deleteDevice);

// Envoyer une commande a un equipement
router.post("/:deviceId/command", envoyerCommande);

export default router;