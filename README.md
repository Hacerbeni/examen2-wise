# Annuaire des artisans

Application web permettant de rechercher des artisans par nom, métier, ville ou
autres informations, de consulter leurs avis et de proposer un nouvel avis. Une
interface d'administration permet de gérer les artisans et de modérer les avis.

## Fonctionnalités

### Côté visiteurs

- Affichage des artisans avec leur métier, leur ville, leur expérience, leur
  description et leur numéro de téléphone.
- Recherche textuelle sur le nom, le métier, la ville, le téléphone, la
  description et l'expérience.
- Normalisation de la recherche pour ne pas dépendre des accents, de la casse
  ou de certaines variantes de noms de métiers.
- Filtrage par métier et affichage de statistiques sur le nombre d'artisans,
  de métiers et de villes.
- Consultation du nombre d'avis et de leur note moyenne.
- Dépôt d'un avis comprenant un nom d'auteur, une note de 1 à 5 et un
  commentaire facultatif.

### Côté administration

- Connexion à l'aide d'un identifiant et d'un mot de passe configurés dans
  l'environnement.
- Création, modification et suppression des fiches d'artisans.
- Consultation des avis associés à chaque artisan.
- Suppression d'un avis.
- Suppression d'un artisan et de ses avis associés.

## Technologies

- **Node.js** exécute le serveur JavaScript.
- **Express** sert les fichiers de l'interface et expose l'API HTTP.
- **MongoDB**, via **Mongoose**, conserve les artisans et les avis. MongoDB
  Compass peut servir à consulter la base locale.
- **Zod** valide et normalise les données reçues par l'API avant leur
  enregistrement dans MongoDB.
- **HTML, CSS et JavaScript** composent l'interface du visiteur et le tableau
  de bord d'administration.
- **dotenv** charge les paramètres d'administration depuis un fichier `.env`.
- **Winston** centralise les informations de démarrage, les requêtes HTTP et les
  erreurs dans la console et des fichiers de journaux.
- **Socket.IO** met à jour en temps réel les fiches et les avis ouverts dans
  les pages visiteur et administrateur.
- **bcrypt** hache le mot de passe administrateur et **jsonwebtoken** fournit
  des jetons de session à durée limitée.

La page publique peut aussi fonctionner sans serveur : elle utilise les données
exemple de `frontend/data.js` et conserve les avis dans le stockage local du
navigateur. Ces modifications restent propres au navigateur et ne sont pas
synchronisées avec MongoDB. Lorsque l'API Express est disponible, la page
continue d'utiliser les données du serveur. L'administration nécessite toujours
le serveur et son authentification.

## Organisation du projet

```text
.
├── frontend/
│   ├── admin.html          # Page du tableau de bord
│   ├── admin.js            # Connexion et opérations d'administration
│   ├── app.js              # Recherche, affichage et dépôt des avis
│   ├── data.js             # Données exemple pour le mode autonome
│   ├── style.css           # Styles communs
│   └── utilisateur.html    # Page publique de l'annuaire
├── backend/
│   ├── routes/
│   │   └── api.js          # Routes de l'API Express
│   ├── openapi.js          # Spécification OpenAPI de l'API
│   ├── logger.js           # Configuration du journal Winston
│   └── server.js           # Serveur HTTP, requêtes et erreurs
├── database/
│   ├── models/             # Modèles Mongoose Artisan et Avis
│   ├── connect.js          # Connexion MongoDB
│   └── seed.js             # Données de démonstration non destructives
├── logs/                   # Journaux générés automatiquement
├── postman/                # Ressources de configuration Postman
├── .env.example            # Noms des paramètres attendus
├── package.json            # Dépendances et commandes npm
└── package-lock.json        # Dépendances verrouillées
```

Le dossier `node_modules/` contient les dépendances installées par npm et n'est
pas nécessaire dans l'archive source.

## Prérequis

- Node.js et npm.
- Un terminal ouvert à la racine du projet.

Les dépendances sont déclarées dans `package.json` et verrouillées par
`package-lock.json`.

## Installation et lancement

Depuis la racine du projet :

```powershell
npm install
Copy-Item .env.example .env
```

Après tout changement des dépendances, `npm install` met aussi
`package-lock.json` à jour.

Ouvrir ensuite `.env`. Le mot de passe est stocké sous forme de hash bcrypt
(jamais en clair) et le secret JWT doit rester confidentiel. Générer le hash
depuis PowerShell avec la commande suivante, puis copier le résultat dans
`ADMIN_PASSWORD_HASH` :

```powershell
node -e "require('bcrypt').hash(process.argv[1], 12).then(console.log)" "mon_mot_de_passe"
```

Générer le secret JWT avec une valeur aléatoire d'au moins 32 octets :

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Configurer ensuite `.env` :

```dotenv
ADMIN_USERNAME=mon_identifiant
ADMIN_PASSWORD_HASH=hash_bcrypt_genere
JWT_SECRET=secret_aleatoire_genere
MONGODB_URI=mongodb://127.0.0.1:27017/annuaire
LOG_LEVEL=info
```

L'authentification administrateur reste désactivée si l'identifiant, le hash
bcrypt ou le secret JWT manque. MongoDB doit être démarré localement ou l'URI
doit désigner une instance accessible. La même URI peut être utilisée dans
MongoDB Compass.
Si l'API signale une configuration invalide, elle indique les noms des
variables à vérifier sans révéler leurs valeurs.

### Initialiser les données de démonstration

La commande ajoute 15 artisans et 6 avis uniquement si les collections sont
vides; elle refuse d'écraser des données existantes :

```powershell
npm run seed
```

### Démarrer le serveur

Mode développement, avec redémarrage automatique :

```powershell
npm run dev
```

Le lancement direct avec Nodemon reste disponible :

```powershell
nodemon server.js
```

Mode normal :

```powershell
npm start
```

L'application est disponible à l'adresse suivante :

- Annuaire public : <http://localhost:9000/>
- Tableau de bord : <http://localhost:9000/admin.html>
- Documentation interactive de l'API : <http://localhost:9000/api-docs>
- Spécification OpenAPI au format JSON : <http://localhost:9000/api-docs.json>

Le serveur utilise le port `9000`.

### Utiliser Swagger UI

Swagger UI présente les routes HTTP, leurs paramètres, les formats JSON attendus
et leurs réponses. Depuis la page `/api-docs`, ouvrir une route et cliquer sur
**Try it out**, compléter les champs ou le corps JSON, puis cliquer sur
**Execute**. L'interface affiche la requête envoyée et la réponse du serveur.

Pour tester les routes d'administration :

1. Exécuter `POST /api/admin/session` avec `nom` et `motDePasse`. Ces valeurs
   sont celles configurées dans `.env` (`ADMIN_USERNAME` et le mot de passe
   correspondant à `ADMIN_PASSWORD_HASH`).
2. Copier la valeur `token` renvoyée.
3. Cliquer sur **Authorize**, coller le jeton JWT et valider. Swagger UI ajoute
   automatiquement le préfixe `Bearer` pour les routes protégées.
4. Utiliser les opérations d'administration. Le jeton expire après 30 minutes ;
   il faut alors se reconnecter et autoriser à nouveau Swagger UI.

Swagger UI n'est accessible que lorsque le serveur est démarré. Les essais
effectués sur l'API modifient réellement la base MongoDB : notamment, les
opérations de création et de suppression ne sont pas simulées.

### Ouvrir le frontend sans serveur

Ouvrir `frontend/utilisateur.html` directement dans un navigateur. La recherche,
les filtres et le dépôt d'avis utilisent alors les données de démonstration de
`frontend/data.js`; les avis ajoutés sont conservés dans le stockage local du
navigateur. Le tableau de bord d'administration et les données de la base
MongoDB ne sont pas disponibles dans ce mode.

## Utilisation

Sur la page d'accueil, saisir un terme dans la recherche ou choisir un métier
parmi les filtres. Chaque fiche présente les informations de l'artisan et ses
avis. Le bouton **Donner un avis** ouvre le formulaire de dépôt.

La page **Gestion** ouvre le tableau de bord d'administration. Après connexion
avec `ADMIN_USERNAME` et le mot de passe correspondant à `ADMIN_PASSWORD_HASH`,
l'administrateur peut ajouter ou
modifier une fiche, supprimer un artisan, consulter ses avis et supprimer un
avis. La suppression d'un artisan supprime également explicitement ses avis
associés dans MongoDB.

## API HTTP

Toutes les routes de l'API sont préfixées par `/api`. La connexion
administrateur se fait en envoyant `nom` et `motDePasse` à
`POST /api/admin/session`. Le serveur compare le mot de passe au hash bcrypt et
renvoie un jeton JWT valable 30 minutes. Les routes d'administration exigent
ensuite `Authorization: Bearer <jeton>`. Le navigateur conserve ce jeton
uniquement en mémoire et demande un nouveau login après rechargement de page.

La référence complète des opérations, paramètres, corps JSON et réponses se
trouve dans Swagger UI à `/api-docs`; le document OpenAPI brut est disponible à
`/api-docs.json`. Les explications pour essayer les requêtes depuis Swagger UI
sont dans la section [Utiliser Swagger UI](#utiliser-swagger-ui).

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/api/artisans` | Public | Liste les artisans. Accepte les paramètres facultatifs `q` (recherche textuelle) et `metier` (filtre par métier). |
| `GET` | `/api/artisans/:id/avis` | Public | Renvoie les avis associés à un artisan. |
| `POST` | `/api/avis` | Public | Ajoute un avis. Le corps JSON attend `artisan_id`, `auteur`, `note` et éventuellement `commentaire`. |
| `POST` | `/api/admin/session` | Public | Authentifie l'administrateur. Corps JSON : `nom`, `motDePasse`; renvoie un jeton JWT. |
| `GET` | `/api/admin/session` | Administration | Vérifie le jeton et renvoie l'état d'authentification. |
| `POST` | `/api/artisans` | Administration | Crée un artisan. |
| `PUT` | `/api/artisans/:id` | Administration | Modifie un artisan. |
| `DELETE` | `/api/artisans/:id` | Administration | Supprime un artisan et ses avis associés. |
| `DELETE` | `/api/avis/:id` | Administration | Supprime un avis. |

Exemple de corps JSON pour créer un artisan :

```json
{
  "nom": "Awa Traoré",
  "metier": "Couturière",
  "ville": "Ouagadougou",
  "experience": 5,
  "telephone": "70 00 00 00",
  "description": "Couture sur mesure."
}
```

Exemple de corps JSON pour déposer un avis :

```json
{
  "artisan_id": "identifiant MongoDB de l'artisan",
  "auteur": "Jean",
  "note": 5,
  "commentaire": "Très bon service."
}
```

### Validation des données avec Zod

Les corps des requêtes de connexion administrateur, de création et de
modification d'artisan, ainsi que de dépôt d'avis, sont validés côté serveur
avec Zod avant d'être transmis à Mongoose. Mongoose conserve ses propres
validations comme protection complémentaire au niveau du modèle.

- Un artisan doit avoir un nom, un métier et une ville non vides. L'expérience
  est un entier positif ou nul (0 par défaut); les champs téléphone et
  description sont facultatifs.
- Un avis doit référencer un identifiant MongoDB valide, avoir un auteur non
  vide et une note entière de 1 à 5. Le commentaire est facultatif.
- Une requête invalide reçoit le statut HTTP `400` et un objet JSON avec une
  erreur générale et les détails par champ, par exemple :

```json
{
  "erreur": "Données invalides.",
  "details": [
    {
      "champ": "note",
      "message": "La note maximale est 5."
    }
  ]
}
```

### Journalisation avec Winston

La configuration Winston se trouve dans `backend/logger.js`. Elle envoie les
informations dans la console et dans le dossier `logs/`, qui est créé
automatiquement au démarrage :

- `logs/combined.log` contient les événements enregistrés au niveau configuré
  ou à un niveau plus grave.
- `logs/error.log` contient uniquement les erreurs.
- `LOG_LEVEL` permet de choisir le niveau minimum. Les valeurs courantes sont
  `debug`, `info`, `warn` et `error`.

Le serveur journalise notamment :

- l'établissement de la connexion MongoDB;
- l'adresse utilisée au démarrage;
- chaque requête HTTP avec sa méthode, son URL, son code de réponse et sa
  durée;
- les erreurs internes avec leur message et leur pile d'exécution;
- les erreurs empêchant le démarrage du serveur.

Les fichiers du dossier `logs/` sont ignorés par Git afin d'éviter de versionner
des données temporaires ou potentiellement sensibles.

Les journaux console suivent une présentation lisible sur une ligne :

```text
2026-12-01T12:20:00.000Z | INFO  | Requête HTTP terminée | method=POST url=/api/avis status=201 dureeMs=18.42
2026-12-01T12:20:01.000Z | WARN  | Requête HTTP terminée | method=GET url=/api/artisans/abc status=404 dureeMs=2.10
2026-12-01T12:20:02.000Z | ERROR | Impossible de démarrer sans connexion à MongoDB.
```

Le niveau `INFO` couvre les événements normaux, `WARN` les réponses HTTP 4xx
et `ERROR` les erreurs internes ou les échecs de démarrage.

### Communication temps réel avec Socket.IO

Socket.IO utilise le même serveur HTTP que l'API Express, sur le port `9000`.
Le navigateur charge le client depuis `/socket.io/socket.io.js`, puis écoute
l'événement unique `donnees-modifiees`.

Le serveur émet cet événement après :

- la création, la modification ou la suppression d'un artisan;
- la création ou la suppression d'un avis.

Les pages publique et administration rechargent alors les données concernées
sans avoir à actualiser manuellement le navigateur. En cas de perte de
connexion Socket.IO, les fonctionnalités HTTP REST restent disponibles.

### Vérifications manuelles de Zod, Winston et Socket.IO

Ces vérifications utilisent le serveur réel. Démarrer MongoDB, configurer
`.env`, puis lancer `npm run dev`. Les requêtes HTTP peuvent être exécutées
avec Postman ou `curl.exe` dans PowerShell.

#### Vérifier la validation Zod

Envoyer un avis invalide à `POST http://localhost:9000/api/avis` avec
`Content-Type: application/json` :

```json
{
  "artisan_id": "id-invalide",
  "auteur": "",
  "note": 6
}
```

Le résultat attendu est `400` avec `erreur: "Données invalides."` et une entrée
dans `details` pour chaque champ invalide. Cette vérification ne crée pas
d'avis. Pour vérifier le chemin valide, récupérer un vrai `id` avec
`GET /api/artisans`, puis envoyer un avis avec cet identifiant, un auteur non
vide et une note entière entre 1 et 5; la réponse attendue est `201`.

La validation des artisans peut être vérifiée de la même façon sur
`POST /api/artisans`, après connexion à `POST /api/admin/session` et ajout de
`Authorization: Bearer <jeton>` à la requête. Un champ obligatoire vide ou une
expérience négative doit produire `400` et des détails Zod, sans créer la fiche.

#### Vérifier les journaux Winston

Avec `LOG_LEVEL=info` dans `.env`, redémarrer le serveur et envoyer une requête
HTTP, par exemple `GET http://localhost:9000/api/artisans`. Vérifier :

- la ligne de la requête (méthode, URL, statut et durée) dans le terminal et
  dans `logs/combined.log`;
- la création automatique de `logs/combined.log`;
- que `logs/error.log` ne reçoit que les événements de niveau `error` (ce
  fichier est créé lorsqu'un tel événement est journalisé).

`LOG_LEVEL=debug` permet d'abaisser le seuil global si des appels de niveau
`debug` sont ajoutés. Le serveur doit être redémarré après une modification de
`.env`. Les journaux sont locaux et ignorés par Git.

#### Vérifier les mises à jour Socket.IO

Ouvrir l'annuaire public et le tableau de bord dans deux onglets du navigateur,
puis se connecter au tableau de bord. Créer, modifier ou supprimer une fiche
depuis l'administration : l'annuaire doit se mettre à jour sans rechargement
manuel. Déposer ensuite un avis depuis la page publique : les pages connectées
doivent également recharger leurs données. Le tableau de bord ne recharge ses
données que lorsqu'une session administrateur est active.

Le serveur diffuse `donnees-modifiees` après les opérations réussies sur les
artisans et les avis. Les clients utilisent cet événement comme signal pour
recharger l'API; ils ne dépendent donc pas du contenu de la notification pour
afficher les données. Si Socket.IO est indisponible, les requêtes HTTP restent
utilisables, mais la mise à jour automatique n'a pas lieu.

## Modèle de données

### `artisans`

| Champ | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Identifiant MongoDB unique. Renvoyé par l'API sous la clé `id`. |
| `nom` | Texte | Nom de l'artisan, obligatoire. |
| `metier` | Texte | Métier de l'artisan, obligatoire. |
| `ville` | Texte | Ville de l'artisan, obligatoire. |
| `experience` | Entier | Années d'expérience, `0` par défaut. |
| `telephone` | Texte | Numéro de téléphone, facultatif. |
| `description` | Texte | Description, facultative. |

### `avis`

| Champ | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Identifiant MongoDB unique. Renvoyé par l'API sous la clé `id`. |
| `artisan_id` | ObjectId | Référence vers l'artisan auquel l'avis se rapporte. |
| `auteur` | Texte | Nom de l'auteur, obligatoire. |
| `note` | Entier | Note comprise entre 1 et 5. |
| `commentaire` | Texte | Commentaire facultatif. |

Un artisan peut avoir plusieurs avis. `avis.artisan_id` référence
`artisans._id`; le serveur supprime les avis associés lors de la suppression
d'un artisan.

## Recherche et normalisation des métiers

La recherche normalise le texte en ignorant notamment les accents et la casse.
Certaines formes de métiers sont associées à une catégorie commune, par exemple
« plombier » et « plomberie ». Les catégories prédéfinies comprennent la
menuiserie, la plomberie, l'électricité, la couture et la coiffure. Les autres
métiers sont également proposés dans les filtres à partir des données présentes.

## Données locales

L'application se connecte à la base MongoDB indiquée par `MONGODB_URI`. Les
changements effectués depuis l'interface sont conservés dans MongoDB et
consultables avec Compass. Les requêtes d'API peuvent être envoyées depuis
Postman en local à `http://localhost:9000`; le port peut être modifié avec
`PORT`.
