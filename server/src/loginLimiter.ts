import { ipKeyGenerator, rateLimit } from "express-rate-limit";

// Maksimal 10 login gagal per 15 menit untuk kombinasi IP dan email
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    return `${ipKeyGenerator(req.ip ?? "")}:${email}`;
  },
  message: { error: "Too many attempts. Please try again in 15 minutes." },
});
