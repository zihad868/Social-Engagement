import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { FollowerService } from "./followers.service";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";

// Follow company
const followUnFollowCompany = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user.id;
    const { companyId } = req.body;

    const result = await FollowerService.followUnFollowCompany(
      userId,
      companyId
    );

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: `${
        result.status === true ? "Follow" : "Unfollow"
      } company successfully`,
      data: result,
    });
  }
);

// Get followers of a company
const getCompanyFollowers = catchAsync(async (req: Request, res: Response) => {
  const companyId = req.user.id;
  const filters = pick(req.query, ["search", "category", "location"]);
  const options = pick(req.query, paginationFields);

  const result = await FollowerService.getCompanyFollowers(
    companyId,
    filters,
    options
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Company followers retrieved successfully",
    data: result,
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
  followUnFollowCompany,
  getCompanyFollowers,
  getUserFollowing,
};
