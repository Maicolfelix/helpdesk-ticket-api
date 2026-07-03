const crypto = require("node:crypto");
const { badRequest, notFound } = require("../../lib/errors");
const {
  VALID_PRIORITIES,
  VALID_STATUSES,
  validateTicket,
  validateTicketPatch
} = require("./ticketValidator");

function createTicketService(store) {
  return {
    async listTickets(query = {}) {
      const tickets = await store.getTickets();
      const filteredTickets = applyFilters(tickets, query);
      const sortedTickets = filteredTickets.sort((left, right) => {
        return new Date(right.updatedAt) - new Date(left.updatedAt);
      });
      const pagination = getPagination(query, sortedTickets.length);
      const start = (pagination.page - 1) * pagination.limit;
      const data = sortedTickets.slice(start, start + pagination.limit);

      return {
        data,
        pagination,
        filters: {
          status: query.status || null,
          priority: query.priority || null,
          q: query.q || null
        }
      };
    },

    async getTicketById(id) {
      const tickets = await store.getTickets();
      const ticket = tickets.find((item) => item.id === id);

      if (!ticket) {
        throw notFound("Ticket no encontrado.");
      }

      return { data: ticket };
    },

    async createTicket(payload) {
      const { value, errors } = validateTicket(payload);

      if (errors) {
        throw badRequest("La informacion del ticket no es valida.", errors);
      }

      const tickets = await store.getTickets();
      const now = new Date().toISOString();
      const ticket = {
        id: generateTicketId(),
        title: value.title,
        description: value.description,
        status: value.status || "open",
        priority: value.priority || "medium",
        requester: value.requester,
        assignee: value.assignee || null,
        tags: value.tags || [],
        createdAt: now,
        updatedAt: now
      };

      tickets.push(ticket);
      await store.saveTickets(tickets);

      return { data: ticket };
    },

    async updateTicket(id, payload) {
      const { value, errors } = validateTicketPatch(payload);

      if (errors) {
        throw badRequest("La informacion del ticket no es valida.", errors);
      }

      const tickets = await store.getTickets();
      const ticketIndex = tickets.findIndex((item) => item.id === id);

      if (ticketIndex === -1) {
        throw notFound("Ticket no encontrado.");
      }

      const updatedTicket = {
        ...tickets[ticketIndex],
        ...value,
        updatedAt: new Date().toISOString()
      };

      tickets[ticketIndex] = updatedTicket;
      await store.saveTickets(tickets);

      return { data: updatedTicket };
    },

    async deleteTicket(id) {
      const tickets = await store.getTickets();
      const ticketIndex = tickets.findIndex((item) => item.id === id);

      if (ticketIndex === -1) {
        throw notFound("Ticket no encontrado.");
      }

      const [deletedTicket] = tickets.splice(ticketIndex, 1);
      await store.saveTickets(tickets);

      return {
        data: deletedTicket,
        message: "Ticket eliminado correctamente."
      };
    },

    async getStats() {
      const tickets = await store.getTickets();

      return {
        data: {
          total: tickets.length,
          byStatus: countBy(tickets, "status", VALID_STATUSES),
          byPriority: countBy(tickets, "priority", VALID_PRIORITIES)
        }
      };
    }
  };
}

function applyFilters(tickets, query) {
  return tickets.filter((ticket) => {
    if (query.status && ticket.status !== query.status) {
      return false;
    }

    if (query.priority && ticket.priority !== query.priority) {
      return false;
    }

    if (query.q) {
      const text = `${ticket.title} ${ticket.description} ${ticket.requester.name} ${ticket.requester.email}`
        .toLowerCase();

      if (!text.includes(String(query.q).toLowerCase())) {
        return false;
      }
    }

    return true;
  });
}

function getPagination(query, total) {
  const page = toPositiveInteger(query.page, 1);
  const limit = Math.min(toPositiveInteger(query.limit, 10), 50);
  const totalPages = Math.max(Math.ceil(total / limit), 1);

  return {
    page,
    limit,
    total,
    totalPages
  };
}

function toPositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

function countBy(items, field, knownValues) {
  const result = Object.fromEntries(knownValues.map((value) => [value, 0]));

  for (const item of items) {
    result[item[field]] = (result[item[field]] || 0) + 1;
  }

  return result;
}

function generateTicketId() {
  return `TCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

module.exports = {
  createTicketService,
  generateTicketId
};
