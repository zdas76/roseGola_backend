"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionExpenseItemRoute = void 0;
const express_1 = __importDefault(require("express"));
const productionExpenseItem_controller_1 = require("./productionExpenseItem.controller");
const router = express_1.default.Router();
router.post("/", productionExpenseItem_controller_1.ProductionExpenseItemControllers.createProductionExpenseItem);
router.post("/many", productionExpenseItem_controller_1.ProductionExpenseItemControllers.createProductionExpenseItemsMany);
router.get("/", productionExpenseItem_controller_1.ProductionExpenseItemControllers.getAllProductionExpenseItems);
router.get("/:id", productionExpenseItem_controller_1.ProductionExpenseItemControllers.getProductionExpenseItemById);
router.put("/:id", productionExpenseItem_controller_1.ProductionExpenseItemControllers.updateProductionExpenseItemById);
router.delete("/:id", productionExpenseItem_controller_1.ProductionExpenseItemControllers.deleteProductionExpenseItemById);
exports.ProductionExpenseItemRoute = router;
//# sourceMappingURL=productionExpenseItem.route.js.map