import { Router } from "express";
import {
  createAppointment,
  createPatient,
  createPrescription,
  deleteAppointment,
  deletePrescription,
  getCatalog,
  getPatient,
  listPatients,
  updateAppointment,
  updatePatient,
  updatePrescription
} from "../controllers/adminController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/catalog", asyncHandler(getCatalog));
router.get("/patients", asyncHandler(listPatients));
router.post("/patients", asyncHandler(createPatient));
router.get("/patients/:patientId", asyncHandler(getPatient));
router.put("/patients/:patientId", asyncHandler(updatePatient));
router.post("/patients/:patientId/appointments", asyncHandler(createAppointment));
router.put("/patients/:patientId/appointments/:appointmentId", asyncHandler(updateAppointment));
router.delete("/patients/:patientId/appointments/:appointmentId", asyncHandler(deleteAppointment));
router.post("/patients/:patientId/prescriptions", asyncHandler(createPrescription));
router.put("/patients/:patientId/prescriptions/:prescriptionId", asyncHandler(updatePrescription));
router.delete("/patients/:patientId/prescriptions/:prescriptionId", asyncHandler(deletePrescription));

export default router;
