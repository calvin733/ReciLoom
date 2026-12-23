import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const name = issue.path.join(".");
      fields[name] ??= issue.message;
    }
    res.status(400).json({ error: "Please check your input.", fields });
    return;
  }

  // HttpError buatan kita, atau error dari Express (misalnya JSON rusak)
  if (typeof error.status === "number" && error.status < 500) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
