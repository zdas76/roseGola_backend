import express from "express";
import { AuthRoutes } from "../modules/Auth/auth.router";
import { CategoryRouter } from "../modules/Category/category.route";
import { SubCategoryRouter } from "../modules/SubCategory/subCategory.route";
import { EmployeeRoute } from "../modules/Employee/employee.route";
import { PartyRoute } from "../modules/Party/party.route";
import { AccountItemRoute } from "../modules/AccountsItem/AccountsItem.route";
import { AccountsHeadRoute } from "../modules/Pilliers/piller.route";
import { UnitRoute } from "../modules/unit/unit.route";
import { ProductRoute } from "../modules/products/product.route";
import { InventoryRoute } from "../modules/inventories/inventories.route";
import { RawMaterialRoute } from "../modules/rawMaterials/raw.route";
import { JournalRoute } from "../modules/journal/journal.route";
import { BankRoute } from "../modules/bank/bank.route";
import { TransactionRoute } from "../modules/bankTransaction/transaction.route";
import { ReportRouter } from "../modules/Reports/report.route";
import { VoucherRoute } from "../modules/TransctionVoucher/transction.route";
import { UserRoute } from "../modules/User/user.route";
import { ProductionRouter } from "../modules/Production/production.route";
import { PurchaseOrderRoute } from "../modules/PurchaseRequisition/purchaseOrder.route";
import { ProductIngradientRoute } from "../modules/ProductIngradient/productIngradient.route";
import { PackingMaterialRoute } from "../modules/PackingMaterial/packingMaterials.route";
import { ProductionExpItemRoute } from "../modules/ProductionExpItem/ProductionExpItem.route";
import { InternalTransaction } from "../modules/InternalTransaction/InternalTransaction.route";
import { NotesRoute } from "../modules/notes/notes.route";
import { DesignationRoute } from "../modules/designation/designation.route";
import { SalesOrderRoute } from "../modules/SalesOrder/salesOrder.route";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/auth",
    route: AuthRoutes,
  },
  {
    path: "/category",
    route: CategoryRouter,
  },
  {
    path: "/sub-category",
    route: SubCategoryRouter,
  },
  {
    path: "/accounts_head",
    route: AccountsHeadRoute,
  },
  {
    path: "/employee",
    route: EmployeeRoute,
  },
  {
    path: "/user",
    route: UserRoute,
  },
  {
    path: "/party",
    route: PartyRoute,
  },
  {
    path: "/accounts_item",
    route: AccountItemRoute,
  },
  {
    path: "/unit",
    route: UnitRoute,
  },
  {
    path: "/product",
    route: ProductRoute,
  },
  {
    path: "/raw_material",
    route: RawMaterialRoute,
  },
  {
    path: "/inventory",
    route: InventoryRoute,
  },
  {
    path: "/journal",
    route: JournalRoute,
  },
  {
    path: "/bank",
    route: BankRoute,
  },
  {
    path: "/transaction",
    route: TransactionRoute,
  },
  {
    path: "/report",
    route: ReportRouter,
  },
  {
    path: "/voucher",
    route: VoucherRoute,
  },
  {
    path: "/user",
    route: UserRoute,
  },
  {
    path: "/production",
    route: ProductionRouter,
  },
  // {
  //   path: "/package",
  //   route: PackageRouter,
  // },
  {
    path: "/purchase-order",
    route: PurchaseOrderRoute,
  },
  {
    path: "/product-ingradient",
    route: ProductIngradientRoute,
  },
  {
    path: "/packing_material",
    route: PackingMaterialRoute,
  },
  {
    path: "/production-exp-item",
    route: ProductionExpItemRoute,
  },
  {
    path: "/internal-transaction",
    route: InternalTransaction,
  },
  {
    path: "/notes",
    route: NotesRoute,
  },
  {
    path: "/designation",
    route: DesignationRoute,
  },
  {
    path: "/sales-order",
    route: SalesOrderRoute,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
