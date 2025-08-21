import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { FriendStatus, Prisma } from "@prisma/client";

const createBookmark = async (userId: string, adId: string) => {
  // Check if ad exists
  const adExists = await prisma.ad.findUnique({
    where: { id: adId },
  });

  if (!adExists) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  // Check if already bookmarked
  const alreadyBookmarked = await prisma.bookmark.findUnique({
    where: {
      userId_adId: {
        userId,
        adId,
      },
    },
  });

  if (alreadyBookmarked) {
    await prisma.bookmark.delete({
      where: {
        id: alreadyBookmarked.id,
      },
    });

    return {
      status: false,
    };
  }

  const bookmark = await prisma.bookmark.create({
    data: {
      userId,
      adId,
    },
  });

  return { bookmark, status: true };
};

const getBookmarks = async (
  userId: string,
  filters: { search?: string; category?: string; location?: string },
  options: IPaginationOptions
) => {
  const { search, category, location } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  // Ensure user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Build filtering conditions for bookmarked ads
  const andConditions: Prisma.AdWhereInput[] = [
    { isDeleted: false, isStop: false },
  ];

  // 🔍 Search by ad description or content
  if (search) {
    andConditions.push({
      OR: ["description", "content"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  // 📂 Filter by category
  if (category) {
    andConditions.push({
      category: category,
    });
  }

  // 📍 Filter by location (assuming location is stored as string or json with address)
  if (location) {
    andConditions.push({
      location: {
        contains: location,
        mode: "insensitive",
      } as any,
    });
  }

  const whereConditions: Prisma.BookmarkWhereInput = {
    userId,
    ad: {
      AND: andConditions,
    },
  };

  // Query bookmarks with filters
  const [bookmarks, total] = await prisma.$transaction([
    prisma.bookmark.findMany({
      where: whereConditions,
      select: {
        ad: true,
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.bookmark.count({
      where: whereConditions,
    }),
  ]);

  return {
    meta: { page, limit, total },
    data: bookmarks,
  };
};

export const BookmarkService = {
  createBookmark,
  getBookmarks,
};
