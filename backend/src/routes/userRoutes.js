import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Profil accessible à tous les utilisateurs connectés
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Bienvenue ! Vous êtes connecté.",
    user: {
      id: req.user.id,
      role: req.user.role
    }
  });
});

// Route réservée aux administrateurs
router.get(
  "/admin",
  protect,
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.status(200).json({
      message: "Bienvenue dans l'espace administrateur !",
      role: req.user.role
    });
  }
);

export default router;