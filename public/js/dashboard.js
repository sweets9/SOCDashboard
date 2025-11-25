"use strict";

/**
 * SOC Dashboard Client-Side Controller
 * Manages widget updates and real-time display functionality
 */
(function () {
  // Dashboard state
  const state = {
    widgets: new Map(),
    connected: true,
    lastUpdate: null,
  };

  /**
   * Initialize the dashboard
   */
  function init() {
    updateHeaderClock();
    setInterval(updateHeaderClock, 1000);

    initializeWidgets();
    updateLastUpdateTime();

    // Set up periodic widget refresh
    setInterval(refreshWidgets, 30000);
  }

  /**
   * Update the header clock
   */
  function updateHeaderClock() {
    const clockElement = document.getElementById("current-time");
    if (clockElement) {
      const now = new Date();
      clockElement.textContent = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }

    // Also update time widgets
    updateTimeWidgets();
  }

  /**
   * Update all time-type widgets
   */
  function updateTimeWidgets() {
    const timeWidgets = document.querySelectorAll(".widget-time");
    timeWidgets.forEach((widget) => {
      const timeValue = widget.querySelector(".time-value");
      const dateValue = widget.querySelector(".date-value");
      const now = new Date();

      if (timeValue) {
        timeValue.textContent = now.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
      }

      if (dateValue) {
        dateValue.textContent = now.toLocaleDateString("en-GB", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      }
    });
  }

  /**
   * Initialize widgets from the DOM
   */
  function initializeWidgets() {
    const widgetElements = document.querySelectorAll("[data-widget-id]");
    widgetElements.forEach((element) => {
      const id = element.dataset.widgetId;
      const refreshInterval = parseInt(element.dataset.refresh, 10) || 30000;

      state.widgets.set(id, {
        element,
        refreshInterval,
        lastRefresh: Date.now(),
      });
    });
  }

  /**
   * Refresh widget data from the server
   */
  async function refreshWidgets() {
    try {
      const response = await fetch("/api/widgets");
      if (!response.ok) {
        throw new Error("Failed to fetch widgets");
      }

      const widgets = await response.json();
      updateConnectionStatus(true);
      updateLastUpdateTime();

      // Process widget updates
      widgets.forEach((widget) => {
        const widgetState = state.widgets.get(widget.id);
        if (widgetState) {
          updateWidgetDisplay(widgetState.element, widget);
        }
      });
    } catch (error) {
      console.error("Error refreshing widgets:", error);
      updateConnectionStatus(false);
    }
  }

  /**
   * Update widget display with new data
   * @param {HTMLElement} element - Widget DOM element
   * @param {Object} data - Widget data from server
   */
  function updateWidgetDisplay(element, data) {
    const statusIndicator = element.querySelector(".widget-status");
    if (statusIndicator) {
      statusIndicator.dataset.status = "active";
    }

    // Widget-specific updates can be added here
    switch (data.type) {
      case "alerts":
        updateAlertsWidget(element, data);
        break;
      case "status":
        updateStatusWidget(element, data);
        break;
      case "metrics":
        updateMetricsWidget(element, data);
        break;
      default:
        break;
    }
  }

  /**
   * Update alerts widget
   */
  function updateAlertsWidget(element, data) {
    if (!data.config || !data.config.levels) return;

    const levels = data.config.levels;
    Object.entries(levels).forEach(([level, count]) => {
      const countElement = element.querySelector(
        `[data-level="${level}"] .alert-count`
      );
      if (countElement) {
        countElement.textContent = count;
      }
    });
  }

  /**
   * Update status widget
   */
  function updateStatusWidget(element, data) {
    if (!data.config || !data.config.systems) return;

    const systemItems = element.querySelectorAll(".system-item");
    data.config.systems.forEach((system, index) => {
      if (systemItems[index]) {
        systemItems[index].dataset.status = system.status;
        const statusElement = systemItems[index].querySelector(".system-status");
        if (statusElement) {
          statusElement.className = `system-status ${system.status}`;
        }
      }
    });
  }

  /**
   * Update metrics widget
   */
  function updateMetricsWidget(element, data) {
    if (!data.config) return;

    const inboundElement = element.querySelector(".metric.inbound .metric-value");
    const outboundElement = element.querySelector(".metric.outbound .metric-value");

    if (inboundElement && data.config.inbound !== undefined) {
      inboundElement.textContent = data.config.inbound;
    }
    if (outboundElement && data.config.outbound !== undefined) {
      outboundElement.textContent = data.config.outbound;
    }
  }

  /**
   * Update connection status indicator
   */
  function updateConnectionStatus(connected) {
    state.connected = connected;
    const indicator = document.querySelector(".status-indicator");
    if (indicator) {
      indicator.dataset.status = connected ? "connected" : "disconnected";
      indicator.textContent = connected ? "● Connected" : "● Disconnected";
    }
  }

  /**
   * Update last update timestamp
   */
  function updateLastUpdateTime() {
    state.lastUpdate = new Date();
    const element = document.getElementById("last-update-time");
    if (element) {
      element.textContent = state.lastUpdate.toLocaleTimeString("en-GB");
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
