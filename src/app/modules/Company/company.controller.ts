import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";
import prisma from "../../../shared/prisma";
import { CompanyService } from "./company.service";

const updateUserProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  let profileImage = "";

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  profileImage = user.profileImage || "";

  if (req.file) {
    profileImage = `${process.env.BACKEND_IMAGE_URL}/profile/${req.file.filename}`;
  }

  const parsedData = req.body.data ? JSON.parse(req.body.data) : req.body;

  const data = {
    profileImage,
    ...parsedData,
  };

  const result = await CompanyService.updateUserProfile(userId, data);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Update user profile sucessfully",
    data: result,
  });
});

const getCompanyId = catchAsync(async (req: Request, res: Response) => {
  const companyId = req.params.companyId;

  const company = await CompanyService.getCompanyId(companyId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Retrive company successfully",
    data: company,
  });
});

const companyDashboard = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const result = await CompanyService.companyDashboard(userId);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Retrive company dashboard sucessfully",
    data: result,
  });
});

export const CompanyController = {
  updateUserProfile,
  getCompanyId,
  companyDashboard,
};
