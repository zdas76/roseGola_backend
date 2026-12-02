"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionController = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_codes_1 = require("http-status-codes");
const production_service_1 = require("./production.service");
const createProduction = (0, catchAsync_1.default)(async (req, res) => {
    const id = req.params.id
        ? Number(req.params.id)
        : req.body?.id
            ? Number(req.body.id)
            : 0;
    const result = await production_service_1.ProductionService.createProduction(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: id ? "Production updated successfully" : "Production created successfully",
        data: result,
    });
});
const getProduction = (0, catchAsync_1.default)(async (req, res) => {
    const result = await production_service_1.ProductionService.getProduction();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production records retrieved successfully",
        data: result,
    });
});
const getProductionById = (0, catchAsync_1.default)(async (req, res) => {
    const id = Number(req.params.id);
    const result = await production_service_1.ProductionService.getProductionById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production record retrieved successfully",
        data: result,
    });
});
const deleteProduction = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    await production_service_1.ProductionService.deleteProduction(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production deleted successfully",
        data: null,
    });
});
exports.ProductionController = {
    createProduction,
    getProduction,
    getProductionById,
    deleteProduction,
};
//# sourceMappingURL=production.controller.js.map