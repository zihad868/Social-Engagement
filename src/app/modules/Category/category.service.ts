import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { TCategory } from "./category.interface";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";

const createCategory = async (data: TCategory) => {
  const category = await prisma.category.create({
    data: {
      name: data.name,
      description: data.description,
      image: data.image,
    },
  });

  return {
    category,
  };
};

const getUseCategories = async (
  filters: {
    search?: string;
  },
  options: IPaginationOptions
) => {
  const { search } = filters;
  const { page, skip, limit, sortBy, sortOrder } =
    paginationHelpers.calculatePagination(options);

  const andConditions = [];

  if (search) {
    andConditions.push({
      OR: ["name", "description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  const whereConditions: Prisma.CategoryWhereInput = {
    AND: [...andConditions, { isDeleted: false }],
  };

  const category = await prisma.category.findMany({
    where: {
      ...whereConditions,
    },
    skip,
    take: limit,
    orderBy:
      sortBy && sortOrder
        ? { [sortBy]: sortOrder }
        : {
            createdAt: "desc",
          },
  });

  const total = await prisma.category.count({
    where: {
      ...whereConditions,
    },
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: category,
  };
};

const getAdminCategories = async (
  filters: {
    search?: string;
  },
  options: IPaginationOptions
) => {
  const { search } = filters;
  const { page, skip, limit, sortBy, sortOrder } =
    paginationHelpers.calculatePagination(options);

  const andConditions = [];

  if (search) {
    andConditions.push({
      OR: ["name", "description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  const whereConditions: Prisma.CategoryWhereInput = {
    AND: [...andConditions, { isDeleted: false }],
  };

  const category = await prisma.category.findMany({
    where: {
      ...whereConditions,
    },
    skip,
    take: limit,
    orderBy:
      sortBy && sortOrder
        ? { [sortBy]: sortOrder }
        : {
            createdAt: "desc",
          },
  });

  const total = await prisma.category.count({
    where: {
      ...whereConditions,
    },
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: category,
  };
};

const getSingleCategory = async (id: string) => {
  const category = await prisma.category.findUnique({ where: { id } });
  return category;
};

const updateCategory = async (id: string, data: Partial<TCategory>) => {
  const category = await prisma.category.findUnique({
    where: {
      id: id,
    },
  });

  if (!category) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not fou");
  }

  const updated = await prisma.category.update({
    where: { id },
    data,
  });
  return updated;
};

const deleteCategory = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: {
      id: id,
    },
  });

  if (!category) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not fou");
  }
  await prisma.category.update({
    where: { id },
    data: {
      isDeleted: true,
    },
  });
  return { message: "Category deleted successfully" };
};

const getAllCategories = async () => {
  const categories = await prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: { createdAt: "desc" },
  });
  return categories;
};

export const CategoryService = {
  createCategory,
  getUseCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
  getAdminCategories,
  getAllCategories,
};
