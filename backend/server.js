
const path = require("path");
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================
// MIDDLEWARE CORS
// =====================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://100.102.235.28:5173"
];

app.use(cors({
    origin: function (origin, callback) {
        // Autoriser les requêtes sans origine (ex: Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Accès CORS refusé pour cette origine : " + origin)
        );
    },
    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],
    credentials: true
}));

// =====================================
// MIDDLEWARE JSON
// =====================================

app.use(express.json());

// =====================================
// ROUTE PRINCIPALE
// =====================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Room Management API is running",
        port: PORT
    });
});

// =====================================
// IMPORTATION DES ROUTES
// =====================================

const authRoutes = require("./src/routes/authRoutes");
const userRoutes = require("./src/routes/userRoutes");
const roomRoutes = require("./src/routes/roomRoutes");
const deviceRoutes = require("./src/routes/deviceRoutes");
const equipmentRoutes = require("./src/routes/equipmentRoutes");
const measurementRoutes = require("./src/routes/measurementRoutes");
const alertRoutes = require("./src/routes/alertRoutes");
const commandRoutes = require("./src/routes/commandRoutes");
const reservationRoutes = require("./src/routes/reservationRoutes");

// =====================================
// CONNEXION DES ROUTES API
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/equipments", equipmentRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/commands", commandRoutes);
app.use("/api/reservations", reservationRoutes);

// =====================================
// GESTION DES ERREURS
// =====================================

app.use((err, req, res, next) => {
    console.error("Erreur serveur :", err.message);

    if (err.message.startsWith("Accès CORS refusé")) {
        return res.status(403).json({
            success: false,
            message: err.message
        });
    }

    res.status(500).json({
        success: false,
        message: "Erreur interne du serveur"
    });
});

// =====================================
// DÉMARRAGE DU SERVEUR
// =====================================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("-----------------------------------");
            console.log("Smart Room Management API");
            console.log(`Server running on port ${PORT}`);
            console.log("Local: http://localhost:5000");
            console.log("Network: http://100.102.235.28:5000");
            console.log("-----------------------------------");
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
