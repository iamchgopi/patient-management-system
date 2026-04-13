import { createContext, useContext, useMemo, useState } from "react";
import http from "../api/http";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("careaxis-token"));
  const [patient, setPatient] = useState(() => {
    const raw = localStorage.getItem("careaxis-patient");
    return raw ? JSON.parse(raw) : null;
  });

  const value = useMemo(
    () => ({
      token,
      patient,
      async login(credentials) {
        const { data } = await http.post("/auth/login", credentials);
        localStorage.setItem("careaxis-token", data.token);
        localStorage.setItem("careaxis-patient", JSON.stringify(data.patient));
        setToken(data.token);
        setPatient(data.patient);
      },
      logout() {
        localStorage.removeItem("careaxis-token");
        localStorage.removeItem("careaxis-patient");
        setToken(null);
        setPatient(null);
      }
    }),
    [patient, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
