import prisma from "../../../shared/prisma";
import {
  ICompanyNotification,
  IUserNotification,
} from "./notificaton.interface";

const createUserNotification = async (payload: IUserNotification) => {
  const notification = prisma.userNotification.create({
    data: {
      senderId: payload.senderId,
      receiverId: payload.receiverId,
      senderName: payload.senderName,
      senderImage: payload.senderImage,
      notificationType: payload.notificationType,
      reqId: payload.reqId,
      adId: payload.adId,
      adName: payload.adName,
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
