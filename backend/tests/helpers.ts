import request from "supertest";
import type { Express } from "express";
import { signToken } from "../src/modules/users/user.service.js";

/** The admin that tests/setup.ts creates before every test */
export const TEST_ADMIN_ID = "64b000000000000000000001";

export const adminToken = () => signToken({ _id: TEST_ADMIN_ID, role: "admin" });

/** Requests that change data must come from an admin: these send the test admin's token */
export function asAdmin(app: Express) {
  const auth = () => `Bearer ${adminToken()}`;
  return {
    post: (url: string) => request(app).post(url).set("Authorization", auth()),
    patch: (url: string) => request(app).patch(url).set("Authorization", auth()),
    put: (url: string) => request(app).put(url).set("Authorization", auth()),
    delete: (url: string) => request(app).delete(url).set("Authorization", auth()),
  };
}
