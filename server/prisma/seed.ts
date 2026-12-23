import { readFile } from "node:fs/promises";
import argon2 from "argon2";
import { prisma } from "../src/db.ts";
import { basqueCheesecake, boluPandan, japaneseCheesecake } from "./sampleRecipes.ts";

// Ubah satu resep contoh menjadi bentuk yang diminta Prisma
function toRecipeData(sample: typeof japaneseCheesecake) {
  return {
    title: sample.title,
    description: sample.description,
    status: "PUBLISHED" as const,
    ingredients: {
      create: sample.ingredients.map((item, index) => ({ ...item, position: index + 1 })),
    },
    steps: {
      create: sample.steps.map((instruction, index) => ({ instruction, position: index + 1 })),
    },
  };
}

const sudahAda = await prisma.user.findUnique({
  where: { email: "maya@example.com" },
});

if (sudahAda) {
  console.log("Data contoh sudah ada, tidak ada yang diubah.");
} else {
  const passwordHash = await argon2.hash("password123");

  const maya = await prisma.user.create({
    data: { name: "Maya", email: "maya@example.com", passwordHash },
  });
  const dina = await prisma.user.create({
    data: { name: "Dina", email: "dina@example.com", passwordHash },
  });

  const original = await prisma.recipe.create({
    data: { ...toRecipeData(japaneseCheesecake), authorId: maya.id },
  });
  await prisma.recipe.create({
    data: {
      ...toRecipeData(basqueCheesecake),
      authorId: dina.id,
      isVariation: true,
      originalId: original.id,
    },
  });
  await prisma.recipe.create({
    data: { ...toRecipeData(boluPandan), authorId: maya.id },
  });

  console.log("Data contoh dibuat: 2 user dan 3 resep.");
}

// Pasang foto ke resep contoh yang belum punya foto
for (const sample of [japaneseCheesecake, basqueCheesecake, boluPandan]) {
  const recipe = await prisma.recipe.findFirst({
    where: { title: sample.title, photoUrl: null, author: { email: sample.authorEmail } },
  });
  if (!recipe) continue;

  const file = await readFile(new URL(`./photos/${sample.photo}`, import.meta.url));
  const photo = await prisma.photo.create({
    data: { mimeType: "image/jpeg", data: new Uint8Array(file) },
  });
  await prisma.recipe.update({
    where: { id: recipe.id },
    data: { photoUrl: `/api/photos/${photo.id}` },
  });
  console.log(`Foto ${sample.title} dipasang.`);
}

await prisma.$disconnect();
