"use strict";

/**
 * Default configuration for SOC Dashboard
 * This file provides the base configuration that can be extended or overridden
 */
module.exports = {
  // Dashboard display settings
  title: "SOC Dashboard",
  description: "Security Operations Center Wall Display",

  // Layout configuration for the wall panel
  layout: {
    columns: 3,
    rows: 2,
  },

  // Refresh intervals (in milliseconds)
  refresh: {
    widgets: 30000, // Default widget refresh
    dashboard: 60000, // Full dashboard refresh
  },

  // Security settings
  security: {
    // Rate limiting settings
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
    },
  },

  // Widget defaults
  widgets: {
    defaultRefreshInterval: 30000,
    animationsEnabled: true,
  },
};
