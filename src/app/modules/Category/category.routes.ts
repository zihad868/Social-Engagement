import express from "express";
import multer from "multer";
import { createStorage } from "../../../helpars/fileUploader";
import { CategoryController } from "./category.controller";

const router = express.Router();
const upload = multer({ storage: createStorage("category") });
const fileUpload = upload.single("file");

router.post("/create", fileUpload, CategoryController.createCategory);
router.get("/user-categories", CategoryController.getUseCategories);
router.get("/admin-categories", CategoryController.getUseCategories);
router.get("/", CategoryController.getAllCategories);
router.get("/:id", CategoryController.getSingleCategory);
router.patch("/update/:id", fileUpload, CategoryController.updateCategory);
router.patch("/delete/:id", CategoryController.deleteCategory);

export const CategoryRoutes = router;
