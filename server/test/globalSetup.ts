import { execSync } from "node:child_process";

// Jalankan semua migration ke database test sebelum test dimulai
export default function setup() {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}
