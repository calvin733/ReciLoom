-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "isVariation" BOOLEAN NOT NULL DEFAULT false;

-- Tandai variasi yang sudah ada sebelum kolom ini dibuat
UPDATE "Recipe" SET "isVariation" = true WHERE "originalId" IS NOT NULL;
