"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const http_status_codes_1 = require("http-status-codes");
const paginationHelpers_1 = require("../../../helpars/paginationHelpers");
const purchaseOrder_constant_1 = require("./purchaseOrder.constant");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const generateVoucherNumber_1 = require("../../../helpars/generateVoucherNumber");
const client_1 = require("../../../generated/prisma/client");
const createPurchaseOrder = async (payload) => {
    const orderNo = await (0, generateVoucherNumber_1.GenerateVoucherNumber)("ReqO");
    const isExist = await prisma_1.default.purchaseOrderInfo.findFirst({
        where: {
            orderNo: orderNo,
        },
    });
    if (isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "This Requisition Number Already Exist");
    }
    const PurchsedOrder = await prisma_1.default.$transaction(async (tx) => {
        const orderInfo = await tx.purchaseOrderInfo.create({
            data: {
                orderNo: orderNo,
                date: new Date(payload.date),
                partyId: payload.partyId,
            },
        });
        if (payload.inventory?.length) {
            await Promise.all(payload.inventory.map(async (item) => await tx.purchaseOrderInventory.create({
                data: {
                    purchaseOrderId: orderInfo.id,
                    productId: item.productId || null,
                    rawId: item.rawId || null,
                    quantity: item.quantity,
                    remarks: item.remarks
                },
            })));
        }
        return orderInfo;
    });
    const resutl = await prisma_1.default.purchaseOrderInfo.findFirst({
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
const getAllPurchaseOrders = async (params, paginat) => {
    const { page, limit, skip } = paginationHelpers_1.paginationHelper.Pagination(paginat);
    const { searchTerm, ...filterData } = params;
    const andCondition = [];
    if (params.searchTerm) {
        andCondition.push({
            OR: purchaseOrder_constant_1.PurchaseOrderSearchAbleFields.map((field) => ({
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
    if (params?.type) {
        if (params.type === "RAW_MATERIAL") {
            andCondition.push({
                purchaseOrder: {
                    some: {
                        rawId: { not: null },
                    },
                },
            });
        }
        else if (params.type === "PRODUCT") {
            andCondition.push({
                purchaseOrder: {
                    some: {
                        productId: { not: null },
                    },
                },
            });
        }
    }
    const filterConditions = Object.keys(filterData)
        .map((key) => {
        if (key === "status" ||
            key === "partyId" ||
            key === "type" ||
            key === "searchTerm") {
            return undefined;
        }
        return {
            [key]: {
                equals: filterData[key],
            },
        };
    })
        .filter((condition) => condition !== undefined);
    if (filterConditions.length > 0) {
        andCondition.push({
            AND: filterConditions,
        });
    }
    andCondition.push({
        status: { not: client_1.Status.DELETED },
    });
    const whereConditions = andCondition.length > 0
        ? { AND: andCondition }
        : { status: { not: client_1.Status.DELETED } };
    const result = await prisma_1.default.purchaseOrderInfo.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy: paginat.sortBy && paginat.sortOrder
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
                        },
                    },
                    raWMaterial: true,
                },
            },
        },
    });
    return result;
};
const getPurchaseOrderById = async (id) => {
    const result = await prisma_1.default.purchaseOrderInfo.findFirst({
        where: {
            id,
            status: { not: client_1.Status.DELETED },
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
                        },
                    },
                    raWMaterial: true,
                },
            },
        },
    });
    return result;
};
const getPurchaseOrderByOrderNo = async (orderNo) => {
    const result = await prisma_1.default.purchaseOrderInfo.findFirst({
        where: {
            orderNo,
            status: { not: client_1.Status.DELETED },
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
const updatePurchaseOrderById = async (id, payload) => {
    const isExist = await prisma_1.default.purchaseOrderInfo.findFirst({
        where: {
            id,
            status: { not: client_1.Status.DELETED },
        },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "No Purchase Order Found");
    }
    const { purchaseOrder, ...orderData } = payload;
    const result = await prisma_1.default.$transaction(async (tx) => {
        const updatedOrder = await tx.purchaseOrderInfo.update({
            where: { id },
            data: orderData,
        });
        if (purchaseOrder) {
            await tx.purchaseOrderInventory.deleteMany({
                where: { purchaseOrderId: id },
            });
            await tx.purchaseOrderInventory.createMany({
                data: purchaseOrder.map((item) => ({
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
        return updatedOrder;
    });
    return prisma_1.default.purchaseOrderInfo.findFirst({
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
const deletePurchaseOrderById = async (id) => {
    const isExist = await prisma_1.default.purchaseOrderInfo.findFirst({
        where: {
            id,
            status: { not: client_1.Status.DELETED },
        },
    });
    if (!isExist) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "No Purchase Order Found");
    }
    const result = await prisma_1.default.purchaseOrderInfo.update({
        where: { id },
        data: {
            status: client_1.Status.DELETED,
        },
    });
    return result;
};
exports.PurchaseOrderService = {
    createPurchaseOrder,
    getAllPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderById,
    deletePurchaseOrderById,
    getPurchaseOrderByOrderNo,
};
//# sourceMappingURL=purchaseOrder.service.js.map