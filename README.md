
# Smart Room Management

## 1. Présentation

Smart Room Management est un projet de gestion intelligente des salles. Il permet de gérer les salles, les équipements, les appareils connectés, les mesures, les alertes et les réservations.

## 2. Technologies utilisées

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs
- MQTT
- ESP32
- Node-RED
- Wokwi

## 3. Fonctionnalités Backend

- Inscription et connexion des utilisateurs.
- Authentification JWT.
- Gestion des rôles ADMIN et USER.
- Gestion des salles.
- Gestion des appareils et équipements.
- Gestion des mesures et alertes.
- Gestion des commandes et réservations.
- Enregistrement des actions dans les journaux d'activité.

## 4. Structure du projet

```text
smart-room-management/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── server.js
│   └── .env.example
│
├── database/
│   ├── collections-et-index.md
│   ├── documentation.md
│   └── seed.js
│
├── documentation/
├── esp32/
├── frontend/
└── README.md
```

## 5. Installation et configuration

### Prérequis

- Node.js et npm
- Un compte MongoDB Atlas
- Un éditeur de code (Visual Studio Code recommandé)

### Installation du Backend

Depuis le dossier backend :

```bash
cd backend
npm install
```

### Configuration des variables d'environnement

Créer un fichier `.env` dans le dossier backend et configurer les variables nécessaires :

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=your_secret_key
```

Remplacer les valeurs d'exemple par les informations réelles.

Ne jamais publier le fichier `.env`.

### Démarrage du serveur

```bash
npm start
```

Le serveur démarre sur le port configuré, par défaut 5000.

## 6. Base de données

Le projet utilise MongoDB Atlas avec Mongoose.

La base de données s'appelle `smart_room` et contient neuf collections :

- User
- Room
- Device
- Equipment
- Measurement
- Alert
- Command
- Reservation
- AuditLog

La documentation détaillée est disponible dans le dossier `database/`.

## 7. Authentification et sécurité

- Authentification avec JSON Web Token (JWT).
- Hachage des mots de passe avec bcryptjs.
- Gestion des autorisations selon les rôles ADMIN et USER.
- Validation des données avec Mongoose.
- Protection des informations sensibles avec les variables d'environnement.

## 8. IoT et communication

Le projet utilise MQTT pour la communication avec les appareils ESP32.

Node-RED permet de visualiser et de superviser les données reçues.

Wokwi est utilisé pour la simulation des composants ESP32.

## 9. Documentation complémentaire

Les documents complémentaires sont disponibles dans les dossiers :

- `database/` : documentation de la base de données, collections et index.
- `documentation/` : documentation générale du projet.
- `esp32/` : éléments liés à la partie IoT.

## 10. Conclusion

Smart Room Management propose une solution de gestion intelligente des salles combinant le développement Backend, les bases de données NoSQL et les technologies IoT.
```
