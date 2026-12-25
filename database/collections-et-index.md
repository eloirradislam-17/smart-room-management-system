# Smart Room Management
## Collections MongoDB et index

La base de données utilise MongoDB avec Mongoose.  
Les relations entre collections sont représentées par des références ObjectId (`ref`).

## 1. Collections

### 1. User
- name : String (obligatoire)
- email : String (obligatoire, unique)
- password : String (obligatoire, minimum 8 caractères)
- role : String (ADMIN ou USER)
- isActive : Boolean
- Timestamps : createdAt, updatedAt

### 2. Room
- name : String (obligatoire)
- description : String
- temperatureThreshold : min, max (Number)
- humidityThreshold : min, max (Number)
- isActive : Boolean
- Timestamps : createdAt, updatedAt

### 3. Device
- deviceId : String (obligatoire, unique)
- name : String (obligatoire)
- room : ObjectId -> Room (obligatoire)
- status : String (online ou offline)
- lastSeen : Date
- isActive : Boolean
- Timestamps : createdAt, updatedAt

### 4. Equipment
- name : String (obligatoire)
- type : String (LED, VENTILATION ou HEATING)
- room : ObjectId -> Room (obligatoire)
- device : ObjectId -> Device (facultatif)
- status : Boolean
- mode : String (AUTO ou MANUAL)
- isActive : Boolean
- Timestamps : createdAt, updatedAt

### 5. Measurement
- device : ObjectId -> Device (obligatoire)
- room : ObjectId -> Room (obligatoire)
- deviceId : String (obligatoire)
- temperature : Number (obligatoire)
- humidity : Number (obligatoire, entre 0 et 100)
- source : String (real ou simulated)
- timestamp : Date
- Timestamps : createdAt, updatedAt

### 6. Alert
- room : ObjectId -> Room (obligatoire)
- device : ObjectId -> Device (facultatif)
- type : String (HIGH_TEMPERATURE, LOW_TEMPERATURE, HIGH_HUMIDITY, LOW_HUMIDITY ou DEVICE_OFFLINE)
- message : String (obligatoire)
- severity : String (LOW, MEDIUM ou HIGH)
- isRead : Boolean
- resolvedAt : Date
- Timestamps : createdAt, updatedAt

### 7. Command
- equipment : ObjectId -> Equipment (obligatoire)
- user : ObjectId -> User (obligatoire)
- action : String (ON ou OFF)
- status : String (PENDING, SENT, SUCCESS ou FAILED)
- executedAt : Date
- Timestamps : createdAt, updatedAt

### 8. Reservation
- room : ObjectId -> Room (obligatoire)
- user : ObjectId -> User (obligatoire)
- startDate : Date (obligatoire)
- endDate : Date (obligatoire)
- status : String (PENDING, CONFIRMED ou CANCELLED)
- purpose : String
- Timestamps : createdAt, updatedAt

### 9. AuditLog
- user : ObjectId -> User (facultatif)
- action : String (obligatoire)
- resource : String (obligatoire)
- resourceId : String
- details : String
- ipAddress : String
- Timestamps : createdAt, updatedAt

## 2. Relations entre les collections

- Room 1 ---- N Device
- Room 1 ---- N Equipment
- Room 1 ---- N Measurement
- Room 1 ---- N Alert
- Room 1 ---- N Reservation
- Device 1 ---- N Measurement
- Device 1 ---- N Alert
- Device 1 ---- N Equipment (référence facultative côté Equipment)
- Equipment 1 ---- N Command
- User 1 ---- N Command
- User 1 ---- N Reservation
- User 1 ---- N AuditLog (référence facultative côté AuditLog)

Remarque : ces relations sont des références ObjectId Mongoose. MongoDB ne crée pas automatiquement de contraintes de clé étrangère comme dans une base relationnelle SQL.

## 3. Index

### User
- email : index unique (défini par unique: true)

### Device
- deviceId : index unique (défini par unique: true)

### Measurement
- { room: 1, timestamp: -1 }
- { deviceId: 1, timestamp: -1 }

### Alert
- { room: 1, createdAt: -1 }
- { isRead: 1, createdAt: -1 }

### Command
- { equipment: 1, createdAt: -1 }
- { user: 1, createdAt: -1 }

### Reservation
- { room: 1, startDate: 1, endDate: 1 }
- { user: 1, createdAt: -1 }

### AuditLog
- { user: 1, createdAt: -1 }
- { action: 1, createdAt: -1 }

### Room et Equipment
- Aucun index personnalisé déclaré dans les schémas.

## 4. Remarques générales

- Les 9 schémas utilisent timestamps: true.
- Les champs ObjectId avec ref permettent de référencer les documents des autres collections.
- Les index facilitent les recherches et le tri des données.
- Les champs uniques email et deviceId empêchent les doublons selon les index MongoDB correspondants.

## 5. Diagramme des relations entre les collections

```mermaid
erDiagram
    User ||--o{ Command : executes
    User ||--o{ Reservation : makes
    User o|--o{ AuditLog : generates

    Room ||--o{ Device : contains
    Room ||--o{ Equipment : contains
    Room ||--o{ Measurement : records
    Room ||--o{ Alert : generates
    Room ||--o{ Reservation : receives

    Device ||--o{ Measurement : produces
    Device ||--o{ Alert : generates
    Device o|--o{ Equipment : controls

    Equipment ||--o{ Command : receives
    ```

