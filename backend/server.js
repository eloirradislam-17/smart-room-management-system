import authRoutes from "./src/routes/authRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/database.js";
import deviceRoutes from "./src/routes/deviceRoutes.js";
import startMQTT from "./src/mqtt/mqttClient.js";
import measurementRoutes from "./src/routes/measurementRoutes.js";
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/measurements", measurementRoutes);
const PORT = process.env.PORT || 5000;

// Route d'accueil
app.get("/", (req, res) => {
  res.json({
    message: "Smart Room Management System API fonctionne !"
  });
});

// Route de verification
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Backend opérationnel"
  });
});

// Demarrer le serveur apres la connexion MongoDB
const startServer = async () => {
  try {
    await connectDB();

    startMQTT();

    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erreur de démarrage :", error.message);
    process.exit(1);
  }
};

startServer();
