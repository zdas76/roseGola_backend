import prisma from "../../../shared/prisma";
import { StatusCodes } from "http-status-codes";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import { IPaginationOptions } from "../../interfaces/pagination";
import { PurchaseOrderSearchAbleFields } from "./purchaseOrder.constant";
import AppError from "../../errors/AppError";
import { GenerateVoucherNumber } from "../../../helpars/generateVoucherNumber";

import {
  CreatePurchaseOrder,
  UpdatePurchaseOrder,
} from "./purchaseOrder.validation";
import { NoteStatus, Prisma, Status, UserRole } from "../../../generated/prisma/client";
import { noteStatus } from "../notes/notes.const";
import { TUser } from "../User/user.validation";

const createPurchaseOrder = async (payload: CreatePurchaseOrder) => {
  const orderNo = await GenerateVoucherNumber("ReqO");

  const isExist = await prisma.purchaseOrderInfo.findFirst({
    where: {
      orderNo: orderNo,
    },
  });

  if (isExist) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "This Requisition Number Already Exist",
    );
  }

  const PurchsedOrder = await prisma.$transaction(async (tx) => {
    const orderInfo = await tx.purchaseOrderInfo.create({
      data: {
        orderNo,
        requisitionType: payload.requisitionType,
        date: new Date(payload.date),
        partyId: payload.partyId,
      },
    });

    if (payload.requisitionInventoryItems?.length) {
      await Promise.all(
        payload.requisitionInventoryItems.map((item) =>
          tx.purchaseOrderInventory.create({
            data: {
              purchaseOrderId: orderInfo.id,
              productId: item.productId || null,
              rawId: item.rawId || null,
              packingMaterialId: item.packingMaterialId || null,
              quantity: item.quantity,
              remarks: item.remarks,
            },
          }),
        ),
      );
    }
    const notes = await tx.notes.create({
      data: {
        note: payload.note || "",
        referenceNo: orderNo,
        purchaseOrderInfoId: orderInfo.id,
        status: noteStatus.PENDING,
        noteTime: new Date(),
        userId: payload.userId,
      },
    });

    return { ...orderInfo, notes };
  });

  const resutl = await prisma.purchaseOrderInfo.findFirst({
    where: {
      id: PurchsedOrder.id,
    },
    select: {
      purchaseOrder: {
        select: {
          productId: true,
          rawId: true,
          quantity: true,
        },
      },
    },
  });

  return resutl;
};

const getAllPurchaseOrders = async (
  params: any,
  paginat: IPaginationOptions,
) => {
  const { page, limit, skip } = paginationHelper.Pagination(paginat);

  const { searchTerm, ...filterData } = params;

  const andCondition: Prisma.PurchaseOrderInfoWhereInput[] = [];

  if (params.searchTerm) {
    andCondition.push({
      OR: PurchaseOrderSearchAbleFields.map((field) => ({
        [field]: {
          contains: params.searchTerm,
        },
      })),
    });
  }

  if (params?.status) {
    andCondition.push({
      status: params.status,
    });
  }

  if (params?.partyId) {
    andCondition.push({
      partyId: Number(params.partyId),
    });
  }

  // if (params?.type) {
  //   if (params.type === "RAW_MATERIAL") {
  //     andCondition.push({
  //       purchaseOrder: {
  //         some: {
  //           rawId: { not: null },
  //         },
  //       },
  //     });
  //   } else if (params.type === "PRODUCT") {
  //     andCondition.push({
  //       purchaseOrder: {
  //         some: {
  //           productId: { not: null },
  //         },
  //       },
  //     });
  //   } else if (params.type === "pmmaterial") {
  //     andCondition.push({
  //       purchaseOrder: {
  //         some: {
  //           packingMaterialId: { not: null },
  //         },
  //       },
  //     });
  //   }
  // }

  const filterConditions = Object.keys(filterData)
    .map((key) => {
      if (
        key === "status" ||
        key === "partyId" ||
        key === "type" ||
        key === "searchTerm"
      ) {
        return undefined;
      }
      return {
        [key]: {
          equals: filterData[key],
        },
      };
    }).filter((condition) => condition !== undefined);

  if (filterConditions.length > 0) {
    andCondition.push({
      AND: filterConditions as Prisma.PurchaseOrderInfoWhereInput[],
    });
  }

  andCondition.push({
    status: { not: Status.DELETED },
  });

  const whereConditions: Prisma.PurchaseOrderInfoWhereInput =
    andCondition.length > 0
      ? { AND: andCondition }
      : { status: { not: Status.DELETED } };

  const result = await prisma.purchaseOrderInfo.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      paginat.sortBy && paginat.sortOrder
        ? {
          [paginat.sortBy]: paginat.sortOrder,
        }
        : {
          createdAt: "desc",
        },
    include: {
      party: {
        select: {
          id: true,
          name: true,
        },
      },
      notes: {
        select: {
          id: true,
          status: true,
          user: {
            select: {
              id: true,
              name: true,
              role: true,
              designation: {
                select: {
                  name: true,
                }
              },
            }
          }
        }
      },
    },
  });

  return result;
};

const getPurchaseOrderById = async (id: number, user: TUser) => {
  const role = user.role;
  const result = await prisma.purchaseOrderInfo.findFirst({
    where: {
      id,
      status: { not: Status.DELETED },
    },
    include: {
      party: {
        select: {
          id: true,
          name: true,
          contactNo: true,
          address: true,
        },
      },
      // check if the requesition is approved by both admin
      purchaseOrder: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
            },
          },
          raWMaterial: true,
          packingMaterial: true,
        },
      },
      notes: {
        select: {
          id: true,
          note: true,
          purchaseOrderInfoId: true,
          status: true,
          userId: true,
          user: {
            select: {
              id: true,
              role: true,
              name: true,
              email: true,
              status: true,
              createdAt: true,
              designation: {
                select: {
                  name: true
                }
              }
            }
          }
        }
      }
    },
  });
  if (role === UserRole.PURCHASE || role === UserRole.ADMIN1 || role === UserRole.ADMIN2 || role === UserRole.SUPER_ADMIN) {
    return result
  }
  // const notes = result?.notes?.map(item => {
  //   if (item.status === noteStatus.APPROVED && (user.role === UserRole.ADMIN1 || user.role === UserRole.ADMIN2)) {
  //     return true
  //   }
  //   if (notes) {
  //     return result
  //   }
  // })

  const isApproved =
    [UserRole.ADMIN1, UserRole.ADMIN2].every((role) =>
      result?.notes?.some(
        (item) =>
          item.status === noteStatus.APPROVED &&
          item.user?.role === role
      )
    );
  if (isApproved) {
    return result
  }
};

const getPurchaseOrderByOrderNo = async (orderNo: string) => {
  const result = await prisma.purchaseOrderInfo.findFirst({
    where: {
      orderNo,
      status: { not: Status.DELETED },
    },
    include: {
      party: {
        select: {
          id: true,
          name: true,
          contactNo: true,
          address: true,
        },
      },
      purchaseOrder: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              quantity: true,
            },
          },
          raWMaterial: true,
        },
      },
    },
  });

  return result;
};
const updatePurchaseOrderById = async (
  id: number,
  payload: Partial<UpdatePurchaseOrder>,
) => {
  const isExist = await prisma.purchaseOrderInfo.findFirst({
    where: {
      id,
      status: { not: Status.DELETED },
    },
  });

  if (!isExist) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No Purchase Order Found");
  }

  const { requisitionInventoryItems, userId, note, date, ...orderData } = payload as any;
  const result = await prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.purchaseOrderInfo.update({
      where: { id },
      data: {
        ...orderData,
        date: new Date(date)
      },
    });

    if (requisitionInventoryItems) {
      await tx.purchaseOrderInventory.deleteMany({
        where: { purchaseOrderId: id },
      });

      await tx.purchaseOrderInventory.createMany({
        data: requisitionInventoryItems.map((item: any) => ({
          purchaseOrderId: id,
          productId: item.productId,
          rawId: item.rawId,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          amount: item.amount,
          status: item.status,
        })),
      });
    }

    // update the note also
    if (note) {
      await tx.notes.create({
        data: {
          note: note,
          userId: userId,
          purchaseOrderInfoId: isExist?.id,
          referenceNo: isExist.orderNo,
          noteTime: new Date()
        },
      });
    }
    return updatedOrder;
  });


  return prisma.purchaseOrderInfo.findFirst({
    where: { id },
    include: {
      party: true,
      purchaseOrder: {
        include: {
          product: true,
          raWMaterial: true,
        },
      },
    },
  });
};

const deletePurchaseOrderById = async (id: number) => {
  const isExist = await prisma.purchaseOrderInfo.findFirst({
    where: {
      id,
      status: { not: Status.DELETED },
    },
  });

  if (!isExist) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No Purchase Order Found");
  }

  const result = await prisma.purchaseOrderInfo.update({
    where: { id },
    data: {
      status: Status.DELETED,
    },
  });

  return result;
};

export const PurchaseOrderService = {
  createPurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseOrderById,
  updatePurchaseOrderById,
  deletePurchaseOrderById,
  getPurchaseOrderByOrderNo,
};
