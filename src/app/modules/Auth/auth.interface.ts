import { UserRole } from "@prisma/client";

export interface IRegisterUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface IGoogleLogin {
  email: string;
  role: UserRole;
  profileImage?: string;
}
