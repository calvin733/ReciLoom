import express, { Router } from "express";
import { prisma } from "../db.ts";
import { HttpError } from "../errors.ts";
import { requireUser } from "../requireUser.ts";

export const photosRouter = Router();

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

photosRouter.post(
  "/",
  (req, _res, next) => {
    requireUser(req);
    next();
  },
  express.raw({ type: allowedTypes, limit: "2mb" }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new HttpError(400, "Choose a JPG, PNG, or WebP photo.");
    }
    const photo = await prisma.photo.create({
      data: {
        mimeType: req.get("content-type") ?? "image/jpeg",
        data: new Uint8Array(req.body),
      },
      select: { id: true },
    });
    res.status(201).json({ url: `/api/photos/${photo.id}` });
  },
);

photosRouter.get("/:id", async (req, res) => {
  const photo = await prisma.photo.findUnique({ where: { id: req.params.id } });
  if (!photo) throw new HttpError(404, "Photo not found.");

  res.set("Content-Type", photo.mimeType);
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(Buffer.from(photo.data));
});

// Hapus foto kalau tidak ada lagi resep yang memakainya
export async function deleteUnusedPhoto(photoUrl: string | null) {
  if (!photoUrl) return;
  const stillUsed = await prisma.recipe.count({ where: { photoUrl } });
  if (stillUsed > 0) return;
  await prisma.photo.deleteMany({ where: { id: photoUrl.replace("/api/photos/", "") } });
}
