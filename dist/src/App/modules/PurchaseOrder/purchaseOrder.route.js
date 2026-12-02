"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderRoute = void 0;
const express_1 = __importDefault(require("express"));
const purchaseOrder_controllers_1 = require("./purchaseOrder.controllers");
const validationRequest_1 = __importDefault(require("../../middlewares/validationRequest"));
const purchaseOrder_validation_1 = require("./purchaseOrder.validation");
const route = express_1.default.Router();
route.post("/", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
// validationRequiest(purchaseOrderValidaton.createPurchaseOrderSchema),
purchaseOrder_controllers_1.PurchaseOrderControllers.createPurchaseOrder);
route.get("/", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER),
purchaseOrder_controllers_1.PurchaseOrderControllers.getAllPurchaseOrders);
route.get("/:id", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER),
purchaseOrder_controllers_1.PurchaseOrderControllers.getPurchaseOrderById);
route.get("/requisition/:orderNo", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER),
purchaseOrder_controllers_1.PurchaseOrderControllers.getPurchaseOrderByOrderNo);
route.put("/:id", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
(0, validationRequest_1.default)(purchaseOrder_validation_1.purchaseOrderValidaton.updatePurchaseOrderSchema), purchaseOrder_controllers_1.PurchaseOrderControllers.updatePurchaseOrderById);
route.delete("/:id", 
// auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
purchaseOrder_controllers_1.PurchaseOrderControllers.deletePurchaseOrderById);
exports.PurchaseOrderRoute = route;
//# sourceMappingURL=purchaseOrder.route.js.map