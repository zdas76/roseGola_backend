import express from "express";
import { AuthControllers } from "./auth.controllers";
import auth from "../../middlewares/auth";
import { UserRole } from "../../../generated/prisma/enums";
import validationRequiest from "../../middlewares/validationRequest";
import { userValidaton } from "./auth.validation";

const router = express.Router();

router.post(
  "/login",
  validationRequiest(userValidaton.Login),
  AuthControllers.loginUser,
);

router.get("/me:email", auth(), AuthControllers.me);

router.post("/refresh-token", auth(), AuthControllers.refreshToken);

router.post(
  "/change-password",
  auth(UserRole.SUPER_ADMIN),
  validationRequiest(userValidaton.ChangePassword),
  AuthControllers.changePassword,
);

router.post("/forgot-password", AuthControllers.forgotPassword);

router.post("/reset-password", AuthControllers.resetPassword);

export const AuthRoutes = router;
