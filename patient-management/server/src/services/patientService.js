import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Prescription from "../models/Prescription.js";
import { buildAppointmentSchedule, buildPrescriptionSchedule } from "../utils/recurrence.js";
import { serializeAppointment, serializePatient, serializePrescription } from "../utils/serializers.js";

export async function getPatientRecord(patientId) {
  const [patient, appointments, prescriptions] = await Promise.all([
    Patient.findById(patientId),
    Appointment.find({ patientId }).sort({ datetime: 1 }),
    Prescription.find({ patientId }).sort({ refillOn: 1 })
  ]);

  if (!patient) return null;

  const appointmentRows = appointments.map(serializeAppointment);
  const prescriptionRows = prescriptions.map(serializePrescription);

  return {
    patient: serializePatient(patient),
    appointments: appointmentRows,
    prescriptions: prescriptionRows,
    upcomingAppointments: buildAppointmentSchedule(appointmentRows, { monthsAhead: 3 }),
    upcomingRefills: buildPrescriptionSchedule(prescriptionRows, { monthsAhead: 3 })
  };
}

export async function getAdminPatientRows() {
  const [patients, appointments, prescriptions] = await Promise.all([
    Patient.find().sort({ name: 1 }),
    Appointment.find().sort({ datetime: 1 }),
    Prescription.find().sort({ refillOn: 1 })
  ]);

  return patients.map((patient) => {
    const patientAppointments = appointments
      .filter((item) => item.patientId.toString() === patient._id.toString())
      .map(serializeAppointment);
    const patientPrescriptions = prescriptions
      .filter((item) => item.patientId.toString() === patient._id.toString())
      .map(serializePrescription);
    const nextAppointment = buildAppointmentSchedule(patientAppointments, { monthsAhead: 3 })[0];
    const nextRefill = buildPrescriptionSchedule(patientPrescriptions, { monthsAhead: 3 })[0];

    return {
      ...serializePatient(patient),
      appointmentCount: patientAppointments.length,
      prescriptionCount: patientPrescriptions.length,
      nextAppointment: nextAppointment?.datetime ?? null,
      nextRefill: nextRefill?.refillOn ?? null
    };
  });
}

export async function getAdminStats() {
  const [patientCount, appointmentCount, prescriptionCount] = await Promise.all([
    Patient.countDocuments(),
    Appointment.countDocuments(),
    Prescription.countDocuments()
  ]);

  return { patientCount, appointmentCount, prescriptionCount };
}
