"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackingMaterialsService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_codes_1 = require("http-status-codes");
const enums_1 = require("../../../generated/prisma/enums");
const createPackingMaterial = async (payload) => {
    const isExist = await prisma_1.default.packingMaterial.findFirst({
        where: {
            name: payload?.name,
            isDeleted: false,
        },
    });
    if (isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "This name is already used");
    }
    const isUnitExist = await prisma_1.default.unit.findUnique({
        where: { id: Number(payload.unitId) },
    });
    if (!isUnitExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, `Unit with ID ${payload.unitId} does not exist.`);
    }
    const openingDate = payload.date && !isNaN(new Date(payload.date).getTime())
        ? new Date(payload.date)
        : new Date();
    const packingMaterial = await prisma_1.default.packingMaterial.create({
        data: {
            name: payload.name,
            description: payload.description,
            unitId: Number(payload.unitId),
            unitPrice: Number(payload.unitPrice) || 0,
            quantity: Number(payload.quantity) || 0,
            alertQuantity: Number(payload.alertQuantity) || 0,
            openingDate,
            openingAmount: Number(payload.amount) || 0,
            pminventories: {
                create: {
                    date: openingDate,
                    department: enums_1.Department.RMPM_STORE,
                    unitPrice: Number(payload.unitPrice) || 0,
                    quantityAdd: Number(payload.quantity) || 0,
                    debitAmount: Number(payload.amount) || 0,
                    isOpening: true,
                },
            },
        },
        include: {
            unit: true,
        },
    });
    return packingMaterial;
};
const createPackingMaterialsMany = async (payloads) => {
    if (!Array.isArray(payloads) || payloads.length === 0) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "At least one packing material is required");
    }
    const names = payloads.map((item) => item?.name?.trim()).filter(Boolean);
    const existing = await prisma_1.default.packingMaterial.findMany({
        where: {
            name: {
                in: names,
            },
            isDeleted: false,
        },
        select: {
            name: true,
        },
    });
    if (existing.length > 0) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, `These names are already used: ${existing
            .map((item) => item.name)
            .join(", ")}`);
    }
    const unitIds = [
        ...new Set(payloads.map((item) => Number(item.unitId)).filter(Boolean)),
    ];
    const existingUnits = await prisma_1.default.unit.findMany({
        where: {
            id: { in: unitIds },
        },
        select: {
            id: true,
        },
    });
    const existingUnitIdSet = new Set(existingUnits.map((u) => u.id));
    const missingUnits = unitIds.filter((id) => !existingUnitIdSet.has(id));
    if (missingUnits.length > 0) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, `Unit ID(s) not found in database: ${missingUnits.join(", ")}. Please create unit(s) first.`);
    }
    const result = await prisma_1.default.$transaction(payloads.map((payload) => {
        const openingDate = payload.date && !isNaN(new Date(payload.date).getTime())
            ? new Date(payload.date)
            : new Date();
        return prisma_1.default.packingMaterial.create({
            data: {
                name: payload.name,
                description: payload.description ?? null,
                unitId: Number(payload.unitId),
                unitPrice: Number(payload.unitPrice) || 0,
                quantity: Number(payload.quantity) || 0,
                alertQuantity: Number(payload.alertQuantity) || 0,
                openingDate,
                openingAmount: Number(payload.amount) || 0,
                pminventories: {
                    create: {
                        date: openingDate,
                        department: enums_1.Department.RMPM_STORE,
                        unitPrice: Number(payload.unitPrice) || 0,
                        quantityAdd: Number(payload.quantity) || 0,
                        debitAmount: Number(payload.amount) || 0,
                        isOpening: true,
                    },
                },
            },
        });
    }));
    return result;
};
const getAllPackingMaterial = async (filters) => {
    const where = {
        isDeleted: false,
    };
    if (filters?.search) {
        where.name = {
            contains: filters.search,
        };
    }
    const result = await prisma_1.default.packingMaterial.findMany({
        where,
        include: {
            unit: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    return result;
};
const getPackingMaterialById = async (id) => {
    const result = await prisma_1.default.packingMaterial.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            unit: true,
        },
    });
    if (!result) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Packing material not found");
    }
    return result;
};
const updatePackingMaterial = async (id, payload) => {
    const isExist = await prisma_1.default.packingMaterial.findFirst({
        where: { id, isDeleted: false },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Packing material not found");
    }
    const result = await prisma_1.default.packingMaterial.update({
        where: {
            id,
        },
        data: {
            name: payload.name,
            unitId: payload.unitId ? Number(payload.unitId) : undefined,
            description: payload.description,
            unitPrice: payload.unitPrice !== undefined ? Number(payload.unitPrice) : undefined,
            quantity: payload.quantity !== undefined ? Number(payload.quantity) : undefined,
            alertQuantity: payload.alertQuantity !== undefined
                ? Number(payload.alertQuantity)
                : undefined,
            openingAmount: payload.openingAmount !== undefined
                ? Number(payload.openingAmount)
                : payload.amount !== undefined
                    ? Number(payload.amount)
                    : undefined,
        },
        include: {
            unit: true,
        },
    });
    return result;
};
const deletePackingMaterial = async (id) => {
    const isExist = await prisma_1.default.packingMaterial.findFirst({
        where: {
            id,
        },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Packing material not found");
    }
    const result = await prisma_1.default.packingMaterial.update({
        where: {
            id,
        },
        data: {
            isDeleted: true,
        },
    });
    return result;
};
exports.PackingMaterialsService = {
    createPackingMaterial,
    createPackingMaterialsMany,
    getAllPackingMaterial,
    getPackingMaterialById,
    updatePackingMaterial,
    deletePackingMaterial,
};
//# sourceMappingURL=packingMaterials.service.js.map