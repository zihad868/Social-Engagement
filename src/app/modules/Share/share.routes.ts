import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";

const router = express.Router();

export const ShareRoutes = router;
