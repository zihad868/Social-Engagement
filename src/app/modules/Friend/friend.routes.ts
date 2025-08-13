import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { FriendController } from "./friend.controller";

const router = express.Router();

router.get("/", auth(), FriendController.friendsHistory);

router.post("/send-request", auth(), FriendController.sendFriendRequest);

router.patch(
  "/accept-request",
  auth(),
  FriendController.acceptRejectFriendRequest
);

export const FriendRoutes = router;
