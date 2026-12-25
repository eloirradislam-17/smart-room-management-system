const Room = require("../models/Room");

// Créer une nouvelle salle
const createRoom = async (req, res) => {
    try {
        const {
            name,
            description,
            temperatureThreshold,
            humidityThreshold,
            isActive
        } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Le nom de la salle est obligatoire"
            });
        }

        const room = await Room.create({
            name,
            description,
            temperatureThreshold,
            humidityThreshold,
            isActive
        });

        res.status(201).json({
            message: "Salle créée avec succès",
            room
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de la salle",
            error: error.message
        });
    }
};

// Afficher toutes les salles
const getAllRooms = async (req, res) => {
    try {
        const rooms = await Room.find();

        res.status(200).json({
            message: "Liste des salles",
            rooms
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des salles",
            error: error.message
        });
    }
};

// Afficher une salle par son ID
const getRoomById = async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable"
            });
        }

        res.status(200).json({ room });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la salle",
            error: error.message
        });
    }
};

// Modifier une salle
const updateRoom = async (req, res) => {
    try {
        const {
            name,
            description,
            temperatureThreshold,
            humidityThreshold,
            isActive
        } = req.body;

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                temperatureThreshold,
                humidityThreshold,
                isActive
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable"
            });
        }

        res.status(200).json({
            message: "Salle modifiée avec succès",
            room
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la modification de la salle",
            error: error.message
        });
    }
};

// Supprimer une salle
const deleteRoom = async (req, res) => {
    try {
        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable"
            });
        }

        res.status(200).json({
            message: "Salle supprimée avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la salle",
            error: error.message
        });
    }
};

module.exports = {
    createRoom,
    getAllRooms,
    getRoomById,
    updateRoom,
    deleteRoom
};