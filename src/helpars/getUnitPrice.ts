import { StatusCodes } from "http-status-codes";
import AppError from "../App/errors/AppError";
import prisma from "../shared/prisma";
import { Department, Status, TxStatus } from "../generated/prisma/client";

export const getUnitPriceFromRawInventory = async (
  rawMaterialId: number,
  department: Department,
) => {
  const isexist = await prisma.rawMaterial.findFirst({
    where: { id: rawMaterialId },
  });
  if (!isexist) {
    throw new AppError(StatusCodes.NOT_FOUND, "raw materials not found");
  }
  let startDate;
  const getDate = await prisma.inventory.findFirst({
    where: {
      rawId: Number(rawMaterialId),
      isOpening: true,
      department: department,
    },
    orderBy: [{ id: "desc" }],
  });
  if (getDate && getDate.date) {
    startDate = getDate?.date;
  } else if (!getDate) {
    const getDate = await prisma.inventory.findFirst({
      where: {
        rawId: Number(rawMaterialId),
        department: department,
      },
      orderBy: [{ id: "asc" }],
    });
    startDate = getDate?.date
  } else {
    throw new Error("No Product Found")
  }
  const rawtotal = await prisma.inventory.aggregate({
    _sum: {
      quantityAdd: true,
      quantityLess: true,
      debitAmount: true,
      integratedDebitAmount: true,
      creditAmount: true,
      integratedCreditAmount: true,
    },
    where: {
      date: {
        gte: startDate,
      },
      rawId: rawMaterialId,
      department: department,
      transactionInfo: {
        status: {
          in: [TxStatus.COMPLETE, TxStatus.CONFIRMED, TxStatus.APPROVED],
        },
      }
    },
  });

  const totalqty =
    Number(rawtotal._sum.quantityAdd ?? 0) -
    Number(rawtotal._sum.quantityLess ?? 0);
  const totalamount =
    Number(rawtotal._sum.debitAmount || 0) -
    Number(rawtotal._sum.creditAmount || 0);
  const totalIntegretedamount =
    Number(rawtotal._sum.integratedDebitAmount || 0) -
    Number(rawtotal._sum.integratedCreditAmount || 0);
  const unitPrice = totalqty > 0 ? totalamount / totalqty : 0;
  const integretedUnitePrice =
    totalqty > 0 ? totalIntegretedamount / totalqty : 0;

  return { unitPrice, integretedUnitePrice, totalqty };
};

export const getUnitPriceFromPmInventory = async (
  packingMaterialId: number,
  department: Department,
) => {
  const isexist = await prisma.packingMaterial.findFirst({
    where: { id: packingMaterialId },
  });
  if (!isexist) {
    throw new AppError(StatusCodes.NOT_FOUND, "packing materials not found");
  }
  let startDate;
  const getDate = await prisma.inventory.findFirst({
    where: {
      rawId: Number(packingMaterialId),
      isOpening: true,
      department: department,
    },
    orderBy: [{ id: "desc" }],
  });
  if (getDate && getDate.date) {
    startDate = getDate?.date;
  } else if (!getDate) {
    const getDate = await prisma.inventory.findFirst({
      where: {
        rawId: Number(packingMaterialId),
        department: department,
        transactionInfo: {
          status: {
            in: [TxStatus.COMPLETE, TxStatus.CONFIRMED, TxStatus.APPROVED],
          },
        }
      },
      orderBy: [{ id: "asc" }],
    });
    startDate = getDate?.date
  } else {
    throw new Error("No Product Found")
  }
  const rawtotal = await prisma.pMInventory.aggregate({
    _sum: {
      quantityAdd: true,
      quantityLess: true,
      debitAmount: true,
      integratedDebitAmount: true,
      creditAmount: true,
      integratedCreditAmount: true,
    },
    where: {
      date: {
        gte: startDate,
      },
      packingMaterialId: packingMaterialId,
      department: department,
      transactionInfo: {
        status: {
          in: [TxStatus.COMPLETE, TxStatus.CONFIRMED, TxStatus.APPROVED],
        },
      }
    },
  });
  const totalqty =
    Number(rawtotal._sum.quantityAdd ?? 0) -
    Number(rawtotal._sum.quantityLess ?? 0);
  const totalamount =
    Number(rawtotal._sum.debitAmount || 0) -
    Number(rawtotal._sum.creditAmount || 0);
  const totalIntegretedamount =
    Number(rawtotal._sum.integratedDebitAmount || 0) -
    Number(rawtotal._sum.integratedCreditAmount || 0);
  const pmUnitPrice = totalqty > 0 ? totalamount / totalqty : 0;
  const PmintegretedUnitePrice =
    totalqty > 0 ? totalIntegretedamount / totalqty : 0;

  return { pmUnitPrice, PmintegretedUnitePrice, totalqty };
};

interface IProductUnitPrice {
  productIntegretedUnitePrice: number;
  productUnitPrice: number;
  totalqty: number;
}

export const getUnitPriceFromProduct = async (
  prodcutId: number,
  department: Department,
): Promise<IProductUnitPrice> => {
  const isexist = await prisma.product.findFirst({
    where: { id: prodcutId },
  });
  if (!isexist) {
    throw new AppError(StatusCodes.NOT_FOUND, "Product not found");
  }
  let startDate;
  const getDate = await prisma.inventory.findFirst({
    where: {
      rawId: Number(prodcutId),
      isOpening: true,
      department: department,
      transactionInfo: {
        status: {
          in: [TxStatus.COMPLETE, TxStatus.CONFIRMED, TxStatus.APPROVED],
        },
      }
    },
    orderBy: [{ id: "desc" }],
  });
  if (getDate && getDate.date) {
    startDate = getDate?.date;
  } else if (!getDate) {
    const getDate = await prisma.inventory.findFirst({
      where: {
        rawId: Number(prodcutId),
        department: department,
      },
      orderBy: [{ id: "asc" }],
    });
    startDate = getDate?.date
  } else {
    throw new Error("No Product Found")
  }
  const productiUnitInfo = await prisma.inventory.aggregate({
    _sum: {
      quantityAdd: true,
      quantityLess: true,
      debitAmount: true,
      integratedDebitAmount: true,
      creditAmount: true,
      integratedCreditAmount: true,
    },
    where: {
      date: {
        gte: startDate,
      },
      productId: prodcutId,
      department: department,
      transactionInfo: {
        status: {
          in: [TxStatus.COMPLETE, TxStatus.CONFIRMED, TxStatus.APPROVED],
        },
      }
    },
  });

  const totalqty =
    Number(productiUnitInfo._sum.quantityAdd ?? 0) -
    Number(productiUnitInfo._sum.quantityLess ?? 0);

  const totalamount =
    Number(productiUnitInfo._sum.debitAmount ?? 0) -
    Number(productiUnitInfo._sum.creditAmount ?? 0);

  const totalIntegretedamount =
    Number(productiUnitInfo._sum.integratedDebitAmount ?? 0) -
    Number(productiUnitInfo._sum.integratedCreditAmount ?? 0);

  const productUnitPrice = totalqty
    ? totalamount / totalqty
    : 0;

  const productIntegretedUnitePrice = totalqty
    ? totalIntegretedamount / totalqty
    : 0;

  return {
    productIntegretedUnitePrice,
    productUnitPrice,
    totalqty,
  };
};

