import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import app from "../src/app.ts";
import { prisma } from "../src/db.ts";
import { createGuest, registerUser, resetDatabase } from "./helpers.ts";

beforeEach(resetDatabase);

test("request yang mengubah data ditolak tanpa CSRF token", async () => {
  await request(app)
    .post("/api/auth/login")
    .send({ email: "maya@example.com", password: "password123" })
    .expect(403);
});

test("login gagal yang ke-11 diblokir", async () => {
  const guest = await createGuest();
  const body = { email: "target@example.com", password: "salah" };
  for (let attempt = 1; attempt <= 10; attempt++) {
    await guest.post("/api/auth/login").send(body).expect(401);
  }
  await guest.post("/api/auth/login").send(body).expect(429);
});

test("session tersimpan di database", async () => {
  await prisma.session.deleteMany();
  await registerUser("maya");
  expect(await prisma.session.count()).toBe(1);
});
