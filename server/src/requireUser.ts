import type { Request } from "express";
import { HttpError } from "./errors.ts";

export function requireUser(req: Request) {
  const userId = req.session.userId;
  if (!userId) throw new HttpError(401, "Please log in first.");
  return userId;
}
