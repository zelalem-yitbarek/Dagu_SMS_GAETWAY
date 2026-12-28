import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { asAdmin } from "./helpers.js";
import { BlogModel } from "../src/modules/blogs/blog.model.js";

const app = createApp();
const admin = asAdmin(app);

const validBlog = {
  title: "Sending OTPs with Dagu",
  content: "A short guide to sending one-time passwords over SMS.",
};

describe("POST /api/v1/blog", () => {
  it("creates a blog, generates the slug and applies defaults", async () => {
    const res = await admin.post("/api/v1/blog").send(validBlog);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      title: validBlog.title,
      slug: "sending-otps-with-dagu",
      content: validBlog.content,
      author: "anonymous",
      published: false,
    });
    expect(res.body.data._id).toBeDefined();
    expect(await BlogModel.countDocuments()).toBe(1);
  });

  it("trims input and ignores a client-supplied slug", async () => {
    const res = await admin
      .post("/api/v1/blog")
      .send({ ...validBlog, title: "  Sending OTPs with Dagu  ", slug: "hacked", author: "user", published: true });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      title: "Sending OTPs with Dagu",
      slug: "sending-otps-with-dagu",
      author: "user",
      published: true,
    });
  });

  it("returns 400 with every validation message when the body is invalid", async () => {
    const res = await admin.post("/api/v1/blog").send({ title: "Hi", author: "admin" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        "Title must be at least 5 characters",
        "Content is required",
        "Author must be anonymous or user",
      ]),
    );
    expect(await BlogModel.countDocuments()).toBe(0);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await admin
      .post("/api/v1/blog")
      .set("Content-Type", "application/json")
      .send("{ not json");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ success: false, message: "Request body is not valid JSON" });
  });

  it("returns 409 when a blog with the same title already exists", async () => {
    await admin.post("/api/v1/blog").send(validBlog).expect(201);

    const res = await admin.post("/api/v1/blog").send(validBlog);

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ success: false, message: "A blog with this title already exists" });
  });

  it("returns 409 when a different title produces the same slug", async () => {
    await admin.post("/api/v1/blog").send(validBlog).expect(201);

    const res = await admin
      .post("/api/v1/blog")
      .send({ ...validBlog, title: "Sending OTPs, with Dagu!" });

    expect(res.status).toBe(409);
  });
});

describe("GET /api/v1/blog", () => {
  it("returns an empty list when there are no blogs", async () => {
    const res = await request(app).get("/api/v1/blog");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: [] });
  });

  it("returns blogs newest first", async () => {
    await BlogModel.create({ title: "Older post", slug: "older-post", content: "Older content here.", createdAt: new Date("2026-01-01") });
    await BlogModel.create({ title: "Newer post", slug: "newer-post", content: "Newer content here.", createdAt: new Date("2026-06-01") });

    const res = await request(app).get("/api/v1/blog");

    expect(res.status).toBe(200);
    expect(res.body.data.map((b: { slug: string }) => b.slug)).toEqual(["newer-post", "older-post"]);
  });
});

describe("GET /api/v1/blog/:id", () => {
  it("returns the blog", async () => {
    const created = await BlogModel.create({ ...validBlog, slug: "sending-otps-with-dagu" });

    const res = await request(app).get(`/api/v1/blog/${created.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ _id: created.id, title: validBlog.title });
  });

  it("returns 400 for an invalid id", async () => {
    const res = await request(app).get("/api/v1/blog/not-an-id");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ success: false, message: "Invalid blog id" });
  });

  it("returns 404 when the blog does not exist", async () => {
    const res = await request(app).get(`/api/v1/blog/${new mongoose.Types.ObjectId().toString()}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, message: "Blog not found" });
  });
});

describe("unknown routes", () => {
  it("returns a JSON 404", async () => {
    const res = await request(app).get("/api/v1/nope");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
