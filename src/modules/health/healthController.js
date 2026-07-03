const { sendJson } = require("../../lib/http");
const { SERVICE_NAME, VERSION } = require("../../config");

function getHealth(req, res) {
  sendJson(res, 200, {
    status: "ok",
    service: SERVICE_NAME,
    version: VERSION,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  getHealth
};
