import { StatusCodes } from "http-status-codes";
import { Prisma } from "../../../generated/prisma/client";
import { paginationHelper } from "../../../helpars/paginationHelpers";
import prisma from "../../../shared/prisma";
import AppError from "../../errors/AppError";
import { IPaginationOptions } from "../../interfaces/pagination";
import {
  CreateDesignationPayload,
  UpdateDesignationPayload,
} from "./designation.interface";
import { designationInclude } from "./designation.const";

const parsePositiveId = (value: number | string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid designation id");
  }
  return id;
};

const normalizeText = (
  value: string | null | undefined,
  fieldName: string,
  maxLength: number,
) => {
  if (value === null || value === undefined) {
    return value;
  }

  const normalized = value.trim();
  if (!normalized) {
    throw new AppError(StatusCodes.BAD_REQUEST, `${fieldName} cannot be empty`);
  }
  if (normalized.length > maxLength) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      `${fieldName} cannot exceed ${maxLength} characters`,
    );
  }
  return normalized;
};

const createDesignation = async (payload: CreateDesignationPayload) => {
  const name = normalizeText(payload.name, "name", 50);
  if (!name) {
    throw new AppError(StatusCodes.BAD_REQUEST, "name is required");
  }

  const [existing] = await Promise.all([
    prisma.designation.findFirst({ where: { name } }),
  ]);
  if (existing) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Designation name already used");
  }

  const qualification = normalizeText(
    payload.qualification,
    "qualification",
    500,
  );
  const responsibility = normalizeText(
    payload.responsibility,
    "responsibility",
    500,
  );

  return prisma.designation.create({
    data: { name, qualification, responsibility },
    include: designationInclude,
  });
};

const getAllDesignations = async (
  filters: Record<string, unknown>,
  pagination: IPaginationOptions,
) => {
  const { page, limit, skip } = paginationHelper.Pagination(pagination);
  const andConditions: Prisma.DesignationWhereInput[] = [];

  if (typeof filters.searchTerm === "string" && filters.searchTerm.trim()) {
    const searchTerm = filters.searchTerm.trim();
    andConditions.push({
      OR: [
        { name: { contains: searchTerm } },
        { qualification: { contains: searchTerm } },
        { responsibility: { contains: searchTerm } },
      ],
    });
  }

  const where: Prisma.DesignationWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const [data, total] = await Promise.all([
    prisma.designation.findMany({
      where,
      skip,
      take: limit,
      orderBy: pagination.sortBy
        ? { [pagination.sortBy]: pagination.sortOrder ?? "desc" }
        : { createdAt: "desc" },
      include: designationInclude,
    }),
    prisma.designation.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

const getDesignationById = async (id: number) => {
  const designation = await prisma.designation.findUnique({
    where: { id: parsePositiveId(id) },
    include: designationInclude,
  });
  if (!designation) {
    throw new AppError(StatusCodes.NOT_FOUND, "Designation not found");
  }
  return designation;
};

const updateDesignationById = async (
  id: number,
  payload: UpdateDesignationPayload,
) => {
  const designationId = parsePositiveId(id);
  await getDesignationById(designationId);

  if (
    payload.name === undefined &&
    payload.qualification === undefined &&
    payload.responsibility === undefined
  ) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No designation fields provided");
  }

  const name =
    payload.name === undefined
      ? undefined
      : normalizeText(payload.name, "name", 50) ?? undefined;
  const qualification =
    payload.qualification === undefined
      ? undefined
      : normalizeText(payload.qualification, "qualification", 500);
  const responsibility =
    payload.responsibility === undefined
      ? undefined
      : normalizeText(payload.responsibility, "responsibility", 500);

  if (name) {
    const existing = await prisma.designation.findFirst({
      where: { name, id: { not: designationId } },
    });
    if (existing) {
      throw new AppError(
        StatusCodes.BAD_REQUEST,
        "Designation name already used",
      );
    }
  }

  return prisma.designation.update({
    where: { id: designationId },
    data: { name, qualification, responsibility },
    include: designationInclude,
  });
};

const deleteDesignationById = async (id: number) => {
  const designationId = parsePositiveId(id);
  const designation = await prisma.designation.findUnique({
    where: { id: designationId },
    select: { id: true },
  });
  if (!designation) {
    throw new AppError(StatusCodes.NOT_FOUND, "Designation not found");
  }

  const assignedUsers = await prisma.user.count({
    where: { designationId },
  });
  if (assignedUsers > 0) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "Cannot delete a designation assigned to users",
    );
  }

  return prisma.designation.delete({
    where: { id: designationId },
  });
};

export const DesignationService = {
  createDesignation,
  getAllDesignations,
  getDesignationById,
  updateDesignationById,
  deleteDesignationById,
};
