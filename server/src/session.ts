import connectPgSimple from "connect-pg-simple";
import session from "express-session";

declare module "express-session" {
  interface SessionData {
    userId: number;
    csrfToken: string;
  }
}

const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error("SESSION_SECRET belum diisi di file .env");

const PgStore = connectPgSimple(session);

export const sessionMiddleware = session({
  store: new PgStore({ conString: process.env.DATABASE_URL }),
  name: "reciloom.sid",
  secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
  },
});
