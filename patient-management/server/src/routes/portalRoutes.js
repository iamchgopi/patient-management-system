import { Router } from "express";
import { getPortalAppointments, getPortalPrescriptions, getPortalSummary } from "../controllers/portalController.js";
import { requirePatientAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requirePatientAuth);
router.get("/summary", asyncHandler(getPortalSummary));
router.get("/appointments", asyncHandler(getPortalAppointments));
router.get("/prescriptions", asyncHandler(getPortalPrescriptions));
export default router;
