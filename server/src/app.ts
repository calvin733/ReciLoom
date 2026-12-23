import express from "express";
import { checkCsrfToken, sendCsrfToken } from "./csrf.ts";
import { prisma } from "./db.ts";
import { errorHandler, HttpError } from "./errors.ts";
import { authRouter } from "./routes/auth.ts";
import { photosRouter } from "./routes/photos.ts";
import { recipesRouter } from "./routes/recipes.ts";
import { sessionMiddleware } from "./session.ts";

const app = express();

// Saat online, server berada di belakang proxy milik Vercel
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(express.json());
app.use(sessionMiddleware);

// Jawaban API berisi data pribadi, jadi jangan disimpan di cache
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get("/api/csrf", sendCsrfToken);
app.use(checkCsrfToken);

app.get("/api/health", async (_req, res) => {
  const users = await prisma.user.count();
  res.json({ status: "ok", users });
});

app.use("/api/auth", authRouter);
app.use("/api/photos", photosRouter);
app.use("/api/recipes", recipesRouter);

app.use("/api", () => {
  throw new HttpError(404, "Not found.");
});
app.use(errorHandler);

export default app;
