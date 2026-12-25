
import mqtt from "mqtt";
import { enregistrerMesure } from "../services/measurementService.js";
import Device from "../models/Device.js";

const MQTT_URL = "mqtt://broker.hivemq.com:1883";

const TOPIC_TELEMETRY = "kit-esp32/10/A/04/telemetry";
const TOPIC_STATUS = "kit-esp32/10/A/04/status";
const TOPIC_COMMAND = "kit-esp32/10/A/04/command";

let mqttClient;

const startMQTT = () => {
  if (mqttClient) {
    return mqttClient;
  }

  const clientId = `smart-room-backend-04-${process.pid}`;

  mqttClient = mqtt.connect(MQTT_URL, {
    clientId,
    clean: true,
    connectTimeout: 10000,
    reconnectPeriod: 5000
  });

  mqttClient.on("connect", () => {
    console.log("Connexion au broker MQTT réussie !");

    mqttClient.subscribe(
      [TOPIC_TELEMETRY, TOPIC_STATUS],
      (error) => {
        if (error) {
          console.error("Erreur d'abonnement MQTT :", error.message);
        } else {
          console.log("Abonnement MQTT réussi !");
        }
      }
    );
  });

  mqttClient.on("message", async (topic, message) => {
    const contenu = message.toString();

    console.log("Message MQTT reçu :", topic, contenu);

    try {
      if (topic === TOPIC_TELEMETRY) {
        const data = JSON.parse(contenu);
        await enregistrerMesure(data);
      }

      if (topic === TOPIC_STATUS) {
        const status = contenu.trim().toLowerCase();

        if (status === "online" || status === "offline") {
          const device = await Device.findOneAndUpdate(
            { deviceId: "ESP32_01" },
            { $set: { status } },
            { returnDocument: "after" }
          );

          if (device) {
            console.log("Statut ESP32 mis à jour :", status);
          } else {
            console.log("ESP32 introuvable dans MongoDB.");
          }
        }
      }
    } catch (error) {
      console.error("Erreur de traitement MQTT :", error.message);
    }
  });

  mqttClient.on("error", (error) => {
    console.error("Erreur MQTT :", error.message);
  });

  mqttClient.on("close", () => {
    console.log("Connexion MQTT fermée.");
  });

  mqttClient.on("reconnect", () => {
    console.log("Tentative de reconnexion MQTT...");
  });

  return mqttClient;
};

// Publier une commande destinee a l'ESP32
export const publierCommande = (commande) => {
  return new Promise((resolve, reject) => {
    if (!mqttClient || !mqttClient.connected) {
      return reject(new Error("Client MQTT non connecté."));
    }

    const commandesAutorisees = ["ON", "OFF", "AUTO"];

    if (!commandesAutorisees.includes(commande)) {
      return reject(new Error("Commande invalide."));
    }

    mqttClient.publish(
      TOPIC_COMMAND,
      commande,
      { qos: 1, retain: false },
      (error) => {
        if (error) {
          return reject(error);
        }

        console.log("Commande MQTT envoyée :", commande);
        resolve(true);
      }
    );
  });
};

export default startMQTT;
