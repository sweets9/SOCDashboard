"use strict";

// Get a fresh instance for testing
jest.resetModules();
const widgetRegistry = require("../src/widgetRegistry");

describe("Widget Registry", () => {
  beforeEach(() => {
    // Reset to default state before each test
    widgetRegistry.reset();
  });

  describe("Default Widgets", () => {
    test("should have default widgets initialized", () => {
      const widgets = widgetRegistry.getAllWidgets();

      expect(widgets.length).toBeGreaterThan(0);
      expect(widgetRegistry.getWidget("clock")).toBeDefined();
      expect(widgetRegistry.getWidget("system-status")).toBeDefined();
      expect(widgetRegistry.getWidget("alert-summary")).toBeDefined();
    });

    test("default widgets should be active", () => {
      const activeWidgets = widgetRegistry.getActiveWidgets();

      expect(activeWidgets.length).toBe(widgetRegistry.getAllWidgets().length);
    });
  });

  describe("Widget Registration", () => {
    test("should register a new widget", () => {
      widgetRegistry.register({
        id: "test-widget",
        name: "Test Widget",
        type: "custom",
        config: { foo: "bar" },
      });

      const widget = widgetRegistry.getWidget("test-widget");

      expect(widget).toBeDefined();
      expect(widget.name).toBe("Test Widget");
      expect(widget.type).toBe("custom");
      expect(widget.config.foo).toBe("bar");
      expect(widget.active).toBe(true);
    });

    test("should throw error for widget without id", () => {
      expect(() => {
        widgetRegistry.register({
          name: "No ID Widget",
          type: "test",
        });
      }).toThrow("Widget id is required");
    });

    test("should throw error for widget without name", () => {
      expect(() => {
        widgetRegistry.register({
          id: "no-name",
          type: "test",
        });
      }).toThrow("Widget name is required");
    });

    test("should throw error for widget without type", () => {
      expect(() => {
        widgetRegistry.register({
          id: "no-type",
          name: "No Type Widget",
        });
      }).toThrow("Widget type is required");
    });

    test("should set default values for optional properties", () => {
      widgetRegistry.register({
        id: "minimal-widget",
        name: "Minimal Widget",
        type: "test",
      });

      const widget = widgetRegistry.getWidget("minimal-widget");

      expect(widget.active).toBe(true);
      expect(widget.refreshInterval).toBe(30000);
      expect(widget.config).toEqual({});
      expect(widget.registeredAt).toBeDefined();
    });
  });

  describe("Widget Updates", () => {
    test("should update widget configuration", () => {
      const updated = widgetRegistry.updateWidget("clock", {
        name: "Updated Clock",
        config: { format: "12h" },
      });

      expect(updated.name).toBe("Updated Clock");
      expect(updated.config.format).toBe("12h");
      expect(updated.id).toBe("clock"); // ID should not change
      expect(updated.updatedAt).toBeDefined();
    });

    test("should return null when updating non-existent widget", () => {
      const result = widgetRegistry.updateWidget("non-existent", {
        name: "Updated",
      });

      expect(result).toBeNull();
    });

    test("should activate a widget", () => {
      widgetRegistry.updateWidget("clock", { active: false });
      expect(widgetRegistry.getWidget("clock").active).toBe(false);

      const result = widgetRegistry.activateWidget("clock");

      expect(result).toBe(true);
      expect(widgetRegistry.getWidget("clock").active).toBe(true);
    });

    test("should deactivate a widget", () => {
      const result = widgetRegistry.deactivateWidget("clock");

      expect(result).toBe(true);
      expect(widgetRegistry.getWidget("clock").active).toBe(false);
    });
  });

  describe("Widget Filtering", () => {
    test("should filter widgets by type", () => {
      const statusWidgets = widgetRegistry.getWidgetsByType("status");

      expect(statusWidgets.length).toBeGreaterThan(0);
      statusWidgets.forEach((widget) => {
        expect(widget.type).toBe("status");
      });
    });

    test("should return only active widgets", () => {
      widgetRegistry.deactivateWidget("clock");

      const activeWidgets = widgetRegistry.getActiveWidgets();
      const allWidgets = widgetRegistry.getAllWidgets();

      expect(activeWidgets.length).toBe(allWidgets.length - 1);
      expect(activeWidgets.find((w) => w.id === "clock")).toBeUndefined();
    });
  });

  describe("Widget Unregistration", () => {
    test("should unregister a widget", () => {
      const result = widgetRegistry.unregister("clock");

      expect(result).toBe(true);
      expect(widgetRegistry.getWidget("clock")).toBeNull();
    });

    test("should return false when unregistering non-existent widget", () => {
      const result = widgetRegistry.unregister("non-existent");

      expect(result).toBe(false);
    });
  });

  describe("Reset Functionality", () => {
    test("should reset registry to default state", () => {
      widgetRegistry.register({
        id: "custom-widget",
        name: "Custom",
        type: "custom",
      });
      widgetRegistry.unregister("clock");

      widgetRegistry.reset();

      expect(widgetRegistry.getWidget("custom-widget")).toBeNull();
      expect(widgetRegistry.getWidget("clock")).toBeDefined();
    });
  });
});
