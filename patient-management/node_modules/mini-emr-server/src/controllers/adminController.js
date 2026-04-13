import bcrypt from "bcryptjs";
import Appointment from "../models/Appointment.js";
import Catalog from "../models/Catalog.js";
import Patient from "../models/Patient.js";
import Prescription from "../models/Prescription.js";
import { getAdminPatientRows, getAdminStats, getPatientRecord } from "../services/patientService.js";

export async function listPatients(req, res) {
  const [patients, stats] = await Promise.all([getAdminPatientRows(), getAdminStats()]);
  return res.json({ patients, stats });
}

export async function getCatalog(req, res) {
  const catalog = await Catalog.findOne();
  return res.json({ medications: catalog?.medications ?? [], dosages: catalog?.dosages ?? [] });
}

export async function createPatient(req, res) {
  const { name, email, password } = req.body;
  const exists = await Patient.findOne({ email: email.toLowerCase() });
  if (exists) {
    return res.status(409).json({ message: "A patient with that email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const patient = await Patient.create({ name, email: email.toLowerCase(), passwordHash });
  return res.status(201).json({ id: patient._id.toString() });
}

export async function getPatient(req, res) {
  const record = await getPatientRecord(req.params.patientId);
  if (!record) {
    return res.status(404).json({ message: "Patient not found." });
  }
  return res.json(record);
}

export async function updatePatient(req, res) {
  const { name, email, password } = req.body;
  const patient = await Patient.findById(req.params.patientId);
  if (!patient) {
    return res.status(404).json({ message: "Patient not found." });
  }

  patient.name = name;
  patient.email = email.toLowerCase();
  if (password) {
    patient.passwordHash = await bcrypt.hash(password, 10);
  }

  await patient.save();
  return res.json({ success: true });
}

export async function createAppointment(req, res) {
  await Appointment.create({
    patientId: req.params.patientId,
    provider: req.body.provider,
    datetime: req.body.datetime,
    repeat: req.body.repeat,
    endDate: req.body.endDate
  });
  return res.status(201).json({ success: true });
}

export async function updateAppointment(req, res) {
  await Appointment.findOneAndUpdate(
    { _id: req.params.appointmentId, patientId: req.params.patientId },
    {
      provider: req.body.provider,
      datetime: req.body.datetime,
      repeat: req.body.repeat,
      endDate: req.body.endDate
    }
  );
  return res.json({ success: true });
}

export async function deleteAppointment(req, res) {
  await Appointment.findOneAndDelete({ _id: req.params.appointmentId, patientId: req.params.patientId });
  return res.json({ success: true });
}

export async function createPrescription(req, res) {
  await Prescription.create({
    patientId: req.params.patientId,
    medication: req.body.medication,
    dosage: req.body.dosage,
    quantity: req.body.quantity,
    refillOn: req.body.refillOn,
    refillSchedule: req.body.refillSchedule,
    refillEndDate: req.body.refillEndDate
  });
  return res.status(201).json({ success: true });
}

export async function updatePrescription(req, res) {
  await Prescription.findOneAndUpdate(
    { _id: req.params.prescriptionId, patientId: req.params.patientId },
    {
      medication: req.body.medication,
      dosage: req.body.dosage,
      quantity: req.body.quantity,
      refillOn: req.body.refillOn,
      refillSchedule: req.body.refillSchedule,
      refillEndDate: req.body.refillEndDate
    }
  );
  return res.json({ success: true });
}

export async function deletePrescription(req, res) {
  await Prescription.findOneAndDelete({ _id: req.params.prescriptionId, patientId: req.params.patientId });
  return res.json({ success: true });
}
