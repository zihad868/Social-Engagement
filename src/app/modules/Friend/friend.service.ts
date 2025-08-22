import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { FriendStatus, NotificationType, Prisma } from "@prisma/client";
import { NotificationService } from "../Notification/notification.service";

const sendFriendRequest = async (senderId: string, receiverId: string) => {
  if (senderId === receiverId) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Cannot send friend request to yourself"
    );
  }

  const sender = await prisma.user.findUnique({
    where: {
      id: senderId,
    },
  });

  const user = await prisma.user.findUnique({
    where: {
      id: receiverId,
    },
  });

  if (!sender) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sender not found");
  }

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "Recever not found");
  }

  // Check if a friend relationship already exists in either direction
  const existing = await prisma.friend.findFirst({
    where: {
      OR: [
        { user1Id: senderId, user2Id: receiverId },
        { user1Id: receiverId, user2Id: senderId },
      ],
    },
  });

  if (existing) {
    if (existing.status === FriendStatus.ACCEPTED) {
      throw new ApiError(httpStatus.CONFLICT, "You are already friends");
    }
    if (existing.status === FriendStatus.PENDING) {
      throw new ApiError(httpStatus.CONFLICT, "Friend request already pending");
    }
    if (existing.status === FriendStatus.REJECT) {
      throw new ApiError(httpStatus.CONFLICT, "You are blocked");
    }
  }

  // Create new friend request

  const notification = await prisma.$transaction(async (TX) => {
    const friendRequest = await TX.friend.create({
      data: {
        user1Id: senderId,
        user2Id: receiverId,
        status: FriendStatus.PENDING,
      },
    });

    const sendNotification = await NotificationService.createUserNotification(
      TX,
      senderId,
      user.id,
      sender?.name || "",
      sender?.image || "",
      NotificationType.REQUEST,
      friendRequest.id,
      undefined,
      "friend-request",
      user.fcmToken || ""
    );

    return { friendRequest, sendNotification };
  });

  return notification;
};

const acceptRejectFriendRequest = async (
  reqId: string,
  status: FriendStatus
) => {
  const request = await prisma.friend.findUnique({
    where: {
      id: reqId,
    },
  });

  if (!request) {
    throw new Error("Friend request not found");
  }
  if (request.status !== FriendStatus.PENDING) {
    throw new Error("Friend request is not pending");
  }

  if (status === "CANCEL") {
    const calcel = await prisma.friend.delete({
      where: {
        id: request.id,
      },
    });

    return calcel;
  }

  const updatedRequest = await prisma.friend.update({
    where: {
      id: reqId,
    },
    data: {
      status: status,
    },
  });

  const notification = await prisma.userNotification.findFirst({
    where: {
      reqId: reqId,
    },
  });

  const notificationUpdate = await prisma.userNotification.update({
    where: {
      id: notification?.id,
    },
    data: {
      notificationType: NotificationType.FRIEND,
    },
  });

  return updatedRequest;
};

const friendsHistory = async (userId: string) => {
  console.log(userId);
  const friendListRaw = await prisma.friend.findMany({
    where: {
      AND: [
        { status: "ACCEPTED" },
        { OR: [{ user1Id: userId }, { user2Id: userId }] },
      ],
    },
    select: {
      id: true,
      user1: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      user2: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  const friendList = friendListRaw.map((f) => {
    const friendUser = f.user1.id === userId ? f.user2 : f.user1;

    return {
      id: f.id, // friend relation id
      friend: friendUser,
    };
  });

  const friendListCount = await prisma.friend.count({
    where: {
      AND: [
        { status: "ACCEPTED" },
        { OR: [{ user1Id: userId }, { user2Id: userId }] },
      ],
    },
  });

  const friendRequest = await prisma.friend.findMany({
    where: {
      AND: [
        { status: "PENDING" },
        { OR: [{ user2Id: userId }] }, // { user1Id: userId },
      ],
    },
    select: {
      id: true,
      user1: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      //   user2: {
      //     select: {
      //       name: true,
      //       profileImage: true,
      //     },
      //   },
    },
  });

  const friendRequestCount = await prisma.friend.count({
    where: {
      AND: [
        { status: "PENDING" },
        { OR: [{ user2Id: userId }] }, //  { user2Id: userId }
      ],
    },
  });

  const following = await prisma.followers.findMany({
    where: {
      userId: userId,
    },
    select: {
      // follower: {
      //   select: {
      //     id: true,
      //     name: true,
      //     image: true,
      //   },
      // },
      company: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  const followCount = await prisma.followers.count({
    where: {
      userId: userId,
    },
  });

  return {
    friendListCount,
    friendRequestCount,
    followCount,
    friendList,
    friendRequest,
    following,
  };
};

export const FriendService = {
  sendFriendRequest,
  acceptRejectFriendRequest,
  friendsHistory,
};
