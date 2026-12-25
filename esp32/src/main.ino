
#include <DHT.h>
#include <WiFi.h>
#include <PubSubClient.h>

// =====================================
// 1. CONFIGURATION DU MATERIEL
// =====================================

#define DHTPIN 15
#define DHTTYPE DHT22
#define LEDPIN 2

// true = simulation
// false = lecture du vrai capteur DHT22
const bool USE_SIMULATED_SENSOR = true;

// =====================================
// 2. IDENTIFICATION DE L'ESP32
// =====================================

const char* DEVICE_ID = "ESP32_01";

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

// Topics du projet
const char* TOPIC_TELEMETRY =
  "kit-esp32/10/A/04/telemetry";

const char* TOPIC_STATUS =
  "kit-esp32/10/A/04/status";

const char* TOPIC_COMMAND =
  "kit-esp32/10/A/04/command";

// =====================================
// 5. CREATION DES OBJETS
// =====================================

DHT dht(DHTPIN, DHTTYPE);

WiFiClient espClient;
PubSubClient mqttClient(espClient);

// true = commande manuelle MQTT
// false = contrôle automatique par température
bool commandeManuelle = false;

// =====================================
// 6. CONNEXION WIFI
// =====================================

void connecterWiFi() {

  Serial.println("Connexion au Wi-Fi...");

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Wi-Fi connecte !");

  Serial.print("Adresse IP : ");
  Serial.println(WiFi.localIP());
}

// =====================================
// 7. RECEPTION DES COMMANDES MQTT
// =====================================

void callback(char* topic, byte* message,
              unsigned int length) {

  String commande = "";

  // Conversion du message en texte
  for (int i = 0; i < length; i++) {
    commande += (char)message[i];
  }

  Serial.print("Commande reçue : ");
  Serial.println(commande);

  // Commande ON
  if (commande == "ON") {

    commandeManuelle = true;

    digitalWrite(LEDPIN, HIGH);

    Serial.println("LED allumee manuellement");
  }

  // Commande OFF
  else if (commande == "OFF") {

    commandeManuelle = true;

    digitalWrite(LEDPIN, LOW);

    Serial.println("LED eteinte manuellement");
  }

  // Commande AUTO
  else if (commande == "AUTO") {

    commandeManuelle = false;

    Serial.println("Mode automatique active");
  }
}

// =====================================
// 8. CONNEXION AU BROKER MQTT
// =====================================

void connecterMQTT() {

  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);

  mqttClient.setCallback(callback);

  Serial.println("Connexion au broker MQTT...");

  while (!mqttClient.connected()) {

    if (mqttClient.connect(
          DEVICE_ID,
          TOPIC_STATUS,
          1,
          true,
          "offline"
        )) {

      Serial.println("MQTT connecte !");

      // Publication du statut ONLINE
      mqttClient.publish(
        TOPIC_STATUS,
        "online",
        true
      );

      Serial.println("Statut : ONLINE");

      // Abonnement au topic des commandes
      mqttClient.subscribe(TOPIC_COMMAND);

      Serial.println("Abonnement aux commandes MQTT reussi");

    } else {

      Serial.print("Echec MQTT. Code : ");
      Serial.println(mqttClient.state());

      delay(2000);
    }
  }
}

// =====================================
// 9. PUBLICATION DES MESURES MQTT
// =====================================

void publierMesures(float temperature,
                    float humidity,
                    const char* source) {

  String message = "{";

  message += "\"deviceId\":\"";
  message += DEVICE_ID;
  message += "\",";

  message += "\"timestamp\":";
  message += String(millis());
  message += ",";

  message += "\"source\":\"";
  message += source;
  message += "\",";

  message += "\"temperature\":";
  message += String(temperature, 2);
  message += ",";

  message += "\"humidity\":";
  message += String(humidity, 2);

  message += "}";

  // Envoi vers le broker MQTT
  bool envoye = mqttClient.publish(
    TOPIC_TELEMETRY,
    message.c_str()
  );

  if (envoye) {

    Serial.println("MQTT : Mesure envoyee avec succes !");

  } else {

    Serial.println("MQTT : Echec de publication !");
  }

  Serial.println("Mesure envoyee vers MQTT :");
  Serial.println(message);
}

// =====================================
// 10. INITIALISATION
// =====================================

void setup() {

  Serial.begin(115200);

  // Configuration de la LED
  pinMode(LEDPIN, OUTPUT);
  digitalWrite(LEDPIN, LOW);

  // Initialisation du capteur réel
  if (!USE_SIMULATED_SENSOR) {
    dht.begin();
  }

  // Initialisation du générateur aléatoire
  randomSeed(micros());

  Serial.println("Smart Room - Demarrage");

  // Connexion Wi-Fi
  connecterWiFi();

  // Connexion MQTT
  connecterMQTT();
}

// =====================================
// 11. BOUCLE PRINCIPALE
// =====================================

void loop() {

  // Vérifier la connexion MQTT
  if (!mqttClient.connected()) {

    connecterMQTT();
  }

  // Traiter les messages MQTT reçus
  mqttClient.loop();

  float temperature;
  float humidity;

  const char* source;

  // =================================
  // MODE SIMULATION
  // =================================

  if (USE_SIMULATED_SENSOR) {

    temperature = random(180, 351) / 10.0;

    humidity = random(300, 701) / 10.0;

    source = "simulated";
  }

  // =================================
  // MODE CAPTEUR REEL
  // =================================

  else {

    temperature = dht.readTemperature();

    humidity = dht.readHumidity();

    source = "real";

    // Vérification des données
    if (isnan(temperature) || isnan(humidity)) {

      Serial.println("Erreur de lecture du DHT22");

      delay(2000);

      return;
    }
  }

  // =================================
  // CONTROLE AUTOMATIQUE DE LA LED
  // =================================

  if (!commandeManuelle) {

    if (temperature > 25) {

      digitalWrite(LEDPIN, HIGH);

    } else {

      digitalWrite(LEDPIN, LOW);
    }
  }

  // =================================
  // AFFICHAGE DES MESURES
  // =================================

  Serial.print("{\"deviceId\":\"");
  Serial.print(DEVICE_ID);

  Serial.print("\",\"timestamp\":");
  Serial.print(millis());

  Serial.print(",\"source\":\"");
  Serial.print(source);

  Serial.print("\",\"temperature\":");
  Serial.print(temperature);

  Serial.print(",\"humidity\":");
  Serial.print(humidity);

  Serial.println("}");

  // =================================
  // PUBLICATION MQTT
  // =================================

  if (mqttClient.connected()) {

    publierMesures(
      temperature,
      humidity,
      source
    );
  }

  // Attendre 2 secondes
  delay(2000);
}
