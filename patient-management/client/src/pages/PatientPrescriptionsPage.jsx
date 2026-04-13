import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import LoadingState from "../components/LoadingState";
import SectionCard from "../components/SectionCard";
import Shell from "../components/Shell";
import { useAuth } from "../context/AuthContext";
import http from "../api/http";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export default function PatientPrescriptionsPage() {
  const { patient, logout } = useAuth();
  const [items, setItems] = useState(null);

  useEffect(() => {
    async function loadPrescriptions() {
      const { data } = await http.get("/portal/prescriptions");
      setItems(data.items);
    }

    loadPrescriptions();
  }, []);

  if (!items) {
    return <LoadingState label="Loading prescriptions..." />;
  }

  return (
    <Shell
      title="Medication schedule"
      subtitle="Scheduled medication refills are expanded up to 3 months from today."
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
      <SectionCard title={`${patient?.name ?? "Patient"} medications`}>
        <DataTable
          columns={[
            { key: "medication", label: "Medication" },
            { key: "dosage", label: "Dosage" },
            { key: "quantity", label: "Quantity" },
            {
              key: "refillOn",
              label: "Refill date",
              render: (row) => formatDate(row.refillOn)
            },
            { key: "refillScheduleLabel", label: "Schedule" }
          ]}
          rows={items}
          emptyText="No prescription refills were found in the next 3 months."
        />
      </SectionCard>
    </Shell>
  );
}
