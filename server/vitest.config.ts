import "dotenv/config";
import { defineConfig } from "vitest/config";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) throw new Error("TEST_DATABASE_URL belum diisi di file .env");

// Test mengosongkan database, jadi database aslimu tidak boleh dipakai
const getDatabaseName = (url = "") => url.split("?")[0].split("/").pop();
if (getDatabaseName(testDatabaseUrl) === getDatabaseName(process.env.DATABASE_URL)) {
  throw new Error("Nama database di TEST_DATABASE_URL harus berbeda dari DATABASE_URL");
}

process.env.DATABASE_URL = testDatabaseUrl;

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    globalSetup: "test/globalSetup.ts",
    fileParallelism: false,
    env: { DATABASE_URL: testDatabaseUrl },
  },
});
