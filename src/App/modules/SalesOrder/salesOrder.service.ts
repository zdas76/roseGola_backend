import { StatusCodes } from "http-status-codes";
import { VoucherType, Status, Prisma, TxStatus } from "../../../generated/prisma/client";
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
      },
    });
    await tx.salesOrder.createMany({
      data: payload.products.map((item) => ({
        orderDate: payload.orderDate ? new Date(payload.orderDate) : new Date(),
        productId: item.productId,
        orderCreatedBy: payload.orderCreatedBy,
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

const getAllSalesOrders = async (params: any, pagination: IPaginationOptions) => {
  const { page, limit, skip } = paginationHelper.Pagination(pagination);

  const andConditions: Prisma.SalesOrderWhereInput[] = [
    { status: { not: Status.DELETED } },
  ];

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
  if (params.productId) andConditions.push({ productId: Number(params.productId) });
  if (params.orderCreatedBy) andConditions.push({ orderCreatedBy: params.orderCreatedBy });
  if (params.transactionInfoId) andConditions.push({ transactionInfoId: Number(params.transactionInfoId) });


  const result = await prisma.transactionInfo.findMany({
    where: {
      voucherType: VoucherType.SALES_ORDER
    },
    include: {
      party: {
        select: {
          name: true
        }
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
              name: true
            }
          }
        }
      },
    }
  })
  return result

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
          name: true
        }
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
              name: true
            }
          }
        }
      },
    }
  });
  if (!result) {
    throw new Error("Sales order not found")
  }
  return result
};

const updateSalesOrderById = async (id: number, payload: UpdateSalesOrder) => {
  console.log(id, payload)
  const existing = await prisma.salesOrder.findFirst({
    where: { id, status: { not: Status.DELETED } },
  });
  if (!existing) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  return prisma.$transaction(async (tx) => {
    const orderDate = payload.orderDate ? new Date(payload.orderDate) : undefined;
    if (payload.partyId !== undefined || orderDate !== undefined) {
      await tx.transactionInfo.update({
        where: { id: existing.transactionInfoId },
        data: {
          ...(payload.partyId !== undefined ? { partyId: payload.partyId } : {}),
          ...(orderDate !== undefined ? { date: orderDate } : {}),
        },
      });
    }
    if (payload.products) {
      await tx.salesOrder.deleteMany({
        where: { transactionInfoId: existing.transactionInfoId },
      });
      await tx.salesOrder.createMany({
        data: payload.products.map((item) => ({
          orderDate: orderDate ?? existing.orderDate,
          productId: item.productId,
          orderCreatedBy: payload.orderCreatedBy ?? existing.orderCreatedBy,
          transactionInfoId: existing.transactionInfoId,
          requestQty: item.requestQty,
          approvedQty: item.approvedQty ?? 0,
          unitPrice: item.unitPrice,
          status: item.status ?? payload.status ?? existing.status,
        })),
      });
    } else {
      await tx.salesOrder.updateMany({
        where: { transactionInfoId: existing.transactionInfoId },
        data: {
          ...(orderDate !== undefined ? { orderDate } : {}),
          ...(payload.orderCreatedBy !== undefined ? { orderCreatedBy: payload.orderCreatedBy } : {}),
          ...(payload.status !== undefined ? { status: payload.status } : {}),
        },
      });
    }

    return tx.salesOrder.findMany({
      where: { transactionInfoId: existing.transactionInfoId },
      include: {
        product: true,
        user: { select: { id: true, name: true, email: true, role: true } },
        transactionInfo: { include: { party: true } },
      },
    });
  });
};

const updateSalesOrderStatus = async (
  transactionInfoId: number,
  payload: { status: TxStatus }
) => {
  const existing = await prisma.transactionInfo.findUnique({
    where: { id: transactionInfoId },
  });
  if (!existing) {
    throw new AppError(
      StatusCodes.NOT_FOUND,
      "Transaction not found"
    );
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
  if (!existing) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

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
};
