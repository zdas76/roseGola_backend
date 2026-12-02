"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const getInventory = async () => {
    return await prisma_1.default.inventory.findMany({
        orderBy: [{ productId: "asc" }, { rawId: "asc" }],
    });
};
const getInventoryById = async (id) => {
    return await prisma_1.default.inventory.findFirst({
        where: {
            id,
        },
        include: {
            product: true,
            raWMaterial: true,
        },
    });
};
const getInventoryAggValueById = async (query) => {
    if (query.itemType === "product") {
        let startDate;
        const getDate = await prisma_1.default.inventory.findFirst({
            where: {
                productId: Number(query.productId),
                isOpening: true,
                department: query.department
            },
            orderBy: [{ id: "desc" }],
        });
        if (getDate && getDate.date) {
            startDate = getDate?.date;
        }
        else if (!getDate) {
            const getDate = await prisma_1.default.inventory.findFirst({
                where: {
                    productId: Number(query.productId),
                    department: query.department
                },
                orderBy: [{ id: "asc" }],
            });
            startDate = getDate?.date;
        }
        else {
            throw new Error("No Product Found");
        }
        if (startDate) {
            startDate = new Date(startDate);
            startDate.setHours(0, 0, 0, 0);
        }
        const result = await prisma_1.default.inventory.aggregate({
            where: {
                productId: Number(query.productId),
                department: query.department,
                date: {
                    gte: startDate,
                },
            },
            _sum: {
                quantityAdd: true,
                quantityLess: true,
                debitAmount: true,
                creditAmount: true,
                integratedDebitAmount: true,
                integratedCreditAmount: true,
            },
        });
        // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
        const netQuantity = Number(result._sum.quantityAdd) - Number(result._sum.quantityLess);
        const netAmount = Number(result._sum.debitAmount) - Number(result._sum.creditAmount);
        const netIntegratedAmount = Number((Number(result._sum.integratedDebitAmount) - Number(result._sum.integratedCreditAmount)).toFixed(2));
        // console.log(netAmount)
        return { netQuantity, netAmount, netIntegratedAmount };
    }
    if (query.itemType === "raw") {
        let startDate;
        const getDate = await prisma_1.default.inventory.findFirst({
            where: {
                rawId: Number(query.rawId),
                isOpening: true,
                department: query.department
            },
            orderBy: [{ id: "desc" }],
        });
        if (getDate && getDate.date) {
            startDate = getDate?.date;
        }
        else if (!getDate) {
            const getDate = await prisma_1.default.inventory.findFirst({
                where: {
                    rawId: Number(query.rawId),
                    department: query.department
                },
                orderBy: [{ id: "asc" }],
            });
            startDate = getDate?.date;
        }
        else {
            throw new Error("No Product Found");
        }
        if (startDate) {
            startDate = new Date(startDate);
            startDate.setHours(0, 0, 0, 0);
        }
        const result = await prisma_1.default.inventory.aggregate({
            where: {
                rawId: Number(query.rawId),
                department: query.department,
                date: {
                    gte: startDate
                },
            },
            _sum: {
                quantityAdd: true,
                quantityLess: true,
                debitAmount: true,
                creditAmount: true,
                integratedDebitAmount: true,
                integratedCreditAmount: true,
            },
        });
        // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
        const netQuantity = Number(result._sum.quantityAdd) - Number(result._sum.quantityLess);
        const netAmount = Number(result._sum.debitAmount) - Number(result._sum.creditAmount);
        const netIntegratedAmount = Number((Number(result._sum.integratedDebitAmount) - Number(result._sum.integratedCreditAmount)).toFixed(2));
        return { netQuantity, netAmount, netIntegratedAmount };
    }
    if (query.itemType === "pmmaterial") {
        let startDate;
        const getDate = await prisma_1.default.pMInventory.findFirst({
            where: {
                packingMaterialId: Number(query.packingMaterialId),
                isOpening: true,
                department: query.department
            },
            orderBy: [{ id: "desc" }],
        });
        if (getDate && getDate.date) {
            startDate = getDate?.date;
        }
        else if (!getDate) {
            const getDate = await prisma_1.default.pMInventory.findFirst({
                where: {
                    packingMaterialId: Number(query.packingMaterialId),
                    department: query.department
                },
                orderBy: [{ id: "asc" }],
            });
            startDate = getDate?.date;
        }
        else {
            throw new Error("No Product Found");
        }
        if (startDate) {
            startDate = new Date(startDate);
            startDate.setHours(0, 0, 0, 0);
        }
        const result = await prisma_1.default.pMInventory.aggregate({
            where: {
                packingMaterialId: Number(query.packingMaterialId),
                department: query.department,
                date: {
                    gte: startDate,
                },
            },
            _sum: {
                quantityAdd: true,
                quantityLess: true,
                debitAmount: true,
                creditAmount: true,
                integratedDebitAmount: true,
                integratedCreditAmount: true,
            },
        });
        // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
        const netQuantity = Number(result._sum.quantityAdd) - Number(result._sum.quantityLess);
        const netAmount = Number(result._sum.debitAmount) - Number(result._sum.creditAmount);
        const netIntegratedAmount = Number(result._sum.integratedDebitAmount) - Number(result._sum.integratedCreditAmount);
        return { netQuantity, netAmount, netIntegratedAmount };
    }
};
const updateInventory = async (id, payload) => {
    return await prisma_1.default.inventory.updateMany({
        where: {},
        data: {},
    });
};
//get last rate of raw material
const getLastRawMaterialRate = async (ids) => {
    const result = await Promise.all(ids.map(async (id) => {
        return await prisma_1.default.inventory.findFirst({
            where: {
                rawId: id,
            },
            orderBy: [{ id: "desc" }],
            select: {
                rawId: true,
                unitPrice: true,
                quantityAdd: true,
            },
        });
    }));
    return result;
};
const getLastVoucherQty = async (queryIds) => {
    let result;
    if (queryIds.rawId !== undefined) {
        const resultres = await prisma_1.default.inventory.findFirst({
            where: {
                rawId: queryIds?.rawId,
            },
            orderBy: [{ transactionId: "desc" }],
            select: {
                rawId: true,
                quantityLess: true,
            },
        });
        result = resultres;
    }
    if (queryIds?.pmMaterialId !== undefined) {
        const pmresult = await prisma_1.default.pMInventory.findFirst({
            where: {
                packingMaterialId: queryIds.pmMaterialId,
            },
            orderBy: [{ transactionId: "desc" }],
            select: {
                id: true,
                quantityLess: true,
            },
        });
        result = pmresult;
    }
    return result;
};
exports.InventoryService = {
    getInventory,
    getInventoryById,
    getInventoryAggValueById,
    updateInventory,
    // deleteInventory,
    getLastVoucherQty,
    getLastRawMaterialRate,
};
//# sourceMappingURL=inventories.service.js.map