import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { CompanyController } from "./company.controller";

const router = express.Router();

const upload = multer({ storage: createStorage("profile") });
const fileUpload = upload.single("file");

router.get(
  "/dashboard",
  auth(UserRole.COMPANY),
  CompanyController.companyDashboard
);
router.get("/:companyId", auth(), CompanyController.getCompanyId); // Single company by id

router.patch(
  "/update-profile",
  auth(UserRole.COMPANY),
  fileUpload,
  CompanyController.updateUserProfile
);

export const CompanyRoutes = router;
