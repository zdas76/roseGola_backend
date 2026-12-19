import express from "express";
import { internalTransactionController } from "./InternalTransaction.controller";
import auth from "../../middlewares/auth";

const router = express.Router();
router.post(
  "/raw-request",
  auth(),
  internalTransactionController.createRequest,
);
router.patch(
  "/raw-request/:requestId",
  auth(),
  internalTransactionController.updateRawRequest,
);
router.post(
  "/raw-approve",
  auth(),
  internalTransactionController.approveRawRequest,
);

router.get("/request", auth(), internalTransactionController.getAllRequest);

router.get(
  "/request/:id",
  auth(),
  internalTransactionController.getRequestById,
);

router.post(
  "/product-request",
  auth(),
  internalTransactionController.createProductRequest,
);
router.patch(
  "/product-request/:requestId",
  auth(),
  internalTransactionController.updateProductRequest,
);
router.post(
  "/prodcut-approve",
  auth(),
  internalTransactionController.approveProductRequest,
);

export const InternalTransaction = router;
