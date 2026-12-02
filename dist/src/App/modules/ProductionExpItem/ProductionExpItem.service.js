"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpItemService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_codes_1 = require("http-status-codes");
const createProductionExpItem = async (payload) => {
    if (!payload.expItemName || !payload.expItemName.trim()) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Expense item name is required");
    }
    const isExist = await prisma_1.default.productionexpenseitem.findFirst({
        where: {
            expItemName: payload.expItemName.trim(),
        },
    });
    if (isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "This expense item already exists");
    }
    const result = await prisma_1.default.productionexpenseitem.create({
        data: {
            expItemName: payload.expItemName.trim(),
            unitRate: payload.unitRate,
        },
    });
    return result;
};
const createProductionExpItemsMany = async (payloads) => {
    if (!Array.isArray(payloads) || payloads.length === 0) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "At least one expense item is required");
    }
    const names = payloads
        .map((p) => p?.expItemName?.trim())
        .filter((name) => Boolean(name));
    const existing = await prisma_1.default.productionexpenseitem.findMany({
        where: {
            expItemName: { in: names },
        },
        select: { expItemName: true },
    });
    if (existing.length > 0) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, `These expense items already exist: ${existing
            .map((e) => e.expItemName)
            .join(", ")}`);
    }
    const result = await prisma_1.default.$transaction(payloads.map((item) => prisma_1.default.productionexpenseitem.create({
        data: {
            expItemName: item.expItemName.trim(),
            // expDuration:
            //   item.expDuration !== undefined ? Number(item.expDuration) : 0,
            unitRate: item.unitRate !== undefined ? Number(item.unitRate) : 0,
        },
    })));
    return result;
};
const getAllProductionExpItems = async () => {
    const result = await prisma_1.default.productionexpenseitem.findMany({
        orderBy: {
            createdAt: "desc",
        },
    });
    return result;
};
const getProductionExpItemById = async (id) => {
    const result = await prisma_1.default.productionexpenseitem.findUnique({
        where: { id },
    });
    if (!result) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Expense item not found");
    }
    return result;
};
const updateProductionExpItemById = async (id, payload) => {
    const isExist = await prisma_1.default.productionexpenseitem.findUnique({
        where: { id },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Expense item not found");
    }
    if (payload.expItemName &&
        payload.expItemName.trim() !== isExist.expItemName) {
        const duplicate = await prisma_1.default.productionexpenseitem.findFirst({
            where: {
                expItemName: payload.expItemName.trim(),
                id: { not: id },
            },
        });
        if (duplicate) {
            throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Another expense item already has this name");
        }
    }
    const result = await prisma_1.default.productionexpenseitem.update({
        where: { id },
        data: {
            expItemName: payload.expItemName ? payload.expItemName.trim() : undefined,
            // expDuration:
            //   payload.expDuration !== undefined
            //     ? Number(payload.expDuration)
            //     : undefined,
            unitRate: payload.unitRate !== undefined ? Number(payload.unitRate) : undefined,
        },
    });
    return result;
};
const deleteProductionExpItemById = async (id) => {
    const isExist = await prisma_1.default.productionexpenseitem.findUnique({
        where: { id },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Expense item not found");
    }
    const result = await prisma_1.default.productionexpenseitem.delete({
        where: { id },
    });
    return result;
};
exports.ProductionExpItemService = {
    createProductionExpItem,
    createProductionExpItemsMany,
    getAllProductionExpItems,
    getProductionExpItemById,
    updateProductionExpItemById,
    deleteProductionExpItemById,
};
//# sourceMappingURL=ProductionExpItem.service.js.map