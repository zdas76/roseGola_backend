/*
  Warnings:

  - The values [VENDOR,DISTRIBUTOR] on the enum `parties_partyType` will be removed. If these variants are still used in the database, this will fail.
  - The values [PARTIAL,PAID,DUE] on the enum `transaction_info_status` will be removed. If these variants are still used in the database, this will fail.
  - The primary key for the `user` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `role` on the `user` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(7))` to `Enum(EnumId(0))`.
  - Added the required column `designationId` to the `user` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `parties` MODIFY `partyType` ENUM('CUSTOMER', 'SUPPLIER', 'DEALER') NOT NULL;

-- AlterTable
ALTER TABLE `transaction_info` ADD COLUMN `paymentStatus` ENUM('PARTIAL', 'PAID', 'DUE') NOT NULL DEFAULT 'DUE',
    MODIFY `status` ENUM('PENDING', 'CONFIRMED') NOT NULL DEFAULT 'CONFIRMED';

-- AlterTable
ALTER TABLE `user` DROP PRIMARY KEY,
    ADD COLUMN `designationId` INTEGER NOT NULL,
    MODIFY `id` VARCHAR(191) NOT NULL,
    MODIFY `role` ENUM('SUPER_ADMIN', 'ADMIN1', 'ADMIN2', 'PRODUCTION', 'PURCHSE', 'FG_STORE', 'ACCOUNTS', 'MARKETING', 'SALES') NOT NULL,
    ADD PRIMARY KEY (`id`);

-- CreateTable
CREATE TABLE `Designation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `qualification` VARCHAR(500) NULL,
    `responsibility` VARCHAR(500) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `purchaseOrderInfoId` INTEGER NOT NULL,
    `referenceNo` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `note` VARCHAR(191) NOT NULL,
    `noteTime` DATETIME(3) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user` ADD CONSTRAINT `user_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `Designation`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_purchaseOrderInfoId_fkey` FOREIGN KEY (`purchaseOrderInfoId`) REFERENCES `purchase_order_info`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
