const path = require("node:path");
const { mkdir, readFile, writeFile } = require("node:fs/promises");

class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async read() {
    const content = await readFile(this.filePath, "utf8");
    return JSON.parse(content);
  }

  async write(data) {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }

  async getTickets() {
    const db = await this.read();
    return db.tickets || [];
  }

  async saveTickets(tickets) {
    const db = await this.read();
    db.tickets = tickets;
    await this.write(db);
  }
}

module.exports = {
  JsonStore
};
