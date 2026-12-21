import { z } from "zod";

export const salesOrderItemSchema = z.object({
  productId: z.number().int().positive(),
  requestQty: z.number().int().nonnegative(),
  approvedQty: z.number().int().nonnegative().default(0).optional(),
  unitPrice: z.number().nonnegative(),
  status: z.enum(["CONFIRMED", "CANCEL", "APPROVED", "ACTIVE", "BLOCK", "PENDING", "DELETED"]).optional(),
});

const createSalesOrderBodySchema = z.object({
  orderDate: z.string().or(z.date()).optional(),
  partyId: z.number().int().positive().optional(),
  invoiceNo: z.string().optional(),
  orderCreatedBy: z.string().optional(),
  productId: z.number().int().positive().optional(),
  requestQty: z.number().int().nonnegative().optional(),
  approvedQty: z.number().int().nonnegative().default(0).optional(),
  unitPrice: z.number().nonnegative().optional(),
  status: z.enum(["CONFIRMED", "CANCEL", "APPROVED", "ACTIVE", "BLOCK", "PENDING", "DELETED"]).optional(),
  items: z.array(salesOrderItemSchema).optional(),
});

const updateSalesOrderBodySchema = z.object({
  orderDate: z.string().or(z.date()).optional(),
  partyId: z.number().int().positive().nullable().optional(),
  invoiceNo: z.string().nullable().optional(),
  productId: z.number().int().positive().optional(),
  requestQty: z.number().int().nonnegative().optional(),
  approvedQty: z.number().int().nonnegative().optional(),
  unitPrice: z.number().nonnegative().optional(),
  status: z.enum(["CONFIRMED", "CANCEL", "APPROVED", "ACTIVE", "BLOCK", "PENDING", "DELETED"]).optional(),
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