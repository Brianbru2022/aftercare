-- CreateTable
CREATE TABLE "public"."Trade" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "activeFlag" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trade_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trade_name_key" ON "public"."Trade"("name");
CREATE INDEX "Trade_activeFlag_idx" ON "public"."Trade"("activeFlag");

-- AddColumn
ALTER TABLE "public"."Contractor" ADD COLUMN "tradeId" TEXT;

-- Backfill trades from existing contractor rows
INSERT INTO "public"."Trade" ("id", "name", "activeFlag", "createdAt", "updatedAt")
SELECT ('trade_' || substr(md5(random()::text || clock_timestamp()::text || c."trade"), 1, 21)), c."trade", true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (
  SELECT DISTINCT "trade"
  FROM "public"."Contractor"
  WHERE "trade" IS NOT NULL
) c
ON CONFLICT ("name") DO NOTHING;

UPDATE "public"."Contractor" c
SET "tradeId" = t."id"
FROM "public"."Trade" t
WHERE c."trade" = t."name";

-- Ensure future rows require tradeId
ALTER TABLE "public"."Contractor" ALTER COLUMN "tradeId" SET NOT NULL;

-- Remove old free-text trade field
ALTER TABLE "public"."Contractor" DROP COLUMN "trade";

-- Index and FK
CREATE INDEX "Contractor_tradeId_idx" ON "public"."Contractor"("tradeId");
ALTER TABLE "public"."Contractor" ADD CONSTRAINT "Contractor_tradeId_fkey" FOREIGN KEY ("tradeId") REFERENCES "public"."Trade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
