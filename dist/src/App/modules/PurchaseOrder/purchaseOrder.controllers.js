"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderControllers = void 0;
const http_status_codes_1 = require("http-status-codes");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const purchaseOrder_service_1 = require("./purchaseOrder.service");
const pick_1 = __importDefault(require("../../../shared/pick"));
const purchaseOrder_constant_1 = require("./purchaseOrder.constant");
const createPurchaseOrder = (0, catchAsync_1.default)(async (req, res) => {
    const result = await purchaseOrder_service_1.PurchaseOrderService.createPurchaseOrder(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Order create successfully",
        data: result,
    });
});
const getAllPurchaseOrders = (0, catchAsync_1.default)(async (req, res) => {
    const filters = (0, pick_1.default)(req.query, purchaseOrder_constant_1.purchaseOrderFilterFields);
    const paginat = (0, pick_1.default)(req.query, ["page", "limit", "sortBy", "sortOrder", "type"]);
    const result = await purchaseOrder_service_1.PurchaseOrderService.getAllPurchaseOrders(filters, paginat);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Orders retrived Successfully",
        data: result,
    });
});
const getPurchaseOrderById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await purchaseOrder_service_1.PurchaseOrderService.getPurchaseOrderById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Order retrived Successfully",
        data: result,
    });
});
const getPurchaseOrderByOrderNo = (0, catchAsync_1.default)(async (req, res) => {
    const orderNo = req.params.orderNo;
    const result = await purchaseOrder_service_1.PurchaseOrderService.getPurchaseOrderByOrderNo(orderNo);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Order retrived Successfully",
        data: result,
    });
});
const updatePurchaseOrderById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await purchaseOrder_service_1.PurchaseOrderService.updatePurchaseOrderById(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Order Update Successfully",
        data: result,
    });
});
const deletePurchaseOrderById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await purchaseOrder_service_1.PurchaseOrderService.deletePurchaseOrderById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Purchase Order Deleted Successfully",
        data: result,
    });
});
exports.PurchaseOrderControllers = {
    createPurchaseOrder,
    getAllPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderById,
    deletePurchaseOrderById,
    getPurchaseOrderByOrderNo
};
//# sourceMappingURL=purchaseOrder.controllers.js.map