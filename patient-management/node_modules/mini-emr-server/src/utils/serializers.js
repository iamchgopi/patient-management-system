import { repeatLabel } from "./recurrence.js";

export function serializePatient(patient) {
  return { id: patient._id.toString(), name: patient.name, email: patient.email };
}

export function serializeAppointment(appointment) {
  return {
    id: appointment._id.toString(),
    provider: appointment.provider,
    datetime: appointment.datetime,
    repeat: appointment.repeat,
    repeatLabel: repeatLabel(appointment.repeat),
    endDate: appointment.endDate
  };
}

export function serializePrescription(prescription) {
  return {
    id: prescription._id.toString(),
    medication: prescription.medication,
    dosage: prescription.dosage,
    quantity: prescription.quantity,
    refillOn: prescription.refillOn,
    refillSchedule: prescription.refillSchedule,
    refillScheduleLabel: repeatLabel(prescription.refillSchedule),
    refillEndDate: prescription.refillEndDate
  };
}
