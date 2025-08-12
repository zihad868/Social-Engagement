import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { IAdd } from "./add.interface";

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
      type: add.type,
      description: add.description,
      image: add.image,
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

export const AddService = {
  createAdd,
  updateAdd,
};
