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

const createCompanyNotification = async (payload: ICompanyNotification) => {
  const notification = await prisma.companyNotification.create({
    data: {
      companyId: payload.companyId,
      senderId: payload.senderId,
      adId: payload.adId,
      link: payload.link,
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
