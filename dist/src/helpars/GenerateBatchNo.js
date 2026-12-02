"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateBatchNo = void 0;
const prisma_1 = __importDefault(require("../shared/prisma"));
const GenerateBatchNo = async (productId) => {
    let batchNo;
    const lastbatchByid = await prisma_1.default.productioniteminfo.findFirst({
        where: {
            productId
        },
        orderBy: {
            id: "desc",
        },
    });
    if (lastbatchByid) {
        batchNo = lastbatchByid.batchNo;
    }
    const currectYear = new Date().getFullYear().toString().slice(-4);
    if (batchNo) {
        const nextNumber = getNextNumber(batchNo);
        const result = productId + "-" + currectYear + "-" + nextNumber;
        return result;
    }
    else {
        const number = "0001";
        const result = productId + "-" + currectYear + "-" + number;
        return result;
    }
};
exports.GenerateBatchNo = GenerateBatchNo;
const getNextNumber = (batchNo) => {
    const lastNumber = batchNo.split("-").at(-1);
    const nextNumber = (Number(lastNumber) + 1).toString().padStart(4, "0");
    return nextNumber;
};
//# sourceMappingURL=GenerateBatchNo.js.map