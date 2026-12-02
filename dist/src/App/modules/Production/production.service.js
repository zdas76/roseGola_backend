"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionService = void 0;
const generateVoucherNumber_1 = require("../../../helpars/generateVoucherNumber");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_codes_1 = require("http-status-codes");
const GenerateBatchNo_1 = require("../../../helpars/GenerateBatchNo");
const enums_1 = require("../../../generated/prisma/enums");
const getUnitPrice_1 = require("../../../helpars/getUnitPrice");
const http_status_1 = __importDefault(require("http-status"));
const createProduction = async (id, payload) => {
    const isProductExisted = await prisma_1.default.product.findFirst({
        where: {
            id: payload?.productinfo?.productId,
            isDeleted: false,
        },
    });
    if (!isProductExisted) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Product not found");
    }
    const addProduction = await prisma_1.default.$transaction(async (tx) => {
        let transactionInfo;
        if (id && id > 0) {
            const existingTx = await tx.transactionInfo.findUnique({
                where: { id: Number(id) },
            });
            if (!existingTx) {
                throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Production record not found");
            }
            transactionInfo = await tx.transactionInfo.update({
                where: { id },
                data: {
                    date: new Date(payload.date),
                    productioniteminfo: {
                        update: {
                            status: payload?.status,
                        },
                    },
                },
            });
        }
        else {
            const VoucherNo = await (0, generateVoucherNumber_1.GenerateVoucherNumber)("PROD");
            const batchNo = await (0, GenerateBatchNo_1.GenerateBatchNo)(isProductExisted.id);
            transactionInfo = await tx.transactionInfo.create({
                data: {
                    voucherNo: VoucherNo,
                    productioniteminfo: {
                        create: {
                            batchNo: batchNo,
                            productId: payload?.productinfo?.productId,
                            status: payload?.status,
                        },
                    },
                    date: new Date(payload.date),
                    voucherType: enums_1.VoucherType.PRODUCTION,
                },
            });
        }
        if (payload.status !== "COMPLETE") {
            let existingInvetory;
            if (payload.productInventoryId && id) {
                existingInvetory = await tx.inventory.findUnique({
                    where: {
                        id: payload.productInventoryId,
                        transactionId: id,
                        productId: payload?.productinfo?.productId,
                    },
                });
            }
            if (existingInvetory) {
                await tx.inventory.update({
                    where: {
                        id: existingInvetory.id,
                    },
                    data: {
                        productId: payload?.productinfo?.productId,
                        transactionId: transactionInfo.id,
                        date: new Date(payload.date),
                        department: enums_1.Department.PRODUCTION,
                        quantityAdd: Number(payload?.productinfo?.quantityAdd),
                        integratedUnitPrice: payload.productinfo.integratedUnitPrice,
                        integratedDebitAmount: Number(payload?.productinfo?.quantityAdd) * Number(payload.productinfo.integratedUnitPrice),
                        unitPrice: Number(payload?.productinfo?.unitPrice) || 0,
                        debitAmount: (Number(payload?.productinfo?.quantityAdd) || 0) *
                            (Number(payload?.productinfo?.unitPrice) || 0),
                    },
                });
            }
            else if (payload?.productinfo?.productId) {
                await tx.inventory.create({
                    data: {
                        productId: payload?.productinfo?.productId,
                        transactionId: transactionInfo.id,
                        date: new Date(payload.date),
                        department: enums_1.Department.PRODUCTION,
                        quantityAdd: Number(payload?.productinfo?.quantityAdd) || 0,
                        unitPrice: Number(payload?.productinfo?.unitPrice) || 0,
                        debitAmount: (Number(payload?.productinfo?.quantityAdd) || 0) *
                            (Number(payload?.productinfo?.unitPrice) || 0),
                        integratedUnitPrice: payload.productinfo.integratedUnitPrice,
                        integratedDebitAmount: Number(payload?.productinfo?.quantityAdd) * Number(payload.productinfo.integratedUnitPrice),
                    },
                });
            }
        }
        // 2. Add raw materials consumed to inventory
        if (payload?.rawMaterials && payload.rawMaterials.length > 0) {
            await tx.inventory.deleteMany({
                where: {
                    transactionId: transactionInfo.id,
                    rawId: {
                        not: null,
                    },
                },
            });
            for (const item of payload.rawMaterials) {
                const rawMaterial = await tx.rawMaterial.findFirst({
                    where: {
                        id: item.rawId,
                        status: enums_1.Status.ACTIVE,
                    },
                });
                if (!rawMaterial) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, `Raw Material with ID ${item.rawId} not found`);
                }
                const { unitPrice, integretedUnitePrice, totalqty } = await (0, getUnitPrice_1.getUnitPriceFromRawInventory)(rawMaterial.id, "PRODUCTION");
                // return user if quantity not in stock
                if (totalqty < item.quantity) {
                    throw new AppError_1.default(http_status_1.default.NOT_FOUND, `Not Enough ${rawMaterial.name} in stock`);
                }
                await tx.inventory.create({
                    data: {
                        rawId: rawMaterial.id,
                        transactionId: transactionInfo.id,
                        date: new Date(payload.date),
                        department: enums_1.Department.PRODUCTION,
                        quantityLess: Number(item.quantity),
                        unitPrice: Number(unitPrice),
                        creditAmount: (Number(item.quantity) || 0) * (Number(unitPrice) || 0),
                        integratedUnitPrice: integretedUnitePrice,
                        integratedCreditAmount: Number(item.quantity) * integretedUnitePrice
                    },
                });
            }
        }
        // 3. Add production expenses
        if (payload?.productionExpenses && payload.productionExpenses.length > 0) {
            await tx.productionExpensesInventory.deleteMany({
                where: { transectionId: transactionInfo.id },
            });
            for (const Item of payload.productionExpenses) {
                const expencesItem = await tx.productionexpenseitem.findFirst({
                    where: {
                        id: Item.proExpencesItemId,
                    },
                });
                if (!expencesItem) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, `Production Expense Item with ID ${Item.proExpencesItemId} not found`);
                }
                await tx.productionExpensesInventory.create({
                    data: {
                        date: new Date(payload.date),
                        proExpencesItemId: expencesItem.id,
                        transectionId: transactionInfo.id,
                        unitRate: Number(Item.unitRate) || 0,
                        expDuration: Number(Item.expDuration) || 0,
                        amount: Number(Item.amount) ||
                            (Number(Item.unitRate) || 0) * (Number(Item.expDuration) || 0),
                    },
                });
            }
        }
        // 4. Add packing materials consumed
        if (payload?.packingMaterials && payload.packingMaterials.length > 0) {
            await tx.pMInventory.deleteMany({
                where: { transactionId: transactionInfo.id },
            });
            for (const packmaterial of payload.packingMaterials) {
                const packmaterials = await tx.packingMaterial.findFirst({
                    where: {
                        id: packmaterial.packingMaterialId,
                    },
                });
                if (!packmaterials) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, `Packing Material Item with ID ${packmaterial.packingMaterialId} not found`);
                }
                await tx.pMInventory.create({
                    data: {
                        date: new Date(payload.date),
                        packingMaterialId: packmaterials.id,
                        transactionId: transactionInfo.id,
                        department: enums_1.Department.PRODUCTION,
                        perUnitQty: Number(packmaterial.perUnitQty) || 0,
                        perUnitCost: Number(packmaterial.perUnitCost) || 0,
                        unitPrice: Number(packmaterial.unitPrice) || 0,
                        quantityLess: Number(packmaterial.qty) || 0,
                        creditAmount: Number(packmaterial.perUnitCost) *
                            (Number(packmaterial.qty) || 0) || 0,
                    },
                });
            }
        }
        // 5. Add Final packed Products
        if (payload.status === "COMPLETE" && payload?.products && payload.products.length > 0) {
            for (const product of payload.products) {
                // if();
                const isProduct = await tx.product.findFirst({
                    where: {
                        id: product.productId,
                    },
                });
                if (!isProduct) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, `Packing Material Item with ID not found`);
                }
                const { productIntegretedUnitePrice, productUnitPrice, totalqty } = await (0, getUnitPrice_1.getUnitPriceFromProduct)(product.productId, "PRODUCTION");
                await tx.inventory.create({
                    data: {
                        productId: product?.productId,
                        date: new Date(payload.date),
                        transactionId: transactionInfo.id,
                        department: enums_1.Department.PRODUCTION,
                        unitPrice: Number(product.unitPrice) || 0,
                        quantityLess: Number(product.quantityLess) || null,
                        quantityAdd: Number(product.quantityAdd) || null,
                        debitAmount: Number(product.unitPrice) * (Number(product.quantityAdd) || 0) ||
                            null,
                        creditAmount: Number(product.unitPrice) * (Number(product.quantityLess) || 0) ||
                            null,
                        integratedUnitPrice: productIntegretedUnitePrice || 0,
                        integratedDebitAmount: Number(product.quantityAdd || 0) * productIntegretedUnitePrice || 0,
                        integratedCreditAmount: Number(product.quantityLess || 0) * productIntegretedUnitePrice || 0,
                    },
                });
            }
        }
        return transactionInfo;
    });
    const getCreatedProduction = await prisma_1.default.transactionInfo.findUnique({
        where: {
            id: addProduction.id,
        },
        include: {
            inventory: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    raWMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            pminventories: {
                include: {
                    packingMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            productionExpensesInventory: {
                include: {
                    productionExpenseItem: {
                        select: {
                            id: true,
                            expItemName: true,
                        },
                    },
                },
            },
        },
    });
    return getCreatedProduction;
};
const getProduction = async () => {
    const result = await prisma_1.default.transactionInfo.findMany({
        where: {
            voucherType: enums_1.VoucherType.PRODUCTION,
        },
        include: {
            productioniteminfo: {
                select: {
                    status: true,
                    batchNo: true,
                    productId: true,
                    products: {
                        select: {
                            name: true,
                            id: true,
                            unit: true,
                        },
                    },
                },
            },
            inventory: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    raWMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            pminventories: {
                include: {
                    packingMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            productionExpensesInventory: {
                include: {
                    productionExpenseItem: {
                        select: {
                            id: true,
                            expItemName: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            date: "desc",
        },
    });
    return result;
};
const getProductionById = async (id) => {
    const result = await prisma_1.default.transactionInfo.findUnique({
        where: {
            id: id,
        },
        include: {
            productioniteminfo: {
                select: {
                    batchNo: true,
                    status: true,
                    products: {
                        select: {
                            name: true,
                            id: true,
                            unit: true,
                            subCategory: {
                                select: {
                                    id: true,
                                    subCategoryName: true,
                                },
                            },
                        },
                    },
                },
            },
            inventory: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            subCategory: {
                                select: {
                                    id: true,
                                    subCategoryName: true,
                                },
                            },
                        },
                    },
                    raWMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            pminventories: {
                include: {
                    packingMaterial: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            productionExpensesInventory: {
                include: {
                    productionExpenseItem: {
                        select: {
                            id: true,
                            expItemName: true,
                        },
                    },
                },
            },
        },
    });
    if (!result) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Production not found");
    }
    return result;
};
const deleteProduction = async (id) => {
    const isExist = await prisma_1.default.transactionInfo.findUnique({
        where: {
            id: id,
        },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Production not found");
    }
    await prisma_1.default.$transaction(async (tx) => {
        await tx.inventory.deleteMany({
            where: { transactionId: id },
        });
        await tx.pMInventory.deleteMany({
            where: { transactionId: id },
        });
        await tx.productionExpensesInventory.deleteMany({
            where: { transectionId: id },
        });
        await tx.transactionInfo.delete({
            where: { id: id },
        });
    });
    return isExist;
};
exports.ProductionService = {
    createProduction,
    getProduction,
    getProductionById,
    deleteProduction,
};
//# sourceMappingURL=production.service.js.map