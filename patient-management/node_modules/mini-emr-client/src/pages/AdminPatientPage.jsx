import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import http from "../api/http";
import DataTable from "../components/DataTable";
import LoadingState from "../components/LoadingState";
import Modal from "../components/Modal";
import SectionCard from "../components/SectionCard";
import Shell from "../components/Shell";

const blankPatientForm = { name: "", email: "", password: "" };
const blankAppointment = { provider: "", datetime: "", repeat: "none", endDate: "" };
const blankPrescription = {
  medication: "",
  dosage: "",
  quantity: 1,
  refillOn: "",
  refillSchedule: "monthly",
  refillEndDate: ""
};

function formatDate(value) {
  if (!value) return "Ongoing";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function toInputDateTime(value) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

function toInputDate(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export default function AdminPatientPage() {
  const { patientId } = useParams();
  const [record, setRecord] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [patientForm, setPatientForm] = useState(blankPatientForm);
  const [appointmentForm, setAppointmentForm] = useState(blankAppointment);
  const [prescriptionForm, setPrescriptionForm] = useState(blankPrescription);
  const [editingAppointmentId, setEditingAppointmentId] = useState(null);
  const [editingPrescriptionId, setEditingPrescriptionId] = useState(null);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [message, setMessage] = useState("");

  async function loadRecord() {
    const [{ data: recordData }, { data: catalogData }] = await Promise.all([
      http.get(`/admin/patients/${patientId}`),
      http.get("/admin/catalog")
    ]);
    setRecord(recordData);
    setCatalog(catalogData);
    setPatientForm({
      name: recordData.patient.name,
      email: recordData.patient.email,
      password: ""
    });
  }

  useEffect(() => {
    loadRecord();
  }, [patientId]);

  async function handlePatientUpdate(event) {
    event.preventDefault();
    await http.put(`/admin/patients/${patientId}`, patientForm);
    await loadRecord();
    setMessage("Patient profile updated.");
  }

  async function handleAppointmentSubmit(event) {
    event.preventDefault();
    const payload = { ...appointmentForm, endDate: appointmentForm.endDate || null };

    if (editingAppointmentId) {
      await http.put(`/admin/patients/${patientId}/appointments/${editingAppointmentId}`, payload);
    } else {
      await http.post(`/admin/patients/${patientId}/appointments`, payload);
    }

    setShowAppointmentModal(false);
    setEditingAppointmentId(null);
    setAppointmentForm(blankAppointment);
    await loadRecord();
    setMessage("Appointment saved.");
  }

  async function handlePrescriptionSubmit(event) {
    event.preventDefault();
    const payload = {
      ...prescriptionForm,
      quantity: Number(prescriptionForm.quantity),
      refillEndDate: prescriptionForm.refillEndDate || null
    };

    if (editingPrescriptionId) {
      await http.put(
        `/admin/patients/${patientId}/prescriptions/${editingPrescriptionId}`,
        payload
      );
    } else {
      await http.post(`/admin/patients/${patientId}/prescriptions`, payload);
    }

    setShowPrescriptionModal(false);
    setEditingPrescriptionId(null);
    setPrescriptionForm(blankPrescription);
    await loadRecord();
    setMessage("Prescription saved.");
  }

  async function handleAppointmentDelete(id) {
    await http.delete(`/admin/patients/${patientId}/appointments/${id}`);
    await loadRecord();
    setMessage("Appointment deleted.");
  }

  async function handlePrescriptionDelete(id) {
    await http.delete(`/admin/patients/${patientId}/prescriptions/${id}`);
    await loadRecord();
    setMessage("Prescription deleted.");
  }

  const patientSubtitle = useMemo(() => {
    if (!record) return "";
    return `Patient record for ${record.patient.name}. Manage profile details, recurring appointments, and prescription refill schedules.`;
  }, [record]);

  if (!record || !catalog) {
    return <LoadingState label="Loading patient record..." />;
  }

  return (
    <Shell
      title={record.patient.name}
      subtitle={patientSubtitle}
      sidebarTitle="Provider admin"
      sidebarLinks={[
        { to: "/admin", label: "Patients", end: true },
        { to: `/admin/patients/${patientId}`, label: "Patient record" }
      ]}
      actions={
        <Link className="ghost-button" to="/admin">
          Back to directory
        </Link>
      }
    >
      {message ? <div className="success-banner">{message}</div> : null}

      <div className="two-column-grid">
        <SectionCard title="Patient profile">
          <form className="form-grid" onSubmit={handlePatientUpdate}>
            <label>
              Full name
              <input
                value={patientForm.name}
                onChange={(event) =>
                  setPatientForm((current) => ({ ...current, name: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={patientForm.email}
                onChange={(event) =>
                  setPatientForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Reset password
              <input
                type="password"
                value={patientForm.password}
                onChange={(event) =>
                  setPatientForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="Leave blank to keep current password"
              />
            </label>
            <button type="submit" className="primary-button">
              Update patient
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Care summary">
          <div className="detail-list">
            <div>
              <span>Appointments</span>
              <strong>{record.appointments.length}</strong>
            </div>
            <div>
              <span>Prescriptions</span>
              <strong>{record.prescriptions.length}</strong>
            </div>
            <div>
              <span>Next appointment</span>
              <strong>
                {record.upcomingAppointments[0]
                  ? formatDateTime(record.upcomingAppointments[0].datetime)
                  : "Not scheduled"}
              </strong>
            </div>
            <div>
              <span>Next refill</span>
              <strong>
                {record.upcomingRefills[0] ? formatDate(record.upcomingRefills[0].refillOn) : "Not scheduled"}
              </strong>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Appointments"
        actions={
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setEditingAppointmentId(null);
              setAppointmentForm(blankAppointment);
              setShowAppointmentModal(true);
            }}
          >
            New appointment
          </button>
        }
      >
        <DataTable
          columns={[
            { key: "provider", label: "Provider" },
            {
              key: "datetime",
              label: "First appointment",
              render: (row) => formatDateTime(row.datetime)
            },
            { key: "repeatLabel", label: "Repeat" },
            {
              key: "endDate",
              label: "Ends",
              render: (row) => formatDate(row.endDate)
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setEditingAppointmentId(row.id);
                      setAppointmentForm({
                        provider: row.provider,
                        datetime: toInputDateTime(row.datetime),
                        repeat: row.repeat,
                        endDate: toInputDate(row.endDate)
                      });
                      setShowAppointmentModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-link danger-link"
                    onClick={() => handleAppointmentDelete(row.id)}
                  >
                    Delete
                  </button>
                </div>
              )
            }
          ]}
          rows={record.appointments}
        />
      </SectionCard>

      <SectionCard
        title="Prescriptions"
        actions={
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setEditingPrescriptionId(null);
              setPrescriptionForm(blankPrescription);
              setShowPrescriptionModal(true);
            }}
          >
            New prescription
          </button>
        }
      >
        <DataTable
          columns={[
            { key: "medication", label: "Medication" },
            { key: "dosage", label: "Dosage" },
            { key: "quantity", label: "Qty" },
            {
              key: "refillOn",
              label: "First refill",
              render: (row) => formatDate(row.refillOn)
            },
            { key: "refillScheduleLabel", label: "Schedule" },
            {
              key: "refillEndDate",
              label: "Ends",
              render: (row) => formatDate(row.refillEndDate)
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setEditingPrescriptionId(row.id);
                      setPrescriptionForm({
                        medication: row.medication,
                        dosage: row.dosage,
                        quantity: row.quantity,
                        refillOn: toInputDate(row.refillOn),
                        refillSchedule: row.refillSchedule,
                        refillEndDate: toInputDate(row.refillEndDate)
                      });
                      setShowPrescriptionModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-link danger-link"
                    onClick={() => handlePrescriptionDelete(row.id)}
                  >
                    Delete
                  </button>
                </div>
              )
            }
          ]}
          rows={record.prescriptions}
        />
      </SectionCard>

      <SectionCard title="Upcoming schedule preview">
        <div className="two-column-grid">
          <div>
            <h3 className="subsection-title">Appointments next 3 months</h3>
            <div className="stack-list compact">
              {record.upcomingAppointments.map((item) => (
                <article key={item.occurrenceId} className="timeline-card">
                  <strong>{item.provider}</strong>
                  <span>{formatDateTime(item.datetime)}</span>
                  <small>{item.repeatLabel}</small>
                </article>
              ))}
            </div>
          </div>
          <div>
            <h3 className="subsection-title">Refills next 3 months</h3>
            <div className="stack-list compact">
              {record.upcomingRefills.map((item) => (
                <article key={item.occurrenceId} className="timeline-card">
                  <strong>{item.medication} · {item.dosage}</strong>
                  <span>{formatDate(item.refillOn)}</span>
                  <small>{item.refillScheduleLabel}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {showAppointmentModal ? (
        <Modal
          title={editingAppointmentId ? "Edit appointment" : "Create appointment"}
          onClose={() => setShowAppointmentModal(false)}
        >
          <form className="form-grid" onSubmit={handleAppointmentSubmit}>
            <label>
              Provider name
              <input
                value={appointmentForm.provider}
                onChange={(event) =>
                  setAppointmentForm((current) => ({ ...current, provider: event.target.value }))
                }
                required
              />
            </label>
            <label>
              First appointment
              <input
                type="datetime-local"
                value={appointmentForm.datetime}
                onChange={(event) =>
                  setAppointmentForm((current) => ({ ...current, datetime: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Repeat schedule
              <select
                value={appointmentForm.repeat}
                onChange={(event) =>
                  setAppointmentForm((current) => ({ ...current, repeat: event.target.value }))
                }
              >
                <option value="none">One time</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <label>
              End recurring schedule
              <input
                type="date"
                value={appointmentForm.endDate}
                onChange={(event) =>
                  setAppointmentForm((current) => ({ ...current, endDate: event.target.value }))
                }
              />
            </label>
            <button type="submit" className="primary-button">
              Save appointment
            </button>
          </form>
        </Modal>
      ) : null}

      {showPrescriptionModal ? (
        <Modal
          title={editingPrescriptionId ? "Edit prescription" : "Create prescription"}
          onClose={() => setShowPrescriptionModal(false)}
        >
          <form className="form-grid" onSubmit={handlePrescriptionSubmit}>
            <label>
              Medication
              <select
                value={prescriptionForm.medication}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({ ...current, medication: event.target.value }))
                }
                required
              >
                <option value="">Select medication</option>
                {catalog.medications.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dosage
              <select
                value={prescriptionForm.dosage}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({ ...current, dosage: event.target.value }))
                }
                required
              >
                <option value="">Select dosage</option>
                {catalog.dosages.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="1"
                value={prescriptionForm.quantity}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({ ...current, quantity: event.target.value }))
                }
                required
              />
            </label>
            <label>
              First refill date
              <input
                type="date"
                value={prescriptionForm.refillOn}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({ ...current, refillOn: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Refill schedule
              <select
                value={prescriptionForm.refillSchedule}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({
                    ...current,
                    refillSchedule: event.target.value
                  }))
                }
              >
                <option value="none">One time</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <label>
              End refill schedule
              <input
                type="date"
                value={prescriptionForm.refillEndDate}
                onChange={(event) =>
                  setPrescriptionForm((current) => ({
                    ...current,
                    refillEndDate: event.target.value
                  }))
                }
              />
            </label>
            <button type="submit" className="primary-button">
              Save prescription
            </button>
          </form>
        </Modal>
      ) : null}
    </Shell>
  );
}
