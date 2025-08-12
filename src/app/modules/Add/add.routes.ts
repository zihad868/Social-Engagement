import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { AddController } from "./add.controller";

const router = express.Router();

const upload = multer({ storage: createStorage("add") });
const fileUpload = upload.single("file");

router.post(
  "/create",
  auth(UserRole.COMPANY),
  fileUpload,
  AddController.createAdd
);

export const AddRoutes = router;
