import argon2 from "argon2";
import { Router, type Request } from "express";
import { z } from "zod";
import { prisma } from "../db.ts";
import { HttpError } from "../errors.ts";
import { loginLimiter } from "../loginLimiter.ts";

export const authRouter = Router();

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email."));

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(50, "Name is too long."),
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password is too long."),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required.").max(100, "Password is too long."),
});

// Buat session baru lalu catat siapa yang login
function startSession(req: Request, userId: number) {
  return new Promise<void>((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.userId = userId;
      req.session.save((saveError) => (saveError ? reject(saveError) : resolve()));
    });
  });
}

authRouter.post("/register", async (req, res) => {
  const input = registerSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    res.status(409).json({
      error: "This email is already registered.",
      fields: { email: "This email is already registered." },
    });
    return;
  }

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await argon2.hash(input.password),
    },
  });
  await startSession(req, user.id);
  res.status(201).json({ id: user.id, name: user.name });
});

authRouter.post("/login", loginLimiter, async (req, res) => {
  const input = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordOk = user && (await argon2.verify(user.passwordHash, input.password));
  if (!passwordOk) throw new HttpError(401, "Email or password is incorrect.");

  await startSession(req, user.id);
  res.json({ id: user.id, name: user.name });
});

authRouter.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("reciloom.sid");
    res.status(204).end();
  });
});

authRouter.get("/me", async (req, res) => {
  const userId = req.session.userId;
  const user = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true },
      })
    : null;
  res.json(user);
});
