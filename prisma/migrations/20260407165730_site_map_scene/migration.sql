-- AlterTable
ALTER TABLE "public"."Site" ADD COLUMN     "siteMapScene" JSONB,
ADD COLUMN     "siteMapSceneVersion" INTEGER NOT NULL DEFAULT 1;
