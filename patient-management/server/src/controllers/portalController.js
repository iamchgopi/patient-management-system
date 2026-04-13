import Appointment from "../models/Appointment.js";
import Prescription from "../models/Prescription.js";
import { buildAppointmentSchedule, buildPrescriptionSchedule } from "../utils/recurrence.js";
import { serializeAppointment, serializePatient, serializePrescription } from "../utils/serializers.js";

export async function getPortalSummary(req, res) {
  const [appointments, prescriptions] = await Promise.all([
    Appointment.find({ patientId: req.patient._id }).sort({ datetime: 1 }),
    Prescription.find({ patientId: req.patient._id }).sort({ refillOn: 1 })
  ]);

  const appointmentRows = appointments.map(serializeAppointment);
  const prescriptionRows = prescriptions.map(serializePrescription);

  return res.json({
    patient: serializePatient(req.patient),
    appointmentCount: appointmentRows.length,
    prescriptionCount: prescriptionRows.length,
    upcomingAppointments: buildAppointmentSchedule(appointmentRows, { daysAhead: 7 }),
    upcomingRefills: buildPrescriptionSchedule(prescriptionRows, { daysAhead: 7 })
  });
}

export async function getPortalAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.patient._id }).sort({ datetime: 1 });
  return res.json({
    items: buildAppointmentSchedule(appointments.map(serializeAppointment), { monthsAhead: 3 })
  });
}

export async function getPortalPrescriptions(req, res) {
  const prescriptions = await Prescription.find({ patientId: req.patient._id }).sort({ refillOn: 1 });
  return res.json({
    items: buildPrescriptionSchedule(prescriptions.map(serializePrescription), { monthsAhead: 3 })
  });
}
