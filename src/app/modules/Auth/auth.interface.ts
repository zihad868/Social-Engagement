import { UserRole } from "@prisma/client";

export interface IRegisterUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  fcmToken?: string;
}

export interface IGoogleLogin {
  email: string;
  role: UserRole;
  fcmToken?: string;
  image?: string;
}
