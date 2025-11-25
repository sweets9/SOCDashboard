"use strict";

const { createApp } = require("./src/server");
const config = require("./config/default");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const app = createApp(config);

const server = app.listen(PORT, HOST, () => {
  console.log(`SOC Dashboard running at http://${HOST}:${PORT}`);
  console.log("Press Ctrl+C to stop");
});

// Graceful shutdown handling
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

module.exports = server;
