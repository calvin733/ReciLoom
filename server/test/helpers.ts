import request from "supertest";
import app from "../src/app.ts";
import { prisma } from "../src/db.ts";

export async function resetDatabase() {
  await prisma.recipe.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.user.deleteMany();
}

type Agent = ReturnType<typeof request.agent>;

async function useCsrfToken(agent: Agent) {
  const res = await agent.get("/api/csrf").expect(200);
  agent.set("X-CSRF-Token", res.body.token);
}

// agent menyimpan cookie, seperti browser
export async function createGuest() {
  const agent = request.agent(app);
  await useCsrfToken(agent);
  return agent;
}

export async function registerUser(name: string) {
  const agent = await createGuest();
  await agent
    .post("/api/auth/register")
    .send({ name, email: `${name}@example.com`, password: "password123" })
    .expect(201);
  await useCsrfToken(agent); // session baru, token baru
  return agent;
}

export function recipeBody(changes = {}) {
  return {
    title: "Japanese Cheesecake",
    description: "",
    photoUrl: null,
    status: "PUBLISHED",
    ingredients: [
      { name: "Cream cheese", amount: "250 g" },
      { name: "Susu", amount: "150 ml" },
    ],
    steps: [{ instruction: "Aduk rata." }],
    ...changes,
  };
}
