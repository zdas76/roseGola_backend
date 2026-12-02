"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpenseItemControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const productionExpenseItem_service_1 = require("./productionExpenseItem.service");
const http_status_codes_1 = require("http-status-codes");
const createProductionExpenseItem = (0, catchAsync_1.default)(async (req, res) => {
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.createProductionExpenseItem(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Production expense item created successfully",
        data: result,
    });
});
const createProductionExpenseItemsMany = (0, catchAsync_1.default)(async (req, res) => {
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.createProductionExpenseItemsMany(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Production expense items created successfully",
        data: result,
    });
});
const getAllProductionExpenseItems = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        search: req.query.search,
    };
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.getAllProductionExpenseItems(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense items retrieved successfully",
        data: result,
    });
});
const getProductionExpenseItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.getProductionExpenseItemById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item retrieved successfully",
        data: result,
    });
});
const updateProductionExpenseItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.updateProductionExpenseItemById(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item updated successfully",
        data: result,
    });
});
const deleteProductionExpenseItemById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await productionExpenseItem_service_1.ProductionExpenseItemService.deleteProductionExpenseItemById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Production expense item deleted successfully",
        data: result,
    });
});
exports.ProductionExpenseItemControllers = {
    createProductionExpenseItem,
    createProductionExpenseItemsMany,
    getAllProductionExpenseItems,
    getProductionExpenseItemById,
    updateProductionExpenseItemById,
    deleteProductionExpenseItemById,
};
//# sourceMappingURL=productionExpenseItem.controller.js.map