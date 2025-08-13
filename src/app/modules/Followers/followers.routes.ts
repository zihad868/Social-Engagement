import express from "express";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import { FollowerController } from "./followers.controller";

const router = express.Router();

router.post(
  "/company-follow",
  auth(UserRole.USER),
  FollowerController.followUnFollowCompany
);

router.get(
  "/company/:companyId/followers",
  auth(UserRole.USER, UserRole.COMPANY, UserRole.ADMIN),
  FollowerController.getCompanyFollowers
);
router.get(
  "/following",
  auth(UserRole.USER),
  FollowerController.getUserFollowing
);

export const FollowerRoutes = router;
