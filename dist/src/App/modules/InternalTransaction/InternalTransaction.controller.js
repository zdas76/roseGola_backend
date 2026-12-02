"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.internalTransactionController = void 0;
const http_status_codes_1 = require("http-status-codes");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const InternalTransaction_service_1 = require("./InternalTransaction.service");
const createRequest = (0, catchAsync_1.default)(async (req, res) => {
    const result = await InternalTransaction_service_1.internalTransactionService.createRawRequest(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Parties retrived Successfully",
        data: result,
    });
});
const updateRawRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requestId = Number(req.params.requestId);
    const result = await InternalTransaction_service_1.internalTransactionService.updateRequestRaw(requestId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Raw Request Updated Successfully",
        data: result,
    });
});
const getAllRequest = (0, catchAsync_1.default)(async (req, res) => {
    const voucherType = req.query.voucherType;
    const result = await InternalTransaction_service_1.internalTransactionService.getAllRequest(voucherType);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "All Request Successfully",
        data: result,
    });
});
const getRequestById = (0, catchAsync_1.default)(async (req, res) => {
    const id = Number(req.params.id);
    const voucherType = req.query.voucherType;
    const result = await InternalTransaction_service_1.internalTransactionService.getRequestByid({
        transactionId: id,
        voucherType,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Request retrived Successfully",
        data: result,
    });
});
const approveRawRequest = (0, catchAsync_1.default)(async (req, res) => {
    const result = await InternalTransaction_service_1.internalTransactionService.approvalRawRequest(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Parties retrived Successfully",
        data: result,
    });
});
const createProductRequest = (0, catchAsync_1.default)(async (req, res) => {
    const result = await InternalTransaction_service_1.internalTransactionService.createRequestProduct(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product Request Created Successfully",
        data: result,
    });
});
const updateProductRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requestId = Number(req.params.requestId);
    const result = await InternalTransaction_service_1.internalTransactionService.updateRequestProduct(requestId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product Request Updated Successfully",
        data: result,
    });
});
const approveProductRequest = (0, catchAsync_1.default)(async (req, res) => {
    const result = await InternalTransaction_service_1.internalTransactionService.approvalProductTransferRequest(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product approved Successfully",
        data: result,
    });
});
exports.internalTransactionController = {
    createRequest,
    getAllRequest,
    approveRawRequest,
    getRequestById,
    createProductRequest,
    updateProductRequest,
    approveProductRequest,
    updateRawRequest,
};
//# sourceMappingURL=InternalTransaction.controller.js.map