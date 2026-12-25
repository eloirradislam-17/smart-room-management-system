
const Command = require("../models/Command");
const Equipment = require("../models/Equipment");

// Créer une nouvelle commande
const createCommand = async (req, res) => {
    try {
        const { equipment, user, action } = req.body;

        if (!equipment || !user || !action) {
            return res.status(400).json({
                message: "L'équipement, l'utilisateur et l'action sont obligatoires"
            });
        }

        const command = await Command.create({
            equipment,
            user,
            action
        });

        res.status(201).json({
            message: "Commande créée avec succès",
            command
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de la commande",
            error: error.message
        });
    }
};

// Afficher toutes les commandes
const getAllCommands = async (req, res) => {
    try {
        const commands = await Command.find()
            .populate("equipment")
            .populate("user", "-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Liste des commandes",
            commands
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des commandes",
            error: error.message
        });
    }
};

// Afficher une commande par son ID
const getCommandById = async (req, res) => {
    try {
        const command = await Command.findById(req.params.id)
            .populate("equipment")
            .populate("user", "-password");

        if (!command) {
            return res.status(404).json({
                message: "Commande introuvable"
            });
        }

        res.status(200).json({ command });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la commande",
            error: error.message
        });
    }
};

// Afficher les commandes d'un équipement
const getCommandsByEquipment = async (req, res) => {
    try {
        const commands = await Command.find({
            equipment: req.params.equipmentId
        })
            .populate("equipment")
            .populate("user", "-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Historique des commandes de l'équipement",
            commands
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'historique",
            error: error.message
        });
    }
};

// Mettre à jour le statut d'une commande
const updateCommandStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "PENDING",
            "SENT",
            "SUCCESS",
            "FAILED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Statut de commande invalide"
            });
        }

        const updates = { status };

        if (status === "SUCCESS") {
            updates.executedAt = new Date();
        }

        const command = await Command.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("equipment")
            .populate("user", "-password");

        if (!command) {
            return res.status(404).json({
                message: "Commande introuvable"
            });
        }

        res.status(200).json({
            message: "Statut de la commande mis à jour",
            command
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la mise à jour de la commande",
            error: error.message
        });
    }
};

// Supprimer une commande
const deleteCommand = async (req, res) => {
    try {
        const command = await Command.findByIdAndDelete(req.params.id);

        if (!command) {
            return res.status(404).json({
                message: "Commande introuvable"
            });
        }

        res.status(200).json({
            message: "Commande supprimée avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la commande",
            error: error.message
        });
    }
};

module.exports = {
    createCommand,
    getAllCommands,
    getCommandById,
    getCommandsByEquipment,
    updateCommandStatus,
    deleteCommand
};
