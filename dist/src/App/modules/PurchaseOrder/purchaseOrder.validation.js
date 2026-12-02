"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.purchaseOrderValidaton = void 0;
const zod_1 = __importDefault(require("zod"));
const purchaseOrderInventoryItemSchema = zod_1.default.object({
    productId: zod_1.default.number().optional(),
    rawId: zod_1.default.number().optional(),
    unitPrice: zod_1.default.number().default(0),
    quantity: zod_1.default.number().default(0),
    amount: zod_1.default.number().optional(),
    remarks: zod_1.default.string()
});
const createPurchaseOrderSchema = zod_1.default.object({
    date: zod_1.default.string(),
    partyId: zod_1.default.number(),
    inventory: zod_1.default.array(purchaseOrderInventoryItemSchema).optional(),
});
const updatePurchaseOrderSchema = zod_1.default.object({
    date: zod_1.default.string().datetime().or(zod_1.default.date()).optional(),
    partyId: zod_1.default.number().optional(),
    status: zod_1.default
        .enum([
        "ACTIVE",
        "DELETED",
        "PUSH",
        "BLOCK",
        "PENDING",
        "CHECKED",
        "CLOSED",
        "CONVERTED",
    ])
        .optional(),
    purchaseOrder: zod_1.default.array(purchaseOrderInventoryItemSchema).optional(),
});
exports.purchaseOrderValidaton = {
    createPurchaseOrderSchema,
    updatePurchaseOrderSchema,
};
//# sourceMappingURL=purchaseOrder.validation.js.map