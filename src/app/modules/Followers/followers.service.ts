import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";

// Follow a company
const followUnFollowCompany = async (userId: string, companyId: string) => {
  if (userId === companyId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You cannot follow your company"
    );
  }

  // Check if company exists
  const company = await prisma.user.findUnique({ where: { id: companyId } });
  if (!company || company.role !== "COMPANY") {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  // Check if already following
  const existingFollow = await prisma.followers.findFirst({
    where: {
      userId: userId,
      companyId: company.id,
    },
  });

  if (existingFollow) {
    const updateFollower = await prisma.$transaction(async (TX) => {
      const deleteFollowers = await TX.followers.delete({
        where: { id: existingFollow.id },
      });
      const updateFollowers = await TX.user.update({
        where: { id: company.id },
        data: { followers: { decrement: 1 } },
      });
      // return { deleteFollowers, updateFollowers };
    });
    return { updateFollower, status: false };
  } else {
    const createFollower = await prisma.$transaction(async (TX) => {
      const create = await TX.followers.create({
        data: { userId, companyId },
      });
      const updateCompany = await TX.user.update({
        where: { id: companyId },
        data: { followers: { increment: 1 } },
      });
      // return { create, updateCompany };
    });
    return { createFollower, status: true };
  }
};

// Get all followers of a company (with pagination)
const getCompanyFollowers = async (
  companyId: string,
  filters: { search?: string; category?: string; location?: string },
  options: IPaginationOptions
) => {
  const { search, category } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      id: companyId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const andConditions: Prisma.FollowersWhereInput = {};

  const whereConditions: Prisma.FollowersWhereInput = {
    AND: andConditions,
  };

  const products = await prisma.followers.findMany({
    where: whereConditions,
    select: {
      follower: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.followers.count({ where: whereConditions });

  return {
    meta: { page, limit, total },
    data: products,
  };
};

// Get all companies a user is following (with pagination)
const getUserFollowing = async (
  userId: string,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  const [following, total] = await prisma.$transaction([
    prisma.followers.findMany({
      where: { userId },
      include: { company: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.followers.count({ where: { userId } }),
  ]);

  return {
    meta: { page, limit, total },
    data: following,
  };
};

export const FollowerService = {
  followUnFollowCompany,
  getCompanyFollowers,
  getUserFollowing,
};
