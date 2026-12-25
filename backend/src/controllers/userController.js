
const User = require("../models/User");

// Afficher tous les utilisateurs
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json({
            message: "Liste des utilisateurs",
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des utilisateurs",
            error: error.message
        });
    }
};

// Afficher un utilisateur par son ID
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        res.status(200).json({
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de l'utilisateur",
            error: error.message
        });
    }
};

// Modifier un utilisateur
const updateUser = async (req, res) => {
    try {
        const { name, email, role, isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, role, isActive },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        res.status(200).json({
            message: "Utilisateur modifié avec succès",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la modification",
            error: error.message
        });
    }
};

// Supprimer un utilisateur
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        res.status(200).json({
            message: "Utilisateur supprimé avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression",
            error: error.message
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
