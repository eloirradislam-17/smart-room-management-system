
const Device = require("../models/Device");

// Créer un nouvel appareil
const createDevice = async (req, res) => {
    try {
        const {
            deviceId,
            name,
            room,
            status,
            lastSeen,
            isActive
        } = req.body;

        if (!deviceId || !name || !room) {
            return res.status(400).json({
                message: "L'identifiant, le nom et la salle sont obligatoires"
            });
        }

        const existingDevice = await Device.findOne({ deviceId });

        if (existingDevice) {
            return res.status(409).json({
                message: "Cet appareil existe déjà"
            });
        }

        const device = await Device.create({
            deviceId,
            name,
            room,
            status,
            lastSeen,
            isActive
        });

        res.status(201).json({
            message: "Appareil créé avec succès",
            device
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de l'appareil",
            error: error.message
        });
    }
};

// Afficher tous les appareils
const getAllDevices = async (req, res) => {
    try {
        const devices = await Device.find().populate("room");

        res.status(200).json({
            message: "Liste des appareils",
            devices
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des appareils",
            error: error.message
        });
    }
};

// Afficher un appareil par son ID
const getDeviceById = async (req, res) => {
    try {
        const device = await Device.findById(req.params.id)
            .populate("room");

        if (!device) {
            return res.status(404).json({
                message: "Appareil introuvable"
            });
        }

        res.status(200).json({ device });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'appareil",
            error: error.message
        });
    }
};

// Modifier un appareil
const updateDevice = async (req, res) => {
    try {
        const allowedFields = [
            "deviceId",
            "name",
            "room",
            "status",
            "lastSeen",
            "isActive"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const device = await Device.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).populate("room");

        if (!device) {
            return res.status(404).json({
                message: "Appareil introuvable"
            });
        }

        res.status(200).json({
            message: "Appareil modifié avec succès",
            device
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la modification de l'appareil",
            error: error.message
        });
    }
};

// Supprimer un appareil
const deleteDevice = async (req, res) => {
    try {
        const device = await Device.findByIdAndDelete(req.params.id);

        if (!device) {
            return res.status(404).json({
                message: "Appareil introuvable"
            });
        }

        res.status(200).json({
            message: "Appareil supprimé avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de l'appareil",
            error: error.message
        });
    }
};

module.exports = {
    createDevice,
    getAllDevices,
    getDeviceById,
    updateDevice,
    deleteDevice
};
