import dotenv from "dotenv";
import connectDB from "./src/config/database.js";
import User from "./src/models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const adminExists = await User.findOne({
      role: "ADMIN"
    });

    if (adminExists) {
      console.log("Un administrateur existe déjà.");
      process.exit(0);
    }

    const admin = await User.create({
      name: "Administrateur Smart Room",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "ADMIN"
    });

    console.log("Administrateur créé avec succès !");
    console.log("Email :", admin.email);
    console.log("Rôle :", admin.role);

    process.exit(0);

  } catch (error) {
    console.error("Erreur :", error.message);
    process.exit(1);
  }
};

createAdmin();