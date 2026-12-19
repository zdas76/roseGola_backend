/*
  Warnings:

  - Added the required column `transactionInfoId` to the `Notes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `requisitionType` to the `purchase_order_info` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Notes` ADD COLUMN `transactionInfoId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `purchase_order_info` ADD COLUMN `requisitionType` ENUM('RAW', 'PRODUCT', 'PACKING') NOT NULL;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
