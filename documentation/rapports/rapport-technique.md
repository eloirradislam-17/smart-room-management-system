# Analyse de la persistance des données – MongoDB

## 1. Présentation de la base de données

Le projet Smart Room Management System utilise MongoDB comme système de gestion de base de données NoSQL. La base de données utilisée est `smart_room`.

Les données sont organisées en collections afin de séparer les utilisateurs, les équipements IoT et les mesures environnementales.

Les principales collections sont :

- `users` : informations des utilisateurs et leurs rôles.
- `devices` : informations sur les appareils ESP32.
- `measurements` : mesures de température et d'humidité.

## 2. Modélisation des documents : imbrication et référencement

MongoDB permet deux principales approches pour organiser les documents :

**L'imbrication (Embedding)** consiste à placer des données directement à l'intérieur d'un document parent.

**Le référencement (Referencing)** consiste à stocker une référence vers un document situé dans une autre collection.

Dans notre projet, les mesures sont séparées des appareils et associées à ceux-ci grâce au champ deviceId, qui sert de référence logique.

Chaque mesure possède un champ `deviceId` permettant d'identifier l'appareil qui a produit cette mesure.

Exemple d'un document de mesure :

```json
{
  "deviceId": "ESP32_01",
  "temperature": 23.5,
  "humidity": 61,
  "source": "real",
  "deviceTimestamp": 51439,
  "receivedAt": ISODate("2026-12-23T14:00:00.000Z")
}
```

Cette organisation présente plusieurs avantages :

- Les mesures sont stockées indépendamment des appareils.
- Un appareil peut produire un grand nombre de mesures.
- L'historique peut être consulté sans charger toutes les informations de l'appareil.
- Les données restent organisées et faciles à rechercher.

Les informations des utilisateurs, des appareils et des mesures sont donc séparées dans des collections distinctes.

## 3. Stockage des mesures horodatées : collection standard ou Time Series

Les mesures de température et d'humidité sont des données temporelles, car elles sont produites régulièrement par le capteur DHT22.

MongoDB propose deux possibilités :

**A. Collection standard**

Une collection standard stocke chaque mesure comme un document indépendant.

Dans notre projet, le modèle Mongoose `Measurement` utilise cette approche.

Les champs principaux sont :

- `deviceId` : identifiant de l'appareil.
- `temperature` : température mesurée.
- `humidity` : humidité mesurée.
- `source` : origine de la mesure.
- `deviceTimestamp` : horodatage fourni par l'appareil.
- `receivedAt` : date de réception par le serveur.

Le champ `receivedAt` est automatiquement renseigné avec la date de réception.

**B. Collection Time Series**

MongoDB propose également les collections Time Series, spécialement conçues pour les données horodatées.

Elles permettent d'optimiser le stockage et les requêtes sur de grandes quantités de mesures.

Une collection Time Series pourrait être créée avec :

```javascript
db.createCollection("measurements_ts", {
  timeseries: {
    timeField: "receivedAt",
    metaField: "deviceId",
    granularity: "seconds"
  }
});
```

**Choix retenu :**

Notre implémentation actuelle utilise une collection standard `measurements`, avec Mongoose.

Ce choix facilite l'intégration avec les modèles existants, la validation des données et les opérations CRUD.

La migration vers Time Series pourra être envisagée si le volume des mesures devient important.

## 4. Stratégie d'indexation composée

Vérification des index dans MongoDB Compass
La vérification de la collection measurements dans MongoDB Compass a confirmé la présence de trois index :
    • _id_ : index unique créé automatiquement par MongoDB.
    • deviceId_1 : index simple sur l'identifiant de l'appareil.
    • deviceId_1_receivedAt_-1 : index composé sur deviceId en ordre croissant et receivedAt en ordre décroissant.
L'index composé permet d'optimiser les requêtes de consultation de l'historique des mesures d'un appareil, notamment lorsque les résultats sont triés du plus récent au plus ancien.
Les trois index sont affichés avec le statut Ready dans MongoDB Compass.

## 5. Pipelines d'agrégation MongoDB

Afin d'analyser les mesures enregistrées dans la collection `measurements`, nous avons testé trois opérateurs d'agrégation MongoDB :

**1. `$match` — Filtrage**

Cet opérateur permet de sélectionner les mesures d'un appareil précis, notamment `ESP32_01`. Le test a retourné 7 documents.

**2. `$group` — Regroupement et calcul des moyennes**

Nous avons regroupé les mesures par identifiant de l'appareil et calculé les statistiques suivantes :

- Température moyenne : 24 °C.
- Humidité moyenne : 40 %.
- Nombre de mesures : 7.

**3. `$bucket` — Répartition par intervalles**

Nous avons réparti les mesures selon des intervalles de température : [0,18[, [18,26[ et [26,51[.

Le résultat obtenu montre que les 7 mesures appartiennent à l'intervalle [18,26[, avec une température moyenne de 24 °C.

**Conclusion :** ces tests montrent que MongoDB permet de filtrer, regrouper et analyser efficacement les mesures enregistrées par le système Smart Room.

## 6. Politique de rétention et index TTL

Dans notre projet, les mesures sont stockées dans la collection `measurements`. Le champ `receivedAt` est de type `Date` (ISODate), ce qui permet d'utiliser les index TTL de MongoDB.

Actuellement, aucun index TTL n'est configuré dans notre collection.

Comme amélioration future, nous proposons une durée de conservation de 90 jours. Un index TTL pourrait être créé avec la commande suivante :

```javascript
db.measurements.createIndex(
  { receivedAt: 1 },
  { expireAfterSeconds: 7776000 }
);
```

Cet index permettrait à MongoDB de supprimer automatiquement les mesures dont la date de réception dépasse 90 jours.

Cette stratégie permettrait de limiter la croissance de la base de données et de maîtriser l'espace de stockage.

**Remarque :** cette configuration est une proposition et n'est pas encore activée dans notre projet.

## 8. Fonctionnement du système IoT
Le système Smart Room Management System utilise un ESP32 pour surveiller les conditions environnementales d'une pièce.

Le capteur DHT22 mesure régulièrement la température et l'humidité. Ces informations sont récupérées par l'ESP32, puis utilisées pour suivre les conditions de confort de la pièce.

Le système prévoit deux modes de fonctionnement :

Mode automatique (AUTO)

Dans ce mode, le système contrôle automatiquement les équipements en fonction de la température mesurée.

Mode manuel (ON/OFF)

Dans ce mode, l'utilisateur peut commander manuellement les équipements depuis l'interface de contrôle.

Le système prévoit également des mécanismes de sécurité afin d'éviter le fonctionnement simultané du chauffage et de la ventilation et d'arrêter les sorties en cas de mesure invalide.

## 9. Gestion du chauffage et de la ventilation

### 9.1. Objectif

Le système Smart Room permet de réguler automatiquement la température d'une pièce grâce à deux équipements : la ventilation et le chauffage.

L'ESP32 récupère la température mesurée par le capteur DHT22, puis applique les règles de fonctionnement définies dans le programme.

### 9.2. Seuils de fonctionnement

Les seuils configurés dans notre système sont les suivants :

| Équipement  | Activation            | Désactivation       |
|---          |---:                   |---:                 |
| Ventilation | Température ≥ 17,5 °C | Température ≤ 17 °C |
| Chauffage   | Température ≤ 16 °C     | Température ≥ 20 °C |

Ces seuils permettent au système de réagir aux variations de température.

### 9.3. Fonctionnement automatique

En mode automatique, l'ESP32 compare la température mesurée aux seuils configurés.

- Lorsque la température atteint ou dépasse 25 °C, la ventilation est activée.
- Lorsque la température descend à 24 °C ou moins, la ventilation est désactivée.
- Lorsque la température atteint 18 °C ou moins, le chauffage est activé.
- Lorsque la température atteint 19 °C ou plus, le chauffage est désactivé.

Un mécanisme d'hystérésis permet d'éviter les activations et désactivations trop fréquentes lorsque la température varie autour des seuils.

### 9.4. Sécurité du système

Le programme prévoit les règles de sécurité suivantes :

- Le chauffage et la ventilation ne doivent pas fonctionner simultanément.
- En cas de mesure invalide du capteur, les sorties de commande sont désactivées.
- Les commandes des équipements respectent le mode de fonctionnement sélectionné.

### 9.5. Tests avec les composants physiques

Après les essais en simulation, nous avons réalisé des tests avec les composants physiques du projet.

Le montage utilise notamment :

- Une carte ESP32 DevKit.
- Un capteur de température et d'humidité DHT22.
- Des LED pour représenter les états des équipements.
- Des résistances de 220 Ω.
- Un module relais.
- Une breadboard et des fils Dupont.

Ces tests ont permis de vérifier le fonctionnement du montage réel et la commande des équipements à partir du programme exécuté sur l'ESP32.

Les photographies du montage et des essais seront ajoutées dans le dossier `documentation/photos-prototype/` pour illustrer la réalisation physique.

### 9.6. Bilan

La gestion du chauffage et de la ventilation constitue une fonctionnalité importante de la Smart Room. Elle permet au système de réagir automatiquement aux variations de température et de commander les équipements selon les seuils définis.

## 10. Tests et validation du système

### 10.1. Objectif des tests

Les tests ont pour objectif de vérifier le bon fonctionnement des différents éléments de la Smart Room Management System, notamment le capteur DHT22, la carte ESP32, les équipements de chauffage et de ventilation, ainsi que les différents modes de fonctionnement.

Les essais ont été réalisés en simulation et avec les composants physiques.

### 10.2. Tests du capteur DHT22

Le capteur DHT22 permet de mesurer la température et l'humidité de la pièce.

Les valeurs mesurées sont récupérées par l'ESP32 et utilisées pour déterminer l'état du chauffage et de la ventilation.

Les tests permettent de vérifier :
- La lecture de la température.
- La lecture de l'humidité.
- La transmission des valeurs au programme de l'ESP32.

### 10.3. Tests des modes de fonctionnement

Le système propose trois modes de fonctionnement :

| Mode | Description | Vérification |
|---|---|---|
| AUTO | Le système commande automatiquement les équipements selon la température. | Testé |
| ON | Permet d'activer manuellement un équipement. | Testé |
| OFF | Permet de désactiver manuellement un équipement. | Testé |

Ces essais permettent de vérifier que les équipements réagissent au mode sélectionné.

### 10.4. Tests du chauffage et de la ventilation

Les essais portent sur les seuils de température configurés dans le programme :

| Test | Condition attendue | Résultat à observer |
|---|---|---|
| Ventilation | Température ≥ 25 °C | Ventilation activée |
| Arrêt ventilation | Température ≤ 24 °C | Ventilation désactivée |
| Chauffage | Température ≤ 18 °C | Chauffage activé |
| Arrêt chauffage | Température ≥ 19 °C | Chauffage désactivé |

Ces conditions servent à vérifier la régulation automatique. Les résultats détaillés de chaque seuil doivent correspondre aux observations réellement effectuées pendant les essais.

### 10.5. Tests avec le matériel physique

Des essais ont été réalisés avec le matériel physique du projet, notamment la carte ESP32, le capteur DHT22, les LED et le module relais.

Ces essais permettent de vérifier le fonctionnement du montage réel et la commande des équipements à partir du programme chargé dans l'ESP32.

Les photographies du montage et des essais seront intégrées dans le dossier `documentation/photos-prototype/`.

### 10.6. Tests de l'API et de la communication avec la base de données

Les tests réalisés avec Postman ont permis de vérifier les fonctionnalités de l'API :

- Récupération de toutes les mesures.
- Récupération de l'historique des mesures d'un ESP32.

Les tests de récupération des mesures et de l'historique ont été effectués avec succès.

Les données enregistrées dans MongoDB ont également été examinées afin de vérifier leur persistance.

### 10.7. Bilan des tests

Les différents essais ont permis de vérifier plusieurs fonctionnalités importantes du système : la lecture des mesures, les modes de fonctionnement, la commande des équipements physiques et la récupération des données.

Les captures d'écran et les photographies des tests constituent des preuves de validation et seront ajoutées dans le dossier de documentation.

# Conclusion générale

La réalisation du projet Smart Room Management System nous a permis de développer un système intelligent destiné à surveiller et à réguler les conditions d'une pièce.

Grâce à la carte ESP32 et au capteur DHT22, le système peut récupérer les données de température et d'humidité. Ces informations permettent de commander le chauffage et la ventilation selon les seuils configurés.

Le projet intègre également une architecture logicielle composée d'une interface React, d'un backend Node.js/Express et d'une base de données MongoDB permettant de stocker et de consulter les mesures.

Les différents tests réalisés en simulation et avec les composants physiques ont permis de vérifier plusieurs fonctionnalités du système, notamment la lecture des capteurs, les modes de fonctionnement et la commande des équipements.

Ce projet nous a permis de mettre en pratique nos connaissances en programmation embarquée, systèmes IoT, communication entre composants et gestion des données.

Enfin, plusieurs améliorations restent envisageables, comme l'ajout de nouveaux capteurs, l'amélioration de la sécurité du système et l'intégration de fonctionnalités supplémentaires pour rendre la gestion de la pièce encore plus intelligente.