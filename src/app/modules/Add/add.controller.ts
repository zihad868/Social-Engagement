import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import { AddService } from "./add.service";
import prisma from "../../../shared/prisma";

const createAd = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  if (!req.file) throw new ApiError(httpStatus.BAD_REQUEST, "File is required");

  const content = `${process.env.BACKEND_IMAGE_URL}/add/${req.file.filename}`;
  const parsedData = JSON.parse(req.body.data);
  const addData = { ...parsedData, content };

  const result = await AddService.createAdd(userId, addData);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Ad created successfully",
    data: result,
  });
});

const updateAd = catchAsync(async (req: Request, res: Response) => {
  const addId = req.params.id;

  // Check if add exists
  const addExist = await prisma.ad.findUnique({
    where: { id: addId },
  });

  if (!addExist) {
    throw new ApiError(httpStatus.NOT_FOUND, "Add not found");
  }

  const content = req.file
    ? `${process.env.BACKEND_IMAGE_URL}/add/${req.file.filename}`
    : addExist.content;

  const parsedData = req.body.data ? JSON.parse(req.body.data) : req.body;

  // Prepare update payload
  const addData = {
    content,
    ...parsedData,
  };

  // Update add using service
  const updatedAd = await AddService.updateAdd(req.user.id, addId, addData);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Ad updated successfully",
    data: updatedAd,
  });
});

const getSingleAd = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const addId = req.params.id;

  const ad = await AddService.getSingleAd(userId, addId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Ad retrieved successfully",
    data: ad,
  });
});

const getUserAds = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const filters = pick(req.query, ["search", "category", "location"]);
  const options = pick(req.query, paginationFields);

  const result = await AddService.getUserAds(userId, filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched add categories",
    data: result,
  });
});

const getCompanyAds = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const filters = pick(req.query, ["search", "category", "adType"]);
  const options = pick(req.query, paginationFields);

  const result = await AddService.getCompanyAds(userId, filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched company add categories",
    data: result,
  });
});

const ExpireCompanyAds = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const filters = pick(req.query, ["search", "category"]);
  const options = pick(req.query, paginationFields);

  const result = await AddService.ExpireCompanyAds(userId, filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched company add categories",
    data: result,
  });
});

const upCommingAd = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const filters = pick(req.query, ["search", "category"]);
  const options = pick(req.query, paginationFields);

  const result = await AddService.upCommingAd(userId, filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched company add categories",
    data: result,
  });
});

const stopAdOrRun = catchAsync(async (req: Request, res: Response) => {
  const addId = req.params.id;
  const { status } = req.body;

  const ad = await AddService.stopAdOrRun(addId, status);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Ad ${status ? "stop" : "repostj"}  successfully`,
    data: ad,
  });
});

const deleteAd = catchAsync(async (req: Request, res: Response) => {
  const addId = req.params.id;

  const ad = await AddService.deleteAd(addId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Ad deleted successfully",
    data: ad,
  });
});

const getAdLikes = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const adId = req.params.id;

  const ad = await AddService.getAdLikes(userId, adId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Retrive ad likes successfully",
    data: ad,
  });
});

const getAdComments = catchAsync(async (req: Request, res: Response) => {
  const adId = req.params.id;

  const ad = await AddService.getAdComments(adId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Retrive ad comments successfully",
    data: ad,
  });
});

export const AdController = {
  createAd,
  updateAd,
  getSingleAd,
  getAdLikes,
  getAdComments,
  getUserAds,
  getCompanyAds,
  ExpireCompanyAds,
  upCommingAd,
  stopAdOrRun,
  deleteAd,
};
