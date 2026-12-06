import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Plus, ShieldCheck, LogOut, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { usePronto } from "@/components/prontogo/store";
import { LocationModal, Modal, pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/profile")({
  head: () =>
    pageHead("Your Profile", "Manage your ProntoGo customer profile, addresses and preferences."),
  component: Profile,
});
function Profile() {
  const store = usePronto();
  const [name, setName] = useState(store.customer.name);
  const [phone, setPhone] = useState(store.customer.phone);
  const [email, setEmail] = useState(store.customer.email);
  const [loc, setLoc] = useState(false);
  const [modal, setModal] = useState("");
  const [saved, setSaved] = useState(false);
  const [notify, setNotify] = useState(true);
  const [privacy, setPrivacy] = useState(false);
  const [password, setPassword] = useState("");
  return (
    <>
      <div className="page-heading">
        <h1>Your profile</h1>
        <p>Your details, your preferences, your peace of mind.</p>
      </div>
      <div className="profile-grid">
        <section className="surface">
          <div className="flex items-center gap-4 mb-7">
            <span className="avatar w-14 h-14 text-xl">
              {store.customer.name
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </span>
            <div>
              <h2 className="m-0">{store.customer.name}</h2>
              <p className="text-muted-foreground text-xs m-0">Customer account · sample profile</p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              store.setCustomer({ name, phone, email });
              setSaved(true);
            }}
          >
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button type="submit">Save changes</Button>
            {saved && <span className="text-success text-xs ml-3">Saved for this session</span>}
          </form>
          <h3 className="mt-9">Saved address</h3>
          <div className="settings-row">
            <div>
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                Home · Default
              </span>
              <p>{store.location}</p>
            </div>
            <Button variant="link" onClick={() => setLoc(true)}>
              Edit
            </Button>
          </div>
          <Button variant="ghost" className="mt-3" onClick={() => setLoc(true)}>
            <Plus />
            Add an address
          </Button>
        </section>
        <section className="surface">
          <h2 className="m-0 mb-3">Preferences & settings</h2>
          <div className="settings-row">
            <div>
              <strong>Service notifications</strong>
              <p>Updates about your requests</p>
            </div>
            <Switch
              checked={notify}
              onCheckedChange={setNotify}
              aria-label="Service notifications"
            />
          </div>
          <div className="settings-row">
            <div>
              <strong>Language</strong>
              <p>Saved preference · translation not connected</p>
            </div>
            <select
              aria-label="Language preference"
              value={store.language}
              onChange={(e) => store.setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Urdu</option>
            </select>
          </div>
          <div className="settings-row">
            <div>
              <strong>Optional location sharing</strong>
              <p>Only share when you choose</p>
            </div>
            <Switch
              checked={privacy}
              onCheckedChange={setPrivacy}
              aria-label="Optional location sharing"
            />
          </div>
          {["Change password", "Help & support", "Privacy policy", "Terms & conditions"].map(
            (s) => (
              <div className="settings-row" key={s}>
                <span>{s}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={s}
                  onClick={() => {
                    setSaved(false);
                    setModal(s);
                  }}
                >
                  <ArrowRight />
                </Button>
              </div>
            ),
          )}
          <div className="notice">
            <ShieldCheck className="inline mr-2" size={16} />
            Profile changes are session-only sample data.
          </div>
          <Button
            asChild
            variant="outline"
            className="w-full"
            onClick={() => store.setSignedIn(false)}
          >
            <Link to="/welcome">
              <LogOut />
              Log out of demo
            </Link>
          </Button>
          <Button asChild variant="link" className="w-full mt-3">
            <Link to="/welcome">View onboarding journey</Link>
          </Button>
        </section>
      </div>
      {loc && <LocationModal onClose={() => setLoc(false)} />}{" "}
      {modal && (
        <Modal title={modal} onClose={() => setModal("")}>
          {modal === "Change password" ? (
            <>
              <p>Demo account only. No real account password is changed.</p>
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                disabled={password.length < 8}
                className="w-full mt-5"
                onClick={() => setSaved(true)}
              >
                Save sample password
              </Button>
              {saved && (
                <div className="notice">
                  Sample password change confirmed. No password is stored.
                </div>
              )}
            </>
          ) : modal === "Help & support" ? (
            <>
              <p>
                Need help with a service? Open the request and choose “Contact support” to record a
                sample issue report.
              </p>
              <Button asChild>
                <Link to="/requests" onClick={() => setModal("")}>
                  My requests
                </Link>
              </Button>
            </>
          ) : (
            <>
              <p>
                This is an interactive customer prototype. Personal details, provider profiles and
                service updates are sample data.
              </p>
              <p>
                No real services are booked, no online payments are collected, and no external
                messages are sent. Information is held only during this session.
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
