"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpItemValidation = void 0;
const zod_1 = require("zod");
const createProductionExpItemSchema = zod_1.z.object({
    body: zod_1.z.object({
        expItemName: zod_1.z
            .string({
            message: "Expense item name is required",
        })
            .min(1, "Expense item name cannot be empty"),
        // expDuration: z.number().optional().default(0),
        unitRate: zod_1.z.number().optional().default(0),
    }),
});
const updateProductionExpItemSchema = zod_1.z.object({
    body: zod_1.z.object({
        expItemName: zod_1.z.string().min(1, "Expense item name cannot be empty").optional(),
        // expDuration: z.number().optional(),
        unitRate: zod_1.z.number().optional(),
    }),
});
exports.ProductionExpItemValidation = {
    createProductionExpItemSchema,
    updateProductionExpItemSchema,
};
//# sourceMappingURL=ProductionExpItem.validation.js.map