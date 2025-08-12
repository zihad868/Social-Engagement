import express from "express";

import { AuthRoutes } from "../modules/Auth/auth.routes";
import { AddRoutes } from "../modules/Add/add.routes";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/auth",
    route: AuthRoutes,
  },
  {
    path: "/add",
    route: AddRoutes,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
