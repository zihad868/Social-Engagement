import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { BookmarkController } from "./bookmark.controller";

const router = express.Router();

router.post("/create", auth(), BookmarkController.createBookmark);

router.get("/", auth(), BookmarkController.getBookmarks);

export const BookmarkRoutes = router;
