import { z } from "zod";

const Login = z.object({
  body: z.object({
    email: z.string({ message: "Email is required" }),
    password: z.string({ message: "Password is required" }),
  }),
});

const ChangePassword = z.object({
  body: z.object({
    oldPassword: z.string({ message: "Old password is required" }),
    newPassword: z.string({ message: "New password is required" }),
  }),
});

export const userValidaton = {
  Login,
  ChangePassword,
};
