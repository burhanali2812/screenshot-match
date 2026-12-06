import { createContext, useContext, useState, type ReactNode } from "react";
import {
  INITIAL_RADIUS_KM,
  type ServiceRequest,
  type RequestStatus,
  statusLabels,
} from "@/lib/prontogo";
type Customer = { name: string; phone: string; email: string };
type Store = {
  customer: Customer;
  setCustomer: (c: Customer) => void;
  location: string;
  setLocation: (s: string) => void;
  requests: ServiceRequest[];
  createRequest: (d: Partial<ServiceRequest>) => string;
  updateRequest: (id: string, p: Partial<ServiceRequest>) => void;
  advance: (id: string, status: RequestStatus) => void;
  notifications: string[];
  signedIn: boolean;
  setSignedIn: (b: boolean) => void;
  language: string;
  setLanguage: (s: string) => void;
};
const Context = createContext<Store | null>(null);
const initial: ServiceRequest = {
  id: "PG-2048",
  category: "AC & Fridge",
  title: "AC is not cooling properly",
  description: "The AC runs but the room stays warm.",
  symptoms: "Warm air from vents",
  notes: "Please call at the gate.",
  location: "House 24, Gulberg III, Lahore",
  status: "on-way",
  provider: "CoolCare AC Services",
  worker: "Usman Ali",
  inspectionFee: 500,
  repairFee: 2500,
  approved: false,
  resolved: null,
  rating: 0,
  feedback: "",
  created: "Today, 10:30 AM",
  radius: 10,
  attachments: [],
  history: ["Request submitted", "Offer accepted", "Worker confirmed", "Worker on the way"],
};
export function ProntoProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer>({
    name: "Ahmed Khan",
    phone: "+92 300 1234567",
    email: "ahmed@example.com",
  });
  const [location, setLocation] = useState("House 24, Gulberg III, Lahore");
  const [requests, setRequests] = useState<ServiceRequest[]>([initial]);
  const [notifications, setNotifications] = useState<string[]>([
    "PG-2048 · Usman Ali is on the way",
    "PG-2048 · Your worker has been confirmed",
  ]);
  const [signedIn, setSignedIn] = useState(true);
  const [language, setLanguage] = useState("English");
  function createRequest(d: Partial<ServiceRequest>) {
    const id = `PG-${2049 + requests.length - 1}`;
    const r: ServiceRequest = {
      ...initial,
      id,
      category: d.category ?? "Motorcycle",
      title: d.title ?? "Service request",
      description: d.description ?? "",
      symptoms: d.symptoms ?? "",
      notes: d.notes ?? "",
      location: d.location ?? location,
      status: "searching",
      provider: "",
      worker: "",
      inspectionFee: 300,
      repairFee: 1800,
      approved: false,
      resolved: null,
      rating: 0,
      feedback: "",
      created: "Just now",
      radius: INITIAL_RADIUS_KM,
      attachments: d.attachments ?? [],
      history: ["Request submitted", "Searching nearby providers"],
      ...(d.diagnosis ? { diagnosis: d.diagnosis } : {}),
    };
    setRequests((prev) => [r, ...prev]);
    setNotifications((prev) => [`${id} · Request successfully submitted`, ...prev]);
    return id;
  }
  function updateRequest(id: string, p: Partial<ServiceRequest>) {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...p } : r)));
  }
  function advance(id: string, status: RequestStatus) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, history: [...r.history, statusLabels[status]] } : r,
      ),
    );
    setNotifications((prev) => [`${id} · ${statusLabels[status]}`, ...prev]);
  }
  return (
    <Context.Provider
      value={{
        customer,
        setCustomer,
        location,
        setLocation,
        requests,
        createRequest,
        updateRequest,
        advance,
        notifications,
        signedIn,
        setSignedIn,
        language,
        setLanguage,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function usePronto() {
  const c = useContext(Context);
  if (!c) throw new Error("ProntoProvider required");
  return c;
}
