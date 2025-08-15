import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { shareController } from "./share.controller";

const router = express.Router();

router.post("/with-friend", auth(UserRole.USER), shareController.frienShare);
router.post("/with-social", auth(UserRole.USER), shareController.socialShare);
router.post("/redeem", auth(UserRole.USER), shareController.LocationRedeem);

export const ShareRoutes = router;
