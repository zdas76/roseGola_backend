import prisma from "../../../shared/prisma";
import bcrypt from "bcryptjs";
import config from "../../../config";
import { TUser } from "./user.validation";
import { Status } from "../../../generated/prisma/enums";
import { User } from "../../../generated/prisma/client";
import AppError from "../../errors/AppError";
import { StatusCodes } from "http-status-codes";

const creatUserToDB = async (payload: TUser) => {
  const checkUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });

  if (checkUser) {
    throw new AppError(StatusCodes.BAD_REQUEST, "This email already Used");
  }

  const checkDesignation = await prisma.designation.findFirst({
    where: {
      id: payload.designationId,
    },
  });

  if (!checkDesignation) {
    throw new AppError(StatusCodes.BAD_REQUEST, "No Designation Found");
  }
  const hashedPassword = bcrypt.hashSync(
    payload.password,
    parseInt(config.hash_round as any),
  );

  const createUser = await prisma.user.create({
    data: {
      email: payload.email,
      password: hashedPassword,
      name: payload.name,
      phone: payload.phone,
      role: payload.role,
      designationId: payload.designationId,
    },
  });
  return createUser;
};

const getAllUser = async () => {
  const result = await prisma.user.findMany({
    where: {
      status: Status.ACTIVE,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      status: true,
      role: true,
    },
  });

  return result;
};

const getUserById = async (id: string) => {
  const result = await prisma.user.findFirst({
    where: {
      id: id,
      status: Status.ACTIVE,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      status: true,
      designation: true,
      notes: true,
      role: true,
    },
  });
  return result;
};

const updateUserById = async (id: string, payload: Partial<User>) => {
  const result = await prisma.user.update({
    where: {
      id: id,
      status: Status.ACTIVE,
    },
    data: payload,
  });
  return result;
};

const deleteUserById = async (id: string) => {
  // const result = await prisma.user.update({
  //   where: {
  //     id: id,
  //     status: Status.ACTIVE,
  //   },
  //   data: {
  //     status: Status.DELETED,
  //   },
  // });
  // return null;
  throw new AppError(StatusCodes.UNAUTHORIZED, "Not possible right now.");
};

export const UserService = {
  creatUserToDB,
  getAllUser,
  getUserById,
  updateUserById,
  deleteUserById,
};
