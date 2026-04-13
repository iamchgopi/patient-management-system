import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Appointment from "../models/Appointment.js";
import Catalog from "../models/Catalog.js";
import Patient from "../models/Patient.js";
import Prescription from "../models/Prescription.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, "../../data/data.json");

export async function seedDatabase({ force = false } = {}) {
  const [patientCount, catalogCount] = await Promise.all([
    Patient.countDocuments(),
    Catalog.countDocuments()
  ]);

  if (!force && (patientCount > 0 || catalogCount > 0)) {
    return { skipped: true };
  }

  if (force) {
    await Promise.all([
      Appointment.deleteMany({}),
      Prescription.deleteMany({}),
      Patient.deleteMany({}),
      Catalog.deleteMany({})
    ]);
  }

  const raw = await fs.readFile(dataPath, "utf-8");
  const seedData = JSON.parse(raw);

  await Catalog.create({
    medications: seedData.medications,
    dosages: seedData.dosages
  });

  for (const entry of seedData.users) {
    const passwordHash = await bcrypt.hash(entry.password, 10);
    const patient = await Patient.create({
      name: entry.name,
      email: entry.email,
      passwordHash
    });

    await Appointment.insertMany(
      entry.appointments.map((appointment) => ({
        patientId: patient._id,
        provider: appointment.provider,
        datetime: appointment.datetime,
        repeat: appointment.repeat
      }))
    );

    await Prescription.insertMany(
      entry.prescriptions.map((prescription) => ({
        patientId: patient._id,
        medication: prescription.medication,
        dosage: prescription.dosage,
        quantity: prescription.quantity,
        refillOn: prescription.refill_on,
        refillSchedule: prescription.refill_schedule
      }))
    );
  }

  return { skipped: false };
}
