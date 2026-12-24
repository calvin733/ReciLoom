import { randomBytes } from "node:crypto";
import type { RequestHandler } from "express";
import { HttpError } from "./errors.ts";

export const sendCsrfToken: RequestHandler = (req, res) => {
  req.session.csrfToken ??= randomBytes(32).toString("hex");
  res.json({ token: req.session.csrfToken });
};

export const checkCsrfToken: RequestHandler = (req, _res, next) => {
  if (req.method === "GET" || req.method === "HEAD") return next();

  const expected = req.session.csrfToken;
  if (!expected || req.get("X-CSRF-Token") !== expected) {
    throw new HttpError(403, "Your session has expired. Please try again.");
  }
  next();
};
