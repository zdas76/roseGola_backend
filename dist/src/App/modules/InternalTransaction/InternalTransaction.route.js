"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalTransaction = void 0;
const express_1 = __importDefault(require("express"));
const InternalTransaction_controller_1 = require("./InternalTransaction.controller");
const router = express_1.default.Router();
router.post("/raw-request", InternalTransaction_controller_1.internalTransactionController.createRequest);
router.patch("/raw-request/:requestId", InternalTransaction_controller_1.internalTransactionController.updateRawRequest);
router.post("/raw-approve", InternalTransaction_controller_1.internalTransactionController.approveRawRequest);
router.get("/request", InternalTransaction_controller_1.internalTransactionController.getAllRequest);
router.get("/request/:id", InternalTransaction_controller_1.internalTransactionController.getRequestById);
router.post("/product-request", InternalTransaction_controller_1.internalTransactionController.createProductRequest);
router.patch("/product-request/:requestId", InternalTransaction_controller_1.internalTransactionController.updateProductRequest);
router.post("/prodcut-approve", InternalTransaction_controller_1.internalTransactionController.approveProductRequest);
exports.InternalTransaction = router;
//# sourceMappingURL=InternalTransaction.route.js.map