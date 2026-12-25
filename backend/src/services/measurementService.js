
import Device from "../models/Device.js";
import Measurement from "../models/Measurement.js";

// Traiter et enregistrer une mesure reçue par MQTT
export const enregistrerMesure = async (data) => {
  try {
    const {
      deviceId,
      temperature,
      humidity,
      source,
      timestamp
    } = data;

    // 1. Verifier les donnees obligatoires
    if (
      !deviceId ||
      typeof temperature !== "number" ||
      typeof humidity !== "number" ||
      !Number.isFinite(temperature) ||
      !Number.isFinite(humidity)
    ) {
      console.error("Mesure invalide :", data);
      return;
    }

    // 2. Verifier que l'equipement existe
    const device = await Device.findOne({ deviceId });

    if (!device) {
      console.error("Équipement introuvable :", deviceId);
      return;
    }

    // 3. Enregistrer la mesure dans MongoDB
    const measurement = await Measurement.create({
      deviceId,
      temperature,
      humidity,
      source: source || "unknown",
      deviceTimestamp: timestamp
    });

    // 4. Mettre a jour le statut de l'equipement
    await Device.updateOne(
      { deviceId },
      { $set: { status: "online" } }
    );

    console.log("Mesure enregistrée avec succès :", {
      deviceId,
      temperature,
      humidity
    });

    return measurement;

  } catch (error) {
    console.error(
      "Erreur lors de l'enregistrement de la mesure :",
      error.message
    );
  }
};
