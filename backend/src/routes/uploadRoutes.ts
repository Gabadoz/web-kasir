import { Router } from "express";
import { upload } from "../middlewares/upload.js";
import { uploadProductImage } from "../controllers/uploadController.js";

export const uploadRoutes = Router();

uploadRoutes.post("/", upload.single("image"), uploadProductImage);
