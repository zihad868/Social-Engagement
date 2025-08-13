import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { FollowerService } from "./followers.service";

// Follow company
const followCompany = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { companyId } = req.body;

  const result = await FollowerService.followCompany(userId, companyId);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Followed company successfully",
    data: result,
  });
});

// Unfollow company
const unfollowCompany = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { companyId } = req.body;

  const result = await FollowerService.unfollowCompany(userId, companyId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Unfollowed company successfully",
    data: result,
  });
});

// Get followers of a company
const getCompanyFollowers = catchAsync(async (req: Request, res: Response) => {
  const { companyId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await FollowerService.getCompanyFollowers(
    companyId,
    page,
    limit
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Company followers retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

// Get companies a user is following
const getUserFollowing = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await FollowerService.getUserFollowing(userId, page, limit);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User following companies retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

export const FollowerController = {
  followCompany,
  unfollowCompany,
  getCompanyFollowers,
  getUserFollowing,
};
