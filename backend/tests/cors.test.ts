import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("CORS", () => {
  it.each(["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://localhost"])(
    "allows the local frontend at %s",
    async (origin) => {
      const res = await request(app).get("/").set("Origin", origin);

      expect(res.headers["access-control-allow-origin"]).toBe(origin);
      expect(res.headers["access-control-allow-credentials"]).toBe("true");
    },
  );

  it.each(["https://evil.example", "http://localhost.evil.example", "https://localhost:3000"])(
    "does not allow %s",
    async (origin) => {
      const res = await request(app).get("/").set("Origin", origin);

      expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    },
  );

  it("answers preflight requests from a local frontend", async () => {
    const res = await request(app)
      .options("/api/v1/regions")
      .set("Origin", "http://localhost:3001")
      .set("Access-Control-Request-Method", "PATCH");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3001");
  });
});
