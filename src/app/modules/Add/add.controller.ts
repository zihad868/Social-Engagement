import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import { AddService } from "./add.service";

const createAdd = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  if (!req.file) throw new ApiError(httpStatus.BAD_REQUEST, "File is required");

  const image = `${process.env.BACKEND_IMAGE_URL}/add/${req.file.filename}`;
  const parsedData = JSON.parse(req.body.data);
  const addData = { ...parsedData, image };

  const result = await AddService.createAdd(userId, addData);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Add created successfully",
    data: result,
  });
});

export const AddController = { createAdd };
