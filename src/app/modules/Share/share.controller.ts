import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { ShareService } from "./share.service";

const frienShare = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { receiverId, adId } = req.body;

  const result = await ShareService.frienShare(userId, adId, receiverId);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Create share successfully",
    data: result,
  });
});

const socialShare = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { adId } = req.body;

  const result = await ShareService.socialShare(userId, adId);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Create share successfully",
    data: result,
  });
});

const LocationRedeem = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { adId, location } = req.body;

  const result = await ShareService.LocationRedeem(userId, adId, location);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Create share successfully",
    data: result,
  });
});

export const shareController = { frienShare, socialShare, LocationRedeem };
