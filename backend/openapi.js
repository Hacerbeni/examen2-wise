const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Annuaire des artisans API",
    version: "1.0.0",
    description:
      "API HTTP de l'annuaire des artisans. Les routes d'administration nécessitent un jeton JWT obtenu auprès de POST /api/admin/session.",
  },
  servers: [{ url: "/", description: "Serveur courant" }],
  tags: [
    { name: "Artisans", description: "Recherche et gestion des artisans." },
    { name: "Avis", description: "Consultation et dépôt des avis." },
    { name: "Administration", description: "Authentification administrateur." },
  ],
  paths: {
    "/api/artisans": {
      get: {
        tags: ["Artisans"],
        summary: "Lister et rechercher les artisans",
        operationId: "listerArtisans",
        parameters: [
          {
            name: "q",
            in: "query",
            description: "Recherche dans le nom, métier, ville et autres champs.",
            schema: { type: "string" },
          },
          {
            name: "metier",
            in: "query",
            description: "Filtre par métier (accents et variantes normalisés).",
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Liste des artisans correspondant aux critères.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Artisan" },
                },
              },
            },
          },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
      post: {
        tags: ["Artisans"],
        summary: "Créer un artisan",
        operationId: "creerArtisan",
        security: [{ adminBearer: [] }],
        requestBody: { $ref: "#/components/requestBodies/Artisan" },
        responses: {
          201: {
            description: "Artisan créé.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Artisan" },
              },
            },
          },
          400: { $ref: "#/components/responses/DonneesInvalides" },
          401: { $ref: "#/components/responses/NonAuthentifie" },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
    "/api/artisans/{id}": {
      put: {
        tags: ["Artisans"],
        summary: "Modifier un artisan",
        operationId: "modifierArtisan",
        security: [{ adminBearer: [] }],
        parameters: [{ $ref: "#/components/parameters/Identifiant" }],
        requestBody: { $ref: "#/components/requestBodies/Artisan" },
        responses: {
          200: {
            description: "Artisan modifié.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Message" },
              },
            },
          },
          400: { $ref: "#/components/responses/DonneesInvalides" },
          401: { $ref: "#/components/responses/NonAuthentifie" },
          404: { $ref: "#/components/responses/Introuvable" },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
      delete: {
        tags: ["Artisans"],
        summary: "Supprimer un artisan et ses avis",
        operationId: "supprimerArtisan",
        security: [{ adminBearer: [] }],
        parameters: [{ $ref: "#/components/parameters/Identifiant" }],
        responses: {
          204: { description: "Artisan et avis associés supprimés." },
          401: { $ref: "#/components/responses/NonAuthentifie" },
          404: { $ref: "#/components/responses/Introuvable" },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
    "/api/artisans/{id}/avis": {
      get: {
        tags: ["Avis"],
        summary: "Lister les avis d'un artisan",
        operationId: "listerAvisArtisan",
        parameters: [{ $ref: "#/components/parameters/Identifiant" }],
        responses: {
          200: {
            description:
              "Liste des avis. Un identifiant invalide renvoie une liste vide.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Avis" },
                },
              },
            },
          },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
    "/api/avis": {
      post: {
        tags: ["Avis"],
        summary: "Déposer un avis",
        operationId: "deposerAvis",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/NouvelAvis" },
              example: {
                artisan_id: "507f1f77bcf86cd799439011",
                auteur: "Jean",
                note: 5,
                commentaire: "Très bon service.",
              },
            },
          },
        },
        responses: {
          201: {
            description: "Avis ajouté.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Message" },
              },
            },
          },
          400: { $ref: "#/components/responses/DonneesInvalides" },
          404: {
            description: "L'artisan indiqué n'existe pas.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Erreur" },
              },
            },
          },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
    "/api/avis/{id}": {
      delete: {
        tags: ["Avis"],
        summary: "Supprimer un avis",
        operationId: "supprimerAvis",
        security: [{ adminBearer: [] }],
        parameters: [{ $ref: "#/components/parameters/Identifiant" }],
        responses: {
          204: {
            description:
              "Avis supprimé, ou aucune action si l'identifiant est invalide.",
          },
          401: { $ref: "#/components/responses/NonAuthentifie" },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
    "/api/admin/session": {
      post: {
        tags: ["Administration"],
        summary: "Ouvrir une session administrateur",
        operationId: "ouvrirSessionAdmin",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/IdentifiantsAdmin" },
            },
          },
        },
        responses: {
          200: {
            description: "Session ouverte. Le jeton expire après 30 minutes.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SessionAdmin" },
              },
            },
          },
          400: { $ref: "#/components/responses/DonneesInvalides" },
          401: {
            description: "Identifiant ou mot de passe invalide.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Erreur" },
              },
            },
          },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
      get: {
        tags: ["Administration"],
        summary: "Vérifier la session administrateur",
        operationId: "verifierSessionAdmin",
        security: [{ adminBearer: [] }],
        responses: {
          200: {
            description: "Le jeton est valide.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/EtatSessionAdmin" },
              },
            },
          },
          401: { $ref: "#/components/responses/NonAuthentifie" },
          503: { $ref: "#/components/responses/ConfigurationInvalide" },
          500: { $ref: "#/components/responses/ErreurServeur" },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      adminBearer: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Obtenez un jeton avec POST /api/admin/session puis collez-le ici.",
      },
    },
    parameters: {
      Identifiant: {
        name: "id",
        in: "path",
        required: true,
        description: "Identifiant MongoDB de l'artisan ou de l'avis.",
        schema: { type: "string", example: "507f1f77bcf86cd799439011" },
      },
    },
    requestBodies: {
      Artisan: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/NouvelArtisan" },
            example: {
              nom: "Awa Traoré",
              metier: "Couturière",
              ville: "Ouagadougou",
              experience: 5,
              telephone: "70 00 00 00",
              description: "Couture sur mesure.",
            },
          },
        },
      },
    },
    schemas: {
      Artisan: {
        type: "object",
        required: [
          "id",
          "nom",
          "metier",
          "ville",
          "experience",
          "telephone",
          "description",
          "groupe_metier",
        ],
        properties: {
          id: { type: "string", example: "507f1f77bcf86cd799439011" },
          nom: { type: "string", example: "Awa Traoré" },
          metier: { type: "string", example: "Couturière" },
          ville: { type: "string", example: "Ouagadougou" },
          experience: { type: "integer", minimum: 0, example: 5 },
          telephone: { type: "string", nullable: true, example: "70 00 00 00" },
          description: {
            type: "string",
            nullable: true,
            example: "Couture sur mesure.",
          },
          groupe_metier: { type: "string", example: "Couture" },
        },
      },
      NouvelArtisan: {
        type: "object",
        required: ["nom", "metier", "ville"],
        properties: {
          nom: { type: "string", minLength: 1, maxLength: 100 },
          metier: { type: "string", minLength: 1, maxLength: 80 },
          ville: { type: "string", minLength: 1, maxLength: 100 },
          experience: { type: "integer", minimum: 0, default: 0 },
          telephone: { type: "string", nullable: true, maxLength: 30 },
          description: { type: "string", nullable: true, maxLength: 1000 },
        },
      },
      Avis: {
        type: "object",
        required: ["id", "artisan_id", "auteur", "note", "commentaire"],
        properties: {
          id: { type: "string", example: "507f1f77bcf86cd799439012" },
          artisan_id: { type: "string", example: "507f1f77bcf86cd799439011" },
          auteur: { type: "string", example: "Jean" },
          note: { type: "integer", minimum: 1, maximum: 5, example: 5 },
          commentaire: {
            type: "string",
            nullable: true,
            example: "Très bon service.",
          },
        },
      },
      NouvelAvis: {
        type: "object",
        required: ["artisan_id", "auteur", "note"],
        properties: {
          artisan_id: {
            type: "string",
            description: "Identifiant MongoDB valide de l'artisan.",
          },
          auteur: { type: "string", minLength: 1, maxLength: 100 },
          note: { type: "integer", minimum: 1, maximum: 5 },
          commentaire: { type: "string", nullable: true, maxLength: 2000 },
        },
      },
      IdentifiantsAdmin: {
        type: "object",
        required: ["nom", "motDePasse"],
        properties: {
          nom: { type: "string", example: "admin" },
          motDePasse: {
            type: "string",
            format: "password",
            writeOnly: true,
          },
        },
      },
      SessionAdmin: {
        type: "object",
        required: ["token", "expiresIn"],
        properties: {
          token: { type: "string", description: "Jeton JWT." },
          expiresIn: {
            type: "integer",
            description: "Durée de validité en secondes.",
            example: 1800,
          },
        },
      },
      EtatSessionAdmin: {
        type: "object",
        required: ["authentifie"],
        properties: { authentifie: { type: "boolean", example: true } },
      },
      Message: {
        type: "object",
        required: ["message"],
        properties: { message: { type: "string" } },
      },
      Erreur: {
        type: "object",
        required: ["erreur"],
        properties: {
          erreur: { type: "string" },
          details: {
            type: "array",
            items: {
              type: "object",
              required: ["champ", "message"],
              properties: {
                champ: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
    },
    responses: {
      DonneesInvalides: {
        description: "Les données envoyées ne respectent pas les validations.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Erreur" },
          },
        },
      },
      NonAuthentifie: {
        description: "Jeton absent, invalide ou expiré.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Erreur" },
          },
        },
      },
      Introuvable: {
        description: "Artisan introuvable.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Erreur" },
          },
        },
      },
      ConfigurationInvalide: {
        description:
          "La configuration des identifiants administrateur est incomplète ou invalide.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Erreur" },
          },
        },
      },
      ErreurServeur: {
        description: "Erreur interne du serveur.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Erreur" },
          },
        },
      },
    },
  },
};

module.exports = openApiSpec;
