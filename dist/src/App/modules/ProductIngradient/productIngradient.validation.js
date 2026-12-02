"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductIngradientValidation = void 0;
const zod_1 = require("zod");
const createProductIngradientSchema = zod_1.z.object({
    body: zod_1.z.object({
        productId: zod_1.z.number({
            message: "Product ID is required",
        }),
        rawMaterialIds: zod_1.z.array(zod_1.z.number()).optional(),
        rawMaterials: zod_1.z
            .array(zod_1.z.union([
            zod_1.z.number(),
            zod_1.z.object({
                id: zod_1.z.number().optional(),
                rawId: zod_1.z.number().optional(),
                ingredienteQty: zod_1.z.number().optional(),
            }),
        ])).optional(),
        packingMaterialIds: zod_1.z.array(zod_1.z.number()).optional(),
        packingMaterials: zod_1.z
            .array(zod_1.z.union([
            zod_1.z.number(),
            zod_1.z.object({
                id: zod_1.z.number().optional(),
                packingId: zod_1.z.number().optional(),
                ingredienteQty: zod_1.z.number().optional(),
            }),
        ])).optional(),
    }),
});
const updateProductIngradientSchema = zod_1.z.object({
    body: zod_1.z.object({
        productId: zod_1.z.number().optional(),
        rawMaterialIds: zod_1.z.array(zod_1.z.number()).optional(),
        rawMaterials: zod_1.z
            .array(zod_1.z.union([
            zod_1.z.number(),
            zod_1.z.object({
                id: zod_1.z.number().optional(),
                rawId: zod_1.z.number().optional(),
                ingredienteQty: zod_1.z.number().optional(),
            }),
        ])).optional(),
        packingMaterialIds: zod_1.z.array(zod_1.z.number()).optional(),
        packingMaterials: zod_1.z
            .array(zod_1.z.union([
            zod_1.z.number(),
            zod_1.z.object({
                id: zod_1.z.number().optional(),
                packingId: zod_1.z.number().optional(),
                ingredienteQty: zod_1.z.number().optional(),
            }),
        ])).optional(),
    }),
});
exports.ProductIngradientValidation = {
    createProductIngradientSchema,
    updateProductIngradientSchema,
};
//# sourceMappingURL=productIngradient.validation.js.map