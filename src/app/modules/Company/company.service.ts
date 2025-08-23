import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";
import { IUserCompany } from "./company.interface";
import { getLocationNameFromCoordinates } from "../../../helpars/speficLocation/location";

const updateUserProfile = async (userId: string, payload: IUserCompany) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  let locationName = user.locationName;

  if (payload.location && payload.location.length === 2) {
    const lat = Number(payload.location[0]);
    const lng = Number(payload.location[1]);

    if (!isNaN(lat) && !isNaN(lng)) {
      locationName = await getLocationNameFromCoordinates(lat, lng);
    }
  }

  const updateUser = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      ...(payload.name && { name: payload.name }),
      ...(payload.image && { image: payload.image }),
      ...(payload.description && { description: payload.description }),
      ...(payload.contactNumber && { contactNumber: payload.contactNumber }),
      ...(payload.address && { address: payload.address }),
      ...(payload.location && { location: payload.location }),
      ...(payload.location && { locationName }), // only update if location sent
      ...(payload.companyType && { companyType: payload.companyType }),
      ...(payload.webSite && { webSite: payload.webSite }),
      ...(payload.profileCompleted !== undefined && {
        profileCompleted: payload.profileCompleted,
      }),
    },
    select: {
      name: true,
      email: true,
      image: true,
      description: true,
      contactNumber: true,
      address: true,
      location: true,
      locationName: true,
      companyType: true,
      webSite: true,
      profileCompleted: true,
    },
  });

  return {
    updateUser,
  };
};

const getCompanyId = async (
  companyId: string,
  userId: string,
  options: IPaginationOptions
) => {
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const company = await prisma.user.findUnique({
    where: {
      id: companyId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      description: true,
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

  const total = await prisma.ad.count({
    where: {
      userId: company.id,
      isDeleted: false,
      isStop: false,
    },
  });

  const ad = await prisma.ad.findMany({
    where: {
      userId: company.id,
      isDeleted: false,
      isStop: false,
    },
    skip,
    take: limit,
  });

  const userFollow = await prisma.followers.findFirst({
    where: {
      userId: userId,
      companyId: companyId,
    },
  });

  return { meta: { page, limit, total }, company, ad, follow: !!userFollow };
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
      startDate: { lte: new Date() },
      endDate: { gte: new Date() },
      isDeleted: false,
      isStop: false,
      userId: user.id,
    },
  });

  const stats = await prisma.ad.aggregate({
    where: {
      userId: user.id,
    },
    _sum: {
      viewCount: true,
      shareCount: true,
      checkLocationCnt: true,
    },
  });

  return {
    totalAd,
    activeAd,
    totalViews: stats._sum.viewCount ?? 0,
    totalShares: stats._sum.shareCount ?? 0,
    totalCheckins: stats._sum.checkLocationCnt ?? 0,
  };
};

export const CompanyService = {
  updateUserProfile,
  getCompanyId,
  companyDashboard,
};
