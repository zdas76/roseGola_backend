"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const inventories_service_1 = require("./inventories.service");
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_codes_1 = require("http-status-codes");
const getnventory = (0, catchAsync_1.default)(async (req, res) => {
    const result = await inventories_service_1.InventoryService.getInventory();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Parties retrived Successfully",
        data: result,
    });
});
const getInventoryById = (0, catchAsync_1.default)(async (req, res) => {
    const id = Number(req.params.id);
    const result = await inventories_service_1.InventoryService.getInventoryById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Invetory retrived Successfully",
        data: result,
    });
});
const updateInventory = (0, catchAsync_1.default)(async (req, res) => {
    const result = await inventories_service_1.InventoryService.getInventory();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Parties retrived Successfully",
        data: result,
    });
});
const deleteInventory = (0, catchAsync_1.default)(async (req, res) => {
    const result = await inventories_service_1.InventoryService.getInventory();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Parties retrived Successfully",
        data: result,
    });
});
const getInventoryAggigetValue = (0, catchAsync_1.default)(async (req, res) => {
    const department = req.query.department;
    const productId = Number(req.query.productId);
    const packingMaterialId = Number(req.query.packingMaterialId);
    const rawId = Number(req.query.rawId);
    const itemType = req.query.itemType;
    const result = await inventories_service_1.InventoryService.getInventoryAggValueById({
        department,
        productId,
        packingMaterialId,
        rawId,
        itemType,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Inventory total Successfully",
        data: result,
    });
});
// get last rate of raw material
const getLastRawMaterialRate = (0, catchAsync_1.default)(async (req, res) => {
    const ids = JSON.parse(req.query.rawids);
    const result = await inventories_service_1.InventoryService.getLastRawMaterialRate(ids);
    return (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Last rate of raw material retrived Successfully",
        data: result,
    });
});
const getLastUsedVoucherQty = async (req, res) => {
    const rawId = req.query.rawId ? Number(req.query.rawId) : undefined;
    const pmMaterialId = req.query.pmMaterialId
        ? Number(req.query.pmMaterialId)
        : undefined;
    const result = await inventories_service_1.InventoryService.getLastVoucherQty({
        rawId: rawId,
        pmMaterialId: pmMaterialId,
    });
    return (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Laused voucher qtyial retrived Successfully",
        data: result,
    });
};
exports.InventoryControllers = {
    getnventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getInventoryAggigetValue,
    getLastRawMaterialRate,
    getLastUsedVoucherQty,
};
//# sourceMappingURL=inventories.controllers.js.map