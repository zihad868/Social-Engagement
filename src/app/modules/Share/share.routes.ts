import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { shareController } from "./share.controller";

const router = express.Router();

router.post("/create", auth(UserRole.USER), shareController.createShare);

export const ShareRoutes = router;
