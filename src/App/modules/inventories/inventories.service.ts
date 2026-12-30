import { date } from "zod";

import prisma from "../../../shared/prisma";
import AppError from "../../errors/AppError";
import { StatusCodes } from "http-status-codes";
import { Department, Inventory } from "../../../generated/prisma/client";
import { APPROVED_TX_STATUSES } from "../../../helpars/ApproveTxStatus";

const getInventory = async () => {
  return await prisma.inventory.findMany({
    where: {
      transactionInfo: {
        status: {
          in: APPROVED_TX_STATUSES,
        },
      }
    },
    orderBy: [{ productId: "asc" }, { rawId: "asc" }],
  });
};
const getInventoryById = async (id: number) => {
  return await prisma.inventory.findFirst({
    where: {
      id,
    },
    include: {
      product: true,
      raWMaterial: true,
    },
  });
};

const getInventoryAggValueById = async (query: { department: Department; itemType: string, productId?: number | undefined, rawId?: number | undefined; packingMaterialId?: number | undefined }) => {
  if (query.itemType === "product") {
    let startDate: Date | undefined;
    const getDate = await prisma.inventory.findFirst({
      where: {
        productId: Number(query.productId),
        isOpening: true,
        department: query.department
      },
      orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
      startDate = getDate?.date;
    } else if (!getDate) {
      const getDate = await prisma.inventory.findFirst({
        where: {
          productId: Number(query.productId),
          department: query.department
        },
        orderBy: [{ id: "asc" }],
      });
      startDate = getDate?.date
    } else {
      throw new Error("No Product Found")
    }
    if (startDate) {
      startDate = new Date(startDate);
      startDate.setHours(0, 0, 0, 0);
    }
    const result = await prisma.inventory.aggregate({
      where: {
        productId: Number(query.productId),
        department: query.department,
        date: {
          gte: startDate,
        },
      },
      _sum: {
        quantityAdd: true,
        quantityLess: true,
        debitAmount: true,
        creditAmount: true,
        integratedDebitAmount: true,
        integratedCreditAmount: true,
      },
    });
    // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
    const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!)
    const netAmount = Number(result._sum.debitAmount!) - Number(result._sum.creditAmount!);
    const netIntegratedAmount = Number((Number(result._sum.integratedDebitAmount!) - Number(result._sum.integratedCreditAmount!)).toFixed(2));
    // console.log(netAmount)

    return { netQuantity, netAmount, netIntegratedAmount };
  }

  if (query.itemType === "raw") {
    let startDate: Date | undefined;
    const getDate = await prisma.inventory.findFirst({
      where: {
        rawId: Number(query.rawId),
        isOpening: true,
        department: query.department
      },
      orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
      startDate = getDate?.date;
    } else if (!getDate) {
      const getDate = await prisma.inventory.findFirst({
        where: {
          rawId: Number(query.rawId),
          department: query.department
        },
        orderBy: [{ id: "asc" }],
      });
      startDate = getDate?.date
    } else {
      throw new Error("No Product Found")
    }
    if (startDate) {
      startDate = new Date(startDate);
      startDate.setHours(0, 0, 0, 0);
    }
    const result = await prisma.inventory.aggregate({
      where: {
        rawId: Number(query.rawId),
        department: query.department,
        date: {
          gte: startDate
        },
      },
      _sum: {
        quantityAdd: true,
        quantityLess: true,
        debitAmount: true,
        creditAmount: true,
        integratedDebitAmount: true,
        integratedCreditAmount: true,
      },
    });
    // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
    const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
    const netAmount = Number(result._sum.debitAmount!) - Number(result._sum.creditAmount!);

    const netIntegratedAmount = Number((Number(result._sum.integratedDebitAmount!) - Number(result._sum.integratedCreditAmount!)).toFixed(2));

    return { netQuantity, netAmount, netIntegratedAmount };
  }
  if (query.itemType === "pmmaterial") {
    let startDate: Date | undefined;
    const getDate = await prisma.pMInventory.findFirst({
      where: {
        packingMaterialId: Number(query.packingMaterialId),
        isOpening: true,
        department: query.department
      },
      orderBy: [{ id: "desc" }],
    });
    if (getDate && getDate.date) {
      startDate = getDate?.date;
    } else if (!getDate) {
      const getDate = await prisma.pMInventory.findFirst({
        where: {
          packingMaterialId: Number(query.packingMaterialId),
          department: query.department
        },
        orderBy: [{ id: "asc" }],
      });
      startDate = getDate?.date
    } else {
      throw new Error("No Product Found")
    }
    if (startDate) {
      startDate = new Date(startDate);
      startDate.setHours(0, 0, 0, 0);
    }

    const result = await prisma.pMInventory.aggregate({
      where: {
        packingMaterialId: Number(query.packingMaterialId),
        department: query.department,
        date: {
          gte: startDate,
        },
      },
      _sum: {
        quantityAdd: true,
        quantityLess: true,
        debitAmount: true,
        creditAmount: true,
        integratedDebitAmount: true,
        integratedCreditAmount: true,
      },
    });

    // const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!);
    const netQuantity = Number(result._sum.quantityAdd!) - Number(result._sum.quantityLess!)
    const netAmount = Number(result._sum.debitAmount!) - Number(result._sum.creditAmount!);
    const netIntegratedAmount = Number(result._sum.integratedDebitAmount!) - Number(result._sum.integratedCreditAmount!)

    return { netQuantity, netAmount, netIntegratedAmount };
  }
};

const updateInventory = async (id: number, payload: Inventory) => {
  return await prisma.inventory.updateMany({
    where: {},
    data: {},
  });
};

//get last rate of raw material
const getLastRawMaterialRate = async (ids: number[]) => {
  const result = await Promise.all(
    ids.map(async (id) => {
      return await prisma.inventory.findFirst({
        where: {
          rawId: id,
        },
        orderBy: [{ id: "desc" }],
        select: {
          rawId: true,
          unitPrice: true,
          quantityAdd: true,
        },
      });
    }),
  );
  return result;
};

const getLastVoucherQty = async (queryIds: {
  rawId?: number;
  pmMaterialId?: number;
}) => {
  let result;
  if (queryIds.rawId !== undefined) {
    const resultres = await prisma.inventory.findFirst({
      where: {
        rawId: queryIds?.rawId,
      },
      orderBy: [{ transactionId: "desc" }],
      select: {
        rawId: true,
        quantityLess: true,
      },
    });
    result = resultres;
  }
  if (queryIds?.pmMaterialId !== undefined) {
    const pmresult = await prisma.pMInventory.findFirst({
      where: {
        packingMaterialId: queryIds.pmMaterialId,
      },
      orderBy: [{ transactionId: "desc" }],
      select: {
        id: true,
        quantityLess: true,
      },
    });
    result = pmresult;
  }
  return result;
};

export const InventoryService = {
  getInventory,
  getInventoryById,
  getInventoryAggValueById,
  updateInventory,
  // deleteInventory,
  getLastVoucherQty,
  getLastRawMaterialRate,
};
