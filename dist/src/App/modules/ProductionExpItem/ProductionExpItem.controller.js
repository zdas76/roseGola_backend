"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpItemControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const ProductionExpItem_service_1 = require("./ProductionExpItem.service");
const http_status_codes_1 = require("http-status-codes");
const createProductionExpItem = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ProductionExpItem_service_1.ProductionExpItemService.createProductionExpItem(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Production expense item created successfully",
        data: result,
    });
});
const createProductionExpItemsMany = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ProductionExpItem_service_1.ProductionExpItemService.createProductionExpItemsMany(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Production expense items created successfully",
        data: result,
    });
});
const getAllProductionExpItems = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ProductionExpItem_service_1.ProductionExpItemService.getAllProductionExpItems();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense items retrieved successfully",
        data: result,
    });
});
const getProductionExpItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await ProductionExpItem_service_1.ProductionExpItemService.getProductionExpItemById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item retrieved successfully",
        data: result,
    });
});
const updateProductionExpItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await ProductionExpItem_service_1.ProductionExpItemService.updateProductionExpItemById(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item updated successfully",
        data: result,
    });
});
const deleteProductionExpItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await ProductionExpItem_service_1.ProductionExpItemService.deleteProductionExpItemById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item deleted successfully",
        data: result,
    });
});
exports.ProductionExpItemControllers = {
    createProductionExpItem,
    createProductionExpItemsMany,
    getAllProductionExpItems,
    getProductionExpItemById,
    updateProductionExpItemById,
    deleteProductionExpItemById,
};
//# sourceMappingURL=ProductionExpItem.controller.js.map