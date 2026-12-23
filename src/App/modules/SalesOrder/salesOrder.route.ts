import express from "express";
import validationRequest from "../../middlewares/validationRequest";
import { SalesOrderController } from "./salesOrder.controller";
import { salesOrderValidation } from "./salesOrder.validation";

const router = express.Router();

router.post(
  "/",
  validationRequest(salesOrderValidation.createSalesOrderSchema),
  SalesOrderController.createSalesOrder,
);
router.get("/", SalesOrderController.getAllSalesOrders);
router.get("/:id", SalesOrderController.getSalesOrderById);
router.patch(
  "/:id",
  validationRequest(salesOrderValidation.updateSalesOrderSchema),
  SalesOrderController.updateSalesOrderById,
);
router.delete("/:id", SalesOrderController.deleteSalesOrderById);

export const SalesOrderRoute = router;
