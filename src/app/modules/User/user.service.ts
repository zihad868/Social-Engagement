import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";
import { ICryptoWalletInput, IUserUpdate } from "./user.interface";
import { getLocationNameFromCoordinates } from "../../../helpars/speficLocation/location";

const updateUserProfile = async (userId: string, payload: IUserUpdate) => {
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
      ...(payload.contactNumber && { contactNumber: payload.contactNumber }),
      ...(payload.address && { address: payload.address }),
      ...(payload.location && { location: payload.location }),
      ...(payload.location && { locationName }), // only if location provided
      ...(payload.interests && { interests: payload.interests }),
      ...(payload.dateOfBirth && { dataOfBirth: payload.dateOfBirth }),
      ...(payload.gender && { gender: payload.gender }),
      ...(payload.profileCompleted !== undefined && {
        profileCompleted: payload.profileCompleted,
      }),
    },
    select: {
      name: true,
      email: true,
      image: true,
      contactNumber: true,
      address: true,
      location: true,
      locationName: true,
      interests: true,
      dataOfBirth: true,
      gender: true,
      profileCompleted: true,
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

const createComment = async (userId: string, adId: string, comment: string) => {
  // Ensure ad exists
  const ad = await prisma.ad.findUnique({ where: { id: adId } });
  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  const newComment = await prisma.$transaction(async (TX) => {
    const commentData = await TX.comments.create({
      data: {
        userId,
        adId,
        comments: comment,
      },
    });

    await TX.ad.update({
      where: { id: adId },
      data: {
        commentCount: { increment: 1 },
      },
    });

    return commentData;
  });

  return newComment;
};

const deleteComment = async (commentId: string, userId: string) => {
  const existingComment = await prisma.comments.findUnique({
    where: { id: commentId },
  });

  if (!existingComment) {
    throw new ApiError(httpStatus.NOT_FOUND, "Comment not found");
  }

  if (existingComment.userId !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You can only delete your own comment"
    );
  }

  await prisma.$transaction(async (TX) => {
    await TX.comments.delete({
      where: { id: commentId },
    });

    await TX.ad.update({
      where: { id: existingComment.adId },
      data: {
        commentCount: { decrement: 1 },
      },
    });
  });

  return { message: "Comment deleted successfully" };
};

const wallet = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { coin: true }, // only fetch coin field
  });

  if (!user) {
    throw new Error("User not found");
  }

  const share = await prisma.share.findMany({
    where: {
      senderId: userId,
      rewards: true,
    },
    select: {
      adId: true,
      value: true,
      shareType: true,
      category: true,
      description: true,
      companyId: true,
      companyName: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    coin: user.coin,
    share,
  };
};

const CreateCryptoWallet = async (payload: ICryptoWalletInput) => {
  const { userId, walletType, walletAddress } = payload;

  const wallet = await prisma.cryptoWallet.upsert({
    where: { userId },
    update: {
      walletType,
      walletAddress,
      updatedAt: new Date(),
    },
    create: {
      userId,
      walletType,
      walletAddress,
    },
  });

  return {
    wallet,
  };
};

const withdrawCrypto = async (userId: string, coin: number) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found address");
  }

  const walletAdress = await prisma.cryptoWallet.findUnique({
    where: {
      userId: userId,
    },
  });

  if (!walletAdress) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "Plsase setup your wallet address"
    );
  }

  if (user.coin < coin) {
    throw new ApiError(httpStatus.NOT_FOUND, "You not have avialable coin");
  }

  const reqiest = await prisma.$transaction(async (TX) => {
    const userRequst = await TX.user.update({
      where: {
        id: user.id,
      },
      data: {
        coin: {
          decrement: coin,
        },
      },
    });

    const pandingCoinReq = await TX.cryptoWallet.update({
      where: {
        userId: user.id,
      },
      data: {
        pendingCrypto: {
          increment: coin,
        },
      },
    });

    const cratePayment = await TX.cryptoRequest.create({
      data: {
        userId: user.id,
        coin: coin,
        transactionId: "SVTGHTy5t%HJs",
      },
    });
  });
};

const PaymentHistory = async (userId: string, options: IPaginationOptions) => {
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const withdraw = await prisma.cryptoRequest.findMany({
    where: {
      userId: userId,
    },
    select: {
      transactionId: true,
      trsactionDate: true,
      status: true,
      coin: true,
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.cryptoRequest.count({
    where: {
      userId,
    },
  });

  return {
    meta: { page, limit, total },
    data: withdraw,
  };
};

export const UserService = {
  updateUserProfile,
  createLike,
  createComment,
  deleteComment,
  wallet,
  CreateCryptoWallet,
  withdrawCrypto,
  PaymentHistory,
};
