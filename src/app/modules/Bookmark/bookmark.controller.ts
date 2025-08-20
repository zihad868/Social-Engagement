import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { BookmarkService } from "./bookmark.service";

const createBookmark = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { adId } = req.body;

  const result = await BookmarkService.createBookmark(userId, adId);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: `Ad ${result.status ? "bookmarked" : "unboked"} successfully`,
    data: result.bookmark,
  });
});

const getBookmarks = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const filters = pick(req.query, ["search", "category", "location"]);
  const options = pick(req.query, paginationFields);

  const result = await BookmarkService.getBookmarks(userId, filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Bookmarks retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

export const BookmarkController = {
  createBookmark,
  getBookmarks,
};
