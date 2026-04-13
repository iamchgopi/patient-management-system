import { addDays, addMonths, addWeeks, endOfDay, startOfDay } from "./dateUtils.js";

const REPEAT_LABELS = { none: "One time", weekly: "Weekly", monthly: "Monthly" };

export function repeatLabel(value) {
  return REPEAT_LABELS[value] ?? "One time";
}

function nextDate(date, cadence) {
  if (cadence === "weekly") return addWeeks(date, 1);
  if (cadence === "monthly") return addMonths(date, 1);
  return addDays(date, 3650);
}

export function expandOccurrences({ baseDate, cadence, endDate = null, rangeStart, rangeEnd }) {
  const items = [];
  const hardEnd = endDate ? endOfDay(endDate) : rangeEnd;
  let cursor = new Date(baseDate);

  while (cursor <= rangeEnd && cursor <= hardEnd) {
    if (cursor >= rangeStart) {
      items.push(new Date(cursor));
    }
    if (cadence === "none") break;
    cursor = nextDate(cursor, cadence);
  }

  return items;
}

export function buildAppointmentSchedule(
  appointments,
  { daysAhead = 90, monthsAhead = null, rangeStart = new Date() } = {}
) {
  const start = new Date(rangeStart);
  const end = monthsAhead ? endOfDay(addMonths(start, monthsAhead)) : endOfDay(addDays(start, daysAhead));

  return appointments
    .flatMap((appointment) =>
      expandOccurrences({
        baseDate: appointment.datetime,
        cadence: appointment.repeat,
        endDate: appointment.endDate,
        rangeStart: start,
        rangeEnd: end
      }).map((datetime, index) => ({
        occurrenceId: `${appointment.id}-${index}-${datetime.toISOString()}`,
        appointmentId: appointment.id,
        provider: appointment.provider,
        datetime,
        repeat: appointment.repeat,
        repeatLabel: repeatLabel(appointment.repeat)
      }))
    )
    .sort((left, right) => left.datetime - right.datetime);
}

export function buildPrescriptionSchedule(
  prescriptions,
  { daysAhead = 90, monthsAhead = null, rangeStart = startOfDay(new Date()) } = {}
) {
  const start = startOfDay(rangeStart);
  const end = monthsAhead ? endOfDay(addMonths(start, monthsAhead)) : endOfDay(addDays(start, daysAhead));

  return prescriptions
    .flatMap((prescription) =>
      expandOccurrences({
        baseDate: prescription.refillOn,
        cadence: prescription.refillSchedule,
        endDate: prescription.refillEndDate,
        rangeStart: start,
        rangeEnd: end
      }).map((refillOn, index) => ({
        occurrenceId: `${prescription.id}-${index}-${refillOn.toISOString()}`,
        prescriptionId: prescription.id,
        medication: prescription.medication,
        dosage: prescription.dosage,
        quantity: prescription.quantity,
        refillOn,
        refillSchedule: prescription.refillSchedule,
        refillScheduleLabel: repeatLabel(prescription.refillSchedule)
      }))
    )
    .sort((left, right) => left.refillOn - right.refillOn);
}
