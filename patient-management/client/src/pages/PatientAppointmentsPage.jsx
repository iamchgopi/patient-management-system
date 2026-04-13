import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import LoadingState from "../components/LoadingState";
import SectionCard from "../components/SectionCard";
import Shell from "../components/Shell";
import { useAuth } from "../context/AuthContext";
import http from "../api/http";

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default function PatientAppointmentsPage() {
  const { patient, logout } = useAuth();
  const [items, setItems] = useState(null);

  useEffect(() => {
    async function loadAppointments() {
      const { data } = await http.get("/portal/appointments");
      setItems(data.items);
    }

    loadAppointments();
  }, []);

  if (!items) {
    return <LoadingState label="Loading appointments..." />;
  }

  return (
    <Shell
      title="Upcoming appointments"
      subtitle="Recurring appointments are expanded up to 3 months from today."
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
      <SectionCard title={`${patient?.name ?? "Patient"} schedule`}>
        <DataTable
          columns={[
            { key: "provider", label: "Provider" },
            {
              key: "datetime",
              label: "Date & time",
              render: (row) => formatDateTime(row.datetime)
            },
            { key: "repeatLabel", label: "Repeat" }
          ]}
          rows={items}
          emptyText="No upcoming appointments were found in the next 3 months."
        />
      </SectionCard>
    </Shell>
  );
}
