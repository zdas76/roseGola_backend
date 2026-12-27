import { z } from "zod";

export const salesOrderProductSchema = z.object({
  productId: z.number().int().positive(),
  requestQty: z.number().int().nonnegative(),
  approvedQty: z.number().int().nonnegative().default(0).optional(),
  unitPrice: z.number().nonnegative(),
  status: z
    .enum([
      "CONFIRMED",
      "CANCEL",
      "APPROVED",
      "ACTIVE",
      "BLOCK",
      "PENDING",
      "DELETED",
    ])
    .optional(),
});

const createSalesOrderBodySchema = z.object({
  orderDate: z.string().or(z.date()),
  partyId: z.number().int().positive().optional(),
  orderCreatedBy: z.string(),
  products: z.array(salesOrderProductSchema).min(1),
});

const updateSalesOrderBodySchema = z
  .object({
    orderDate: z.string().or(z.date()),
    partyId: z.number().int().positive().nullable().optional(),
    status: z
      .enum([
        "CONFIRMED",
        "CANCEL",
        "APPROVED",
        "ACTIVE",
        "BLOCK",
        "PENDING",
        "DELETED",
      ])
      .optional(),
    orderCreatedBy: z.string().optional(),
    products: z.array(salesOrderProductSchema).min(1).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required to update a sales order",
  });

const createSalesOrderSchema = z.object({
  body: createSalesOrderBodySchema,
});

const updateSalesOrderSchema = z.object({
  body: updateSalesOrderBodySchema,
});

export type CreateSalesOrder = z.infer<typeof createSalesOrderBodySchema>;
export type UpdateSalesOrder = z.infer<typeof updateSalesOrderBodySchema>;

export const salesOrderValidation = {
  createSalesOrderSchema,
  updateSalesOrderSchema,
};
