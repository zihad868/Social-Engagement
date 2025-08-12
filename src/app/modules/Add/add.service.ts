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
    throw new ApiError(httpStatus.CONFLICT, "Only compamy crate add");
  }

  const addCreate = await prisma.add.create({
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

export const AddService = {
  createAdd,
};
