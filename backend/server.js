const express = require("express");
const path = require("node:path");
const dotenv = require("dotenv");
const http = require("node:http");
const { Server } = require("socket.io");
const swaggerUi = require("swagger-ui-express");
const connectDatabase = require("../database/connect");
const apiRoutes = require("./routes/api");
const openApiSpec = require("./openapi");
const logger = require("./logger");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const serveurHttp = http.createServer(app);
const io = new Server(serveurHttp);
app.set("io", io);

app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  const debut = process.hrtime.bigint();
  res.on("finish", () => {
    const dureeMs = Number(process.hrtime.bigint() - debut) / 1_000_000;
    const journal = res.statusCode >= 500
      ? logger.error.bind(logger)
      : res.statusCode >= 400
        ? logger.warn.bind(logger)
        : logger.info.bind(logger);
    journal("Requête HTTP terminée", {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      dureeMs: Number(dureeMs.toFixed(2)),
    });
  });
  next();
});
app.get("/api-docs.json", (req, res) => {
  res.json(openApiSpec);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Documentation API - Annuaire des artisans",
    explorer: true,
  }),
);
app.use("/api", apiRoutes);
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "utilisateur.html"));
});
app.use((error, req, res, next) => {
  logger.error("Erreur interne du serveur", {
    message: error.message,
    stack: error.stack,
    method: req.method,
    url: req.originalUrl,
  });
  res.status(error.statusCode || 500).json({
    erreur: "Une erreur interne est survenue.",
  });
});

io.on("connection", (socket) => {
  logger.info("Client Socket.IO connecté", {
    socketId: socket.id,
    address: socket.handshake.address,
  });

  socket.on("disconnect", (raison) => {
    logger.info("Client Socket.IO déconnecté", {
      socketId: socket.id,
      raison,
    });
  });
});

const port = Number(process.env.PORT) || 9000;

connectDatabase()
  .then(() => {
    serveurHttp.listen(port, () => {
      logger.info("Serveur démarré", {
        url: `http://localhost:${port}`,
        socketIo: "connecté sur la même adresse",
      });
    });
  })
  .catch((error) => {
    logger.error("Impossible de démarrer sans connexion à MongoDB.", {
      message: error.message,
      stack: error.stack,
    });
    process.exitCode = 1;
  });
