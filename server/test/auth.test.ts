import { beforeEach, expect, test } from "vitest";
import { prisma } from "../src/db.ts";
import { createGuest, registerUser, resetDatabase } from "./helpers.ts";

beforeEach(resetDatabase);

test("register langsung login, dan password disimpan sebagai hash", async () => {
  const maya = await registerUser("maya");

  const me = await maya.get("/api/auth/me").expect(200);
  expect(me.body.name).toBe("maya");

  const user = await prisma.user.findFirstOrThrow();
  expect(user.passwordHash).toMatch(/^\$argon2id\$/);
});

test("email yang sudah dipakai ditolak", async () => {
  await registerUser("maya");
  const guest = await createGuest();
  const res = await guest
    .post("/api/auth/register")
    .send({ name: "Lain", email: "MAYA@example.com", password: "password123" })
    .expect(409);
  expect(res.body.fields.email).toBe("This email is already registered.");
});

test("password salah dan email yang tidak terdaftar mendapat pesan yang sama", async () => {
  await registerUser("maya");
  const guest = await createGuest();
  for (const email of ["maya@example.com", "tidakada@example.com"]) {
    const res = await guest
      .post("/api/auth/login")
      .send({ email, password: "salah" })
      .expect(401);
    expect(res.body.error).toBe("Email or password is incorrect.");
  }
});

test("logout mengakhiri session", async () => {
  const maya = await registerUser("maya");
  await maya.post("/api/auth/logout").expect(204);
  const me = await maya.get("/api/auth/me").expect(200);
  expect(me.body).toBeNull();
});
