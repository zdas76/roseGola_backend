import auth from "../../middlewares/auth";
import validationRequiest from "../../middlewares/validationRequest";
import { InventoryValidation } from "./invendoty.validation";
import { InventoryControllers } from "./inventories.controllers";
import express from "express";

const route = express.Router();

route.get("/", auth(), InventoryControllers.getnventory);

route.get(
  "/inventorytotal",
  // auth(),
  InventoryControllers.getInventoryAggigetValue,
);

route.put("/", auth(), InventoryControllers.updateInventory);

route.put("/", auth(), InventoryControllers.deleteInventory);

// get  last used raw material quantity
route.get("/lastRate", auth(), InventoryControllers.getLastRawMaterialRate);

route.get(
  "/last_voucher_qty",
  auth(),
  InventoryControllers.getLastUsedVoucherQty,
);

route.get("/:id", auth(), InventoryControllers.getInventoryById);

export const InventoryRoute = route;
