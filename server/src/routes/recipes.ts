import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.ts";
import { HttpError } from "../errors.ts";
import type { Prisma } from "../generated/prisma/client.ts";
import { recipeSchema, type RecipeInput } from "../recipeSchema.ts";
import { requireUser } from "../requireUser.ts";
import { deleteUnusedPhoto } from "./photos.ts";

export const recipesRouter = Router();

// Data secukupnya untuk satu kartu resep
const cardSelect = {
  id: true,
  title: true,
  photoUrl: true,
  status: true,
  isVariation: true,
  author: { select: { id: true, name: true } },
} satisfies Prisma.RecipeSelect;

// Bahan dan langkah, selalu urut sesuai position
const contentSelect = {
  ingredients: {
    select: { name: true, amount: true },
    orderBy: { position: "asc" },
  },
  steps: {
    select: { instruction: true },
    orderBy: { position: "asc" },
  },
} satisfies Prisma.RecipeSelect;

function parseId(value: unknown) {
  const result = z.coerce.number().int().positive().max(2147483647).safeParse(value);
  if (!result.success) throw new HttpError(404, "Recipe not found.");
  return result.data;
}

recipesRouter.get("/", async (_req, res) => {
  const recipes = await prisma.recipe.findMany({
    where: { status: "PUBLISHED" },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
  });
  res.json(recipes);
});

// Semua resep milik user yang login, draft dan published
recipesRouter.get("/mine", async (req, res) => {
  const recipes = await prisma.recipe.findMany({
    where: { authorId: requireUser(req) },
    select: cardSelect,
    orderBy: { updatedAt: "desc" },
  });
  res.json(recipes);
});

recipesRouter.get("/:id", async (req, res) => {
  const recipe = await prisma.recipe.findUnique({
    where: { id: parseId(req.params.id) },
    select: {
      ...cardSelect,
      ...contentSelect,
      description: true,
      original: { select: { id: true, title: true, ...contentSelect } },
      variations: {
        where: { status: "PUBLISHED" },
        select: cardSelect,
        orderBy: { createdAt: "desc" },
      },
    },
  });

  // Draft hanya boleh dilihat pemiliknya
  const canView =
    recipe?.status === "PUBLISHED" || recipe?.author.id === req.session.userId;
  if (!recipe || !canView) throw new HttpError(404, "Recipe not found.");
  res.json(recipe);
});

// Nomor urut (position) diambil dari urutan di array
function toIngredientRows(input: RecipeInput) {
  return input.ingredients.map((item, index) => ({ ...item, position: index + 1 }));
}

function toStepRows(input: RecipeInput) {
  return input.steps.map((item, index) => ({ ...item, position: index + 1 }));
}

async function findOwnRecipe(id: number, userId: number) {
  const recipe = await prisma.recipe.findUnique({ where: { id } });
  if (!recipe || recipe.authorId !== userId) {
    throw new HttpError(404, "Recipe not found.");
  }
  return recipe;
}

// Aturan variasi: original harus published, bukan variasi, dan milik orang lain
async function checkOriginal(originalId: number, userId: number) {
  const original = await prisma.recipe.findUnique({ where: { id: originalId } });
  if (!original || original.status !== "PUBLISHED") {
    throw new HttpError(404, "Original recipe not found.");
  }
  if (original.isVariation) {
    throw new HttpError(400, "You can only make a variation of an original recipe.");
  }
  if (original.authorId === userId) {
    throw new HttpError(400, "You can't make a variation of your own recipe.");
  }
}

recipesRouter.post("/", async (req, res) => {
  const userId = requireUser(req);
  const input = recipeSchema.parse(req.body);

  const originalId = req.body.originalId == null ? null : parseId(req.body.originalId);
  if (originalId !== null) await checkOriginal(originalId, userId);

  const recipe = await prisma.recipe.create({
    data: {
      ...input,
      authorId: userId,
      isVariation: originalId !== null,
      originalId,
      ingredients: { create: toIngredientRows(input) },
      steps: { create: toStepRows(input) },
    },
    select: { id: true },
  });
  res.status(201).json(recipe);
});

recipesRouter.put("/:id", async (req, res) => {
  const userId = requireUser(req);
  const before = await findOwnRecipe(parseId(req.params.id), userId);
  const input = recipeSchema.parse(req.body);

  if (before.status === "PUBLISHED" && input.status === "DRAFT") {
    throw new HttpError(400, "A published recipe can't become a draft again.");
  }

  // Bahan dan langkah lama dihapus, lalu ditulis ulang. Transaction membuat
  // semuanya berhasil bersama atau batal bersama.
  const recipeId = before.id;
  await prisma.$transaction([
    prisma.ingredient.deleteMany({ where: { recipeId } }),
    prisma.step.deleteMany({ where: { recipeId } }),
    prisma.recipe.update({
      where: { id: recipeId },
      data: {
        ...input,
        ingredients: { create: toIngredientRows(input) },
        steps: { create: toStepRows(input) },
      },
    }),
  ]);

  if (before.photoUrl !== input.photoUrl) await deleteUnusedPhoto(before.photoUrl);
  res.json({ id: recipeId });
});

recipesRouter.delete("/:id", async (req, res) => {
  const userId = requireUser(req);
  const recipe = await findOwnRecipe(parseId(req.params.id), userId);

  await prisma.recipe.delete({ where: { id: recipe.id } });
  await deleteUnusedPhoto(recipe.photoUrl);
  res.status(204).end();
});
