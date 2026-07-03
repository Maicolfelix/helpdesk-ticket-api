const { readJsonBody, sendJson } = require("../../lib/http");

function createTicketController(ticketService) {
  return {
    async list(req, res, context) {
      const query = Object.fromEntries(context.searchParams.entries());
      const result = await ticketService.listTickets(query);
      sendJson(res, 200, result);
    },

    async getById(req, res, context) {
      const result = await ticketService.getTicketById(context.params.id);
      sendJson(res, 200, result);
    },

    async create(req, res) {
      const body = await readJsonBody(req);
      const result = await ticketService.createTicket(body);
      sendJson(res, 201, result);
    },

    async update(req, res, context) {
      const body = await readJsonBody(req);
      const result = await ticketService.updateTicket(context.params.id, body);
      sendJson(res, 200, result);
    },

    async remove(req, res, context) {
      const result = await ticketService.deleteTicket(context.params.id);
      sendJson(res, 200, result);
    },

    async stats(req, res) {
      const result = await ticketService.getStats();
      sendJson(res, 200, result);
    }
  };
}

module.exports = {
  createTicketController
};
