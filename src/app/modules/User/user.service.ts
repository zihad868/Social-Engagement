import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";
import { IUserUpdate } from "./user.interface";

const updateUserProfile = async (userId: string, payload: IUserUpdate) => {
  const updateUser = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      name: payload.name,
      profileImage: payload.profileImage,
      contactNumber: payload.contactNumber,
      address: payload.address,
      location: payload.location,
      interests: payload.interests,
      dataOfBirth: payload.dataOfBirth,
      gender: payload.gender,
    },
    select: {
      name: true,
      email: true,
      profileImage: true,
      contactNumber: true,
      address: true,
      location: true,
      interests: true,
      dataOfBirth: true,
      gender: true,
    },
  });

  return {
    updateUser,
  };
};

export const UserService = {
  updateUserProfile,
};
