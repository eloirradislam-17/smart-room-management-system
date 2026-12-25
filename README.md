# Smart Room Management System

## 1. Présentation du projet

**Smart Room Management System** est un système intelligent de surveillance et de gestion d'une pièce. Il permet de mesurer la température et l'humidité, de surveiller les conditions ambiantes et de commander automatiquement ou manuellement les équipements de chauffage et de ventilation.

Le système repose sur une carte ESP32, un capteur DHT22, un backend Node.js/Express, une interface React et une base de données MongoDB.

## 2. Objectifs du projet

- Mesurer la température et l'humidité d'une pièce.
- Surveiller les conditions ambiantes en temps réel.
- Commander le chauffage et la ventilation.
- Proposer plusieurs modes de fonctionnement.
- Enregistrer les mesures dans MongoDB.
- Consulter les mesures et leur historique depuis l'application.

## 3. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| ESP32 | Acquisition des données et commande des équipements |
| DHT22 | Mesure de température et d'humidité |
| Arduino IDE / C++ | Programmation de l'ESP32 |
| MQTT | Communication entre les composants IoT |
| Node.js | Environnement backend |
| Express.js | Développement de l'API REST |
| React | Interface utilisateur |
| MongoDB | Stockage des données |
| Mongoose | Gestion des données MongoDB |
| Postman | Tests des API |
| Wokwi | Simulation du montage ESP32 |

## 4. Architecture du système

Le fonctionnement général repose sur les éléments suivants :

1. Le capteur DHT22 mesure la température et l'humidité.
2. L'ESP32 récupère et traite les mesures.
3. Les données sont transmises au backend par le mécanisme de communication IoT du projet.
4. Le backend traite et enregistre les mesures dans MongoDB.
5. L'interface React permet de consulter les informations et d'utiliser les fonctionnalités de gestion.

Le système utilise également un mécanisme de commande des équipements de chauffage et de ventilation.

## 5. Matériel utilisé

- Carte ESP32 DevKit.
- Capteur DHT22.
- LED rouge.
- LED jaune.
- LED bleue.
- Résistances de 220 Ω.
- Module relais.
- Breadboard.
- Fils Dupont.

## 6. Fonctionnalités principales

### Surveillance

- Lecture de la température.
- Lecture de l'humidité.
- Consultation des mesures.
- Consultation de l'historique.

### Gestion du chauffage et de la ventilation

Le système utilise les seuils suivants :

| Équipement | Activation | Désactivation |
|---|---:|---:|
| Ventilation | ≥ 17.5 °C | ≤ 17 °C |
| Chauffage | ≤ 16 °C | ≥ 18 °C |

### Modes de fonctionnement

- **AUTO :** commande automatique selon la température.
- **ON :** activation manuelle d'un équipement.
- **OFF :** désactivation manuelle d'un équipement.

### Sécurité

- Éviter le fonctionnement simultané du chauffage et de la ventilation.
- Désactiver les sorties en cas de mesure invalide.
- Respecter le mode de fonctionnement sélectionné.

## 7. Organisation du projet

```text
SmartRoom/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
│
├── esp32/
│   └── code_esp32.ino
│
├── documentation/
│   ├── rapports/
│   │   └── rapport-technique.md
│   │
│   ├── diagrammes/
│   │   ├── cas-utilisation.mmd
│   │   ├── architecture.mmd
│   │   ├── sequence-mesure.mmd
│   │   ├── sequence-commande.mmd
│   │   ├── diagramme-classes.mmd
│   │   └── schema-collections-index.mmd
│   │
│   └── photos-prototype/
│
└── README.md
```

*Remarque : adapter les noms des dossiers et fichiers à l'organisation réelle du dépôt.*

## 8. Installation et configuration

### Prérequis

- Node.js et npm.
- MongoDB.
- Un éditeur de code (Visual Studio Code recommandé).
- Arduino IDE pour programmer l'ESP32.
- Une connexion réseau adaptée à la communication IoT.

### Installation du backend

Ouvrir un terminal dans le dossier `backend` :

```bash
npm install
```

Configurer les variables d'environnement nécessaires dans le fichier `.env`, notamment la connexion MongoDB et les paramètres de communication.

Démarrer le backend avec la commande définie dans le fichier `package.json` (par exemple `npm run dev` si ce script existe).

Le backend est accessible sur :

```text
http://localhost:5000
```

### Installation du frontend

Ouvrir un autre terminal dans le dossier `frontend` :

```bash
npm install
```

Configurer l'adresse de l'API backend selon le fichier de configuration du frontend.

Démarrer l'application avec le script prévu dans `package.json` (par exemple `npm run dev`).

### Configuration de MongoDB

Créer ou utiliser la base de données :

```text
smart_room
```

Les collections utilisées dans le projet sont :

- `users`
- `devices`
- `measurements`

### Programmation de l'ESP32

1. Ouvrir le code ESP32 dans Arduino IDE.
2. Installer les bibliothèques nécessaires.
3. Sélectionner la carte ESP32 DevKit.
4. Configurer les paramètres réseau et IoT nécessaires.
5. Téléverser le programme dans la carte.
6. Ouvrir le moniteur série pour observer les mesures.

## 9. Tests réalisés

Les tests du projet comprennent :

- Tests du capteur DHT22.
- Tests du programme ESP32 sur Wokwi.
- Tests avec les composants physiques.
- Tests des modes AUTO, ON et OFF.
- Tests des commandes du chauffage et de la ventilation.
- Tests des API avec Postman.
- Vérification de l'enregistrement des mesures dans MongoDB.
- Tests d'agrégation et vérification des index MongoDB.

## 10. Documentation

La documentation détaillée se trouve dans le dossier `documentation/`.

Elle comprend :

- Le rapport technique du projet.
- Les diagrammes UML et d'architecture.
- Les diagrammes de séquence.
- Le schéma des collections MongoDB.
- Les photographies du prototype physique.

## 11. Perspectives d'amélioration

Plusieurs améliorations peuvent être envisagées :

- Ajouter de nouveaux capteurs.
- Améliorer la gestion énergétique.
- Ajouter des notifications en cas de température anormale.
- Renforcer la sécurité des communications.
- Ajouter de nouvelles fonctionnalités de surveillance.

## 12. Auteurs

**Projet :** Smart Room Management System 

**Formation :** Licence IDAI

**Établissement :** Faculté des Sciences et Techniques de Tanger

**Année universitaire :** 2026-2027

**Membres :** Eloirrad Islam & Boqad Meryeme

## Captures d'écran du projet

### 1. Montage ESP32 et DHT22
![montage wokwi] (captures01montagewokwi.png.png)
### 2. Moniteur série
![Moniteur série] (<captures02moniteurserie.png.png>)

### 3. Dashboard Node-RED
![Dashboard] (<Screenshot 2026-12-25 114245.png>)

### 4. Flow Node-RED
![Flow Node-RED] (<Screenshot 2026-12-25 111026-1.png>)

### 5. Base de données MongoDB
![MongoDB] (<Screenshot 2026-12-19 154009.png>)
### 6. Tests Postman
![Postman] (image.png)
