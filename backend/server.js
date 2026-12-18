require("dotenv").config({ quiet: true });

const http = require("http");
const app = require("./app");
const { initSocket } = require("./utils/socket");

const port = process.env.PORT || 5000;
const server = http.createServer(app);

initSocket(server, app.locals.allowedOrigins);

server.listen(port, () => {
    console.log(`ChildShield backend server running on port ${port}`);
});