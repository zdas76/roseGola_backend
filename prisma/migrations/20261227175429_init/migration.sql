-- CreateTable
CREATE TABLE `categoris` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `categoryName` VARCHAR(200) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `categoris_categoryName_key`(`categoryName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sub_categoris` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `subCategoryName` VARCHAR(200) NOT NULL,
    `categoryId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sub_categoris_subCategoryName_key`(`subCategoryName`),
    INDEX `sub_categoris_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `units` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(20) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updateAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `account_head` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `headName` VARCHAR(191) NOT NULL,
    `headId` VARCHAR(2) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `account_head_headId_key`(`headId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `account_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `accountsItemName` VARCHAR(191) NOT NULL,
    `accountHeadId` VARCHAR(2) NOT NULL,
    `accountsItemId` VARCHAR(6) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `account_items_accountHeadId_fkey`(`accountHeadId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user` (
    `id` VARCHAR(191) NOT NULL,
    `designationId` INTEGER NOT NULL,
    `email` VARCHAR(50) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(50) NOT NULL,
    `phone` VARCHAR(14) NOT NULL,
    `role` ENUM('SUPER_ADMIN', 'ADMIN1', 'ADMIN2', 'PRODUCTION', 'PURCHASE', 'FG_STORE', 'ACCOUNTS', 'MARKETING', 'SALES') NOT NULL,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `user_email_key`(`email`),
    INDEX `user_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
CREATE TABLE `parties` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `contactNo` VARCHAR(15) NOT NULL,
    `address` VARCHAR(200) NOT NULL,
    `partyType` ENUM('CUSTOMER', 'SUPPLIER', 'DEALER') NOT NULL,
    `openingDate` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `openingAmount` DOUBLE NULL DEFAULT 0,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(250) NULL,
    `subCategoryId` INTEGER NOT NULL,
    `minPrice` INTEGER NULL,
    `size` INTEGER NULL,
    `minimumSalePrice` INTEGER NULL,
    `quantity` DOUBLE NOT NULL,
    `unitPrice` DOUBLE NOT NULL,
    `alertQuantity` INTEGER NOT NULL DEFAULT 0,
    `unitId` INTEGER NOT NULL,
    `openingDate` DATETIME(3) NOT NULL,
    `openingAmount` DOUBLE NOT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updateAt` DATETIME(3) NOT NULL,

    INDEX `products_subCategoryId_name_idx`(`subCategoryId`, `name`),
    INDEX `products_unitId_fkey`(`unitId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `raw_materials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `unitId` INTEGER NOT NULL,
    `description` VARCHAR(250) NULL,
    `openingDate` DATETIME(3) NOT NULL,
    `openingAmount` DOUBLE NOT NULL,
    `quantity` DOUBLE NOT NULL,
    `alertQuantity` INTEGER NOT NULL DEFAULT 0,
    `unitPrice` DOUBLE NOT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updateAt` DATETIME(3) NOT NULL,

    INDEX `raw_materials_unitId_fkey`(`unitId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `packing_materials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `unitId` INTEGER NOT NULL,
    `description` VARCHAR(250) NULL,
    `openingDate` DATETIME(3) NOT NULL,
    `quantity` DOUBLE NOT NULL,
    `alertQuantity` INTEGER NOT NULL DEFAULT 0,
    `openingAmount` DOUBLE NOT NULL,
    `unitPrice` DOUBLE NOT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updateAt` DATETIME(3) NOT NULL,

    INDEX `packing_materials_unitId_fkey`(`unitId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `purchase_order_info` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderNo` VARCHAR(191) NOT NULL,
    `requisitionType` ENUM('RAW', 'PRODUCT', 'PACKING') NOT NULL,
    `date` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `partyId` INTEGER NULL,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `purchase_order_info_orderNo_key`(`orderNo`),
    INDEX `purchase_order_info_orderNo_partyId_idx`(`orderNo`, `partyId`),
    INDEX `purchase_order_info_partyId_idx`(`partyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `purchase_order_inventory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `purchaseOrderId` INTEGER NOT NULL,
    `productId` INTEGER NULL,
    `rawId` INTEGER NULL,
    `packingMaterialId` INTEGER NULL,
    `unitPrice` DOUBLE NOT NULL DEFAULT 0,
    `quantity` DOUBLE NOT NULL DEFAULT 0,
    `remarks` VARCHAR(191) NULL,
    `amount` DOUBLE NULL DEFAULT 0,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `purchase_order_inventory_purchaseOrderId_rawId_idx`(`purchaseOrderId`, `rawId`),
    INDEX `purchase_order_inventory_purchaseOrderId_productId_idx`(`purchaseOrderId`, `productId`),
    INDEX `purchase_order_inventory_productId_idx`(`productId`),
    INDEX `purchase_order_inventory_rawId_idx`(`rawId`),
    INDEX `purchase_order_inventory_packingMaterialId_fkey`(`packingMaterialId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bank_accounts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bankName` VARCHAR(191) NOT NULL,
    `branceName` VARCHAR(191) NULL,
    `accountNumber` VARCHAR(191) NOT NULL,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `bank_accounts_bankName_accountNumber_key`(`bankName`, `accountNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bank_transactions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `bankAccountId` INTEGER NOT NULL,
    `transectionId` INTEGER NULL,
    `debitAmount` INTEGER NULL,
    `creditAmount` INTEGER NULL,
    `isClosing` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `bank_transactions_bankAccountId_fkey`(`bankAccountId`),
    INDEX `bank_transactions_transectionId_fkey`(`transectionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `productId` INTEGER NULL,
    `rawId` INTEGER NULL,
    `transactionId` INTEGER NULL,
    `department` ENUM('PRODUCTION', 'RMPM_STORE', 'FG_STORE') NOT NULL,
    `unitPrice` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `integratedUnitPrice` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `quantityAdd` DECIMAL(18, 2) NULL DEFAULT 0,
    `quantityLess` DECIMAL(18, 2) NULL DEFAULT 0,
    `discount` DECIMAL(18, 2) NULL DEFAULT 0,
    `debitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `creditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedDebitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedCreditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `isOpening` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `inventories_productId_transactionId_idx`(`productId`, `transactionId`),
    INDEX `inventories_rawId_idx`(`rawId`),
    INDEX `inventories_transactionId_fkey`(`transactionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pm_inventories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `packingMaterialId` INTEGER NOT NULL,
    `transactionId` INTEGER NULL,
    `department` ENUM('PRODUCTION', 'RMPM_STORE', 'FG_STORE') NOT NULL,
    `perUnitQty` DECIMAL(18, 2) NULL DEFAULT 0,
    `perUnitCost` DECIMAL(18, 2) NULL DEFAULT 0,
    `unitPrice` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `integratedUnitPrice` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `quantityAdd` DECIMAL(18, 2) NULL DEFAULT 0,
    `quantityLess` DECIMAL(18, 2) NULL DEFAULT 0,
    `discount` DECIMAL(18, 2) NULL DEFAULT 0,
    `debitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `creditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedDebitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedCreditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `isOpening` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `pm_inventories_packingMaterialId_fkey`(`packingMaterialId`),
    INDEX `pm_inventories_transactionId_fkey`(`transactionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transaction_info` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `voucherNo` VARCHAR(191) NOT NULL,
    `invoiceNo` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'CANCEL', 'REJECTED', 'COMPLETE', 'APPROVED') NOT NULL DEFAULT 'PENDING',
    `paymentStatus` ENUM('PARTIAL', 'PAID', 'DUE') NOT NULL DEFAULT 'DUE',
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `partyId` INTEGER NULL,
    `voucherType` ENUM('SALES_ORDER', 'SALES', 'PURCHASE', 'RECEIVED', 'PAYMENT', 'JOURNAL', 'CONTRA', 'PRODUCTION', 'REQUISITION', 'TRANSFER', 'REQUEST') NOT NULL,
    `generatedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `transaction_info_voucherNo_key`(`voucherNo`),
    INDEX `transaction_info_voucherNo_voucherType_partyId_idx`(`voucherNo`, `voucherType`, `partyId`),
    INDEX `transaction_info_partyId_fkey`(`partyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `request_inventory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `productId` INTEGER NULL,
    `rawId` INTEGER NULL,
    `packingMaterialId` INTEGER NULL,
    `transactionInfoId` INTEGER NULL,
    `remarks` VARCHAR(191) NULL,
    `fromDepartment` ENUM('PRODUCTION', 'RMPM_STORE', 'FG_STORE') NOT NULL,
    `toDepartment` ENUM('PRODUCTION', 'RMPM_STORE', 'FG_STORE') NOT NULL,
    `requestQty` INTEGER NULL,
    `approvalQty` INTEGER NULL,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sales_order` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderDate` DATETIME(3) NOT NULL,
    `productId` INTEGER NOT NULL,
    `transactionInfoId` INTEGER NOT NULL,
    `requestQty` INTEGER NOT NULL,
    `approvedQty` INTEGER NOT NULL,
    `unitPrice` DECIMAL(18, 2) NOT NULL,
    `status` ENUM('CONFIRMED', 'CANCEL', 'APPROVED', 'ACTIVE', 'BLOCK', 'PENDING', 'DELETED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `journals` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `transectionId` INTEGER NULL,
    `accountsItemId` INTEGER NULL,
    `date` DATE NOT NULL,
    `checkOrRTGS` VARCHAR(191) NULL,
    `creditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `debitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedDebitAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `integratedCreditAmount` DECIMAL(18, 2) NULL DEFAULT 0,
    `narration` VARCHAR(191) NULL,
    `isClosing` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `journals_accountsItemId_idx`(`accountsItemId`),
    INDEX `journals_transectionId_fkey`(`transectionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `product_ingradients` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ingredientRawMaterials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productionIngradientId` INTEGER NOT NULL,
    `rawId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `product_raw_materials_productionIngradientId_fkey`(`productionIngradientId`),
    INDEX `product_raw_materials_rawId_fkey`(`rawId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `production_packing_materials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productionIngradientId` INTEGER NOT NULL,
    `packingMaterialId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `production_packing_materials_packingMaterialId_fkey`(`packingMaterialId`),
    INDEX `production_packing_materials_productionIngradientId_fkey`(`productionIngradientId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ingredient_expnese` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productionIngradientId` INTEGER NOT NULL,
    `productionExpenssItemId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ingredient_expnese_productionExpenssItemId_fkey`(`productionExpenssItemId`),
    INDEX `ingredient_expnese_productionIngradientId_fkey`(`productionIngradientId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `production_expences_inventory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL,
    `proExpencesItemId` INTEGER NOT NULL,
    `transectionId` INTEGER NULL,
    `unitRate` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `expDuration` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `amount` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `production_expences_inventory_proExpencesItemId_fkey`(`proExpencesItemId`),
    INDEX `production_expences_inventory_transectionId_fkey`(`transectionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Productionexpenseitem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `expItemName` VARCHAR(191) NOT NULL,
    `unitRate` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Productioniteminfo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `transactionId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,
    `batchNo` VARCHAR(50) NOT NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'IN_PROGRESS', 'COMPLETE', 'DELETE') NOT NULL DEFAULT 'PROCESSING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ProductionItemInfo_transactionId_key`(`transactionId`),
    UNIQUE INDEX `ProductionItemInfo_batchNo_key`(`batchNo`),
    INDEX `ProductionItemInfo_productId_fkey`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `purchaseOrderInfoId` INTEGER NULL,
    `referenceNo` VARCHAR(191) NOT NULL,
    `transactionInfoId` INTEGER NULL,
    `userId` VARCHAR(191) NOT NULL,
    `note` VARCHAR(191) NOT NULL,
    `noteTime` DATETIME(3) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sub_categoris` ADD CONSTRAINT `sub_categoris_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categoris`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `account_items` ADD CONSTRAINT `account_items_accountHeadId_fkey` FOREIGN KEY (`accountHeadId`) REFERENCES `account_head`(`headId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user` ADD CONSTRAINT `user_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `Designation`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_subCategoryId_fkey` FOREIGN KEY (`subCategoryId`) REFERENCES `sub_categoris`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `units`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `raw_materials` ADD CONSTRAINT `raw_materials_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `units`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `packing_materials` ADD CONSTRAINT `packing_materials_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `units`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase_order_info` ADD CONSTRAINT `purchase_order_info_partyId_fkey` FOREIGN KEY (`partyId`) REFERENCES `parties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase_order_inventory` ADD CONSTRAINT `purchase_order_inventory_packingMaterialId_fkey` FOREIGN KEY (`packingMaterialId`) REFERENCES `packing_materials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase_order_inventory` ADD CONSTRAINT `purchase_order_inventory_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase_order_inventory` ADD CONSTRAINT `purchase_order_inventory_purchaseOrderId_fkey` FOREIGN KEY (`purchaseOrderId`) REFERENCES `purchase_order_info`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase_order_inventory` ADD CONSTRAINT `purchase_order_inventory_rawId_fkey` FOREIGN KEY (`rawId`) REFERENCES `raw_materials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bank_transactions` ADD CONSTRAINT `bank_transactions_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `bank_accounts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bank_transactions` ADD CONSTRAINT `bank_transactions_transectionId_fkey` FOREIGN KEY (`transectionId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventories` ADD CONSTRAINT `inventories_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventories` ADD CONSTRAINT `inventories_rawId_fkey` FOREIGN KEY (`rawId`) REFERENCES `raw_materials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventories` ADD CONSTRAINT `inventories_transactionId_fkey` FOREIGN KEY (`transactionId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pm_inventories` ADD CONSTRAINT `pm_inventories_packingMaterialId_fkey` FOREIGN KEY (`packingMaterialId`) REFERENCES `packing_materials`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pm_inventories` ADD CONSTRAINT `pm_inventories_transactionId_fkey` FOREIGN KEY (`transactionId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_info` ADD CONSTRAINT `transaction_info_partyId_fkey` FOREIGN KEY (`partyId`) REFERENCES `parties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_info` ADD CONSTRAINT `transaction_info_generatedBy_fkey` FOREIGN KEY (`generatedBy`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_inventory` ADD CONSTRAINT `request_inventory_packingMaterialId_fkey` FOREIGN KEY (`packingMaterialId`) REFERENCES `packing_materials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_inventory` ADD CONSTRAINT `request_inventory_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_inventory` ADD CONSTRAINT `request_inventory_rawId_fkey` FOREIGN KEY (`rawId`) REFERENCES `raw_materials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_inventory` ADD CONSTRAINT `request_inventory_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_order` ADD CONSTRAINT `sales_order_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sales_order` ADD CONSTRAINT `sales_order_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `journals` ADD CONSTRAINT `journals_accountsItemId_fkey` FOREIGN KEY (`accountsItemId`) REFERENCES `account_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `journals` ADD CONSTRAINT `journals_transectionId_fkey` FOREIGN KEY (`transectionId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ingredientRawMaterials` ADD CONSTRAINT `ingredientRawMaterials_rawId_fkey` FOREIGN KEY (`rawId`) REFERENCES `raw_materials`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ingredientRawMaterials` ADD CONSTRAINT `ingredientRawMaterials_productionIngradientId_fkey` FOREIGN KEY (`productionIngradientId`) REFERENCES `product_ingradients`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_packing_materials` ADD CONSTRAINT `production_packing_materials_packingMaterialId_fkey` FOREIGN KEY (`packingMaterialId`) REFERENCES `packing_materials`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_packing_materials` ADD CONSTRAINT `production_packing_materials_productionIngradientId_fkey` FOREIGN KEY (`productionIngradientId`) REFERENCES `product_ingradients`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ingredient_expnese` ADD CONSTRAINT `ingredient_expnese_productionExpenssItemId_fkey` FOREIGN KEY (`productionExpenssItemId`) REFERENCES `Productionexpenseitem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ingredient_expnese` ADD CONSTRAINT `ingredient_expnese_productionIngradientId_fkey` FOREIGN KEY (`productionIngradientId`) REFERENCES `product_ingradients`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_expences_inventory` ADD CONSTRAINT `production_expences_inventory_proExpencesItemId_fkey` FOREIGN KEY (`proExpencesItemId`) REFERENCES `Productionexpenseitem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_expences_inventory` ADD CONSTRAINT `production_expences_inventory_transectionId_fkey` FOREIGN KEY (`transectionId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Productioniteminfo` ADD CONSTRAINT `ProductionItemInfo_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Productioniteminfo` ADD CONSTRAINT `ProductionItemInfo_transactionId_fkey` FOREIGN KEY (`transactionId`) REFERENCES `transaction_info`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_purchaseOrderInfoId_fkey` FOREIGN KEY (`purchaseOrderInfoId`) REFERENCES `purchase_order_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notes` ADD CONSTRAINT `Notes_transactionInfoId_fkey` FOREIGN KEY (`transactionInfoId`) REFERENCES `transaction_info`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
