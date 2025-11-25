"use strict";

/**
 * Widget Registry - Manages dashboard widgets
 * Provides an extensible system for registering and managing display widgets
 */
class WidgetRegistry {
  constructor() {
    this.widgets = new Map();
    this.initializeDefaultWidgets();
  }

  /**
   * Initialize default widgets for the SOC Dashboard
   */
  initializeDefaultWidgets() {
    // Clock widget - displays current time
    this.register({
      id: "clock",
      name: "Clock",
      type: "time",
      active: true,
      refreshInterval: 1000,
      config: {
        format: "24h",
        showDate: true,
        timezone: "local",
      },
    });

    // System Status widget
    this.register({
      id: "system-status",
      name: "System Status",
      type: "status",
      active: true,
      refreshInterval: 30000,
      config: {
        systems: [
          { name: "Network", status: "operational" },
          { name: "Firewall", status: "operational" },
          { name: "SIEM", status: "operational" },
          { name: "Endpoints", status: "operational" },
        ],
      },
    });

    // Alert Summary widget
    this.register({
      id: "alert-summary",
      name: "Alert Summary",
      type: "alerts",
      active: true,
      refreshInterval: 15000,
      config: {
        levels: {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
        },
      },
    });

    // Threat Intelligence widget
    this.register({
      id: "threat-intel",
      name: "Threat Intelligence",
      type: "feed",
      active: true,
      refreshInterval: 60000,
      config: {
        sources: [],
        lastUpdate: null,
      },
    });

    // Network Traffic widget
    this.register({
      id: "network-traffic",
      name: "Network Traffic",
      type: "metrics",
      active: true,
      refreshInterval: 5000,
      config: {
        inbound: 0,
        outbound: 0,
        unit: "Mbps",
      },
    });

    // Incident Timeline widget
    this.register({
      id: "incident-timeline",
      name: "Incident Timeline",
      type: "timeline",
      active: true,
      refreshInterval: 30000,
      config: {
        events: [],
        maxEvents: 10,
      },
    });
  }

  /**
   * Register a new widget
   * @param {Object} widget - Widget configuration
   * @param {string} widget.id - Unique widget identifier
   * @param {string} widget.name - Display name
   * @param {string} widget.type - Widget type
   * @param {boolean} widget.active - Whether widget is active
   * @param {number} widget.refreshInterval - Refresh interval in ms
   * @param {Object} widget.config - Widget-specific configuration
   */
  register(widget) {
    if (!widget.id || typeof widget.id !== "string") {
      throw new Error("Widget id is required and must be a string");
    }
    if (!widget.name || typeof widget.name !== "string") {
      throw new Error("Widget name is required and must be a string");
    }
    if (!widget.type || typeof widget.type !== "string") {
      throw new Error("Widget type is required and must be a string");
    }

    this.widgets.set(widget.id, {
      ...widget,
      active: widget.active !== false,
      refreshInterval: widget.refreshInterval || 30000,
      config: widget.config || {},
      registeredAt: new Date().toISOString(),
    });
  }

  /**
   * Get a widget by ID
   * @param {string} id - Widget ID
   * @returns {Object|null} Widget configuration or null if not found
   */
  getWidget(id) {
    return this.widgets.get(id) || null;
  }

  /**
   * Get all registered widgets
   * @returns {Array} Array of all widgets
   */
  getAllWidgets() {
    return Array.from(this.widgets.values());
  }

  /**
   * Get only active widgets
   * @returns {Array} Array of active widgets
   */
  getActiveWidgets() {
    return this.getAllWidgets().filter((widget) => widget.active);
  }

  /**
   * Update a widget's configuration
   * @param {string} id - Widget ID
   * @param {Object} updates - Updates to apply
   * @returns {Object|null} Updated widget or null if not found
   */
  updateWidget(id, updates) {
    const widget = this.widgets.get(id);
    if (!widget) {
      return null;
    }

    const updatedWidget = {
      ...widget,
      ...updates,
      id: widget.id, // Prevent ID from being changed
      updatedAt: new Date().toISOString(),
    };

    this.widgets.set(id, updatedWidget);
    return updatedWidget;
  }

  /**
   * Activate a widget
   * @param {string} id - Widget ID
   * @returns {boolean} Success status
   */
  activateWidget(id) {
    const result = this.updateWidget(id, { active: true });
    return result !== null;
  }

  /**
   * Deactivate a widget
   * @param {string} id - Widget ID
   * @returns {boolean} Success status
   */
  deactivateWidget(id) {
    const result = this.updateWidget(id, { active: false });
    return result !== null;
  }

  /**
   * Unregister a widget
   * @param {string} id - Widget ID
   * @returns {boolean} True if widget was removed, false if not found
   */
  unregister(id) {
    return this.widgets.delete(id);
  }

  /**
   * Get widgets by type
   * @param {string} type - Widget type to filter by
   * @returns {Array} Array of widgets matching the type
   */
  getWidgetsByType(type) {
    return this.getAllWidgets().filter((widget) => widget.type === type);
  }

  /**
   * Clear all widgets and reinitialize defaults
   */
  reset() {
    this.widgets.clear();
    this.initializeDefaultWidgets();
  }
}

// Export singleton instance
module.exports = new WidgetRegistry();
