
import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Générer un token JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );
};

// INSCRIPTION
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères."
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "Cette adresse email existe déjà."
      });
    }

    // Un compte créé publiquement reçoit toujours le rôle USER.
    const user = await User.create({
      name,
      email,
      password,
      role: "USER"
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "Inscription réussie !",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });

  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de l'inscription.",
      error: error.message
    });
  }
};

// CONNEXION
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires."
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect."
      });
    }

    const passwordIsCorrect =
      await user.comparePassword(password);

    if (!passwordIsCorrect) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect."
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Connexion réussie !",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });

  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la connexion.",
      error: error.message
    });
  }
};
