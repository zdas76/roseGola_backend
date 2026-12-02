"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpItemRoute = void 0;
const express_1 = __importDefault(require("express"));
const ProductionExpItem_controller_1 = require("./ProductionExpItem.controller");
const validationRequest_1 = __importDefault(require("../../middlewares/validationRequest"));
const ProductionExpItem_validation_1 = require("./ProductionExpItem.validation");
const router = express_1.default.Router();
router.post("/", (0, validationRequest_1.default)(ProductionExpItem_validation_1.ProductionExpItemValidation.createProductionExpItemSchema), ProductionExpItem_controller_1.ProductionExpItemControllers.createProductionExpItem);
router.post("/many", ProductionExpItem_controller_1.ProductionExpItemControllers.createProductionExpItemsMany);
router.get("/", ProductionExpItem_controller_1.ProductionExpItemControllers.getAllProductionExpItems);
router.get("/:id", ProductionExpItem_controller_1.ProductionExpItemControllers.getProductionExpItemById);
router.put("/:id", (0, validationRequest_1.default)(ProductionExpItem_validation_1.ProductionExpItemValidation.updateProductionExpItemSchema), ProductionExpItem_controller_1.ProductionExpItemControllers.updateProductionExpItemById);
router.delete("/:id", ProductionExpItem_controller_1.ProductionExpItemControllers.deleteProductionExpItemById);
exports.ProductionExpItemRoute = router;
//# sourceMappingURL=ProductionExpItem.route.js.map