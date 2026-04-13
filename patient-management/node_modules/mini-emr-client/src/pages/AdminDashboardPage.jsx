import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import http from "../api/http";
import DataTable from "../components/DataTable";
import LoadingState from "../components/LoadingState";
import Modal from "../components/Modal";
import SectionCard from "../components/SectionCard";
import Shell from "../components/Shell";
import StatCard from "../components/StatCard";

const blankPatient = {
  name: "",
  email: "",
  password: ""
};

function formatDate(value) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

export default function AdminDashboardPage() {
  const [patients, setPatients] = useState(null);
  const [stats, setStats] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [form, setForm] = useState(blankPatient);
  const [error, setError] = useState("");

  async function loadDashboard() {
    const [{ data: patientData }, { data: catalogData }] = await Promise.all([
      http.get("/admin/patients"),
      http.get("/admin/catalog")
    ]);
    setPatients(patientData.patients);
    setStats(patientData.stats);
    setCatalog(catalogData);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleCreatePatient(event) {
    event.preventDefault();
    setError("");
    try {
      await http.post("/admin/patients", form);
      setForm(blankPatient);
      setShowNewPatient(false);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create patient.");
    }
  }

  if (!patients || !stats || !catalog) {
    return <LoadingState label="Loading EMR..." />;
  }

  return (
    <Shell
      title="Mini EMR"
      subtitle="Manage patients, appointments, and medication plans from a focused provider workspace."
      sidebarTitle="Provider admin"
      sidebarLinks={[{ to: "/admin", label: "Patients", end: true }]}
      actions={
        <button type="button" className="primary-button" onClick={() => setShowNewPatient(true)}>
          New patient
        </button>
      }
    >
      <section className="stats-grid">
        <StatCard label="Patients" value={stats.patientCount} hint="Current records" />
        <StatCard label="Appointments" value={stats.appointmentCount} hint="Recurring templates" />
        <StatCard label="Prescriptions" value={stats.prescriptionCount} hint="Medication records" />
        <StatCard
          label="Medication options"
          value={catalog.medications.length}
          hint="Seeded from data.json"
        />
      </section>

      <SectionCard title="Patient directory">
        <DataTable
          columns={[
            {
              key: "name",
              label: "Patient",
              render: (row) => (
                <div>
                  <strong>{row.name}</strong>
                  <small>{row.email}</small>
                </div>
              )
            },
            { key: "appointmentCount", label: "Appointments" },
            { key: "prescriptionCount", label: "Prescriptions" },
            {
              key: "nextAppointment",
              label: "Next appointment",
              render: (row) => formatDate(row.nextAppointment)
            },
            {
              key: "nextRefill",
              label: "Next refill",
              render: (row) => formatDate(row.nextRefill)
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <Link className="text-link" to={`/admin/patients/${row.id}`}>
                  Open record
                </Link>
              )
            }
          ]}
          rows={patients}
          emptyText="No patients have been created yet."
        />
      </SectionCard>

      {showNewPatient ? (
        <Modal title="Create patient" onClose={() => setShowNewPatient(false)}>
          <form className="form-grid" onSubmit={handleCreatePatient}>
            <label>
              Full name
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                required
                minLength={8}
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="primary-button">
              Save patient
            </button>
          </form>
        </Modal>
      ) : null}
    </Shell>
  );
}
