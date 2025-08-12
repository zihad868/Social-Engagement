import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { CategoryService } from "./category.service";
import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/pagination";

// Create
const createCategory = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError(httpStatus.BAD_REQUEST, "File is required");

  const image = `${process.env.BACKEND_IMAGE_URL}/category/${req.file.filename}`;
  const parsedData = JSON.parse(req.body.data);
  const categoryData = { ...parsedData, image };

  const result = await CategoryService.createCategory(categoryData);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Category created successfully",
    data: result,
  });
});

// Read All
const getUseCategories = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["search"]);
  const options = pick(req.query, paginationFields);

  const result = await CategoryService.getUseCategories(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched all categories",
    data: result,
  });
});

const getAdminCategories = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["search"]);
  const options = pick(req.query, paginationFields);

  const result = await CategoryService.getUseCategories(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched all categories",
    data: result,
  });
});

// Read One
const getSingleCategory = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await CategoryService.getSingleCategory(id);

  if (!result) throw new ApiError(httpStatus.NOT_FOUND, "Category not found");

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched category",
    data: result,
  });
});

// Update
const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const parsedData = JSON.parse(req.body.data);

  let image = parsedData.image;
  if (req.file) {
    image = `${process.env.BACKEND_IMAGE_URL}/category/${req.file.filename}`;
  }

  const updated = await CategoryService.updateCategory(id, {
    ...parsedData,
    image,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Category updated",
    data: updated,
  });
});

// Delete
const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await CategoryService.deleteCategory(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Category updated",
    data: result,
  });
});

const getAllCategories = catchAsync(async (_req: Request, res: Response) => {
  const result = await CategoryService.getAllCategories();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Fetched all categories",
    data: result,
  });
});

export const CategoryController = {
  createCategory,
  getUseCategories,
  getAdminCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
  getAllCategories,
};
