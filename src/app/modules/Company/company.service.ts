import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";

const updateUserProfile = async (userId: string, payload: any) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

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

const getCompanyId = async (companyId: string) => {
  const company = await prisma.user.findUnique({
    where: {
      id: companyId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      contactNumber: true,
      address: true,
      location: true,
      companyType: true,
      webSite: true,
      followers: true,
    },
  });

  if (!company) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  return { company };
};

const companyDashboard = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const totalAd = await prisma.ad.count({
    where: {
      userId: user.id,
    },
  });

  const activeAd = await prisma.ad.count({
    where: {
      userId: user.id,
    },
  });

  return {
    totalAd,
    activeAd,
  };
};

export const CompanyService = {
  updateUserProfile,
  getCompanyId,
  companyDashboard,
};
