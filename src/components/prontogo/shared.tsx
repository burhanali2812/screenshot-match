import { type ReactNode, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  LayoutGrid,
  Sparkles,
  ClipboardList,
  UserRound,
  MapPin,
  ChevronDown,
  Bell,
  ArrowUpRight,
  Headphones,
  ChevronRight,
  X,
  Zap,
  LocateFixed,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "./store";
import { statusLabels, type RequestStatus } from "@/lib/prontogo";
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | ProntoGo` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | ProntoGo` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function Logo() {
  return (
    <div className="brand-logo">
      <span className="brand-symbol">
        <Zap />
      </span>
      <span>
        Pronto<span className="brand-go">Go</span>
      </span>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <X />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function LocationModal({ onClose }: { onClose: () => void }) {
  const { location, setLocation } = usePronto();
  const [address, setAddress] = useState(location);
  const [label, setLabel] = useState("Home");
  const [error, setError] = useState("");
  return (
    <Modal title="Your service location" onClose={onClose}>
      <p>ProntoGo uses your location to find nearby service providers.</p>
      <Button
        variant="outline"
        className="w-full mb-5"
        onClick={() => {
          if (!navigator.geolocation) {
            setError("Location is unavailable. Please enter your address.");
            return;
          }
          navigator.geolocation.getCurrentPosition(
            () =>
              setError(
                "Location detected. Please enter your complete street address to confirm it.",
              ),
            () => setError("Location permission was denied. You can enter your address below."),
          );
        }}
      >
        <LocateFixed />
        Use current location
      </Button>
      <MockMap />
      <p className="reduced-note">Illustrative map · address search is not connected</p>
      <div className="field">
        <label htmlFor="address">House, street and area</label>
        <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="address-label">Save as</label>
        <select id="address-label" value={label} onChange={(e) => setLabel(e.target.value)}>
          <option>Home</option>
          <option>Work</option>
        </select>
      </div>
      {error && <p className="error-text">{error}</p>}
      <Button
        className="w-full"
        disabled={address.trim().length < 6}
        onClick={() => {
          setLocation(address);
          onClose();
        }}
      >
        Save location
      </Button>
    </Modal>
  );
}
export function MockMap() {
  return (
    <div className="mock-map" aria-label="Illustrative map of Gulberg, not live tracking">
      <span className="map-label top-4 left-4">GULBERG III</span>
      <span className="map-label top-16 right-4">Main Boulevard</span>
      <span className="map-pin">
        <MapPin />
      </span>
      <span className="map-caption">Illustrative map · not live</span>
    </div>
  );
}
export function Status({ status }: { status: RequestStatus }) {
  return <span className={`status-pill ${status}`}>{statusLabels[status]}</span>;
}
const nav = [
  { to: "/" as const, label: "Home", icon: Home },
  { to: "/services" as const, label: "Explore Services", icon: LayoutGrid },
  { to: "/shops" as const, label: "Find Shops", icon: Store },
  { to: "/assistant" as const, label: "AI Assistant", icon: Sparkles },
  { to: "/requests" as const, label: "My Requests", icon: ClipboardList },
  { to: "/profile" as const, label: "Profile", icon: UserRound },
];
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (l) => l.pathname });
  const { customer, location, notifications, requests } = usePronto();
  const [loc, setLoc] = useState(false);
  const [support, setSupport] = useState(false);
  const [supportSent, setSupportSent] = useState(false);
  return (
    <>
      <aside className="app-sidebar">
        <Link to="/" aria-label="ProntoGo home">
          <Logo />
        </Link>
        <p className="brand-tagline">Local services. Less hassle.</p>
        <div className="nav-label">YOUR EVERYDAY, SIMPLIFIED</div>
        <nav>
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`nav-item ${pathname === n.to || (n.to !== "/" && pathname.startsWith(`${n.to}/`)) ? "active" : ""}`}
            >
              <n.icon />
              {n.label}
              {n.to === "/assistant" && <span className="nav-ai">AI</span>}
              {n.to === "/requests" && (
                <span className="ml-auto text-xs">
                  {requests.filter((r) => !["completed", "cancelled"].includes(r.status)).length}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <Headphones size={23} />
            <h3 className="mt-3 text-xs">A little help goes a long way.</h3>
            <p>We’re here when you need us.</p>
            <Button
              variant="link"
              className="p-0 h-auto text-brand text-xs"
              onClick={() => setSupport(true)}
            >
              Get support <ArrowUpRight size={14} />
            </Button>
          </div>
          <Link to="/profile" className="sidebar-person">
            <span className="avatar">
              {customer.name
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </span>
            <span className="text-xs font-semibold">
              {customer.name}
              <small>Personal account</small>
            </span>
            <ChevronRight className="ml-auto" size={16} />
          </Link>
        </div>
      </aside>
      <main className="app-main">
        <header className="app-header">
          <Button variant="ghost" className="location-button" onClick={() => setLoc(true)}>
            <MapPin />
            <span>
              <span className="loc-label">ProntoGo · YOUR LOCATION</span>
              <span className="loc-value">
                {location.includes("Gulberg") ? "Gulberg III, Lahore" : location}
              </span>
            </span>
            <ChevronDown size={13} />
          </Button>
          <div className="header-actions">
            <span className="prototype-badge">Customer prototype</span>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className={notifications.length ? "notification-icon" : ""}
              aria-label="Notifications"
            >
              <Link to="/notifications">
                <Bell />
              </Link>
            </Button>
            <Link to="/profile" className="avatar" aria-label="Open profile">
              {customer.name
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </Link>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
      <nav className="bottom-nav">
        {nav.map((n) => (
          <Link
            to={n.to}
            key={n.to}
            className={`${pathname === n.to || (n.to !== "/" && pathname.startsWith(`${n.to}/`)) ? "active" : ""} ${n.to === "/assistant" ? "mobile-ai" : ""}`}
          >
            <n.icon />
            <span>
              {n.to === "/services"
                ? "Explore"
                : n.to === "/shops"
                  ? "Shops"
                  : n.to === "/assistant"
                  ? "Assistant"
                  : n.to === "/requests"
                    ? "Requests"
                    : n.label}
            </span>
          </Link>
        ))}
      </nav>
      {loc && <LocationModal onClose={() => setLoc(false)} />}{" "}
      {support && (
        <Modal
          title="ProntoGo support"
          onClose={() => {
            setSupport(false);
            setSupportSent(false);
          }}
        >
          {supportSent ? (
            <>
              <div className="notice">
                <ShieldCheck className="inline mr-2" size={18} />
                Your sample support report has been recorded for this session.
              </div>
              <p>This prototype does not send messages to a support team.</p>
            </>
          ) : (
            <>
              <p>Tell us what you need help with.</p>
              <textarea aria-label="Support message" placeholder="Describe your issue…" />
              <Button className="w-full mt-4" onClick={() => setSupportSent(true)}>
                Send sample report
              </Button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
