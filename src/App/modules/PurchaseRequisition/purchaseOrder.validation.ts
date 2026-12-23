import z from "zod";

const purchaseOrderInventoryItemSchema = z.object({
  productId: z.number().optional(),
  rawId: z.number().optional(),
  packingMaterialId: z.number().optional(),
  unitPrice: z.number().default(0).optional(),
  quantity: z.number().default(0),
  amount: z.number().optional(),
  remarks: z.string().optional()

});

const createPurchaseOrderSchema = z.object({
  note: z.string().optional(),
  date: z.string(),
  partyId: z.number(),
  userId: z.string(),
  requisitionType: z.enum(["RAW", "PRODUCT", "PACKING"]),
  requisitionInventoryItems: z.array(purchaseOrderInventoryItemSchema).optional(),
});

export type PurchaseOrderInventoryItem = z.infer<
  typeof purchaseOrderInventoryItemSchema
>;
export type CreatePurchaseOrder = z.infer<typeof createPurchaseOrderSchema>;

const updatePurchaseOrderSchema = z.object({
  date: z.string().datetime().or(z.date()).optional(),
  partyId: z.number().optional(),
  status: z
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
  purchaseOrder: z.array(purchaseOrderInventoryItemSchema).optional(),
});

export type UpdatePurchaseOrder = z.infer<typeof updatePurchaseOrderSchema>;

export const purchaseOrderValidaton = {
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
};
