import { z } from "zod";
import { UserRole } from "../../../generated/prisma/enums";

export const createUserSchema = z.object({
  name: z
    .string({ message: "Name is required" })
    .min(1, "Name is required")
    .max(50, "Name must be at most 50 characters"),

  email: z
    .string({ message: "Email is required" })
    .email("Invalid email address")
    .max(30, "Email must be at most 30 characters"),

  password: z
    .string({ message: "Password is required" })
    .min(6, "Password must be at least 6 characters"),

  phone: z
    .string({ message: "Mobile number is required" })
    .min(1, "Mobile number is required")
    .max(14, "Mobile number must be at most 14 characters"),

  designationId: z
    .number({ message: "Designation is required" })
    .int("Invalid designation ID")
    .positive("Invalid designation ID"),

  role: z.enum(UserRole, {
    message: "Invalid user role",
  }),
});
export type TUser = z.infer<typeof createUserSchema>

export const updateUserSchema = z.object({
  name: z.string({ message: "Name is required" })
    .min(1, "Name is required")
    .max(50, "Name must be at most 50 characters")
    .optional(),

  email: z.string({ message: "Email is required" })
    .email("Invalid email address")
    .max(30, "Email must be at most 30 characters")
    .optional(),

  phone: z.string({ message: "Mobile number is required" })
    .min(1, "Mobile number is required")
    .max(14, "Mobile number must be at most 14 characters")
    .optional(),

  designationId: z.number({
    message: "Designation is required",
  })
    .int("Designation ID must be an integer")
    .positive("Invalid designation ID")
    .optional(),

  role: z.enum(UserRole, {
    message: "Invalid user role",
  }).optional(),
});

export const userValidaton = {
  createUserSchema,
  updateUserSchema,
};
