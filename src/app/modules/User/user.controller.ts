import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { UserService } from "./user.service";

const updateUserProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  let image = "";

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  image = user.image || "";

  if (req.file) {
    image = `${process.env.BACKEND_IMAGE_URL}/profile/${req.file.filename}`;
  }

  const parsedData = req.body.data ? JSON.parse(req.body.data) : req.body;

  const data = {
    image,
    ...parsedData,
  };

  const result = await UserService.updateUserProfile(userId, data);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Update user profile sucessfully",
    data: result,
  });
});

const createLike = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const adId = req.params.adId;

  const result = await UserService.createLike(userId, adId);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Create like sucess",
    data: result,
  });
});

const createComment = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const adId = req.params.adId;
  const { comment } = req.body;

  const result = await UserService.createComment(userId, adId, comment);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Comment added successfully",
    data: result,
  });
});

const deleteComment = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const commentId = req.params.commentId;

  const result = await UserService.deleteComment(commentId, userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Comment deleted successfully",
    data: result.message,
  });
});

const wallet = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const result = await UserService.wallet(userId);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Retrive wallet sucessfully",
    data: result,
  });
});

const CreateCryptoWallet = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { walletAddress, walletType } = req.body;

  const data = {
    userId,
    walletAddress,
    walletType,
  };

  const result = await UserService.CreateCryptoWallet(data);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Create wallet sucessfully",
    data: result,
  });
});

const withdrawCrypto = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { coin } = req.body;

  const result = await UserService.withdrawCrypto(userId, coin);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Request send sucessfully",
    data: result,
  });
});

const PaymentHistory = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const options = pick(req.query, paginationFields);

  const result = await UserService.PaymentHistory(userId, options);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Request send sucessfully",
    data: result,
  });
});

export const UserController = {
  updateUserProfile,
  createLike,
  createComment,
  deleteComment,
  wallet,
  CreateCryptoWallet,
  withdrawCrypto,
  PaymentHistory,
};
