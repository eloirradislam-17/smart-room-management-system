
const path = require("path");

// Charger les variables d'environnement
const dotenvResult = require("dotenv").config({
    path: path.join(__dirname, "../../.env")
});

// Récupérer la clé JWT
const JWT_SECRET =
    process.env.JWT_SECRET || dotenvResult.parsed?.JWT_SECRET;

const User = require("../models/user");
const jwt = require("jsonwebtoken");

// Générer un token JWT avec le rôle
const generateToken = (userId, role) => {
    if (!JWT_SECRET) {
        throw new Error("JWT_SECRET est absent du fichier backend/.env");
    }

    if (!role) {
        throw new Error("Le rôle de l'utilisateur est absent");
    }

    return jwt.sign(
        {
            id: userId.toString(),
            role: role
        },
        JWT_SECRET,
        { expiresIn: "1d" }
    );
};

// Inscription
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Cet email existe déjà"
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: "USER"
        });

        const token = generateToken(user._id, user.role);

        return res.status(201).json({
            message: "Utilisateur créé avec succès",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("ERREUR REGISTER :", error.stack);

        return res.status(500).json({
            message: "Erreur lors de l'inscription",
            error: error.message
        });
    }
};

// Connexion
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email et mot de passe obligatoires"
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        const token = generateToken(user._id, user.role);

        return res.status(200).json({
            message: "Connexion réussie",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("ERREUR LOGIN :", error.stack);

        return res.status(500).json({
            message: "Erreur lors de la connexion",
            error: error.message
        });
    }
};

module.exports = {
    register,
    login
};
