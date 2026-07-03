const VALID_PRIORITIES = ["low", "medium", "high", "urgent"];
const VALID_STATUSES = ["open", "in_progress", "resolved", "closed"];

function validateTicket(payload) {
  const errors = {};
  const ticket = {};

  validateTitle(payload.title, errors, ticket, true);
  validateDescription(payload.description, errors, ticket, true);
  validatePriority(payload.priority, errors, ticket, false);
  validateStatus(payload.status, errors, ticket, false);
  validateRequester(payload.requester, errors, ticket, true);
  validateAssignee(payload.assignee, errors, ticket, false);
  validateTags(payload.tags, errors, ticket, false);

  return buildResult(ticket, errors);
}

function validateTicketPatch(payload) {
  const errors = {};
  const ticket = {};

  if (Object.keys(payload).length === 0) {
    errors.body = "Debes enviar al menos un campo para actualizar.";
  }

  validateTitle(payload.title, errors, ticket, false);
  validateDescription(payload.description, errors, ticket, false);
  validatePriority(payload.priority, errors, ticket, false);
  validateStatus(payload.status, errors, ticket, false);
  validateRequester(payload.requester, errors, ticket, false);
  validateAssignee(payload.assignee, errors, ticket, false);
  validateTags(payload.tags, errors, ticket, false);

  return buildResult(ticket, errors);
}

function validateTitle(value, errors, ticket, required) {
  if (value === undefined && !required) {
    return;
  }

  if (typeof value !== "string" || value.trim().length < 5 || value.trim().length > 120) {
    errors.title = "El titulo debe tener entre 5 y 120 caracteres.";
    return;
  }

  ticket.title = value.trim();
}

function validateDescription(value, errors, ticket, required) {
  if (value === undefined && !required) {
    return;
  }

  if (typeof value !== "string" || value.trim().length < 10 || value.trim().length > 1000) {
    errors.description = "La descripcion debe tener entre 10 y 1000 caracteres.";
    return;
  }

  ticket.description = value.trim();
}

function validatePriority(value, errors, ticket, required) {
  if (value === undefined && !required) {
    ticket.priority = ticket.priority || "medium";
    return;
  }

  if (typeof value !== "string" || !VALID_PRIORITIES.includes(value)) {
    errors.priority = `La prioridad debe ser una de: ${VALID_PRIORITIES.join(", ")}.`;
    return;
  }

  ticket.priority = value;
}

function validateStatus(value, errors, ticket, required) {
  if (value === undefined && !required) {
    return;
  }

  if (typeof value !== "string" || !VALID_STATUSES.includes(value)) {
    errors.status = `El estado debe ser uno de: ${VALID_STATUSES.join(", ")}.`;
    return;
  }

  ticket.status = value;
}

function validateRequester(value, errors, ticket, required) {
  if (value === undefined && !required) {
    return;
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.requester = "El requester debe ser un objeto con name y email.";
    return;
  }

  const name = value.name;
  const email = value.email;

  if (typeof name !== "string" || name.trim().length < 2) {
    errors.requesterName = "El nombre del solicitante debe tener al menos 2 caracteres.";
  }

  if (typeof email !== "string" || !email.includes("@")) {
    errors.requesterEmail = "El email del solicitante debe tener formato valido.";
  }

  if (!errors.requesterName && !errors.requesterEmail) {
    ticket.requester = {
      name: name.trim(),
      email: email.trim().toLowerCase()
    };
  }
}

function validateAssignee(value, errors, ticket, required) {
  if (value === undefined && !required) {
    return;
  }

  if (value === null || value === "") {
    ticket.assignee = null;
    return;
  }

  if (typeof value !== "string" || value.trim().length < 2) {
    errors.assignee = "El responsable debe ser texto o null.";
    return;
  }

  ticket.assignee = value.trim();
}

function validateTags(value, errors, ticket, required) {
  if (value === undefined && !required) {
    ticket.tags = ticket.tags || [];
    return;
  }

  if (!Array.isArray(value)) {
    errors.tags = "Los tags deben enviarse como arreglo.";
    return;
  }

  if (value.length > 8) {
    errors.tags = "Puedes enviar maximo 8 tags.";
    return;
  }

  const tags = value.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean);
  ticket.tags = [...new Set(tags)];
}

function buildResult(value, errors) {
  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return { value };
}

module.exports = {
  VALID_PRIORITIES,
  VALID_STATUSES,
  validateTicket,
  validateTicketPatch
};
