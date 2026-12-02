"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackingMaterialControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const packingMaterials_service_1 = require("./packingMaterials.service");
const http_status_codes_1 = require("http-status-codes");
const createPackingMaterial = (0, catchAsync_1.default)(async (req, res) => {
    const result = await packingMaterials_service_1.PackingMaterialsService.createPackingMaterial(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Packing material created successfully",
        data: result,
    });
});
const createPackingMaterialsMany = (0, catchAsync_1.default)(async (req, res) => {
    const result = await packingMaterials_service_1.PackingMaterialsService.createPackingMaterialsMany(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Packing materials created successfully",
        data: result,
    });
});
const getAllPackingMaterial = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        search: req.query.search,
    };
    const result = await packingMaterials_service_1.PackingMaterialsService.getAllPackingMaterial(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Packing materials retrieved successfully",
        data: result,
    });
});
const getPackingMaterialById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await packingMaterials_service_1.PackingMaterialsService.getPackingMaterialById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Packing material retrieved successfully",
        data: result,
    });
});
const updatePackingMaterialById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await packingMaterials_service_1.PackingMaterialsService.updatePackingMaterial(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Packing material updated successfully",
        data: result,
    });
});
const deletePackingMaterialById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await packingMaterials_service_1.PackingMaterialsService.deletePackingMaterial(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Packing material deleted successfully",
        data: result,
    });
});
exports.PackingMaterialControllers = {
    createPackingMaterial,
    createPackingMaterialsMany,
    getAllPackingMaterial,
    getPackingMaterialById,
    updatePackingMaterialById,
    deletePackingMaterialById,
};
//# sourceMappingURL=packingMaterials.controller.js.map