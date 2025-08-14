import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma, ShareType } from "@prisma/client";

const createShare = async (
  senderId: string,
  receiverId: string,
  adId: string,
  shareType: ShareType
) => {
  console.log(receiverId, adId, shareType);

  const recever = await prisma.user.findUnique({
    where: {
      id: receiverId,
    },
  });

  if (!recever) {
    throw new ApiError(httpStatus.NOT_FOUND, "Recever not found");
  }

  const ad = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  const company = await prisma.user.findUnique({
    where: {
      id: ad.userId,
    },
  });

  if (!company) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const existShare = await prisma.share.findFirst({
    where: {
      senderId: senderId,
      shareType: shareType,
    },
  });

  if (existShare) {
    return;
  }

  if (shareType === "FRIEND") {
    const share = await prisma.share.create({
      data: {
        senderId: senderId,
        receiverId: receiverId,
        adId: adId,
        shareType: shareType,
        value: ad.friendShare,
        category: ad.category,
        description: ad.description,
        link: "",
      },
    });

    return share;
  } else if (shareType === "SOCIAL") {
    const share = await prisma.share.create({
      data: {
        senderId: senderId,
        receiverId: receiverId,
        adId: adId,
        shareType: shareType,
        value: ad.socialShare,
        category: ad.category,
        description: ad.description,
        link: "",
      },
    });

    return share;
  } else {
    const share = await prisma.share.create({
      data: {
        senderId: senderId,
        receiverId: receiverId,
        adId: adId,
        shareType: shareType,
        value: ad.checkLocation,
        category: ad.category,
        description: ad.description,
        link: "",
      },
    });

    return share;
  }
};

export const ShareService = { createShare };
