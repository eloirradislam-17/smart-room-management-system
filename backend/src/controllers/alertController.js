
const Alert = require("../models/Alert");

// Créer une nouvelle alerte
const createAlert = async (req, res) => {
    try {
        const {
            room,
            device,
            type,
            message,
            severity
        } = req.body;

        if (!room || !type || !message) {
            return res.status(400).json({
                message: "La salle, le type et le message sont obligatoires"
            });
        }

        const alert = await Alert.create({
            room,
            device,
            type,
            message,
            severity
        });

        res.status(201).json({
            message: "Alerte créée avec succès",
            alert
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de l'alerte",
            error: error.message
        });
    }
};

// Afficher toutes les alertes
const getAllAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find()
            .populate("room")
            .populate("device")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Liste des alertes",
            alerts
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des alertes",
            error: error.message
        });
    }
};

// Afficher une alerte par son ID
const getAlertById = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id)
            .populate("room")
            .populate("device");

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable"
            });
        }

        res.status(200).json({ alert });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'alerte",
            error: error.message
        });
    }
};

// Marquer une alerte comme lue
const markAlertAsRead = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable"
            });
        }

        res.status(200).json({
            message: "Alerte marquée comme lue",
            alert
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la mise à jour de l'alerte",
            error: error.message
        });
    }
};

// Résoudre une alerte
const resolveAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { resolvedAt: new Date() },
            { new: true }
        );

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable"
            });
        }

        res.status(200).json({
            message: "Alerte résolue avec succès",
            alert
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la résolution de l'alerte",
            error: error.message
        });
    }
};

// Supprimer une alerte
const deleteAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable"
            });
        }

        res.status(200).json({
            message: "Alerte supprimée avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de l'alerte",
            error: error.message
        });
    }
};

module.exports = {
    createAlert,
    getAllAlerts,
    getAlertById,
    markAlertAsRead,
    resolveAlert,
    deleteAlert
};
