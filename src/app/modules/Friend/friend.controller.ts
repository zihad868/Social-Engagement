import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { FriendService } from "./friend.service";

const sendFriendRequest = catchAsync(async (req: Request, res: Response) => {
  const senderId = req.user.id;
  const { receiverId } = req.body;

  if (!receiverId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "receiverId is required");
  }

  const friendRequest = await FriendService.sendFriendRequest(
    senderId,
    receiverId
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Friend request sent successfully",
    data: friendRequest,
  });
});

const acceptRejectFriendRequest = catchAsync(
  async (req: Request, res: Response) => {
    const { status, reqId } = req.body;

    const updatedRequest = await FriendService.acceptRejectFriendRequest(
      reqId,
      status
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Friend request accepted",
      data: updatedRequest,
    });
  }
);

const friendsHistory = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const friendRequest = await FriendService.friendsHistory(userId);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Retrive friend successfully",
    data: friendRequest,
  });
});

export const FriendController = {
  sendFriendRequest,
  acceptRejectFriendRequest,
  friendsHistory,
};
