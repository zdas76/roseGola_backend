"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductIngradientRoute = void 0;
const express_1 = __importDefault(require("express"));
const productIngradient_controller_1 = require("./productIngradient.controller");
const validationRequest_1 = __importDefault(require("../../middlewares/validationRequest"));
const productIngradient_validation_1 = require("./productIngradient.validation");
const router = express_1.default.Router();
router.post("/", (0, validationRequest_1.default)(productIngradient_validation_1.ProductIngradientValidation.createProductIngradientSchema), productIngradient_controller_1.ProductIngradientControllers.createProductIngradient);
router.get("/", productIngradient_controller_1.ProductIngradientControllers.getAllProductIngradients);
// router.get(
//   "/product/:productId",
//   // ProductIngradientControllers.getProductIngradientByProductId
// );
// router.get("/:id", ProductIngradientControllers.getProductIngradientById);
router.patch("/:id", (0, validationRequest_1.default)(productIngradient_validation_1.ProductIngradientValidation.updateProductIngradientSchema), productIngradient_controller_1.ProductIngradientControllers.updateProductIngradient);
router.delete("/:id", productIngradient_controller_1.ProductIngradientControllers.deleteProductIngradient);
exports.ProductIngradientRoute = router;
//# sourceMappingURL=productIngradient.route.js.map