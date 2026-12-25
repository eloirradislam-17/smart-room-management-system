
const Equipment = require("../models/Equipment");

// Créer un nouvel équipement
const createEquipment = async (req, res) => {
    try {
        const {
            name,
            type,
            room,
            device,
            status,
            mode,
            isActive
        } = req.body;

        if (!name || !type || !room) {
            return res.status(400).json({
                message: "Le nom, le type et la salle sont obligatoires"
            });
        }

        const equipment = await Equipment.create({
            name,
            type,
            room,
            device,
            status,
            mode,
            isActive
        });

        res.status(201).json({
            message: "Equipement créé avec succès",
            equipment
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de l'équipement",
            error: error.message
        });
    }
};

// Afficher tous les équipements
const getAllEquipments = async (req, res) => {
    try {
        const equipments = await Equipment.find()
            .populate("room")
            .populate("device");

        res.status(200).json({
            message: "Liste des équipements",
            equipments
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des équipements",
            error: error.message
        });
    }
};

// Afficher un équipement par son ID
const getEquipmentById = async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id)
            .populate("room")
            .populate("device");

        if (!equipment) {
            return res.status(404).json({
                message: "Equipement introuvable"
            });
        }

        res.status(200).json({ equipment });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'équipement",
            error: error.message
        });
    }
};

// Modifier un équipement
const updateEquipment = async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "type",
            "room",
            "device",
            "status",
            "mode",
            "isActive"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const equipment = await Equipment.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("room")
            .populate("device");

        if (!equipment) {
            return res.status(404).json({
                message: "Equipement introuvable"
            });
        }

        res.status(200).json({
            message: "Equipement modifié avec succès",
            equipment
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la modification de l'équipement",
            error: error.message
        });
    }
};

// Supprimer un équipement
const deleteEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findByIdAndDelete(req.params.id);

        if (!equipment) {
            return res.status(404).json({
                message: "Equipement introuvable"
            });
        }

        res.status(200).json({
            message: "Equipement supprimé avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de l'équipement",
            error: error.message
        });
    }
};

module.exports = {
    createEquipment,
    getAllEquipments,
    getEquipmentById,
    updateEquipment,
    deleteEquipment
};

