import prisma from "../../../shared/prisma";
import AppError from "../../errors/AppError";
import { StatusCodes } from "http-status-codes";
import { TcreateProduct } from "./product.type";
import { Department } from "../../../generated/prisma/enums";
import { Product } from "../../../generated/prisma/client";

const createProduct = async (payload: TcreateProduct) => {
  const isExist = await prisma.product.findFirst({
    where: {
      name: payload.name,
      isDeleted: false,
    },
  });

  if (isExist) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "This product is already existed",
    );
  }
  const result = await prisma.product.create({
    data: {
      name: payload.name,
      description: payload.description || "",
      unitId: payload.unitId,
      subCategoryId: payload.subCategoryId,
      minPrice: payload.minPrice || 0,
      minimumSalePrice: payload.minimumSalePrice,
      size: Number(payload.size),
      openingDate: new Date(payload.initialStock.date),
      openingAmount: Number(payload.initialStock.amount),
      quantity: payload.initialStock.quantity,
      unitPrice: payload.initialStock.unitPrice,
      alertQuantity: payload.alertQuantity || 0,
      inventory: {
        create: {
          date: payload.initialStock.date,
          department: Department.FG_STORE,
          unitPrice: payload.initialStock.unitPrice,
          quantityAdd: payload.initialStock.quantity,
          debitAmount: Number(payload.initialStock.amount),
          isOpening: true,
        },
      },
    },
  });
  return result;
};

const gerProduct = async () => {
  const result = await prisma.product.findMany({
    where: {
      isDeleted: false
    },
    include: {
      unit: {
        select: {
          id: true,
          name: true,
        },
      },
      subCategory: {
        select: {
          subCategoryName: true,
        },
      },
    },
    orderBy: {
      id: "desc"
    }
  });

  return result;
};

const gerProductById = async (id: number) => {
  const result = await prisma.product.findFirst({
    where: {
      id: id,
      isDeleted: true
    },
  });

  return result;
};

const updateProductById = async (id: number, payload: Partial<Product>) => {
  const isExist = await prisma.product.findFirst({
    where: { id: id },
  });

  if (!isExist) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No product found");
  }

  const result = await prisma.product.update({
    where: {
      id: id,
    },
    data: {
      name: payload.name,
      description: payload.description,
      unitId: payload.unitId,
      subCategoryId: payload.subCategoryId,
      minPrice: payload.minPrice || 0,
      minimumSalePrice: payload.minimumSalePrice,
      size: payload.size,
      alertQuantity: payload.alertQuantity,
    },
  });

  return result;
};

const deleteProductById = async (id: number) => {
  const isExist = await prisma.product.findFirst({
    where: { id: id },
  });

  if (!isExist) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No product found");
  }

  const result = await prisma.product.update({
    where: {
      id: id,
    },
    data: {
      isDeleted: true,
    },
  });

  return result;
};

export const ProductService = {
  createProduct,
  gerProduct,
  gerProductById,
  updateProductById,
  deleteProductById,
};
