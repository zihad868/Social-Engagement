import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { IAdd } from "./add.interface";
import { Prisma } from "@prisma/client";

const createAdd = async (userId: string, add: IAdd) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user?.role !== "COMPANY") {
    throw new ApiError(httpStatus.CONFLICT, "Only compamy crate ads");
  }

  const addCreate = await prisma.ad.create({
    data: {
      userId: user.id,
      category: add.category,
      description: add.description,
      content: add.content,
      location: add.location,
      website: add.website,
      cta: add.cta,
      appShare: add.appShare,
      mediaShare: add.mediaShare,
      checkInLocation: add.checkInLocation,
      storePurchase: add.storePurchase,
      budget: add.budget,
      startDate: add.startDate,
      endDate: add.endDate,
      age: add.age,
    },
  });

  return {
    addCreate,
  };
};

const updateAdd = async (
  userId: string,
  addId: string,
  payload: Partial<IAdd>
) => {
  // Verify user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.role !== "COMPANY") {
    throw new ApiError(httpStatus.FORBIDDEN, "Only company can update ads");
  }

  // Verify ad exists
  const existingAdd = await prisma.ad.findUnique({
    where: { id: addId },
  });

  if (!existingAdd) {
    throw new ApiError(httpStatus.NOT_FOUND, "Add not found");
  }

  // Verify ownership
  if (existingAdd.userId !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You can only update your own ads"
    );
  }

  // Update the add record
  const updatedAdd = await prisma.ad.update({
    where: { id: addId },
    data: payload,
  });

  return updatedAdd;
};

const getSingleAd = async (addId: string) => {
  const ad = await prisma.ad.findUnique({
    where: { id: addId },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Add not found");
  }

  return ad;
};

const getUserAds = async (
  userId: string,
  filters: {
    search?: string;
    category?: string;
  },
  options: IPaginationOptions
) => {
  const { search, category } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const andConditions: Prisma.AdWhereInput[] = [
    { isDeleted: false, isStop: false },
  ];

  // 🔍 Search by name or description
  if (search) {
    andConditions.push({
      OR: ["type", "description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  // 📂 Filter by Category
  if (category) {
    andConditions.push({
      category: category,
    });
  }

  const whereConditions: Prisma.AdWhereInput = {
    AND: andConditions,
  };

  const products = await prisma.ad.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.ad.count({ where: whereConditions });

  return {
    meta: { page, limit, total },
    data: products,
  };
};

export const AddService = {
  createAdd,
  updateAdd,
  getSingleAd,
  getUserAds,
};
