import { StatusCodes } from "http-status-codes";
import {
  VoucherType,
  Status,
  Prisma,
  TxStatus,
} from "../../../generated/prisma/client";
import { GenerateVoucherNumber } from "../../../helpars/generateVoucherNumber";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import { IPaginationOptions } from "../../interfaces/pagination";
import AppError from "../../errors/AppError";
import prisma from "../../../shared/prisma";
import { CreateSalesOrder, UpdateSalesOrder } from "./salesOrder.validation";

const createSalesOrder = async (payload: CreateSalesOrder) => {
  const voucherNo = await GenerateVoucherNumber("SO");
  return prisma.$transaction(async (tx) => {
    const transactionInfo = await tx.transactionInfo.create({
      data: {
        voucherNo,
        voucherType: VoucherType.SALES_ORDER,
        partyId: payload.partyId ?? null,
        date: payload.orderDate ? new Date(payload.orderDate) : new Date(),
        generatedBy: payload.orderCreatedBy,
      },
    });
    await tx.salesOrder.createMany({
      data: payload.products.map((item) => ({
        orderDate: payload.orderDate ? new Date(payload.orderDate) : new Date(),
        productId: item.productId,
        transactionInfoId: transactionInfo.id,
        requestQty: item.requestQty,
        approvedQty: item.approvedQty ?? 0,
        unitPrice: item.unitPrice,
        status: item.status ?? Status.PENDING,
      })),
    });

    return tx.salesOrder.findMany({
      where: { transactionInfoId: transactionInfo.id },
      include: {
        product: true,
        user: true,
        transactionInfo: true,
      },
    });
  });
};

const getAllSalesOrders = async (
  params: any,
  pagination: IPaginationOptions,
) => {
  const { page, limit, skip } = paginationHelper.Pagination(pagination);

  const andConditions: any = [{ status: { not: Status.DELETED } }];

  if (params.searchTerm) {
    andConditions.push({
      OR: [
        { transactionInfo: { voucherNo: { contains: params.searchTerm } } },
        { transactionInfo: { invoiceNo: { contains: params.searchTerm } } },
        { product: { name: { contains: params.searchTerm } } },
      ],
    });
  }
  if (params.status) andConditions.push({ status: params.status });
  if (params.productId)
    andConditions.push({ productId: Number(params.productId) });
  if (params.generatedBy)
    andConditions.push({ generatedBy: params.generatedBy });
  if (params.transactionInfoId)
    andConditions.push({ transactionInfoId: Number(params.transactionInfoId) });

  const result = await prisma.transactionInfo.findMany({
    where: {
      voucherType: VoucherType.SALES_ORDER,
    },
    include: {
      party: {
        select: {
          name: true,
        },
      },
      salesOrders: {
        select: {
          id: true,
          orderDate: true,
          transactionInfoId: true,
          requestQty: true,
          unitPrice: true,
          productId: true,
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
  return result;

  // return { meta: { page, limit, total }, data };
};

const getSalesOrderById = async (id: number) => {
  // const existing = await prisma.salesOrder.findFirst({
  //   where: { id, status: { not: Status.DELETED } },
  // });
  // if (!existing) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  const result = await prisma.transactionInfo.findMany({
    where: {
      id: id,
      voucherType: VoucherType.SALES_ORDER,
    },
    include: {
      party: {
        select: {
          id: true,
          name: true,
        },
      },
      salesOrders: {
        select: {
          id: true,
          orderDate: true,
          transactionInfoId: true,
          requestQty: true,
          unitPrice: true,
          productId: true,
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
  if (!result) {
    throw new Error("Sales order not found");
  }
  return result;
};

const updateSalesOrderById = async (id: number, payload: UpdateSalesOrder) => {
  const existing = await prisma.transactionInfo.findFirst({
    where: { id, status: TxStatus.PENDING },
    include: {
      salesOrders: true,
    },
  });
  if (!existing)
    throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  return prisma.$transaction(async (tx) => {
    await prisma.transactionInfo.update({
      where: {
        id: existing.id,
      },
      data: {
        date: payload.orderDate,
      },
    });

    if (payload.products) {
      await prisma.salesOrder.deleteMany({
        where: { transactionInfoId: existing.id },
      });

      await Promise.all(
        payload.products.map(
          async (item) =>
            await tx.salesOrder.create({
              data: {
                transactionInfoId: existing.id,
                orderDate: new Date(payload.orderDate),
                productId: item.productId,
                requestQty: item.requestQty,
                approvedQty: item.approvedQty ?? 0,
                unitPrice: item.unitPrice,
              },
            }),
        ),
      );
    }
  });
};

const updateSalesOrderStatus = async (
  transactionInfoId: number,
  payload: { status: TxStatus },
) => {
  const existing = await prisma.transactionInfo.findUnique({
    where: { id: transactionInfoId },
  });
  if (!existing) {
    throw new AppError(StatusCodes.NOT_FOUND, "Transaction not found");
  }
  return prisma.transactionInfo.update({
    where: { id: transactionInfoId },
    data: {
      status: payload.status,
    },
  });
};

const deleteSalesOrderById = async (id: number) => {
  const existing = await prisma.salesOrder.findFirst({
    where: { id, status: { not: Status.DELETED } },
  });
  if (!existing)
    throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  return prisma.salesOrder.updateMany({
    where: { transactionInfoId: existing.transactionInfoId },
    data: { status: Status.DELETED },
  });
};

export const SalesOrderService = {
  createSalesOrder,
  getAllSalesOrders,
  getSalesOrderById,
  updateSalesOrderById,
  deleteSalesOrderById,
  updateSalesOrderStatus,
};
