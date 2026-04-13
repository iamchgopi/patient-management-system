import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import http from "../api/http";
import { useAuth } from "../context/AuthContext";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import SectionCard from "../components/SectionCard";
import Shell from "../components/Shell";
import StatCard from "../components/StatCard";

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export default function PatientDashboardPage() {
  const { patient, logout } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    async function loadSummary() {
      const { data } = await http.get("/portal/summary");
      setSummary(data);
    }

    loadSummary();
  }, []);

  if (!summary) {
    return <LoadingState label="Loading portal summary..." />;
  }

  return (
    <Shell
      title={`Welcome back, ${patient?.name ?? "Patient"}`}
      subtitle="Your care snapshot highlights the next 7 days of appointments and medication refills."
      sidebarTitle="Patient portal"
      sidebarLinks={[
        { to: "/portal", label: "Summary", end: true },
        { to: "/portal/appointments", label: "Appointments" },
        { to: "/portal/prescriptions", label: "Prescriptions" }
      ]}
      actions={
        <button type="button" className="ghost-button" onClick={logout}>
          Log out
        </button>
      }
    >
      <section className="stats-grid">
        <StatCard
          label="Appointments in 7 days"
          value={summary.upcomingAppointments.length}
          hint="Recurring schedule included"
        />
        <StatCard
          label="Refills in 7 days"
          value={summary.upcomingRefills.length}
          hint="Based on refill cadence"
        />
        <StatCard
          label="Active prescriptions"
          value={summary.prescriptionCount}
          hint="Current medication records"
        />
        <StatCard
          label="Portal email"
          value={summary.patient.email}
          hint="Patient account"
        />
      </section>

      <div className="two-column-grid">
        <SectionCard
          title="Basic patient info"
          actions={<span className="chip">Portal account</span>}
        >
          <div className="detail-list">
            <div>
              <span>Name</span>
              <strong>{summary.patient.name}</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{summary.patient.email}</strong>
            </div>
            <div>
              <span>Patient ID</span>
              <strong>{summary.patient.id}</strong>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Next 7 days"
          actions={<Link to="/portal/appointments">See full schedule</Link>}
        >
          {summary.upcomingAppointments.length ? (
            <div className="stack-list">
              {summary.upcomingAppointments.map((item) => (
                <article key={item.occurrenceId} className="timeline-card">
                  <strong>{item.provider}</strong>
                  <span>{formatDateTime(item.datetime)}</span>
                  <small>{item.repeatLabel}</small>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No appointments in the next week"
              body="Your provider has no upcoming visits scheduled in the next 7 days."
            />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Medication refills"
        actions={<Link to="/portal/prescriptions">View all prescriptions</Link>}
      >
        {summary.upcomingRefills.length ? (
          <div className="stack-list">
            {summary.upcomingRefills.map((item) => (
              <article key={item.occurrenceId} className="timeline-card">
                <strong>
                  {item.medication} · {item.dosage}
                </strong>
                <span>Refill on {formatDate(item.refillOn)}</span>
                <small>
                  Quantity {item.quantity} · {item.refillScheduleLabel}
                </small>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No refills in the next week"
            body="You have no scheduled medication refills in the next 7 days."
          />
        )}
      </SectionCard>
    </Shell>
  );
}
