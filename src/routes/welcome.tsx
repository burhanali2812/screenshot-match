import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, MapPin, Sparkles, Wrench, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { Logo, LocationModal, pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/welcome")({
  head: () =>
    pageHead(
      "Welcome to ProntoGo",
      "Get started with nearby local services and the ProntoGo problem assistant.",
    ),
  component: Welcome,
});
function Welcome() {
  const [screen, setScreen] = useState("splash");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [loc, setLoc] = useState(false);
  const [reset, setReset] = useState(false);
  const store = usePronto();
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => setScreen("welcome"), 700);
    return () => clearTimeout(t);
  }, []);
  function submit() {
    if (screen === "register") {
      if (password !== confirm) {
        setError("Your passwords do not match.");
        return;
      }
      if (!terms) {
        setError("Please accept the terms to continue.");
        return;
      }
      store.setCustomer({ name, phone, email });
    } else if (screen === "forgot") {
      setReset(true);
      return;
    }
    store.setSignedIn(true);
    setScreen("location");
  }
  return (
    <div className="onboarding">
      <Logo />
      {screen === "splash" ? (
        <>
          <h1>
            Local Services,
            <br />
            Just a Tap Away
          </h1>
          <div className="search-radar">
            <Wrench />
          </div>
        </>
      ) : screen === "welcome" ? (
        <>
          <h1>Welcome to ProntoGo</h1>
          <p>Good help for life’s everyday problems.</p>
          <section className="surface mt-7">
            <div className="how-step">
              <Wrench className="text-success" />
              <div>
                <h3>Find nearby professionals</h3>
                <p>Choose the right help for your home and everyday needs.</p>
              </div>
            </div>
            <div className="how-step">
              <Sparkles className="text-success" />
              <div>
                <h3>Explain your problem</h3>
                <p>Get guided suggestions with our problem assistant.</p>
              </div>
            </div>
            <div className="how-step">
              <ShieldCheck className="text-success" />
              <div>
                <h3>You’re in control</h3>
                <p>Review offers, confirm your worker and approve costs.</p>
              </div>
            </div>
            <Button
              className="w-full mt-5"
              onClick={() => {
                setScreen("register");
                setError("");
              }}
            >
              Get started <ArrowRight />
            </Button>
            <Button
              variant="outline"
              className="w-full mt-3"
              onClick={() => {
                setScreen("login");
                setError("");
              }}
            >
              Log in
            </Button>
          </section>
        </>
      ) : screen === "location" ? (
        <>
          <h1>Find help near you</h1>
          <p>ProntoGo uses your location to find nearby service providers.</p>
          <div className="surface mt-7">
            <MapPin size={48} className="text-success mx-auto mb-5" />
            <Button className="w-full" onClick={() => setLoc(true)}>
              Allow location
            </Button>
            <Button variant="outline" className="w-full mt-3" onClick={() => setLoc(true)}>
              Enter location manually
            </Button>
            <div className="notice">Current service address: {store.location}</div>
            <Button variant="link" className="w-full" onClick={() => navigate({ to: "/" })}>
              Confirm location & continue <ArrowRight />
            </Button>
          </div>
        </>
      ) : (
        <>
          <h1>
            {screen === "register"
              ? "Create your account"
              : screen === "forgot"
                ? "Reset your password"
                : "Welcome back"}
          </h1>
          <p>
            {screen === "register"
              ? "A little less hassle starts here."
              : screen === "forgot"
                ? "Enter your email to try the reset flow."
                : "Log in to your ProntoGo demo account."}
          </p>
          <form
            className="surface mt-7"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {screen === "register" && (
              <>
                <div className="field">
                  <label htmlFor="reg-name">Full name</label>
                  <input
                    id="reg-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-phone">Phone number</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                  />
                </div>
              </>
            )}
            <div className="field">
              <label htmlFor="reg-email">
                {screen === "login"
                  ? "Phone or email"
                  : screen === "register"
                    ? "Email (optional)"
                    : "Email"}
              </label>
              <input
                id="reg-email"
                type={screen === "login" ? "text" : "email"}
                required={screen !== "register"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {screen !== "forgot" && (
              <>
                <div className="field">
                  <label htmlFor="reg-password">Password</label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={visible ? "text" : "password"}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      className="absolute right-1 top-1"
                      aria-label={visible ? "Hide password" : "Show password"}
                      onClick={() => setVisible(!visible)}
                    >
                      {visible ? <EyeOff /> : <Eye />}
                    </Button>
                  </div>
                </div>
                {screen === "register" ? (
                  <>
                    <div className="field">
                      <label htmlFor="reg-confirm">Confirm password</label>
                      <input
                        id="reg-confirm"
                        type={visible ? "text" : "password"}
                        required
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        required
                        checked={terms}
                        onChange={(e) => setTerms(e.target.checked)}
                      />
                      I accept the prototype terms and privacy notice.
                    </label>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 text-xs mb-4"
                    onClick={() => {
                      setScreen("forgot");
                      setReset(false);
                    }}
                  >
                    Forgot password?
                  </Button>
                )}
              </>
            )}
            {error && <p className="error-text">{error}</p>}
            {reset ? (
              <div className="notice">
                Sample reset request received. Email delivery is not connected, so no real reset
                message was sent.
              </div>
            ) : (
              <Button type="submit" className="w-full mt-4">
                {screen === "register"
                  ? "Create demo account"
                  : screen === "forgot"
                    ? "Send sample reset"
                    : "Log in to demo"}
                <ArrowRight />
              </Button>
            )}
            <Button
              variant="ghost"
              type="button"
              className="w-full mt-3"
              onClick={() => {
                setScreen(screen === "login" ? "register" : "login");
                setError("");
                setReset(false);
              }}
            >
              {screen === "login" ? "Create account" : "Back to login"}
            </Button>
            <p className="reduced-note">
              Authentication is simulated. Do not use your real password. Nothing is stored or sent.
            </p>
          </form>
        </>
      )}
      {loc && <LocationModal onClose={() => setLoc(false)} />}
    </div>
  );
}
