import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { UserController } from "./user.controller";

const router = express.Router();

const upload = multer({ storage: createStorage("profile") });
const fileUpload = upload.single("file");

router.get("/wallet", auth(), UserController.wallet);
router.get("/payment-history", auth(), UserController.PaymentHistory);

router.post("/like/:adId", auth(), UserController.createLike);
router.post("/comment/:adId", auth(), UserController.createComment);

router.post("/create-wallet", auth(), UserController.CreateCryptoWallet);
router.post("/withdraw-coin", auth(), UserController.withdrawCrypto);

router.patch(
  "/update-profile",
  auth(UserRole.USER),
  fileUpload,
  UserController.updateUserProfile
);

router.delete(
  "/comment-delete/:commentId",
  auth(),
  UserController.deleteComment
);

export const UserRoutes = router;
