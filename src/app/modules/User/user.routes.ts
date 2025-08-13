import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { UserController } from "./user.controller";

const router = express.Router();

const upload = multer({ storage: createStorage("profile") });
const fileUpload = upload.single("file");

router.post("/like/:adId", auth(), UserController.createLike);

router.patch(
  "/update-profile",
  auth(UserRole.USER),
  fileUpload,
  UserController.updateUserProfile
);

export const UserRoutes = router;
