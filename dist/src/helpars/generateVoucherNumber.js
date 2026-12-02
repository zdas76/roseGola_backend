"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateVoucherNumber = void 0;
const enums_1 = require("../generated/prisma/enums");
const prisma_1 = __importDefault(require("../shared/prisma"));
const GenerateVoucherNumber = async (type) => {
    let voucherNo;
    if (type === "PRV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: { voucherType: enums_1.VoucherType.PURCHASE },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "ReqO") {
        const lastVoucher = await prisma_1.default.purchaseOrderInfo.findFirst({
            orderBy: { id: "desc" },
            select: { orderNo: true },
        });
        voucherNo = lastVoucher?.orderNo;
    }
    if (type === "REQ") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: { voucherType: enums_1.VoucherType.REQUEST },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "TRANS") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: { voucherType: enums_1.VoucherType.TRANSFER },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        // console.log(lastVoucher, "TRANS")
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "PROD") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: { voucherType: enums_1.VoucherType.PRODUCTION },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "PV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: {
                voucherType: enums_1.VoucherType.PAYMENT,
            },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "PRPMV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: {
                voucherType: enums_1.VoucherType.PURCHASE
            },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "SV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: {
                voucherType: enums_1.VoucherType.SALES,
            },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "RV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: {
                voucherType: enums_1.VoucherType.RECEIVED,
            },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (type === "JV") {
        const lastVoucher = await prisma_1.default.transactionInfo.findFirst({
            where: {
                voucherType: enums_1.VoucherType.JOURNAL,
            },
            orderBy: { id: "desc" },
            select: { voucherNo: true },
        });
        voucherNo = lastVoucher?.voucherNo;
    }
    if (voucherNo) {
        const nextNumber = getNextNumber(voucherNo);
        const result = type + "-" + currentDate + "/" + nextNumber;
        return result;
    }
    else {
        const number = "0001";
        const result = type + "-" + currentDate + "/" + number;
        return result;
    }
};
exports.GenerateVoucherNumber = GenerateVoucherNumber;
const getNextNumber = (voucherNo) => {
    const parts = voucherNo.split("/");
    const lastNumber = parseInt(parts[1]);
    const nextNumber = (lastNumber + 1).toString().padStart(4, "0");
    return nextNumber;
};
const currectDate = new Date().getDate().toString().padStart(2, "0");
const currectMonth = (new Date().getMonth() + 1).toString().padStart(2, "0");
const currectYear = new Date().getFullYear().toString();
const currentDate = currectDate + currectMonth + currectYear;
//# sourceMappingURL=generateVoucherNumber.js.map