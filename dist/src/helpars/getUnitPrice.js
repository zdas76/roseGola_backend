"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnitPriceFromProduct = exports.getUnitPriceFromPmInventory = exports.getUnitPriceFromRawInventory = void 0;
const http_status_codes_1 = require("http-status-codes");
const AppError_1 = __importDefault(require("../App/errors/AppError"));
const prisma_1 = __importDefault(require("../shared/prisma"));
const client_1 = require("../generated/prisma/client");
const getUnitPriceFromRawInventory = async (rawMaterialId, department) => {
    const isexist = await prisma_1.default.rawMaterial.findFirst({
        where: { id: rawMaterialId },
    });
    if (!isexist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "raw materials not found");
    }
    let startDate;
    const getDate = await prisma_1.default.inventory.findFirst({
        where: {
            rawId: Number(rawMaterialId),
            isOpening: true,
            department: department,
        },
        orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
        startDate = getDate?.date;
    }
    else if (!getDate) {
        const getDate = await prisma_1.default.inventory.findFirst({
            where: {
                rawId: Number(rawMaterialId),
                department: department,
            },
            orderBy: [{ id: "asc" }],
        });
        startDate = getDate?.date;
    }
    else {
        throw new Error("No Product Found");
    }
    const rawtotal = await prisma_1.default.inventory.aggregate({
        _sum: {
            quantityAdd: true,
            quantityLess: true,
            debitAmount: true,
            integratedDebitAmount: true,
            creditAmount: true,
            integratedCreditAmount: true,
        },
        where: {
            date: {
                gte: startDate,
            },
            rawId: rawMaterialId,
            status: client_1.Status.ACTIVE,
            department: department,
        },
    });
    const totalqty = Number(rawtotal._sum.quantityAdd ?? 0) -
        Number(rawtotal._sum.quantityLess ?? 0);
    const totalamount = Number(rawtotal._sum.debitAmount || 0) -
        Number(rawtotal._sum.creditAmount || 0);
    const totalIntegretedamount = Number(rawtotal._sum.integratedDebitAmount || 0) -
        Number(rawtotal._sum.integratedCreditAmount || 0);
    const unitPrice = totalqty > 0 ? totalamount / totalqty : 0;
    const integretedUnitePrice = totalqty > 0 ? totalIntegretedamount / totalqty : 0;
    return { unitPrice, integretedUnitePrice, totalqty };
};
exports.getUnitPriceFromRawInventory = getUnitPriceFromRawInventory;
const getUnitPriceFromPmInventory = async (packingMaterialId, department) => {
    const isexist = await prisma_1.default.packingMaterial.findFirst({
        where: { id: packingMaterialId },
    });
    if (!isexist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "packing materials not found");
    }
    let startDate;
    const getDate = await prisma_1.default.inventory.findFirst({
        where: {
            rawId: Number(packingMaterialId),
            isOpening: true,
            department: department,
        },
        orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
        startDate = getDate?.date;
    }
    else if (!getDate) {
        const getDate = await prisma_1.default.inventory.findFirst({
            where: {
                rawId: Number(packingMaterialId),
                department: department,
            },
            orderBy: [{ id: "asc" }],
        });
        startDate = getDate?.date;
    }
    else {
        throw new Error("No Product Found");
    }
    const rawtotal = await prisma_1.default.pMInventory.aggregate({
        _sum: {
            quantityAdd: true,
            quantityLess: true,
            debitAmount: true,
            integratedDebitAmount: true,
            creditAmount: true,
            integratedCreditAmount: true,
        },
        where: {
            date: {
                gte: startDate,
            },
            packingMaterialId: packingMaterialId,
            status: client_1.Status.ACTIVE,
            department: department,
        },
    });
    const totalqty = Number(rawtotal._sum.quantityAdd ?? 0) -
        Number(rawtotal._sum.quantityLess ?? 0);
    const totalamount = Number(rawtotal._sum.debitAmount || 0) -
        Number(rawtotal._sum.creditAmount || 0);
    const totalIntegretedamount = Number(rawtotal._sum.integratedDebitAmount || 0) -
        Number(rawtotal._sum.integratedCreditAmount || 0);
    const pmUnitPrice = totalqty > 0 ? totalamount / totalqty : 0;
    const PmintegretedUnitePrice = totalqty > 0 ? totalIntegretedamount / totalqty : 0;
    return { pmUnitPrice, PmintegretedUnitePrice, totalqty };
};
exports.getUnitPriceFromPmInventory = getUnitPriceFromPmInventory;
const getUnitPriceFromProduct = async (prodcutId, department) => {
    const isexist = await prisma_1.default.product.findFirst({
        where: { id: prodcutId },
    });
    if (!isexist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product not found");
    }
    let startDate;
    const getDate = await prisma_1.default.inventory.findFirst({
        where: {
            rawId: Number(prodcutId),
            isOpening: true,
            department: department,
        },
        orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
        startDate = getDate?.date;
    }
    else if (!getDate) {
        const getDate = await prisma_1.default.inventory.findFirst({
            where: {
                rawId: Number(prodcutId),
                department: department,
            },
            orderBy: [{ id: "asc" }],
        });
        startDate = getDate?.date;
    }
    else {
        throw new Error("No Product Found");
    }
    const productiUnitInfo = await prisma_1.default.inventory.aggregate({
        _sum: {
            quantityAdd: true,
            quantityLess: true,
            debitAmount: true,
            integratedDebitAmount: true,
            creditAmount: true,
            integratedCreditAmount: true,
        },
        where: {
            date: {
                gte: startDate,
            },
            productId: prodcutId,
            status: client_1.Status.ACTIVE,
            department: department,
        },
    });
    const totalqty = Number(productiUnitInfo._sum.quantityAdd ?? 0) -
        Number(productiUnitInfo._sum.quantityLess ?? 0);
    const totalamount = Number(productiUnitInfo._sum.debitAmount ?? 0) -
        Number(productiUnitInfo._sum.creditAmount ?? 0);
    const totalIntegretedamount = Number(productiUnitInfo._sum.integratedDebitAmount ?? 0) -
        Number(productiUnitInfo._sum.integratedCreditAmount ?? 0);
    const productUnitPrice = totalqty
        ? totalamount / totalqty
        : 0;
    const productIntegretedUnitePrice = totalqty
        ? totalIntegretedamount / totalqty
        : 0;
    return {
        productIntegretedUnitePrice,
        productUnitPrice,
        totalqty,
    };
};
exports.getUnitPriceFromProduct = getUnitPriceFromProduct;
//# sourceMappingURL=getUnitPrice.js.map