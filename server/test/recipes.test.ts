import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import app from "../src/app.ts";
import { prisma } from "../src/db.ts";
import { createGuest, recipeBody, registerUser, resetDatabase } from "./helpers.ts";

beforeEach(resetDatabase);

test("guest melihat resep published, tetapi tidak bisa membuat resep", async () => {
  const maya = await registerUser("maya");
  await maya.post("/api/recipes").send(recipeBody()).expect(201);

  const list = await request(app).get("/api/recipes").expect(200);
  expect(list.body).toHaveLength(1);
  const guest = await createGuest();
  await guest.post("/api/recipes").send(recipeBody()).expect(401);
});

test("draft hanya terlihat oleh pemiliknya", async () => {
  const maya = await registerUser("maya");
  const dina = await registerUser("dina");
  const draft = await maya.post("/api/recipes").send(recipeBody({ status: "DRAFT" }));

  await maya.get(`/api/recipes/${draft.body.id}`).expect(200);
  await dina.get(`/api/recipes/${draft.body.id}`).expect(404);
  expect((await dina.get("/api/recipes")).body).toHaveLength(0);
  expect((await maya.get("/api/recipes/mine")).body).toHaveLength(1);
});

test("publish menampilkan semua error sekaligus, draft cukup judul", async () => {
  const maya = await registerUser("maya");
  const empty = { title: "", ingredients: [], steps: [] };

  const res = await maya.post("/api/recipes").send(recipeBody(empty)).expect(400);
  expect(res.body.fields).toEqual({
    title: "Recipe title is required.",
    ingredients: "Add at least one ingredient.",
    steps: "Add at least one step.",
  });

  await maya
    .post("/api/recipes")
    .send(recipeBody({ ...empty, title: "Ide", status: "DRAFT" }))
    .expect(201);
});

test("variasi hanya dari resep original milik orang lain", async () => {
  const maya = await registerUser("maya");
  const dina = await registerUser("dina");
  const rina = await registerUser("rina");
  const original = await maya.post("/api/recipes").send(recipeBody());
  const originalId = original.body.id;

  await maya.post("/api/recipes").send(recipeBody({ originalId })).expect(400);

  const variation = await dina
    .post("/api/recipes")
    .send(recipeBody({ title: "Basque", originalId }))
    .expect(201);
  await rina
    .post("/api/recipes")
    .send(recipeBody({ originalId: variation.body.id }))
    .expect(400);

  const detail = await request(app).get(`/api/recipes/${originalId}`);
  expect(detail.body.variations).toHaveLength(1);
});

test("edit menulis ulang bahan dan langkah, dan hanya untuk pemilik", async () => {
  const maya = await registerUser("maya");
  const dina = await registerUser("dina");
  const { body } = await maya.post("/api/recipes").send(recipeBody());
  const url = `/api/recipes/${body.id}`;
  const changed = recipeBody({ ingredients: [{ name: "Gula", amount: "60 g" }] });

  await dina.put(url).send(changed).expect(404);
  await maya.put(url).send(recipeBody({ status: "DRAFT" })).expect(400);
  await maya.put(url).send(changed).expect(200);

  const detail = await maya.get(url);
  expect(detail.body.ingredients).toEqual([{ name: "Gula", amount: "60 g" }]);
});

test("variasi tetap variasi setelah original dihapus", async () => {
  const maya = await registerUser("maya");
  const dina = await registerUser("dina");
  const rina = await registerUser("rina");
  const original = await maya.post("/api/recipes").send(recipeBody());
  const variation = await dina
    .post("/api/recipes")
    .send(recipeBody({ originalId: original.body.id }));

  await dina.delete(`/api/recipes/${original.body.id}`).expect(404);
  await maya.delete(`/api/recipes/${original.body.id}`).expect(204);

  const detail = await request(app).get(`/api/recipes/${variation.body.id}`).expect(200);
  expect(detail.body.isVariation).toBe(true);
  expect(detail.body.original).toBeNull();

  // Tetap tidak bisa divariasikan lagi
  await rina
    .post("/api/recipes")
    .send(recipeBody({ originalId: variation.body.id }))
    .expect(400);
});

test("foto dipakai bersama variasi, dan terhapus setelah tidak dipakai", async () => {
  const maya = await registerUser("maya");
  const dina = await registerUser("dina");
  const upload = await maya
    .post("/api/photos")
    .set("Content-Type", "image/png")
    .send(Buffer.from("isi foto"))
    .expect(201);
  const photoUrl = upload.body.url;
  await request(app).get(photoUrl).expect(200).expect("Content-Type", "image/png");

  const original = await maya.post("/api/recipes").send(recipeBody({ photoUrl }));
  const variation = await dina
    .post("/api/recipes")
    .send(recipeBody({ photoUrl, originalId: original.body.id }));

  await maya.delete(`/api/recipes/${original.body.id}`);
  expect(await prisma.photo.count()).toBe(1);
  await dina.delete(`/api/recipes/${variation.body.id}`);
  expect(await prisma.photo.count()).toBe(0);
});

test("upload menolak guest dan file yang bukan foto", async () => {
  const guest = await createGuest();
  await guest
    .post("/api/photos")
    .set("Content-Type", "image/png")
    .send(Buffer.from("x"))
    .expect(401);

  const maya = await registerUser("maya");
  await maya
    .post("/api/photos")
    .set("Content-Type", "text/html")
    .send("<script></script>")
    .expect(400);
});
