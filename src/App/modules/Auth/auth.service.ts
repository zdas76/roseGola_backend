import { Secret } from "jsonwebtoken";
import StatusCodes from "http-status-codes";
import prisma from "../../../shared/prisma";
import * as bcrypt from "bcryptjs";
import { jwtHelpers } from "../../../helpars/jwtHelpers";
import config from "../../../config";
import emailSender from "./emailSender";
import AppError from "../../errors/AppError";
import { Status } from "../../../generated/prisma/enums";

const loginUser = async (payLoad: { email: string; password: string }) => {
  const userData = await prisma.user.findFirst({
    where: {
      email: payLoad.email,
      status: Status.ACTIVE,
    },
  });

  if (!userData && !payLoad.password) {
    throw new Error("User email or password not found");
  }

  if (payLoad.password.length < 6) {
    throw new Error("Password incorrect!!");
  }

  const isCurrentPasword = await bcrypt.compare(
    payLoad.password,
    userData?.password as string,
  );

  if (!isCurrentPasword) {
    throw new Error("Password incorrect!");
  }

  const accessToken = jwtHelpers.generateToken(
    {
      email: userData?.email,
      name: userData?.name,
      role: userData?.role,
    },
    config.jwt.jwt_secret as Secret,
    config.jwt.expires_in as string,
  );

  const refreshToken = jwtHelpers.generateToken(
    {
      email: userData?.email,
      name: userData?.name,
      role: userData?.role,
    },
    config.jwt.refresh_token_secret as Secret,
    config.jwt.refresh_token_expires_in as string,
  );
  return {
    accessToken,
    refreshToken,
  };
};

const me = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!user) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "User Not found");
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
};

const refreshToken = async (refreshToken: string) => {
  let userData;
  try {
    userData = jwtHelpers.verifyToken(
      refreshToken,
      config.jwt.refresh_token_secret as Secret,
    );
  } catch (error) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Your are not Authorized");
  }

  const accessToken = jwtHelpers.generateToken(
    {
      email: userData?.email,
      name: userData.name,
      role: userData?.role,
    },
    config.jwt.jwt_secret as Secret,
    config.jwt.expires_in as string,
  );

  return {
    accessToken,
  };
};

const changePassword = async (
  user: { email: string; role: string; iat: number; exp: number },
  data: { oldPassword: string; newPassword: string },
) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: user.email,
    },
  });
  const isCorrectPassword: boolean = await bcrypt.compare(
    data.oldPassword,
    userData.password,
  );

  if (!isCorrectPassword) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Your are not Authorized");
  }
  const hassPassWord: string = await bcrypt.hash(
    data.newPassword,
    parseInt(config.hash_round as string),
  );

  await prisma.user.update({
    where: {
      email: userData.email,
      status: Status.ACTIVE,
    },
    data: {
      password: hassPassWord,
    },
  });

  return {
    message: "Password Change Succesfully",
  };
};

const forgotPassword = async (playLoad: { email: string }) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: playLoad.email,
      status: Status.ACTIVE,
    },
  });

  const resetPasswordToken = jwtHelpers.generateToken(
    {
      id: userData.id,
      email: userData?.email,
      name: userData.name,
      role: userData?.role,
    },
    config.jwt.reset_pass_secret as Secret,
    config.jwt.reset_pass_token_expires_in as string,
  );
  const resetPassLink =
    config.reset_pass_link +
    `?email=${userData.email}&token=${resetPasswordToken}`;
  await emailSender(
    userData.email,
    `
    <p> Your password reset link 
    <a href=${resetPassLink}>
      Reset Password
    </a>
    </p>
    `,
  );
};

const resetPassword = async (
  token: string,
  payLoad: { email: string; password: string },
) => {
  const userData = await prisma.employee.findUniqueOrThrow({
    where: {
      email: payLoad.email,
      status: Status.ACTIVE,
    },
  });

  const isValidToken = jwtHelpers.verifyToken(
    token,
    config.jwt.reset_pass_secret as Secret,
  );

  if (!isValidToken) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Your are not Authorized");
  }
  const hassPassWord: string = await bcrypt.hash(
    payLoad.password,
    parseInt(config.hash_round as string),
  );
  await prisma.user.update({
    where: {
      email: userData.email!,
      status: Status.ACTIVE,
    },
    data: {
      password: hassPassWord,
    },
  });
};

export const AuthService = {
  loginUser,
  me,
  refreshToken,
  forgotPassword,
  changePassword,
  resetPassword,
};
