/*
  Warnings:

  - You are about to drop the column `transactionId` on the `request_inventory` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `notes` DROP FOREIGN KEY `Notes_purchaseOrderInfoId_fkey`;

-- DropForeignKey
ALTER TABLE `notes` DROP FOREIGN KEY `Notes_transactionInfoId_fkey`;

-- DropForeignKey
ALTER TABLE `request_inventory` DROP FOREIGN KEY `request_inventory_transactionId_fkey`;

-- DropIndex
DROP INDEX `Notes_purchaseOrderInfoId_fkey` ON `notes`;

-- DropIndex
DROP INDEX `Notes_transactionInfoId_fkey` ON `notes`;

-- DropIndex
DROP INDEX `request_inventory_transactionId_fkey` ON `request_inventory`;

-- AlterTable
ALTER TABLE `notes` MODIFY `purchaseOrderInfoId` INTEGER NULL,
    MODIFY `transactionInfoId` INTEGER NULL;

-- AlterTable
ALTER TABLE `request_inventory` DROP COLUMN `transactionId`,
    ADD COLUMN `transactionInfoId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `request_inventory` ADD CONSTRAINT `request_inventory_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_purchaseOrderInfoId_fkey` FOREIGN KEY (`purchaseOrderInfoId`) REFERENCES `purchase_order_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
