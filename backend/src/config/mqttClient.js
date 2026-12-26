const mqtt = require("mqtt");

const mqttClient = mqtt.connect(
    process.env.MQTT_URL || "mqtt://broker.hivemq.com:1883",
    { reconnectPeriod: 3000 }
);

mqttClient.on("connect", () => {
    console.log("MQTT : connexion HiveMQ etablie");
});

mqttClient.on("error", (error) => {
    console.error("MQTT :", error.message);
});

module.exports = mqttClient;
