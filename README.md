<<<<<<< HEAD
# 📄 Devis Management – Backend API

## 📖 Description

Ce projet est une **API REST développée avec Node.js et Express** pour gérer une application de **gestion de devis**.

L'API permet de gérer :

* les clients
* les devis
* les prestations
* les options
* les catégories
* les localisations
* les lots
* les biens
* les éléments

Le backend communique avec une **base de données MySQL** et est consommé par un **frontend React**.

---

# 🚀 Technologies utilisées

### Backend

* Node.js
* Express.js

### Base de données

* MySQL
* mysql2

### Validation & sécurité

* Zod
* dotenv

### Upload & email

* Multer (upload fichiers)
* Nodemailer (envoi email)

### Utilitaires

* CORS

---

# 📂 Structure du projet

```id="1"
backendDevis
│
├── src
│   │
│   ├── config        # configuration (DB, env)
│   ├── db            # scripts base de données
│   │
│   ├── modules       # modules métiers
│   │   ├── biens
│   │   ├── catalogue
│   │   ├── catalogueDependances
│   │   ├── catalogue_option_values
│   │   ├── catalogue_options
│   │   ├── categories
│   │   ├── clients
│   │   ├── devis
│   │   ├── elements
│   │   ├── localisations
│   │   ├── lots
│   │   ├── optionValeurGroups
│   │   ├── prestations
│   │   ├── sousPrestations
│   │   └── types_bien
│   │
│   ├── app.js
│   └── server.js
│
├── utils
├── .env
├── package.json
└── README.md
```

---

# ⚙️ Installation

## 1️⃣ Cloner le projet

```bash id="2"
git clone https://github.com/DeveloperM107/backendDevis.git
```

---

## 2️⃣ Accéder au dossier

```bash id="3"
cd backendDevis
```

---

## 3️⃣ Installer les dépendances

```bash id="4"
npm install
```

---

# 🗄 Initialisation base de données

### Créer les tables

```bash id="6"
npm run db:init
```

### Insérer les données initiales

```bash id="7"
npm run db:seed
```

---

# ▶️ Lancer le serveur

### Mode développement

```bash id="8"
npm run dev
```

### Mode production

```bash id="9"
npm start
```

Serveur disponible sur :

```id="10"
http://localhost:4000
```

---

# 🔗 API Endpoints

Exemples d’API disponibles :

### Clients

```
GET /clients
POST /clients
PUT /clients/:id
DELETE /clients/:id
```

---

### Devis

```
GET /devis
POST /devis
PUT /devis/:id
DELETE /devis/:id
```

---

### Prestations

```
GET /prestations
POST /prestations
```

---

### Localisations

```
GET /localisations
POST /localisations
```

# 👨‍💻 Auteur

**Shaima Sghaier**

=======
# backendDevis
>>>>>>> 0ac7aacb3391fd0e616b64899cef3cc0a06649fb
