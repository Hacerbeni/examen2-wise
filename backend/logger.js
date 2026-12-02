const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const winston = require("winston");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const dossierLogs = path.join(__dirname, "..", "logs");
fs.mkdirSync(dossierLogs, { recursive: true });

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(
          ({ timestamp, level, message, stack, ...metadata }) => {
            const niveau = level.toUpperCase().padEnd(5);
            const details = Object.entries(metadata)
              .filter(([, valeur]) => valeur !== undefined)
              .map(([cle, valeur]) =>
                typeof valeur === "object"
                  ? `${cle}=${JSON.stringify(valeur)}`
                  : `${cle}=${valeur}`,
              )
              .join(" ");
            return `${timestamp} | ${niveau} | ${stack || message}${details ? ` | ${details}` : ""}`;
          },
        ),
      ),
    }),
    new winston.transports.File({
      filename: path.join(dossierLogs, "error.log"),
      level: "error",
    }),
    new winston.transports.File({
      filename: path.join(dossierLogs, "combined.log"),
    }),
  ],
});

module.exports = logger;
