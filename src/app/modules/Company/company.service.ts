import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";

const updateUserProfile = async (userId: string, payload: any) => {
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
      companyType: payload.companyType,
      webSite: payload.webSite,
    },
    select: {
      name: true,
      email: true,
      profileImage: true,
      contactNumber: true,
      address: true,
      location: true,
      companyType: true,
      webSite: true,
    },
  });

  return {
    updateUser,
  };
};

export const CompanyService = {
  updateUserProfile,
};
