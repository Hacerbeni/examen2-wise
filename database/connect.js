const mongoose = require("mongoose");
const logger = require("../backend/logger");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("La variable MONGODB_URI doit être définie dans .env.");
  }
  await mongoose.connect(uri);
  logger.info("Connexion à MongoDB établie.");
}

module.exports = connectDatabase;
