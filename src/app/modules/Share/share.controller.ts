import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { ShareService } from "./share.service";

const createShare = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { receiverId, adId, shareType } = req.body;

  const result = await ShareService.createShare(
    userId,
    receiverId,
    adId,
    shareType
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Create share successfully",
    data: result,
  });
});

export const shareController = { createShare };
