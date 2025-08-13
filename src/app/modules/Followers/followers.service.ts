import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";

// Follow a company
const followCompany = async (userId: string, companyId: string) => {
  if (userId === companyId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "You cannot follow yourself");
  }

  // Check if company exists
  const company = await prisma.user.findUnique({ where: { id: companyId } });
  if (!company || company.role !== "COMPANY") {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  // Check if already following
  const existingFollow = await prisma.followers.findUnique({
    where: {
      userId_companyId: { userId, companyId },
    },
  });
  if (existingFollow) {
    throw new ApiError(httpStatus.CONFLICT, "Already following this company");
  }

  return prisma.followers.create({
    data: { userId, companyId },
  });
};

// Unfollow a company
const unfollowCompany = async (userId: string, companyId: string) => {
  const follow = await prisma.followers.findUnique({
    where: { userId_companyId: { userId, companyId } },
  });

  if (!follow) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "You are not following this company"
    );
  }

  return prisma.followers.delete({
    where: { userId_companyId: { userId, companyId } },
  });
};

// Get all followers of a company (with pagination)
const getCompanyFollowers = async (
  companyId: string,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  const [followers, total] = await prisma.$transaction([
    prisma.followers.findMany({
      where: { companyId },
      include: { follower: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.followers.count({ where: { companyId } }),
  ]);

  return {
    meta: { page, limit, total },
    data: followers,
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
  followCompany,
  unfollowCompany,
  getCompanyFollowers,
  getUserFollowing,
};
