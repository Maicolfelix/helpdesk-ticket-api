const http = require("node:http");
const { DATA_FILE, SERVICE_NAME, VERSION } = require("./config");
const { JsonStore } = require("./database/jsonStore");
const { AppError } = require("./lib/errors");
const { getRequestUrl, sendError, sendJson } = require("./lib/http");
const { Router } = require("./lib/router");
const { getHealth } = require("./modules/health/healthController");
const { createTicketController } = require("./modules/tickets/ticketController");
const { createTicketService } = require("./modules/tickets/ticketService");

function createApp(options = {}) {
  const dataFile = options.dataFile || DATA_FILE;
  const store = new JsonStore(dataFile);
  const ticketService = createTicketService(store);
  const ticketController = createTicketController(ticketService);
  const router = new Router();

  router.add("GET", "/", getApiInfo);
  router.add("GET", "/health", getHealth);
  router.add("GET", "/api/v1/stats", ticketController.stats);
  router.add("GET", "/api/v1/tickets", ticketController.list);
  router.add("GET", "/api/v1/tickets/:id", ticketController.getById);
  router.add("POST", "/api/v1/tickets", ticketController.create);
  router.add("PATCH", "/api/v1/tickets/:id", ticketController.update);
  router.add("DELETE", "/api/v1/tickets/:id", ticketController.remove);

  return http.createServer(async (req, res) => {
    try {
      if (req.method === "OPTIONS") {
        sendJson(res, 204, {});
        return;
      }

      const requestUrl = getRequestUrl(req);
      await router.handle(req, res, {
        pathname: requestUrl.pathname,
        searchParams: requestUrl.searchParams
      });
    } catch (error) {
      handleError(res, error);
    }
  });
}

function getApiInfo(req, res) {
  sendJson(res, 200, {
    service: SERVICE_NAME,
    version: VERSION,
    description: "API REST para gestion de tickets de soporte.",
    documentation: "Revisa README.md y la coleccion de Postman incluida.",
    endpoints: [
      "GET /health",
      "GET /api/v1/stats",
      "GET /api/v1/tickets?status=open&priority=high&page=1&limit=10",
      "GET /api/v1/tickets/:id",
      "POST /api/v1/tickets",
      "PATCH /api/v1/tickets/:id",
      "DELETE /api/v1/tickets/:id"
    ]
  });
}

function handleError(res, error) {
  if (error instanceof AppError || error.statusCode) {
    sendError(res, error.statusCode, error.message, error.details);
    return;
  }

  sendError(res, 500, "Error interno del servidor.");
}

module.exports = {
  createApp
};
