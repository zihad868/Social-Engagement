import { NotificationType, Prisma } from "@prisma/client";
import prisma from "../../../shared/prisma";
import {
  ICompanyNotification,
  IUserNotification,
} from "./notificaton.interface";
import admin from "../../../helpars/firebase/firebase";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";

const createUserNotification = async (
  tx: Prisma.TransactionClient,
  senderId: string,
  receiverId: string,
  senderName: string,
  senderImage: string,
  notificationType: NotificationType,
  reqId?: string,
  adId?: string,
  category?: string,
  fcmToken?: string
) => {
  const notification = await tx.userNotification.create({
    data: {
      senderId: senderId,
      receiverId: receiverId,
      senderName: senderName,
      senderImage: senderImage,
      notificationType: notificationType,
      reqId: reqId,
      adId: adId,
      category: category,
    },
  });

  console.log("notification");

  if (!fcmToken) {
    console.log("Fcm token null");
    return {
      message: "Fcm token null",
      notification,
    }; // safer than bare return
  }

  const message = {
    notification: {
      title: "",
      body: "",
    },
    data: {
      userId: receiverId,
    },
    android: {
      notification: {
        channelId: "default_channel", // ✅ camelCase
        sound: "notification_sound", // ✅ no extension
      },
    },
    apns: {
      payload: {
        aps: {
          sound: "notification_sound.aiff", // ✅ with extension for iOS
        },
      },
    },
    token: fcmToken,
  };

  try {
    await admin.messaging().send(message);
    return notification;
  } catch (error) {
    console.error("FCM send error:", error); // ✅ log the error
    return notification;
  }
};

const createCompanyNotification = async (
  tx: Prisma.TransactionClient,
  companyId: string,
  senderId: string,
  adId: string,
  link: string,
  fcmToken: string
) => {
  const notification = await tx.companyNotification.create({
    data: {
      companyId: companyId,
      senderId: senderId,
      adId: adId,
      link: link,
    },
  });

  if (!fcmToken) {
    console.log("Fcm token null");
    return {
      message: "Fcm token null",
      notification,
    };
  }

  const message = {
    notification: {
      title: "",
      body: "",
    },
    data: {
      senderId: senderId,
    },
    android: {
      notification: {
        channelId: "default_channel", // ✅ camelCase
        sound: "notification_sound", // ✅ no extension
      },
    },
    apns: {
      payload: {
        aps: {
          sound: "notification_sound.aiff", // ✅ with extension for iOS
        },
      },
    },
    token: fcmToken,
  };

  try {
    await admin.messaging().send(message);
    return notification;
  } catch (error) {
    console.error("FCM send error:", error); // ✅ log the error
    return notification;
  }
};

const userNotification = async (
  userId: string,
  options: IPaginationOptions
) => {
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const notification = await prisma.userNotification.findMany({
    where: {
      receiverId: userId,
    },
    skip,
    take: limit,
  });

  const total = await prisma.userNotification.count({
    where: {
      receiverId: userId,
    },
  });

  return {
    meta: { page, limit, total },
    notification,
  };
};

const CompanyNotification = async (
  companyId: string,
  options: IPaginationOptions
) => {
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const notification = await prisma.companyNotification.findMany({
    where: {
      companyId: companyId,
    },
    skip,
    take: limit,
  });

  const total = await prisma.companyNotification.count({
    where: {
      senderId: companyId,
    },
  });

  return {
    meta: { page, limit, total },
    notification,
  };
};

export const NotificationService = {
  createUserNotification,
  createCompanyNotification,
  userNotification,
  CompanyNotification,
};
