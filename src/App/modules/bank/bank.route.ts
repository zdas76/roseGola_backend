import express from "express";
import { BankControllers } from "./bank.controllers";
import auth from "../../middlewares/auth";

const route = express.Router();

route.post("/", auth(), BankControllers.createBankAccount);

route.get("/", auth(), BankControllers.getAllBankAccount);

route.get("/:id", auth(), BankControllers.getAllBankAccount);

route.put("/:id", auth(), BankControllers.updateBankAccountById);

route.get("/bank-ledger", auth(), BankControllers.getBankLedger);

export const BankRoute = route;
