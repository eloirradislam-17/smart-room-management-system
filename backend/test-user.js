
import dotenv from "dotenv";
import connectDB from "./src/config/database.js";
import User from "./src/models/User.js";

dotenv.config();

const testUser = async () => {
  try {
    await connectDB();

    const user = new User({
      name: "Test Utilisateur",
      email: "test@smartroom.com",
      password: "Test12345!",
      role: "USER"
    });

    await user.save();

    console.log("Utilisateur créé avec succès !");
    console.log("Nom :", user.name);
    console.log("Email :", user.email);
    console.log("Rôle :", user.role);

    const passwordIsCorrect =
      await user.comparePassword("Test12345!");

    console.log("Vérification du mot de passe :", passwordIsCorrect);

    process.exit(0);

  } catch (error) {
    console.error("Erreur :", error.message);
    process.exit(1);
  }
};

testUser();
