"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.internalTransactionService = void 0;
const http_status_codes_1 = require("http-status-codes");
const client_1 = require("../../../generated/prisma/client");
const generateVoucherNumber_1 = require("../../../helpars/generateVoucherNumber");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const getUnitPrice_1 = require("../../../helpars/getUnitPrice");
const http_status_1 = __importDefault(require("http-status"));
const createRawRequest = async (payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        const voucherNo = await (0, generateVoucherNumber_1.GenerateVoucherNumber)("REQ");
        const transaction = await tx.transactionInfo.create({
            data: {
                voucherNo: voucherNo,
                date: new Date(payload.date),
                voucherType: client_1.VoucherType.REQUEST,
                status: client_1.TxStatus.PENDING,
            },
        });
        if (Array.isArray(payload.rawMaterials) &&
            payload.rawMaterials.length > 0) {
            await Promise.all(payload.rawMaterials.map(async (item) => {
                const isexist = await tx.rawMaterial.findUnique({
                    where: {
                        id: item.rawMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.create({
                    data: {
                        transactionId: transaction.id,
                        date: new Date(payload.date),
                        rawId: item.rawMaterialId,
                        fromDepartment: client_1.Department.RMPM_STORE,
                        toDepartment: client_1.Department.PRODUCTION,
                        requestQty: item.quantity,
                        status: client_1.Status.PENDING,
                    },
                });
            }));
        }
        if (Array.isArray(payload.packingMaterials) &&
            payload.packingMaterials.length > 0) {
            await Promise.all(payload.packingMaterials.map(async (item) => {
                const isexist = await tx.packingMaterial.findUnique({
                    where: {
                        id: item.packingMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.create({
                    data: {
                        transactionId: transaction.id,
                        date: new Date(payload.date),
                        packingMaterialId: item.packingMaterialId,
                        fromDepartment: client_1.Department.RMPM_STORE,
                        toDepartment: client_1.Department.PRODUCTION,
                        requestQty: item.quantity,
                        status: client_1.Status.PENDING,
                    },
                });
            }));
        }
        return transaction;
        // transaction end
    });
    return result;
};
const getAllRequest = async (voucherTypa) => {
    const result = await prisma_1.default.transactionInfo.findMany({
        where: {
            voucherType: voucherTypa,
        },
        select: {
            id: true,
            voucherNo: true,
            date: true,
            status: true,
            requestInventories: {
                select: {
                    id: true,
                    rawId: true,
                    productId: true,
                    packingMaterialId: true,
                    fromDepartment: true,
                    toDepartment: true,
                    requestQty: true,
                },
            },
        },
        orderBy: {
            id: "desc",
        },
    });
    return result;
};
const getRequestByid = async ({ transactionId, voucherType, }) => {
    const result = await prisma_1.default.transactionInfo.findUnique({
        where: {
            voucherType: voucherType,
            id: transactionId,
        },
        select: {
            id: true,
            voucherNo: true,
            date: true,
            status: true,
            requestInventories: true,
        },
    });
    return result;
};
const updateRequestRaw = async (requestInventoryId, payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        if (Array.isArray(payload.rawMaterials) &&
            payload.rawMaterials.length > 0) {
            await Promise.all(payload.rawMaterials.map(async (item) => {
                const isexist = await tx.rawMaterial.findUnique({
                    where: {
                        id: item.rawMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.update({
                    where: {
                        id: requestInventoryId,
                        rawId: item.rawMaterialId,
                    },
                    data: {
                        requestQty: item.requestQty,
                    },
                });
            }));
        }
        return {};
        // transaction end
    });
    return result;
};
const approvalRawRequest = async (payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        const transactioninfo = await tx.transactionInfo.findUnique({
            where: { id: payload.transactionId },
        });
        if (!transactioninfo) {
            throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "transaction not found");
        }
        await tx.transactionInfo.update({
            where: {
                id: transactioninfo.id,
            },
            data: {
                status: client_1.TxStatus.CONFIRMED,
            },
        });
        // update previus record
        if (Array.isArray(payload.rawMaterials) &&
            payload.rawMaterials.length > 0) {
            await Promise.all(payload.rawMaterials.map(async (item) => {
                const isexist = await tx.rawMaterial.findUnique({
                    where: {
                        id: item.rawMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.update({
                    where: {
                        id: item.requestInvetoryId,
                    },
                    data: {
                        approvalQty: item.approvedQty,
                        status: client_1.Status.ACTIVE,
                    },
                });
            }));
        }
        // update and create packing materials and request inventory status and approve qty update
        if (Array.isArray(payload.packingMaterials) &&
            payload.packingMaterials.length > 0) {
            await Promise.all(payload.packingMaterials.map(async (item) => {
                const isexist = await tx.packingMaterial.findUnique({
                    where: {
                        id: item.packingMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.update({
                    where: {
                        id: item.requestInvetoryId,
                    },
                    data: {
                        approvalQty: item.approvedQty,
                        status: client_1.Status.ACTIVE,
                    },
                });
            }));
            // create the packing materials in pminventory
            await Promise.all(payload.packingMaterials.map(async (item) => {
                const isexist = await tx.packingMaterial.findUnique({
                    where: {
                        id: item.packingMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                const { pmUnitPrice, PmintegretedUnitePrice } = await (0, getUnitPrice_1.getUnitPriceFromPmInventory)(item.packingMaterialId, "RMPM_STORE");
                await tx.pMInventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        packingMaterialId: item.packingMaterialId,
                        unitPrice: pmUnitPrice,
                        department: client_1.Department.RMPM_STORE,
                        quantityLess: item?.approvedQty,
                        creditAmount: item.approvedQty * pmUnitPrice,
                        integratedCreditAmount: item.approvedQty * PmintegretedUnitePrice,
                        integratedUnitPrice: PmintegretedUnitePrice,
                    },
                });
                // approvedQty add
                await tx.pMInventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        packingMaterialId: item.packingMaterialId,
                        unitPrice: pmUnitPrice,
                        department: client_1.Department.PRODUCTION,
                        quantityAdd: item?.approvedQty,
                        debitAmount: item.approvedQty * pmUnitPrice,
                        integratedDebitAmount: item.approvedQty * PmintegretedUnitePrice,
                        integratedUnitPrice: PmintegretedUnitePrice,
                    },
                });
            }));
        }
        if (Array.isArray(payload.rawMaterials) &&
            payload.rawMaterials.length > 0) {
            await Promise.all(payload.rawMaterials.map(async (item) => {
                const isexist = await tx.rawMaterial.findUnique({
                    where: {
                        id: item.rawMaterialId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                const { integretedUnitePrice, unitPrice, totalqty } = await (0, getUnitPrice_1.getUnitPriceFromRawInventory)(item.rawMaterialId, "RMPM_STORE");
                if (totalqty < item.approvedQty) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Insufficient stock of raw product");
                }
                await tx.inventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        rawId: item.rawMaterialId,
                        unitPrice: unitPrice,
                        department: client_1.Department.RMPM_STORE,
                        quantityLess: item?.approvedQty,
                        creditAmount: item.approvedQty * unitPrice,
                        integratedCreditAmount: item.approvedQty * integretedUnitePrice,
                        integratedUnitPrice: integretedUnitePrice,
                    },
                });
                await tx.inventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        rawId: item.rawMaterialId,
                        unitPrice: unitPrice,
                        department: client_1.Department.PRODUCTION,
                        quantityAdd: item?.approvedQty,
                        debitAmount: item.approvedQty * unitPrice,
                        integratedDebitAmount: item.approvedQty * integretedUnitePrice,
                        integratedUnitPrice: integretedUnitePrice,
                    },
                });
            }));
        }
        // transaction end
        return await tx.transactionInfo.findFirst({
            where: { id: payload.transactionId },
        });
    });
    return result;
};
// create request for product
const createRequestProduct = async (payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        const voucherNo = await (0, generateVoucherNumber_1.GenerateVoucherNumber)("TRANS");
        const transaction = await tx.transactionInfo.create({
            data: {
                voucherNo: voucherNo,
                date: new Date(payload.date),
                voucherType: client_1.VoucherType.TRANSFER,
                status: client_1.TxStatus.PENDING,
            },
        });
        if (Array.isArray(payload.products) && payload.products.length > 0) {
            await Promise.all(payload.products.map(async (item) => {
                const isexist = await tx.product.findUnique({
                    where: {
                        id: item.productId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.create({
                    data: {
                        transactionId: transaction.id,
                        date: new Date(payload.date),
                        productId: item.productId,
                        fromDepartment: payload.fromDepartment,
                        toDepartment: payload.toDepartment,
                        requestQty: item.requestQty,
                        status: client_1.Status.PENDING,
                        remarks: item.remarks
                    },
                });
            }));
        }
        return transaction;
        // transaction end
    });
    return result;
};
const updateRequestProduct = async (requestInventoryId, payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        if (Array.isArray(payload.products) && payload.products.length > 0) {
            await Promise.all(payload.products.map(async (item) => {
                const isexist = await tx.product.findUnique({
                    where: {
                        id: item.productId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Raw materials");
                }
                await tx.requestInventory.update({
                    where: {
                        id: requestInventoryId,
                        productId: item.productId,
                    },
                    data: {
                        requestQty: item.requestQty,
                    },
                });
            }));
        }
        return {};
        // transaction end
    });
    return result;
};
const approvalProductTransferRequest = async (payload) => {
    const result = await prisma_1.default.$transaction(async (tx) => {
        const transactioninfo = await tx.transactionInfo.findUnique({
            where: { id: payload.transactionId },
        });
        if (!transactioninfo) {
            throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "transaction not found");
        }
        await tx.transactionInfo.update({
            where: {
                id: transactioninfo.id,
                voucherType: client_1.VoucherType.TRANSFER,
            },
            data: {
                status: client_1.TxStatus.CONFIRMED,
            },
        });
        // update previus record
        if (Array.isArray(payload.products) && payload.products.length > 0) {
            // if ()
            await Promise.all(payload.products.map(async (item) => {
                const { totalqty } = await (0, getUnitPrice_1.getUnitPriceFromProduct)(item.productId, "PRODUCTION");
                if (totalqty < item.approvedQty) {
                    throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Not enough stock in Production Department");
                }
                const isexist = await tx.product.findUnique({
                    where: {
                        id: item.productId,
                    },
                });
                if (!isexist) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "There is no Productrials");
                }
                await tx.requestInventory.update({
                    where: {
                        id: item?.requestInvetoryId,
                    },
                    data: {
                        approvalQty: item.approvedQty,
                        status: client_1.Status.ACTIVE,
                    },
                });
            }));
            await Promise.all(payload.products.map(async (item) => {
                const { productIntegretedUnitePrice, productUnitPrice, totalqty } = await (0, getUnitPrice_1.getUnitPriceFromProduct)(item.productId, "PRODUCTION");
                if (totalqty < item.approvedQty) {
                    throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Insufficient stock of raw product");
                }
                await tx.inventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        productId: item.productId,
                        unitPrice: productUnitPrice,
                        department: client_1.Department.PRODUCTION,
                        quantityLess: item?.approvedQty,
                        creditAmount: item.approvedQty * productUnitPrice,
                        integratedUnitPrice: productIntegretedUnitePrice,
                        integratedCreditAmount: item.approvedQty * productIntegretedUnitePrice,
                    },
                });
                // quantity add
                await tx.inventory.create({
                    data: {
                        transactionId: payload.transactionId,
                        date: new Date(payload.date),
                        productId: item.productId,
                        unitPrice: productUnitPrice,
                        department: client_1.Department.FG_STORE,
                        quantityAdd: item?.approvedQty,
                        debitAmount: item.approvedQty * productUnitPrice,
                        integratedUnitPrice: productIntegretedUnitePrice,
                        integratedDebitAmount: item.approvedQty * productIntegretedUnitePrice,
                    },
                });
            }));
        }
        // transaction end
        return await tx.transactionInfo.findFirst({
            where: { id: payload.transactionId },
        });
    });
    return result;
};
exports.internalTransactionService = {
    createRawRequest,
    approvalRawRequest,
    getAllRequest,
    getRequestByid,
    createRequestProduct,
    approvalProductTransferRequest,
    updateRequestProduct,
    updateRequestRaw,
};
//# sourceMappingURL=InternalTransaction.service.js.map