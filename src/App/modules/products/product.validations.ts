import z from "zod";

const CreateProductValidationSchema = z.object({
  body: z.object({
    name: z.string({ message: "Product name is required" }).trim(),
    description: z.string({
      message: "Product Description is required",
    }).optional(),
    minimumSalePrice: z.number().optional(),
    subCategoryId: z.number(),
    minPrice: z.number().optional(),
    color: z.string().optional(),
    size: z.number().optional(),
    alertQuantity: z.number().optional(),
  }),
});

const updateProductValidationSchema = z.object({
  body: z.object({
    name: z
      .string({ message: "Product name is required" })
      .trim()
      .optional(),
    description: z
      .string({
        message: "Product Description is required",
      })
      .optional(),
    subCategoryId: z.number().optional(),
    minPrice: z.number().optional(),
    color: z.string().optional(),
    size: z.number().optional(),
  }),
});

export const ProductValidation = {
  CreateProductValidationSchema,
  updateProductValidationSchema,
};
