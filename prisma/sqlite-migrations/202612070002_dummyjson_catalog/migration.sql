ALTER TABLE "User" ADD COLUMN "catalogImported" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Product" ADD COLUMN "dummyJsonId" INTEGER;
CREATE UNIQUE INDEX "Product_userId_dummyJsonId_key" ON "Product"("userId", "dummyJsonId");
