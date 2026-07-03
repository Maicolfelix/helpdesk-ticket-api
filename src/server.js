const { PORT } = require("./config");
const { createApp } = require("./app");

const server = createApp();

server.listen(PORT, () => {
  console.log(`Helpdesk Ticket API disponible en http://localhost:${PORT}`);
});
