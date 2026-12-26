
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

// =====================================
// 1. CONFIGURATION DU CAPTEUR DHT22
// =====================================
#define DHTPIN 15
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// =====================================
// 2. CONFIGURATION DES EQUIPEMENTS
// =====================================

#define FAN_PIN 2
#define LED1_PIN 18
#define LED2_PIN 19
#define LED3_PIN 21
#define HEATER_PIN 4

// =====================================
// 3. CONFIGURATION WIFI
// =====================================

const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";

// =====================================
// 4. CONFIGURATION MQTT
// =====================================

const char* MQTT_SERVER = "broker.hivemq.com";
const int MQTT_PORT = 1883;

const char* TOPIC_TELEMETRY = "kit-esp32/10/A/04/telemetry";
const char* TOPIC_STATUS = "kit-esp32/10/A/04/status";
const char* TOPIC_COMMAND = "kit-esp32/10/A/04/command";

WiFiClient espClient;
PubSubClient client(espClient);

// =====================================
// 5. IDENTIFICATION
// =====================================

const char* DEVICE_ID = "ESP32_MEASURE_01";

// =====================================
// 6. SEUILS DE TEMPERATURE
// =====================================

const float FAN_ON_TEMP = 26.0;
const float FAN_OFF_TEMP = 24.0;

const float HEATER_ON_TEMP = 17.0;
const float HEATER_OFF_TEMP = 19.0;

// =====================================
// 7. VARIABLES
// =====================================

bool ventilationActive = false;
bool chauffageActif = false;

bool modeAutomatique = true;

unsigned long dernierEnvoi = 0;
const unsigned long INTERVALLE = 2000;

// =====================================
// 8. CONTROLE VENTILATION
// =====================================

void controlerVentilation(bool etat) {

  if (etat && chauffageActif) {
    controlerChauffage(false);
  }

  ventilationActive = etat;

  digitalWrite(FAN_PIN, etat ? HIGH : LOW);

  Serial.print("VENTILATION : ");
  Serial.println(etat ? "ON" : "OFF");
}

// =====================================
// 9. CONTROLE CHAUFFAGE
// =====================================

void controlerChauffage(bool etat) {

  if (etat && ventilationActive) {
    controlerVentilation(false);
  }

  chauffageActif = etat;

  digitalWrite(HEATER_PIN, etat ? HIGH : LOW);

  Serial.print("CHAUFFAGE : ");
  Serial.println(etat ? "ON" : "OFF");
}

// =====================================
// 10. VERIFICATION DU CAPTEUR
// =====================================

bool verifierCapteur(float temperature, float humidity) {

  if (isnan(temperature) || isnan(humidity)) {

    Serial.println("ERREUR : donnees manquantes !");
    return false;
  }

  if (temperature < 0 || temperature > 50) {

    Serial.println("ERREUR : temperature anormale !");
    return false;
  }

  if (humidity < 0 || humidity > 100) {

    Serial.println("ERREUR : humidite anormale !");
    return false;
  }

  return true;
}

// =====================================
// 11. MODE AUTOMATIQUE
// =====================================

void controleAutomatique(float temperature) {

  // Ventilation avec hysteresis
  if (temperature >= FAN_ON_TEMP) {

    controlerVentilation(true);
  }
  else if (temperature <= FAN_OFF_TEMP) {

    controlerVentilation(false);
  }

  // Chauffage avec hysteresis
  if (temperature <= HEATER_ON_TEMP) {

    controlerChauffage(true);
  }
  else if (temperature >= HEATER_OFF_TEMP) {

    controlerChauffage(false);
  }
}

// =====================================
// 12. RECEPTION DES COMMANDES MQTT
// =====================================

void callback(char* topic, byte* payload, unsigned int length) {

  String commande = "";

  for (unsigned int i = 0; i < length; i++) {
    commande += (char)payload[i];
  }

  commande.trim();

  Serial.print("Commande recue : ");
  Serial.println(commande);

  if (commande == "AUTO") {

    modeAutomatique = true;
    Serial.println("MODE AUTOMATIQUE ACTIVE");
  }

  else if (commande == "FAN_ON") {

    modeAutomatique = false;
    controlerVentilation(true);
  }

  else if (commande == "FAN_OFF") {

    modeAutomatique = false;
    controlerVentilation(false);
  }

  else if (commande == "HEATER_ON") {

    modeAutomatique = false;
    controlerChauffage(true);
  }

  else if (commande == "HEATER_OFF") {

    modeAutomatique = false;
    controlerChauffage(false);
  }
  else if (commande == "LED1_ON") {
    digitalWrite(LED1_PIN, HIGH);
    Serial.println("LED 1 : ON");
  }
  else if (commande == "LED1_OFF") {
    digitalWrite(LED1_PIN, LOW);
    Serial.println("LED 1 : OFF");
  }
  else if (commande == "LED2_ON") {
    digitalWrite(LED2_PIN, HIGH);
    Serial.println("LED 2 : ON");
  }
  else if (commande == "LED2_OFF") {
    digitalWrite(LED2_PIN, LOW);
    Serial.println("LED 2 : OFF");
  }
  else if (commande == "LED3_ON") {
    digitalWrite(LED3_PIN, HIGH);
    Serial.println("LED 3 : ON");
  }
  else if (commande == "LED3_OFF") {
    digitalWrite(LED3_PIN, LOW);
    Serial.println("LED 3 : OFF");
  }
}

// =====================================
// 13. CONNEXION WIFI
// =====================================

void connecterWiFi() {

  Serial.println("Connexion WiFi...");

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {

    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi connecte !");
  Serial.println(WiFi.localIP());
}

// =====================================
// 14. CONNEXION MQTT
// =====================================

void reconnectMQTT() {

  while (!client.connected()) {

    Serial.println("Connexion MQTT...");

    String clientId = "ESP32_MEASURE_01-";
    clientId += String((uint32_t)ESP.getEfuseMac(), HEX);

    if (client.connect(clientId.c_str())) {

      Serial.println("MQTT connecte !");

      client.publish(TOPIC_STATUS, "ONLINE");

      client.subscribe(TOPIC_COMMAND);
    }

    else {

      Serial.print("Echec MQTT : ");
      Serial.println(client.state());

      delay(2000);
    }
  }
}

// =====================================
// 15. PUBLICATION DES MESURES
// =====================================

void publierMesures(float temperature, float humidity) {

  char message[200];

  snprintf(
    message,
    sizeof(message),
    "{\"deviceId\":\"%s\",\"timestamp\":%lu,\"source\":\"real\",\"temperature\":%.2f,\"humidity\":%.2f}",
    DEVICE_ID,
    millis(),
    temperature,
    humidity
  );

  if (client.publish(TOPIC_TELEMETRY, message)) {

    Serial.println("MQTT : Mesure envoyee avec succes !");
    Serial.println(message);
  }

  else {

    Serial.println("Erreur publication MQTT !");
  }
}

// =====================================
// 16. SETUP
// =====================================

void setup() {

  Serial.begin(115200);

  pinMode(FAN_PIN, OUTPUT);
  pinMode(HEATER_PIN, OUTPUT);
  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
  pinMode(LED3_PIN, OUTPUT);

  digitalWrite(FAN_PIN, LOW);
  digitalWrite(HEATER_PIN, LOW);
  digitalWrite(LED1_PIN, LOW);
  digitalWrite(LED2_PIN, LOW);
  digitalWrite(LED3_PIN, LOW);

  dht.begin();

  connecterWiFi();

  client.setServer(MQTT_SERVER, MQTT_PORT);
  client.setCallback(callback);

  Serial.println("==============================");
  Serial.println("SMART ROOM MANAGEMENT SYSTEM");
  Serial.println("ESP32 DEMARRE");
  Serial.println("==============================");
}

// =====================================
// 17. LOOP
// =====================================

void loop() {

  // Maintenir la connexion MQTT
  if (!client.connected()) {
    reconnectMQTT();
  }

  client.loop();

  // Lire les mesures toutes les 2 secondes
  if (millis() - dernierEnvoi >= INTERVALLE) {

    dernierEnvoi = millis();

    float temperature = dht.readTemperature();
    float humidity = dht.readHumidity();

    Serial.println("--------------------------");

    // VERIFICATION DE SECURITE
    if (!verifierCapteur(temperature, humidity)) {

      Serial.println("SECURITE : arret des equipements");

      controlerVentilation(false);
      controlerChauffage(false);

      Serial.println("Ventilation : OFF");
      Serial.println("Chauffage : OFF");

      return;
    }

    // AFFICHAGE DES MESURES
    Serial.print("Temperature : ");
    Serial.print(temperature);
    Serial.println(" C");

    Serial.print("Humidite : ");
    Serial.print(humidity);
    Serial.println(" %");

    Serial.print("Mode : ");
    Serial.println(modeAutomatique ? "AUTO" : "MANUEL");

    // CONTROLE AUTOMATIQUE
    if (modeAutomatique) {

      controleAutomatique(temperature);
    }

    Serial.print("Ventilation : ");
    Serial.println(ventilationActive ? "ON" : "OFF");

    Serial.print("Chauffage : ");
    Serial.println(chauffageActif ? "ON" : "OFF");

    // ENVOI DES MESURES
    publierMesures(temperature, humidity);
  }
}

