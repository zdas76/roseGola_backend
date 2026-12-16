import { Prisma } from "../../../generated/prisma/client";

export const designationInclude = {
  users: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      status: true,
    },
  },
} satisfies Prisma.DesignationInclude;

export const designationFilterFields = ["searchTerm"];

export const designationPaginationFields = [
  "page",
  "limit",
  "sortBy",
  "sortOrder",
];
