
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getMeasurements,
  getMeasurementsByDevice
} from "../controllers/measurementController.js";

const router = express.Router();

// Toutes les routes necessitent une connexion
router.use(protect);

// Afficher les dernieres mesures
router.get("/", getMeasurements);

// Afficher l'historique d'un equipement
router.get("/device/:deviceId", getMeasurementsByDevice);

export default router;
