import { StatusCodes } from "http-status-codes";
import { VoucherType, Status, Prisma } from "../../../generated/prisma/client";
import { GenerateVoucherNumber } from "../../../helpars/generateVoucherNumber";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import { IPaginationOptions } from "../../interfaces/pagination";
import AppError from "../../errors/AppError";
import prisma from "../../../shared/prisma";
import { CreateSalesOrder, UpdateSalesOrder } from "./salesOrder.validation";

const getItemData = (payload: CreateSalesOrder) => {
  if (payload.items?.length) {
    return payload.items;
  }
  if (payload.productId && payload.requestQty !== undefined && payload.unitPrice !== undefined) {
    return [{
      productId: payload.productId,
      requestQty: payload.requestQty,
      approvedQty: payload.approvedQty ?? 0,
      unitPrice: payload.unitPrice,
      status: payload.status,
    }];
  }
  throw new AppError(StatusCodes.BAD_REQUEST, "Product, request quantity and unit price are required");
};

const createSalesOrder = async (payload: CreateSalesOrder) => {
  const items = getItemData(payload);
  const voucherNo = await GenerateVoucherNumber("SO");

  return prisma.$transaction(async (tx) => {
    const transactionInfo = await tx.transactionInfo.create({
      data: {
        voucherNo,
        invoiceNo: payload.invoiceNo,
        voucherType: VoucherType.SALES_ORDER,
        partyId: payload.partyId ?? null,
        date: payload.orderDate ? new Date(payload.orderDate) : new Date(),
      },
    });

    if (!payload.orderCreatedBy) {
      throw new AppError(StatusCodes.BAD_REQUEST, "orderCreatedBy is required");
    }

    await tx.salesOrder.createMany({
      data: items.map((item) => ({
        orderDate: payload.orderDate ? new Date(payload.orderDate) : new Date(),
        productId: item.productId,
        orderCreatedBy: payload.orderCreatedBy!,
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

  const where: Prisma.SalesOrderWhereInput = { AND: andConditions };
  const [data, total] = await prisma.$transaction([
    prisma.salesOrder.findMany({
      where,
      skip,
      take: limit,
      orderBy: pagination.sortBy && pagination.sortOrder
        ? { [pagination.sortBy]: pagination.sortOrder }
        : { createdAt: "desc" },
      include: {
        product: true,
        user: { select: { id: true, name: true, email: true, role: true } },
        transactionInfo: { include: { party: true } },
      },
    }),
    prisma.salesOrder.count({ where }),
  ]);

  return { meta: { page, limit, total }, data };
};

const getSalesOrderById = async (id: number) => {
  const result = await prisma.salesOrder.findFirst({
    where: { id, status: { not: Status.DELETED } },
    include: {
      product: true,
      user: { select: { id: true, name: true, email: true, role: true } },
      transactionInfo: { include: { party: true } },
    },
  });
  if (!result) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");
  return result;
};

const updateSalesOrderById = async (id: number, payload: UpdateSalesOrder) => {
  const existing = await prisma.salesOrder.findFirst({
    where: { id, status: { not: Status.DELETED } },
  });
  if (!existing) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  const { partyId, invoiceNo, ...orderData } = payload as any;
  const data: any = { ...orderData };
  if (payload.orderDate) data.orderDate = new Date(payload.orderDate);

  return prisma.$transaction(async (tx) => {
    await tx.salesOrder.update({ where: { id }, data });
    if (partyId !== undefined || invoiceNo !== undefined) {
      await tx.transactionInfo.update({
        where: { id: existing.transactionInfoId },
        data: {
          ...(partyId !== undefined ? { partyId } : {}),
          ...(invoiceNo !== undefined ? { invoiceNo } : {}),
        },
      });
    }
    return tx.salesOrder.findUnique({
      where: { id },
      include: {
        product: true,
        user: { select: { id: true, name: true, email: true, role: true } },
        transactionInfo: { include: { party: true } },
      },
    });
  });
};

const deleteSalesOrderById = async (id: number) => {
  const existing = await prisma.salesOrder.findFirst({
    where: { id, status: { not: Status.DELETED } },
  });
  if (!existing) throw new AppError(StatusCodes.NOT_FOUND, "Sales order not found");

  return prisma.salesOrder.update({
    where: { id },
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
