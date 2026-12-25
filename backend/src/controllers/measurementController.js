
const Measurement = require("../models/Measurement");

// Enregistrer une nouvelle mesure
const createMeasurement = async (req, res) => {
    try {
        const {
            device,
            room,
            deviceId,
            temperature,
            humidity,
            source,
            timestamp
        } = req.body;

        if (
            !device ||
            !room ||
            !deviceId ||
            temperature === undefined ||
            humidity === undefined ||
            !source
        ) {
            return res.status(400).json({
                message: "Tous les champs obligatoires doivent être renseignés"
            });
        }

        const measurement = await Measurement.create({
            device,
            room,
            deviceId,
            temperature,
            humidity,
            source,
            timestamp
        });

        res.status(201).json({
            message: "Mesure enregistrée avec succès",
            measurement
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de l'enregistrement de la mesure",
            error: error.message
        });
    }
};

// Afficher toutes les mesures
const getAllMeasurements = async (req, res) => {
    try {
        const measurements = await Measurement.find()
            .populate("device")
            .populate("room")
            .sort({ timestamp: -1 });

        res.status(200).json({
            message: "Liste des mesures",
            measurements
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des mesures",
            error: error.message
        });
    }
};

// Afficher une mesure par son ID
const getMeasurementById = async (req, res) => {
    try {
        const measurement = await Measurement.findById(req.params.id)
            .populate("device")
            .populate("room");

        if (!measurement) {
            return res.status(404).json({
                message: "Mesure introuvable"
            });
        }

        res.status(200).json({ measurement });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la mesure",
            error: error.message
        });
    }
};

// Afficher l'historique des mesures d'une salle
const getMeasurementsByRoom = async (req, res) => {
    try {
        const measurements = await Measurement.find({
            room: req.params.roomId
        })
            .populate("device")
            .populate("room")
            .sort({ timestamp: -1 });

        res.status(200).json({
            message: "Historique des mesures de la salle",
            measurements
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'historique",
            error: error.message
        });
    }
};

// Supprimer une mesure
const deleteMeasurement = async (req, res) => {
    try {
        const measurement = await Measurement.findByIdAndDelete(
            req.params.id
        );

        if (!measurement) {
            return res.status(404).json({
                message: "Mesure introuvable"
            });
        }

        res.status(200).json({
            message: "Mesure supprimée avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la mesure",
            error: error.message
        });
    }
};

module.exports = {
    createMeasurement,
    getAllMeasurements,
    getMeasurementById,
    getMeasurementsByRoom,
    deleteMeasurement
};
