# Smart Room Management
# Documentation de la base de données

## 1. Présentation

Le projet Smart Room Management utilise MongoDB comme système de gestion de base de données et Mongoose comme bibliothèque ODM pour Node.js.

La base de données permet de stocker et de gérer les informations relatives aux utilisateurs, aux salles, aux équipements, aux appareils connectés, aux mesures, aux alertes, aux commandes, aux réservations et aux journaux d'activité.

Nom de la base de données : `smart_room`

## 2. Configuration de la base de données

La base de données est hébergée sur MongoDB Atlas.

La connexion entre le backend Node.js et MongoDB est réalisée à l'aide de Mongoose.

La chaîne de connexion est configurée dans le fichier `.env` du backend à travers la variable d'environnement :

`MONGODB_URI`

Exemple de configuration :

`MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>`

Les identifiants réels ne doivent jamais être publiés dans la documentation ou dans le dépôt du projet.

## 3. Organisation des collections

La base de données contient neuf collections :

| Collection | Description |
|---|---|
| User | Stockage des utilisateurs et de leurs rôles |
| Room | Informations sur les salles |
| Device | Gestion des appareils connectés |
| Equipment | Gestion des équipements |
| Measurement | Stockage des mesures de température et d'humidité |
| Alert | Gestion des alertes |
| Command | Historique des commandes envoyées aux équipements |
| Reservation | Gestion des réservations des salles |
| AuditLog | Enregistrement des actions effectuées dans le système |

Les structures détaillées des collections sont présentées dans le fichier `collections-et-index.md`.

## 4. Relations entre les collections

Les relations entre les collections sont réalisées à l'aide de références ObjectId et de la propriété `ref` de Mongoose.

Les principales relations sont :

- Une salle peut contenir plusieurs appareils.
- Une salle peut contenir plusieurs équipements.
- Une salle peut posséder plusieurs mesures et alertes.
- Une salle peut recevoir plusieurs réservations.
- Un appareil peut produire plusieurs mesures et alertes.
- Un appareil peut être associé à plusieurs équipements.
- Un équipement peut recevoir plusieurs commandes.
- Un utilisateur peut effectuer plusieurs commandes.
- Un utilisateur peut effectuer plusieurs réservations.
- Un utilisateur peut être associé à plusieurs journaux d'activité.

MongoDB ne gère pas automatiquement les clés étrangères comme un système relationnel SQL. Les références sont gérées par l'application avec Mongoose.

## 5. Indexation

Des index ont été définis afin d'améliorer les performances des recherches et des opérations de tri.

Les principaux index concernent :

- L'adresse email des utilisateurs : index unique.
- L'identifiant des appareils (`deviceId`) : index unique.
- Les mesures : index sur la salle et la date, ainsi que sur l'identifiant de l'appareil et la date.
- Les alertes : index sur la salle et la date de création, ainsi que sur leur état de lecture.
- Les commandes : index sur l'équipement et l'utilisateur.
- Les réservations : index sur la salle et les dates de réservation.
- Les journaux d'activité : index sur l'utilisateur et l'action.

La liste complète des index est disponible dans `collections-et-index.md`.

## 6. Sécurité et gestion des données

La sécurité de la base de données repose sur plusieurs mécanismes :

- Utilisation de variables d'environnement pour protéger les informations de connexion.
- Authentification des utilisateurs.
- Hachage des mots de passe.
- Gestion des rôles ADMIN et USER.
- Contrôle des autorisations selon le rôle de l'utilisateur.
- Validation des données à l'aide des schémas Mongoose.

Les mots de passe ne sont pas stockés en clair dans la base de données.

## 7. Connexion au backend

Le backend utilise Mongoose pour établir la connexion avec MongoDB Atlas.

La connexion est configurée dans :

`backend/src/config/db.js`

Le serveur utilise cette configuration au démarrage de l'application.

En cas de problème de connexion, il faut vérifier :
- La disponibilité du cluster MongoDB Atlas.
- La validité des identifiants de connexion.
- La valeur de `MONGODB_URI` dans le fichier `.env`.
- Les autorisations réseau configurées dans MongoDB Atlas.

## 8. Organisation des fichiers liés à la base de données

```text
database/
│
├── collections-et-index.md
├── documentation.md
└── seed.js
```

- `collections-et-index.md` : description des collections, des relations et des index.
- `documentation.md` : documentation générale de la base de données.
- `seed.js` : fichier prévu pour l'initialisation des données de la base de données.

## 9. Conclusion

La base de données MongoDB du projet Smart Room Management est organisée autour de neuf collections complémentaires.

L'utilisation de Mongoose facilite la définition des schémas, la validation des données et la gestion

des relations entre les différentes collections.

Cette organisation permet d'assurer une gestion structurée,
cohérente et sécurisée des données du système Smart Room Management.
```

