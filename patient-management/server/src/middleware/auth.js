import jwt from "jsonwebtoken";
import Patient from "../models/Patient.js";

export async function requirePatientAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const token = header.replace("Bearer ", "");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const patient = await Patient.findById(payload.sub);

    if (!patient) {
      return res.status(401).json({ message: "Invalid token." });
    }

    req.patient = patient;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token." });
  }
}
