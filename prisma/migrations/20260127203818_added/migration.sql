-- AlterTable
ALTER TABLE "wallets" ADD COLUMN     "inrBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "inrUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "inrUpdatedById" TEXT;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_inrUpdatedById_fkey" FOREIGN KEY ("inrUpdatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
