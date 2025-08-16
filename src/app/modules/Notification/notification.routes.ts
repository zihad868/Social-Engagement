import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { NotificationController } from "./notification.controller";

const router = express.Router();

router.get("/user", auth(), NotificationController.userNotification);
router.get("/company", auth(), NotificationController.CompanyNotification);

export const NotificationRoutes = router;
