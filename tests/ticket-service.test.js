const assert = require("node:assert/strict");
const { mkdtemp, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { JsonStore } = require("../src/database/jsonStore");
const { createTicketService } = require("../src/modules/tickets/ticketService");

test("creates a ticket with default status and timestamps", async () => {
  const service = await createTestService();

  const result = await service.createTicket({
    title: "Nuevo caso de soporte",
    description: "El equipo necesita revisar un problema reportado por un usuario.",
    priority: "high",
    requester: {
      name: "Laura Gomez",
      email: "LAURA@EXAMPLE.COM"
    },
    tags: ["Email", "email", "Outlook"]
  });

  assert.match(result.data.id, /^TCK-/);
  assert.equal(result.data.status, "open");
  assert.equal(result.data.priority, "high");
  assert.equal(result.data.requester.email, "laura@example.com");
  assert.deepEqual(result.data.tags, ["email", "outlook"]);
  assert.ok(result.data.createdAt);
  assert.ok(result.data.updatedAt);
});

test("rejects invalid ticket payloads with validation details", async () => {
  const service = await createTestService();

  await assert.rejects(
    () => service.createTicket({ title: "Bad" }),
    (error) => {
      assert.equal(error.statusCode, 400);
      assert.ok(error.details.title);
      assert.ok(error.details.description);
      assert.ok(error.details.requester);
      return true;
    }
  );
});

test("filters tickets by status and priority", async () => {
  const service = await createTestService([
    buildTicket("TCK-1", "open", "high"),
    buildTicket("TCK-2", "resolved", "low"),
    buildTicket("TCK-3", "open", "medium")
  ]);

  const result = await service.listTickets({ status: "open" });
  const highPriority = await service.listTickets({ priority: "high" });

  assert.equal(result.pagination.total, 2);
  assert.equal(highPriority.pagination.total, 1);
  assert.equal(highPriority.data[0].id, "TCK-1");
});

async function createTestService(tickets = []) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "helpdesk-ticket-api-"));
  const dataFile = path.join(directory, "db.json");

  await writeFile(dataFile, JSON.stringify({ tickets }, null, 2), "utf8");

  return createTicketService(new JsonStore(dataFile));
}

function buildTicket(id, status, priority) {
  return {
    id,
    title: `Ticket ${id}`,
    description: "Descripcion suficiente para pruebas automatizadas.",
    status,
    priority,
    requester: {
      name: "Tester",
      email: "tester@example.com"
    },
    assignee: null,
    tags: [],
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-01T00:00:00.000Z"
  };
}
