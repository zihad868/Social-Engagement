import express from "express";

import { AuthRoutes } from "../modules/Auth/auth.routes";
import { AdRoutes } from "../modules/Add/add.routes";
import { UserRoutes } from "../modules/User/user.routes";
import { CompanyRoutes } from "../modules/Company/company.routes";
import { FriendRoutes } from "../modules/Friend/friend.routes";
import { BookmarkRoutes } from "../modules/Bookmark/bookmark.routes";
import { FollowerRoutes } from "../modules/Followers/followers.routes";
import { ShareRoutes } from "../modules/Share/share.routes";
import { NotificationRoutes } from "../modules/Notification/notification.routes";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/auth",
    route: AuthRoutes,
  },
  {
    path: "/ad",
    route: AdRoutes,
  },
  {
    path: "/user",
    route: UserRoutes,
  },
  {
    path: "/company",
    route: CompanyRoutes,
  },
  {
    path: "/friend",
    route: FriendRoutes,
  },
  {
    path: "/bookmark",
    route: BookmarkRoutes,
  },
  {
    path: "/follower",
    route: FollowerRoutes,
  },
  {
    path: "/share",
    route: ShareRoutes,
  },
  {
    path: "/notification",
    route: NotificationRoutes,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
