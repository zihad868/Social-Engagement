import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";
import { IUserUpdate } from "./user.interface";

const updateUserProfile = async (userId: string, payload: IUserUpdate) => {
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
      interests: payload.interests,
      dataOfBirth: payload.dataOfBirth,
      gender: payload.gender,
    },
    select: {
      name: true,
      email: true,
      profileImage: true,
      contactNumber: true,
      address: true,
      location: true,
      interests: true,
      dataOfBirth: true,
      gender: true,
    },
  });

  return {
    updateUser,
  };
};

const createLike = async (userId: string, adId: string) => {
  const likeExist = await prisma.like.findFirst({
    where: {
      userId: userId,
      adId: adId,
    },
  });

  if (likeExist) {
    const like = await prisma.$transaction(async (TX) => {
      await TX.ad.update({
        where: {
          id: adId,
        },
        data: {
          likeCount: {
            decrement: 1,
          },
        },
      });

      await TX.like.delete({
        where: {
          id: likeExist.id,
        },
      });
    });

    return like;
  }

  const like = await prisma.$transaction(async (TX) => {
    await TX.like.create({
      data: {
        userId: userId,
        adId: adId,
      },
    });

    await TX.ad.update({
      where: {
        id: adId,
      },
      data: {
        likeCount: {
          increment: 1,
        },
      },
    });
  });

  return like;
};

export const UserService = {
  updateUserProfile,
  createLike,
};
