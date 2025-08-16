import { NotificationType, Prisma } from "@prisma/client";
import prisma from "../../../shared/prisma";
import {
  ICompanyNotification,
  IUserNotification,
} from "./notificaton.interface";

const createUserNotification = async (
  tx: Prisma.TransactionClient,
  senderId: string,
  receiverId: string,
  senderName: string,
  senderImage: string,
  notificationType: NotificationType,
  reqId?: string,
  adId?: string,
  category?: string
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

  return {
    notification,
  };
};

const createCompanyNotification = async (
  tx: Prisma.TransactionClient,
  companyId: string,
  senderId: string,
  adId: string,
  link: string
) => {
  const notification = await tx.companyNotification.create({
    data: {
      companyId: companyId,
      senderId: senderId,
      adId: adId,
      link: link,
    },
  });

  return {
    notification,
  };
};

export const NotificationService = {
  createUserNotification,
  createCompanyNotification,
};
