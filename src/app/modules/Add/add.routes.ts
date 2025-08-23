import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { createStorage } from "../../../helpars/fileUploader";
import multer from "multer";
import { AdController } from "./add.controller";

const router = express.Router();

const upload = multer({ storage: createStorage("add") });
const fileUpload = upload.single("file");

router.get("/user-ads", auth(), AdController.getUserAds); // user
router.get("/compnany-ads", auth(UserRole.COMPANY), AdController.getCompanyAds); // Company Running App
router.get(
  "/expire-ads",
  auth(UserRole.COMPANY),
  AdController.ExpireCompanyAds
); // Company Running App
router.get("/upcomming-ads", auth(UserRole.COMPANY), AdController.upCommingAd); // Company Running App
router.get("/single/:id", auth(), AdController.getSingleAd);
router.get("/:id/comments", auth(), AdController.getAdComments);
router.get("/:id/likes", auth(), AdController.getAdLikes);

router.post(
  "/create",
  auth(UserRole.COMPANY),
  fileUpload,
  AdController.createAd
);

router.patch(
  "/update/:id",
  auth(UserRole.COMPANY),
  fileUpload,
  AdController.updateAd
);

router.patch("/stop/:id", auth(UserRole.COMPANY), AdController.stopAdOrRun);
router.patch("/delete/:id", auth(UserRole.COMPANY), AdController.deleteAd);

export const AdRoutes = router;
