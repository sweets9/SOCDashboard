"use strict";

const express = require("express");
const helmet = require("helmet");
const path = require("path");
const widgetRegistry = require("./widgetRegistry");

/**
 * Creates and configures the Express application
 * @param {Object} config - Configuration options
 * @returns {express.Application} Configured Express application
 */
function createApp(config = {}) {
  const app = express();

  // Security middleware - Helmet sets various HTTP headers for security
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // Disable x-powered-by header
  app.disable("x-powered-by");

  // Parse JSON with size limit to prevent DoS
  app.use(express.json({ limit: "10kb" }));

  // Set up EJS as template engine
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));

  // Serve static files from public directory with caching
  app.use(
    express.static(path.join(__dirname, "..", "public"), {
      maxAge: "1d",
      etag: true,
    })
  );

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Main dashboard route
  app.get("/", (req, res) => {
    const widgets = widgetRegistry.getActiveWidgets();
    const layout = config.layout || {
      columns: 3,
      rows: 2,
    };
    res.render("dashboard", {
      title: config.title || "SOC Dashboard",
      widgets,
      layout,
    });
  });

  // API endpoint to get widget data
  app.get("/api/widgets", (req, res) => {
    const widgets = widgetRegistry.getActiveWidgets();
    res.json(widgets);
  });

  // API endpoint to get specific widget data
  app.get("/api/widgets/:id", (req, res) => {
    const widget = widgetRegistry.getWidget(req.params.id);
    if (!widget) {
      return res.status(404).json({ error: "Widget not found" });
    }
    res.json(widget);
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Error handler
  app.use((err, req, res, _next) => {
    console.error("Server error:", err.message);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };
