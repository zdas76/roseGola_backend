"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductIngradientService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_codes_1 = require("http-status-codes");
const ingredientInclude = {
    ingredientRawMaterials: {
        select: {
            id: true,
            rawId: true,
            rawMaterials: {
                select: {
                    id: true,
                    name: true,
                    unitPrice: true,
                    unit: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    },
    ingredientPackingMaterial: {
        select: {
            id: true,
            packingMaterialId: true,
            packingMaterial: {
                select: {
                    id: true,
                    name: true,
                    unitPrice: true,
                    unit: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    },
    ingredientExpneseItems: {
        select: {
            id: true,
            productionExpenssItemId: true,
            productionExpenseItem: {
                select: {
                    id: true,
                    expItemName: true,
                    unitRate: true,
                },
            },
        },
    },
};
const createProductIngradient = async (payload) => {
    const { productId, packingMaterials, rawMaterials, ingredientExpneseItems } = payload;
    const product = await prisma_1.default.product.findUnique({
        where: { id: productId },
    });
    if (!product) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product not found");
    }
    const result = await prisma_1.default.$transaction(async (tx) => {
        const created = await tx.productionIngradient.create({
            data: {
                productId,
                ingredientRawMaterials: {
                    createMany: {
                        data: rawMaterials.map((item) => ({
                            rawId: Number(item),
                        })),
                    },
                },
                ingredientPackingMaterial: {
                    createMany: {
                        data: packingMaterials.map((item) => ({
                            packingMaterialId: Number(item),
                        })),
                    },
                },
                ingredientExpneseItems: {
                    createMany: {
                        data: ingredientExpneseItems.map((item) => ({
                            productionExpenssItemId: Number(item),
                        })),
                    },
                },
            },
            include: {
                ingredientRawMaterials: true,
                ingredientPackingMaterial: true,
                ingredientExpneseItems: true,
            },
        });
        const finalResult = await tx.productionIngradient.findUnique({
            where: { id: created.id },
            include: ingredientInclude,
        });
        return {
            ...finalResult,
            product,
        };
    });
    return result;
};
const getAllProductIngradients = async (filters) => {
    const where = {};
    if (filters?.productId) {
        where.productId = Number(filters.productId);
    }
    const result = await prisma_1.default.productionIngradient.findMany({
        where,
        include: ingredientInclude,
        orderBy: {
            createdAt: "desc",
        },
    });
    const productIds = Array.from(new Set(result.map((item) => item.productId)));
    const products = await prisma_1.default.product.findMany({
        where: { id: { in: productIds } },
        include: {
            unit: true,
            subCategory: true,
        },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));
    return result.map((item) => ({
        ...item,
        product: productMap.get(item.productId) || null,
    }));
};
const getProductIngradientById = async (id) => {
    const result = await prisma_1.default.productionIngradient.findUnique({
        where: { id },
        include: ingredientInclude,
    });
    if (!result) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product ingradient not found");
    }
    const product = await prisma_1.default.product.findUnique({
        where: { id: result.productId },
        include: {
            unit: true,
            subCategory: true,
        },
    });
    return {
        ...result,
        product: product || null,
    };
};
const getProductionIngradientByProductId = async (productId) => {
    const result = await prisma_1.default.productionIngradient.findFirst({
        where: { productId },
        include: ingredientInclude,
    });
    if (!result) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product ingradient not found for this product");
    }
    const product = await prisma_1.default.product.findUnique({
        where: { id: productId },
        include: {
            unit: true,
            subCategory: true,
        },
    });
    return {
        ...result,
        product: product || null,
    };
};
const updateProductIngradientById = async (ingredientid, payload) => {
    const isExist = await prisma_1.default.productionIngradient.findUnique({
        where: { id: ingredientid },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product ingradient not found");
    }
    const targetProductId = payload.productId
        ? Number(payload.productId)
        : isExist.productId;
    if (payload.productId) {
        const productExists = await prisma_1.default.product.findUnique({
            where: { id: targetProductId },
        });
        if (!productExists) {
            throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Product not found");
        }
    }
    // update or
    const result = await prisma_1.default.$transaction(async (tx) => {
        const created = await tx.productionIngradient.update({
            where: {
                id: ingredientid,
            },
            data: {
                ingredientRawMaterials: {
                    deleteMany: {},
                    createMany: {
                        data: payload.rawMaterials.map((item) => ({
                            rawId: Number(item),
                        })),
                    },
                },
                ingredientPackingMaterial: {
                    deleteMany: {},
                    createMany: {
                        data: payload.packingMaterials.map((item) => ({
                            packingMaterialId: Number(item),
                        })),
                    },
                },
                ingredientExpneseItems: {
                    deleteMany: {},
                    createMany: {
                        data: payload.ingredientExpneseItems.map((item) => ({
                            productionExpenssItemId: Number(item),
                        })),
                    },
                },
            },
            include: {
                ingredientRawMaterials: true,
                ingredientPackingMaterial: true,
                ingredientExpneseItems: true,
            },
        });
        const finalResult = await tx.productionIngradient.findUnique({
            where: { id: created.id },
            include: ingredientInclude,
        });
        return {
            ...finalResult,
        };
    });
    return result;
};
const deleteIngredient = async (ingredientId) => {
    const result = await prisma_1.default.productionIngradient.delete({
        where: {
            id: ingredientId,
        },
    });
    return result;
};
exports.ProductIngradientService = {
    createProductIngradient,
    getAllProductIngradients,
    getProductIngradientById,
    updateProductIngradientById,
    deleteIngredient,
};
//# sourceMappingURL=productIngradient.service.js.map