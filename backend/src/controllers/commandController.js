
import Device from "../models/Device.js";
import { publierCommande } from "../mqtt/mqttClient.js";

// Envoyer une commande a l'ESP32
export const envoyerCommande = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { commande } = req.body;

    // Verifier la commande
    const commandesAutorisees = ["ON", "OFF", "AUTO"];

    if (!commandesAutorisees.includes(commande)) {
      return res.status(400).json({
        message: "Commande invalide. Utilisez ON, OFF ou AUTO."
      });
    }

    // Notre topic MQTT actuel est associe a ESP32_01
    if (deviceId !== "ESP32_01") {
      return res.status(400).json({
        message: "Cet équipement ne possède pas encore de topic MQTT configuré."
      });
    }

    // Verifier que l'equipement existe et est actif
    const device = await Device.findOne({
      deviceId,
      isActive: true
    });

    if (!device) {
      return res.status(404).json({
        message: "Équipement introuvable ou désactivé."
      });
    }

    // Publier la commande MQTT
    await publierCommande(commande);

    res.status(200).json({
      message: "Commande publiée avec succès !",
      deviceId,
      commande
    });

  } catch (error) {
    res.status(503).json({
      message: "Impossible d'envoyer la commande.",
      error: error.message
    });
  }
};
