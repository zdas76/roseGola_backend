"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_codes_1 = require("http-status-codes");
const getAccountLedgerReport = async (payload) => {
    const accountsItemId = Number(payload.accountsItemId);
    const { startDate, endDate } = payload;
    const isExisted = await prisma_1.default.accountsItem.findFirst({
        where: {
            id: accountsItemId,
        },
    });
    if (!isExisted) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Accounts Item not found");
    }
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate
        ? new Date(new Date(endDate).setHours(23, 59, 59, 999))
        : undefined;
    if (start && end) {
        const result = await prisma_1.default.journal.findMany({
            where: {
                accountsItemId: accountsItemId,
                date: {
                    gte: start,
                    lte: end,
                },
            },
            orderBy: {
                date: "asc",
            },
            select: {
                accountsItem: true,
                date: true,
                debitAmount: true,
                creditAmount: true,
                narration: true,
            },
        });
        return result;
    }
    else {
        const result = await prisma_1.default.journal.findMany({
            where: {
                accountsItemId: accountsItemId,
            },
            orderBy: {
                date: "asc",
            },
            select: {
                accountsItem: true,
                date: true,
                debitAmount: true,
                creditAmount: true,
                narration: true,
            },
        });
        return result;
    }
};
const partyLedgerReport = async (payload) => {
    const partyId = Number(payload.partyId);
    const { startDate, endDate } = payload;
    if (!partyId) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Party Id is required");
    }
    const party = await prisma_1.default.party.findFirst({
        where: { id: partyId },
    });
    if (!party) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Party not found");
    }
    let accountsItemId;
    if (payload.partyType === "DISTRIBUTOR") {
        // console.log(payload.partyType, "payload", payload)
        const accountsItem = await prisma_1.default.accountsItem.findFirst({
            where: {
                accountsItemName: {
                    contains: "accounts receivable",
                },
            },
        });
        accountsItemId = accountsItem?.id;
    }
    else if (payload.partyType === "VENDOR") {
        const accountsItems = await prisma_1.default.accountsItem.findFirst({
            where: {
                accountsItemName: {
                    contains: "accounts payable",
                },
            },
        });
        accountsItemId = accountsItems?.id;
    }
    if (!accountsItemId) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Accounts Item not found");
    }
    const result = await prisma_1.default.journal.findMany({
        where: {
            transactionInfo: {
                partyId: party.id,
            },
            // accountsItemId: accountsItemId,
            date: {
                gte: startDate ? new Date(startDate) : party.openingDate || new Date(),
                lte: endDate
                    ? new Date(new Date(endDate).setHours(23, 59, 59, 999))
                    : new Date(),
            },
        },
        include: {
            transactionInfo: {
                select: {
                    voucherNo: true,
                    partyId: true,
                    voucherType: true,
                },
            },
        },
        orderBy: {
            date: "asc",
        },
    });
    return { party, result };
};
// raw report
const rawReport = async (payload) => {
    const allrawMaterial = await prisma_1.default.rawMaterial.findMany({
        where: {
            isDeleted: false,
        },
    });
    if (allrawMaterial.length < 1) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Raw Material not found");
    }
    const result = Promise.all(allrawMaterial.map(async (rawMaterial) => {
        const startDate = payload?.startDate
            ? payload?.startDate
            : rawMaterial?.openingDate;
        const endDate = payload?.endDate ? payload?.endDate : new Date();
        const total = await prisma_1.default.inventory.aggregate({
            _sum: {
                debitAmount: true,
                creditAmount: true,
                quantityAdd: true,
                quantityLess: true,
            },
            where: {
                rawId: rawMaterial.id,
                date: {
                    gte: new Date(startDate),
                    lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
                },
            },
            orderBy: {
                id: "desc"
            }
        });
        return { rawMaterial, total };
    }));
    return result;
};
const getRawReportById = async (id, payload) => {
    const rawMaterial = await prisma_1.default.rawMaterial.findUnique({
        where: {
            id: id,
        },
    });
    if (!rawMaterial) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Raw Material not found");
    }
    const startDate = payload?.startDate
        ? payload?.startDate
        : rawMaterial?.openingDate;
    const endDate = payload?.endDate ? payload?.endDate : new Date();
    const report = await prisma_1.default.inventory.findMany({
        where: {
            rawId: rawMaterial.id,
            date: {
                gte: new Date(new Date(startDate).setHours(0, 0, 0, 0)),
                lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
            },
        },
        orderBy: {
            id: "asc"
        },
        include: {
            transactionInfo: {
                select: {
                    id: true,
                    voucherNo: true,
                    voucherType: true,
                },
            },
        },
    });
    return { rawMaterial, report };
};
const productReport = async (payload) => {
    const allProduct = await prisma_1.default.product.findMany({
        where: {
            isDeleted: false,
        },
    });
    if (allProduct.length < 1) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Product not found");
    }
    const result = Promise.all(allProduct.map(async (product) => {
        const startDate = payload?.startDate
            ? payload?.startDate
            : product?.openingDate || "";
        const endDate = payload?.endDate ? payload?.endDate : new Date();
        const total = await prisma_1.default.inventory.aggregate({
            _sum: {
                debitAmount: true,
                creditAmount: true,
                quantityAdd: true,
                quantityLess: true,
                integratedDebitAmount: true,
                integratedCreditAmount: true,
            },
            where: {
                productId: product.id,
                // department: payload.department,
                date: {
                    gte: new Date(startDate),
                    lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
                },
            },
        });
        const latestInventory = await prisma_1.default.inventory.findFirst({
            where: { productId: product.id },
            orderBy: { id: "desc" },
            select: { integratedUnitPrice: true },
        });
        const integratedUnitPrice = latestInventory?.integratedUnitPrice
            ? Number(latestInventory.integratedUnitPrice)
            : product.unitPrice;
        return {
            product: { ...product, integratedUnitPrice },
            total,
        };
    }));
    return result;
};
const getProductReportById = async (id, payload) => {
    const product = await prisma_1.default.product.findUnique({
        where: {
            id: id,
        },
    });
    if (!product) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Product not found");
    }
    const report = await prisma_1.default.inventory.findMany({
        where: {
            productId: product.id,
            date: {
                gte: product.openingDate || new Date(payload?.startDate || ""),
                lte: payload?.endDate
                    ? new Date(new Date(payload.endDate).setHours(23, 59, 59, 999))
                    : new Date(),
            },
        },
    });
    return { product, report };
};
//----------------------------------------------------------------packing amterials report
const packingMaterialsReport = async (payload) => {
    const allPackingMaterials = await prisma_1.default.packingMaterial.findMany({
        where: {
            isDeleted: false,
        },
    });
    if (allPackingMaterials.length < 1) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Product not found");
    }
    const result = Promise.all(allPackingMaterials.map(async (pm) => {
        const startDate = payload?.startDate
            ? payload?.startDate
            : pm?.openingDate || "";
        const endDate = payload?.endDate ? payload?.endDate : new Date();
        const total = await prisma_1.default.pMInventory.aggregate({
            _sum: {
                debitAmount: true,
                creditAmount: true,
                quantityAdd: true,
                quantityLess: true,
            },
            where: {
                packingMaterialId: pm.id,
                date: {
                    gte: new Date(startDate),
                    lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
                },
            },
        });
        return { pm, total };
    }));
    return result;
};
// get product report by id
const getPmReportById = async (id, payload) => {
    const packingMaterials = await prisma_1.default.packingMaterial.findUnique({
        where: {
            id: id,
        },
    });
    if (!packingMaterials) {
        throw new AppError_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Product not found");
    }
    const report = await prisma_1.default.pMInventory.findMany({
        where: {
            packingMaterialId: packingMaterials.id,
            date: {
                gte: packingMaterials.openingDate || new Date(payload?.startDate || ""),
                lte: payload?.endDate
                    ? new Date(new Date(payload.endDate).setHours(23, 59, 59, 999))
                    : new Date(),
            },
        },
        orderBy: {
            date: "desc",
        },
    });
    return { packingMaterials, report };
};
const getBalanceSheet = async (date) => {
    const targetDate = date
        ? new Date(new Date(date).setHours(23, 59, 59, 999))
        : new Date();
    // Helper to get total debit/credit for an account name up to the target date
    const getAccountBalance = async (accountNameContains) => {
        const account = await prisma_1.default.accountsItem.findFirst({
            where: { accountsItemName: { contains: accountNameContains } },
        });
        if (!account)
            return { debit: 0, credit: 0, accountId: 0 };
        const result = await prisma_1.default.journal.aggregate({
            _sum: {
                debitAmount: true,
                creditAmount: true,
            },
            where: {
                accountsItemId: account.id,
                date: {
                    lte: targetDate,
                },
            },
        });
        const debit = result._sum.debitAmount || 0;
        const credit = result._sum.creditAmount || 0;
        // Most asset accounts: Debit - Credit
        // Most liability accounts: Credit - Debit
        return { debit, credit, accountId: account.id };
    };
    // 1. Assets
    // Cash in Hand (Asset: Debit - Credit)
    const cashInHandData = await getAccountBalance("cash in hand");
    const cashInHand = Number(cashInHandData.debit) - Number(cashInHandData.credit);
    // Cash at Bank (Asset: Debit - Credit)
    const cashAtBankData = await getAccountBalance("cash at bank");
    let cashAtBank = Number(cashAtBankData.debit) - Number(cashAtBankData.credit);
    // If "cash at bank" isn't a single account, we can alternatively aggregate BankTransaction
    const bankTransactions = await prisma_1.default.bankTransaction.aggregate({
        _sum: {
            debitAmount: true,
            creditAmount: true,
        },
        where: {
            date: { lte: targetDate },
        },
    });
    const bankBalance = (bankTransactions._sum.debitAmount || 0) -
        (bankTransactions._sum.creditAmount || 0);
    // Prefer ledger balance, fallback to bank transactions logic depending on system usage
    if (!cashAtBankData.accountId) {
        cashAtBank = bankBalance;
    }
    // Accounts Receivable (Asset: Debit - Credit)
    const accountsReceivableData = await getAccountBalance("accounts receivable");
    const accountsReceivable = Number(accountsReceivableData.debit) -
        Number(accountsReceivableData.credit);
    // Closing Stock / Inventory (Asset: value of stock)
    // Value = (quantityAdd * unitPrice) - (quantityLess * unitPrice)
    const inventoryData = await prisma_1.default.inventory.findMany({
        where: {
            date: { lte: targetDate },
            status: "ACTIVE",
        },
    });
    let closingStock = 0;
    for (const inv of inventoryData) {
        const qtyAdded = Number(inv.quantityAdd || 0);
        const qtyLess = Number(inv.quantityLess || 0);
        const price = Number(inv.unitPrice || 0);
        // We assume unitPrice is the value per unit for both addition and deduction
        closingStock += qtyAdded * price - qtyLess * price;
    }
    // Fallback if inventory logic is simpler in aggregate
    const inventoryAggregate = await prisma_1.default.inventory.aggregate({
        _sum: {
            debitAmount: true,
            creditAmount: true,
        },
        where: { date: { lte: targetDate } },
    });
    // If the system tracks stock value via debit/credit in Inventory
    const inventoryValueViaLedger = Number(inventoryAggregate._sum.debitAmount || 0) -
        Number(inventoryAggregate._sum.creditAmount || 0);
    if (closingStock === 0 && inventoryValueViaLedger !== 0) {
        closingStock = inventoryValueViaLedger;
    }
    const totalAssets = cashInHand + cashAtBank + accountsReceivable + closingStock;
    // 2. Liabilities
    // Accounts Payable (Liability: Credit - Debit)
    const accountsPayableData = await getAccountBalance("accounts payable");
    const accountsPayable = Number(accountsPayableData.credit) - Number(accountsPayableData.debit);
    const totalLiabilities = accountsPayable;
    // 3. Equity
    // Simplest equity formula: Equity = Assets - Liabilities
    // Alternatively, query a "Capital" account
    const capitalData = await getAccountBalance("capital");
    let equity = Number(capitalData.credit) - Number(capitalData.debit);
    if (equity === 0) {
        equity = totalAssets - totalLiabilities;
    }
    return {
        asOfDate: targetDate,
        assets: {
            cashInHand,
            cashAtBank,
            accountsReceivable,
            closingStock,
        },
        liabilities: {
            accountsPayable,
        },
        equity: {
            calculateEquity: totalAssets - totalLiabilities,
            capitalAccount: Number(capitalData.credit) - Number(capitalData.debit),
            totalEquity: equity,
        },
        totals: {
            totalAssets,
            totalLiabilities,
        },
    };
};
exports.ReportService = {
    getAccountLedgerReport,
    partyLedgerReport,
    rawReport,
    getRawReportById,
    productReport,
    getProductReportById,
    getBalanceSheet,
    packingMaterialsReport,
    getPmReportById,
};
//# sourceMappingURL=report.service.js.map