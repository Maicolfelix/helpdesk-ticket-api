const assert = require("node:assert/strict");
const { mkdtemp, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createApp } = require("../src/app");

test("API supports the ticket lifecycle", async () => {
  const { baseUrl, close } = await startTestServer();

  try {
    const createResponse = await fetch(`${baseUrl}/api/v1/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "Problema con acceso a VPN",
        description: "El usuario no puede conectarse a la VPN desde su portatil.",
        priority: "urgent",
        requester: {
          name: "Ana Torres",
          email: "ana@example.com"
        },
        tags: ["vpn", "remote"]
      })
    });

    assert.equal(createResponse.status, 201);
    const created = await createResponse.json();
    const ticketId = created.data.id;

    const getResponse = await fetch(`${baseUrl}/api/v1/tickets/${ticketId}`);
    assert.equal(getResponse.status, 200);

    const updateResponse = await fetch(`${baseUrl}/api/v1/tickets/${ticketId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: "resolved" })
    });
    const updated = await updateResponse.json();

    assert.equal(updateResponse.status, 200);
    assert.equal(updated.data.status, "resolved");

    const deleteResponse = await fetch(`${baseUrl}/api/v1/tickets/${ticketId}`, {
      method: "DELETE"
    });

    assert.equal(deleteResponse.status, 200);
  } finally {
    await close();
  }
});

async function startTestServer() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "helpdesk-ticket-api-"));
  const dataFile = path.join(directory, "db.json");

  await writeFile(dataFile, JSON.stringify({ tickets: [] }, null, 2), "utf8");

  const server = createApp({ dataFile });
  await new Promise((resolve) => server.listen(0, resolve));

  const address = server.address();

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}
