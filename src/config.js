const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.env.DATA_FILE)
  : path.join(__dirname, "..", "data", "db.json");

module.exports = {
  DATA_FILE,
  PORT,
  SERVICE_NAME: "helpdesk-ticket-api",
  VERSION: "1.0.0"
};
