import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import catchAsync from "../../../shared/catchAsync";
import pick from "../../../shared/pick";
import sendResponse from "../../../shared/sendResponse";
import { DesignationService } from "./designation.service";
import {
  designationFilterFields,
  designationPaginationFields,
} from "./designation.const";

const createDesignation = catchAsync(async (req: Request, res: Response) => {
  const result = await DesignationService.createDesignation(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Designation created successfully",
    data: result,
  });
});

const getAllDesignations = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, designationFilterFields);
  const pagination = pick(req.query, designationPaginationFields);
  const result = await DesignationService.getAllDesignations(
    filters,
    pagination,
  );
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Designations retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getDesignationById = catchAsync(async (req: Request, res: Response) => {
  const result = await DesignationService.getDesignationById(
    Number(req.params.id),
  );
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Designation retrieved successfully",
    data: result,
  });
});

const updateDesignationById = catchAsync(
  async (req: Request, res: Response) => {
    const result = await DesignationService.updateDesignationById(
      Number(req.params.id),
      req.body,
    );
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Designation updated successfully",
      data: result,
    });
  },
);

const deleteDesignationById = catchAsync(
  async (req: Request, res: Response) => {
    await DesignationService.deleteDesignationById(Number(req.params.id));
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Designation deleted successfully",
      data: null,
    });
  },
);

export const DesignationController = {
  createDesignation,
  getAllDesignations,
  getDesignationById,
  updateDesignationById,
  deleteDesignationById,
};
