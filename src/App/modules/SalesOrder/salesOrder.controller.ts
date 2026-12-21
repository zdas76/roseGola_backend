import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { SalesOrderService } from "./salesOrder.service";

const createSalesOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await SalesOrderService.createSalesOrder(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Sales order created successfully",
    data: result,
  });
});

const getAllSalesOrders = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["status", "productId", "orderCreatedBy", "transactionInfoId", "searchTerm"] as any);
  const pagination = pick(req.query, ["page", "limit", "sortBy", "sortOrder"] as any);
  const result = await SalesOrderService.getAllSalesOrders(filters, pagination as any);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Sales orders retrieved successfully",
    data: result,
  });
});

const getSalesOrderById = catchAsync(async (req: Request, res: Response) => {
  const result = await SalesOrderService.getSalesOrderById(Number(req.params.id));
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Sales order retrieved successfully",
    data: result,
  });
});

const updateSalesOrderById = catchAsync(async (req: Request, res: Response) => {
  const result = await SalesOrderService.updateSalesOrderById(Number(req.params.id), req.body);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Sales order updated successfully",
    data: result,
  });
});

const deleteSalesOrderById = catchAsync(async (req: Request, res: Response) => {
  const result = await SalesOrderService.deleteSalesOrderById(Number(req.params.id));
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Sales order deleted successfully",
    data: result,
  });
});

export const SalesOrderController = {
  createSalesOrder,
  getAllSalesOrders,
  getSalesOrderById,
  updateSalesOrderById,
  deleteSalesOrderById,
};
