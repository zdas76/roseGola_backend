"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductIngradientControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_codes_1 = require("http-status-codes");
const productIngradient_service_1 = require("./productIngradient.service");
const createProductIngradient = (0, catchAsync_1.default)(async (req, res) => {
    const result = await productIngradient_service_1.ProductIngradientService.createProductIngradient(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Product ingradient created successfully",
        data: result,
    });
});
const getAllProductIngradients = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        productId: req.query.productId
            ? parseInt(req.query.productId)
            : undefined,
    };
    const result = await productIngradient_service_1.ProductIngradientService.getAllProductIngradients(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product ingradients retrieved successfully",
        data: result,
    });
});
const getProductIngradientById = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await productIngradient_service_1.ProductIngradientService.getProductIngradientById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product ingradient retrieved successfully",
        data: result,
    });
});
// const getProductIngradientByProductId = catchAsync(
//   async (req: Request, res: Response) => {
//     const productId = parseInt(req.params.productId as string);
//     const result =
//       await ProductIngradientService.getProductIngradientByProductId(productId);
//     sendResponse(res, {
//       statusCode: StatusCodes.OK,
//       success: true,
//       message: "Product ingradient retrieved successfully",
//       data: result,
//     });
//   },
// );
const updateProductIngradient = (0, catchAsync_1.default)(async (req, res) => {
    const ingredientid = parseInt(req.params.id);
    const result = await productIngradient_service_1.ProductIngradientService.updateProductIngradientById(ingredientid, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product ingradient updated successfully",
        data: result,
    });
});
const deleteProductIngradient = (0, catchAsync_1.default)(async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await productIngradient_service_1.ProductIngradientService.deleteIngredient(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Product ingradient deleted successfully",
        data: result,
    });
});
exports.ProductIngradientControllers = {
    createProductIngradient,
    getAllProductIngradients,
    getProductIngradientById,
    // getProductIngradientByProductId,
    updateProductIngradient,
    deleteProductIngradient,
};
//# sourceMappingURL=productIngradient.controller.js.map