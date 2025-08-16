import { NotificationType } from "@prisma/client";

// ---- USER NOTIFICATION ----
export interface IUserNotification {
  senderId: string;
  receiverId: string;
  senderName: string;
  senderImage: string;
  notificationType: NotificationType;
  reqId?: string;
  adId?: string;
  adName?: string;
}

// ---- COMPANY NOTIFICATION ----
export interface ICompanyNotification {
  companyId: string;
  senderId: string;
  adId: string;
  link: string;
}
