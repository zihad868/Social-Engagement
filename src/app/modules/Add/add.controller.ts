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

  const image = `${process.env.BACKEND_IMAGE_URL}/add/${req.file.filename}`;
  const parsedData = JSON.parse(req.body.data);
  const addData = { ...parsedData, image };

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

  const image = req.file
    ? `${process.env.BACKEND_IMAGE_URL}/add/${req.file.filename}`
    : addExist.image;

  const parsedData = req.body.data ? JSON.parse(req.body.data) : req.body;

  // Prepare update payload
  const addData = {
    image,
    ...parsedData,
  };

  // Update add using service
  const updatedAdd = await AddService.updateAdd(req.user.id, addId, addData);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Ad updated successfully",
    data: updatedAdd,
  });
});

export const AdController = { createAd, updateAd };
