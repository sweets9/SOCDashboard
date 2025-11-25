"use strict";

const request = require("supertest");
const { createApp } = require("../src/server");

describe("SOC Dashboard Server", () => {
  let app;

  beforeAll(() => {
    app = createApp({ title: "Test Dashboard" });
  });

  describe("Security Headers", () => {
    test("should set security headers with Helmet", async () => {
      const response = await request(app).get("/health");

      expect(response.headers["x-content-type-options"]).toBe("nosniff");
      expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
      expect(response.headers["content-security-policy"]).toBeDefined();
    });

    test("should not expose x-powered-by header", async () => {
      const response = await request(app).get("/health");

      expect(response.headers["x-powered-by"]).toBeUndefined();
    });
  });

  describe("Health Check Endpoint", () => {
    test("GET /health should return 200 with status ok", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("ok");
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe("Dashboard Route", () => {
    test("GET / should return 200 and render dashboard", async () => {
      const response = await request(app).get("/");

      expect(response.status).toBe(200);
      expect(response.text).toContain("Test Dashboard");
    });
  });

  describe("Widget API", () => {
    test("GET /api/widgets should return list of widgets", async () => {
      const response = await request(app).get("/api/widgets");

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    test("GET /api/widgets/:id should return specific widget", async () => {
      const response = await request(app).get("/api/widgets/clock");

      expect(response.status).toBe(200);
      expect(response.body.id).toBe("clock");
      expect(response.body.name).toBe("Clock");
    });

    test("GET /api/widgets/:id should return 404 for non-existent widget", async () => {
      const response = await request(app).get("/api/widgets/non-existent");

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("Widget not found");
    });
  });

  describe("404 Handler", () => {
    test("should return 404 for unknown routes", async () => {
      const response = await request(app).get("/unknown-route");

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("Not found");
    });
  });
});
