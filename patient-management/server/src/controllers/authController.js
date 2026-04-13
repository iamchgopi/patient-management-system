import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Patient from "../models/Patient.js";
import { serializePatient } from "../utils/serializers.js";

export async function loginPatient(req, res) {
  const { email, password } = req.body;
  const patient = await Patient.findOne({ email: email.toLowerCase() });

  if (!patient) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const matches = await bcrypt.compare(password, patient.passwordHash);
  if (!matches) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = jwt.sign({ sub: patient._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

  return res.json({ token, patient: serializePatient(patient) });
}
