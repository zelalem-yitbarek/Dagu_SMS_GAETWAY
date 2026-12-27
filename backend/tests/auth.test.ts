import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { UserModel } from "../src/modules/users/user.model.js";

const app = createApp();

const newUser = {
  firstName: "Abebe",
  lastName: "Kebede",
  userName: "abebe.k",
  email: "  Abebe@Example.com ",
  phoneNumber: "0911223344",
  password: "secret123",
  confirmPassword: "secret123",
};

const register = (overrides: Partial<typeof newUser> = {}) =>
  request(app).post("/api/v1/auth/register").send({ ...newUser, ...overrides });

const login = (email: string, password: string) =>
  request(app).post("/api/v1/auth/login").send({ email, password });

describe("POST /api/v1/auth/register", () => {
  it("creates a normal active user with a bcrypt-hashed password", async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.message).toBe("Account created successfully");
    expect(res.body.data).toMatchObject({
      userName: "abebe.k",
      email: "abebe@example.com",
      phoneNumber: "+251911223344",
      role: "user",
      status: "active",
    });
    expect(res.body.data.password).toBeUndefined();
    expect(res.body.data.confirmPassword).toBeUndefined();

    const stored = await UserModel.findOne({ email: "abebe@example.com" }).select("+password");
    expect(stored!.password).toMatch(/^\$2[aby]\$12\$/);
    expect(stored!.password).not.toContain("secret123");
  });

  it("ignores role and status in the body, so nobody can register as admin", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ ...newUser, role: "admin", status: "blocked" });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ role: "user", status: "active" });
  });

  it("validates the body", async () => {
    const res = await register({
      email: "not-an-email",
      phoneNumber: "12345",
      password: "short",
      confirmPassword: "different",
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation failed");
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        "Email must be a valid email address",
        expect.stringContaining("Phone Number must be a valid Ethiopian number"),
        "Password must be at least 8 characters",
      ]),
    );

    const mismatch = await register({ confirmPassword: "secret124" });
    expect(mismatch.status).toBe(400);
    expect(mismatch.body.errors).toContain("Passwords do not match");
  });

  it("rejects a taken email, phone number (any format) or user name (any case)", async () => {
    await register();
    expect((await register({ userName: "other", phoneNumber: "0911000000" })).body.message).toBe(
      "An account with this email already exists",
    );
    expect(
      (await register({ email: "x@example.com", userName: "other", phoneNumber: "+251911223344" })).body.message,
    ).toBe("An account with this phone number already exists");
    const name = await register({ email: "x@example.com", phoneNumber: "0911000000", userName: "ABEBE.K" });
    expect(name.status).toBe(409);
    expect(name.body.message).toContain("is already taken");
  });
});

describe("POST /api/v1/auth/login", () => {
  it("returns a JWT and the user (without password) for correct credentials", async () => {
    const created = await register();
    const res = await login("ABEBE@example.com", "secret123");
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Logged in successfully");
    expect(res.body.data.user.password).toBeUndefined();

    const payload = jwt.verify(res.body.data.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(payload.sub).toBe(created.body.data._id);
    expect(payload.role).toBe("user");
    expect(payload.exp! - payload.iat!).toBe(24 * 60 * 60);
  });

  it("gives the same 401 for a wrong password and an unknown email", async () => {
    await register();
    const wrong = await login("abebe@example.com", "wrong-password1");
    const unknown = await login("nobody@example.com", "secret123");
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe("Invalid email or password");
    expect(unknown.body.message).toBe("Invalid email or password");
  });

  it("refuses blocked accounts and empty bodies", async () => {
    await register();
    await UserModel.updateOne({ email: "abebe@example.com" }, { status: "blocked" });
    const blocked = await login("abebe@example.com", "secret123");
    expect(blocked.status).toBe(403);
    expect(blocked.body.message).toContain("blocked");

    expect((await request(app).post("/api/v1/auth/login").send({})).status).toBe(400);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("returns the logged-in user for a valid token", async () => {
    await register();
    const { token } = (await login("abebe@example.com", "secret123")).body.data;
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe("abebe@example.com");
    expect(res.body.data.password).toBeUndefined();
  });

  it("rejects missing, forged and expired tokens, and users blocked after login", async () => {
    const created = await register();
    expect((await request(app).get("/api/v1/auth/me")).status).toBe(401);

    const forged = jwt.sign({ sub: created.body.data._id, role: "admin" }, "not-the-secret");
    expect((await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${forged}`)).status).toBe(401);

    const expired = jwt.sign({ sub: created.body.data._id, role: "user" }, process.env.JWT_SECRET!, { expiresIn: -10 });
    const exp = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${expired}`);
    expect(exp.status).toBe(401);
    expect(exp.body.message).toContain("expired");

    const { token } = (await login("abebe@example.com", "secret123")).body.data;
    await UserModel.updateOne({ _id: created.body.data._id }, { status: "blocked" });
    expect((await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`)).status).toBe(403);
  });
});
