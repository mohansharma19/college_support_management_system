/*
  Warnings:

  - The `status` column on the `tickets` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('open', 'pending', 'inprogress', 'resolved');

-- AlterTable
ALTER TABLE "notifications" ADD COLUMN     "ticketId" UUID;

-- AlterTable
ALTER TABLE "tickets" DROP COLUMN "status",
ADD COLUMN     "status" "TicketStatus" NOT NULL DEFAULT 'open';

-- CreateIndex
CREATE INDEX "notifications_ticketId_idx" ON "notifications"("ticketId");

-- CreateIndex
CREATE INDEX "tickets_studentId_idx" ON "tickets"("studentId");

-- CreateIndex
CREATE INDEX "tickets_supportId_idx" ON "tickets"("supportId");

-- CreateIndex
CREATE INDEX "tickets_developerId_idx" ON "tickets"("developerId");

-- CreateIndex
CREATE INDEX "tickets_status_idx" ON "tickets"("status");

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
