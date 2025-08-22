import bcrypt from "bcrypt";
import httpStatus from "http-status";
import { Secret } from "jsonwebtoken";
import config from "../../../config";
import { otpEmail } from "../../../emails/otpEmail";
import ApiError from "../../../errors/ApiErrors";
import emailSender from "../../../helpars/emailSender/emailSender";
import { jwtHelpers } from "../../../helpars/jwtHelpers";
import {
  comparePassword,
  hashPassword,
} from "../../../helpars/passwordHelpers";
import prisma from "../../../shared/prisma";
import { UserRole } from "@prisma/client";
import { IGoogleLogin, IRegisterUser } from "./auth.interface";

const registerAccount = async (payload: IRegisterUser) => {
  const isExist = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });

  if (isExist) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This email is already registered!"
    );
  }

  const hashPassword = await bcrypt.hash(payload.password, 12);

  if (payload.role === UserRole.ADMIN) {
    throw new ApiError(httpStatus.BAD_REQUEST, "This email not acceptable!");
  }

  // let stripeAccountId: string | undefined;
  // if (payload.role === UserRole.ORGANIZER) {
  //   const stripe_accountId = await createStripeAccount(payload?.email);

  //   if (stripe_accountId) {
  //     stripeAccountId = stripe_accountId;
  //   } else {
  //     throw new ApiError(
  //       httpStatus.BAD_REQUEST,
  //       "Stripe account creation failed"
  //     );
  //   }
  // }

  const result = await prisma.$transaction(
    async (tx) => {
      //  await tx.$executeRaw`SET statement_timeout = 80000`;

      const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

      console.log("OTP", randomOtp);

      const user = await tx.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          password: hashPassword,
          role: payload.role as UserRole,
          fcmToken: payload.fcmToken,
          otp: randomOtp,
          otpExpiresAt: otpExpiry,
        },
      });

      const html = otpEmail(randomOtp);
      await emailSender("OTP Verification Code", user.email, html);
      return {
        id: user.id,
        email: user.email,
        role: user.role,
        profileCompleted: user.profileCompleted,
        message: "OTP sent! Please verify your email to complete registration.",
      };
    },
    {
      timeout: 70000,
    }
  );

  return result;
};

const verifyUserByOTP = async (email: string, otp: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.otp !== otp) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid OTP");
  }

  if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    throw new ApiError(httpStatus.BAD_REQUEST, "OTP expired");
  }

  await prisma.user.update({
    where: {
      email: user.email,
    },
    data: {
      isVerified: true,
      otp: null,
      otpExpiresAt: null,
    },
  });

  const accessToken = jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwt.jwt_secret as Secret,
    config.jwt.expires_in as string
  );

  const refreshToken = jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwt.refresh_token_secret as Secret,
    config.jwt.refresh_token_expires_in as string
  );

  await prisma.user.update({
    where: {
      email: user.email,
    },
    data: {
      accessToken: accessToken,
      refreshToken: refreshToken,
    },
  });

  return {
    accessToken,
    refreshToken,
    role: user.role,
    profileCompleted: user.profileCompleted,
  };
};

const refreshToken = async (refreshToken: string) => {
  const decodedToken = jwtHelpers.verifyToken(
    refreshToken,
    config.jwt.refresh_token_secret as Secret
  );

  if (!decodedToken) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid token");
  }

  const user = await prisma.user.findUnique({
    where: {
      email: decodedToken.email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.refreshToken !== refreshToken) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid token");
  }

  const accessToken = jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwt.jwt_secret as Secret,
    config.jwt.expires_in as string
  );

  await prisma.user.update({
    where: {
      email: user.email,
    },
    data: {
      accessToken: accessToken,
    },
  });

  return { accessToken };
};

const loginUser = async (
  email: string,
  password?: string,
  fcmToken?: string
) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: email,
    },
  });

  console.log(fcmToken);

  if (!userData) {
    throw new ApiError(404, "User not found");
  }

  if (!password || !userData?.password) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Password is required");
  }

  const isCorrectPassword: boolean = await comparePassword(
    password,
    userData.password
  );

  if (!isCorrectPassword) {
    throw new ApiError(401, "Password is incorrect");
  }

  if (userData?.isVerified === false) {
    const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.user.update({
      where: {
        id: userData.id,
      },
      data: {
        otp: randomOtp,
        otpExpiresAt: otpExpiry,
        fcmToken: fcmToken,
      },
    });

    const html = otpEmail(randomOtp);

    await emailSender("OTP", userData.email, html);

    return {
      id: userData.id,
      email: userData.email,
      role: userData.role,
      profileCompleted: userData.profileCompleted,
      message: "OTP sent! Please verify your email",
    };
  } else {
    const accessToken = jwtHelpers.generateToken(
      {
        id: userData.id,
        email: userData.email,
        role: userData.role,
      },
      config.jwt.jwt_secret as Secret,
      config.jwt.expires_in as string
    );

    const refreshToken = jwtHelpers.generateToken(
      {
        id: userData.id,
        email: userData.email,
        role: userData.role,
      },
      config.jwt.refresh_token_secret as Secret,
      config.jwt.refresh_token_expires_in as string
    );

    await prisma.user.update({
      where: {
        email: userData.email,
      },
      data: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        fcmToken: fcmToken,
      },
    });

    return {
      accessToken,
      refreshToken,
      role: userData.role,
      profileCompleted: userData.profileCompleted,
    };
  }
};

const loginWithGoogle = async (payload: IGoogleLogin) => {
  const userData = await prisma.user.findFirst({
    where: {
      email: payload.email,
    },
  });

  if (!userData) {
    const user = await prisma.$transaction(async (TX) => {
      const newUser = await TX.user.create({
        data: {
          email: payload.email,
          role: payload.role,
          image: payload.image,
          isVerified: true,
          fcmToken: payload.fcmToken,
        },
      });

      const accessToken = jwtHelpers.generateToken(
        {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
        },
        config.jwt.jwt_secret as Secret,
        config.jwt.expires_in as string
      );

      const refreshToken = jwtHelpers.generateToken(
        {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
        },
        config.jwt.refresh_token_secret as Secret,
        config.jwt.refresh_token_expires_in as string
      );

      await TX.user.update({
        where: {
          email: newUser.email,
        },
        data: {
          accessToken: accessToken,
          refreshToken: refreshToken,
          fcmToken: payload.fcmToken,
        },
      });

      return {
        accessToken,
        refreshToken,
        role: newUser.role,
        profileCompleted: newUser.profileCompleted,
      };
    });

    return {
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
      role: user.role,
      profileCompleted: user.profileCompleted,
    };
  } else {
    const accessToken = jwtHelpers.generateToken(
      {
        id: userData.id,
        email: userData.email,
        role: userData.role,
      },
      config.jwt.jwt_secret as Secret,
      config.jwt.expires_in as string
    );

    const refreshToken = jwtHelpers.generateToken(
      {
        id: userData.id,
        email: userData.email,
        role: userData.role,
      },
      config.jwt.refresh_token_secret as Secret,
      config.jwt.refresh_token_expires_in as string
    );

    await prisma.user.update({
      where: {
        email: userData.email,
      },
      data: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        fcmToken: payload.fcmToken,
      },
    });

    return {
      accessToken,
      refreshToken,
      role: userData.role,
      profileCompleted: userData.profileCompleted,
    };
  }
};

// get user profile
const getMyProfile = async (email: string) => {
  if (!email) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === "USER" || user.role === "ADMIN") {
    const userProfile = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        name: true,
        email: true,
        image: true,
        contactNumber: true,
        address: true,
        location: true,
        interests: true,
        dataOfBirth: true,
        gender: true,
        profileCompleted: true,
      },
    });

    return userProfile;
  }

  if (user.role === "COMPANY") {
    const userProfile = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        name: true,
        email: true,
        image: true,
        contactNumber: true,
        address: true,
        location: true,
        companyType: true,
        webSite: true,
      },
    });

    return userProfile;
  }
};

const forgetPassword = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      otp: randomOtp,
      otpExpiresAt: otpExpiry,
    },
  });

  const html = otpEmail(randomOtp);

  await emailSender("OTP", user.email, html);
};

const resetPassword = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const hashedPassword = await hashPassword(password);

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      password: hashedPassword,
      otp: null,
      otpExpiresAt: null,
    },
  });
};

const logOutUser = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      accessToken: null,
      refreshToken: null,
    },
  });
};

export const AuthServices = {
  registerAccount,
  verifyUserByOTP,
  refreshToken,
  loginUser,
  loginWithGoogle,
  logOutUser,
  getMyProfile,
  forgetPassword,
  resetPassword,
};

/*

* Login Flow
1. User requests to login
2. If user is not verified, generate OTP and send email
3. If user is verified, generate access and refresh token and send them to the user

* OTP Flow
1. User requests to verify OTP
2. If OTP is valid, update user to verified and generate access and refresh token
3. If OTP is invalid, return error

* Forget Password Flow
1. User requests to forget password
2. Generate OTP and send email
3. Verify OTP, if valid, generate access and refresh token and save them to the user table
4. save token and set password and login


*/
