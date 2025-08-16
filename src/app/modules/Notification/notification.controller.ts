import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { NotificationService } from "./notification.service";

const userNotification = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const options = pick(req.query, paginationFields);

  const result = await NotificationService.userNotification(userId, options);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Friend request sent successfully",
    data: result,
  });
});

const CompanyNotification = catchAsync(async (req: Request, res: Response) => {
  const companyId = req.user.id;
  const options = pick(req.query, paginationFields);

  const result = await NotificationService.CompanyNotification(
    companyId,
    options
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Friend request sent successfully",
    data: result,
  });
});

export const NotificationController = {
  userNotification,
  CompanyNotification,
};
