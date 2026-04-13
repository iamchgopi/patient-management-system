import { Router } from "express";
import { loginPatient } from "../controllers/authController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.post("/login", asyncHandler(loginPatient));
export default router;
