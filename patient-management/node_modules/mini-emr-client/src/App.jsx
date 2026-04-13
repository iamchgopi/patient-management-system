import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminPatientPage from "./pages/AdminPatientPage";
import PatientAppointmentsPage from "./pages/PatientAppointmentsPage";
import PatientDashboardPage from "./pages/PatientDashboardPage";
import PatientLoginPage from "./pages/PatientLoginPage";
import PatientPrescriptionsPage from "./pages/PatientPrescriptionsPage";

function PatientRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PatientLoginPage />} />
      <Route
        path="/portal"
        element={
          <PatientRoute>
            <PatientDashboardPage />
          </PatientRoute>
        }
      />
      <Route
        path="/portal/appointments"
        element={
          <PatientRoute>
            <PatientAppointmentsPage />
          </PatientRoute>
        }
      />
      <Route
        path="/portal/prescriptions"
        element={
          <PatientRoute>
            <PatientPrescriptionsPage />
          </PatientRoute>
        }
      />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/admin/patients/:patientId" element={<AdminPatientPage />} />
    </Routes>
  );
}
