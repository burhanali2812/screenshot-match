import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Search,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Headphones,
  Star,
  MapPin,
  Clock3,
  Wrench,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { categories } from "@/components/prontogo/categories";
import { providers } from "@/components/prontogo/providers";
import { MockMap, Status, pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Your everyday, taken care of",
      "Find nearby local professionals, explore services and describe your problem with the ProntoGo assistant.",
    ),
  component: Index,
});
function Index() {
  const { customer, requests } = usePronto();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const active = requests.find((r) => !["completed", "cancelled"].includes(r.status));
  return (
    <>
      <p className="eyebrow">A little less hassle. A lot more help.</p>
      <h1 className="welcome-heading">
        Hello, {customer.name.split(" ")[0]} <span className="text-xl">👋</span>
      </h1>
      <p className="welcome-subtitle">What service do you need today? Let’s get it sorted.</p>
      <form
        className="searchbox"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/services", search: { q: search } });
        }}
      >
        <Search />
        <input
          aria-label="Search for a service"
          placeholder="Search for a service or describe your problem..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button type="submit" className="search-submit">
          Search <ArrowRight />
        </Button>
      </form>
      <div className="dashboard-grid">
        <div>
          <section className="ai-banner">
            <div className="ai-banner-copy">
              <span className="ai-tag">
                <Sparkles size={12} /> YOUR AI PROBLEM ASSISTANT
              </span>
              <h2>
                Not sure what’s wrong?
                <br />
                Let’s figure it out.
              </h2>
              <p>
                Tell us what’s happening. We’ll help you understand the problem and find the right
                professional.
              </p>
              <Button asChild className="text-xs h-9">
                <Link to="/assistant">
                  <Sparkles />
                  Diagnose my problem <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="ai-banner-art" aria-hidden="true">
              <Sparkles className="ai-art-star" />
              <div className="ai-art-core">
                <Sparkles />
              </div>
              <Sparkles className="ai-art-small" />
            </div>
          </section>
          <div className="section-heading">
            <h2>Explore services</h2>
            <Link to="/services" search={{ q: "" }}>
              View all <ArrowRight />
            </Link>
          </div>
          <div className="category-grid">
            {categories.slice(0, 10).map((c) => (
              <Button key={c.name} variant="ghost" className="category-tile" asChild>
                <Link to="/services" search={{ category: c.name }}>
                  <span className={`category-icon tone-${c.tone}`}>
                    <c.icon />
                  </span>
                  {c.name}
                </Link>
              </Button>
            ))}
          </div>
          <div className="section-heading">
            <h2>Professionals near you</h2>
            <Link to="/services" search={{ q: "" }}>
              Explore more <ArrowRight />
            </Link>
          </div>
          <p className="text-muted-foreground text-[10px] -mt-2 mb-3">
            Sample providers · ratings and distances are prototype data
          </p>
          <div className="provider-grid">
            {providers.map((p) => (
              <article className="provider-card" key={p.name}>
                <div className="provider-photo">
                  <img src={p.image} alt={`${p.category} professional at work`} />
                  <span className="provider-tag">
                    {p.category === "Motorcycle"
                      ? "Motorcycle Repair"
                      : p.category === "AC & Fridge"
                        ? "AC & Refrigeration"
                        : "Plumbing Services"}
                  </span>
                </div>
                <div className="provider-info">
                  <h3>{p.name}</h3>
                  <div className="provider-meta">
                    <span className="rating">
                      <Star />
                      {p.rating} <span className="text-muted-foreground">({p.reviews})</span>
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MapPin size={10} />
                      {p.distance}
                    </span>
                  </div>
                  <p>Local care, from experienced hands.</p>
                  <div className="provider-footer">
                    <span className="flex items-center gap-1">
                      <BadgeCheck size={12} />
                      Sample professional
                    </span>
                    <Button asChild variant="link">
                      <Link to="/services" search={{ category: p.category }}>
                        View <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="section-heading">
            <h2>Recently used</h2>
            <Link to="/requests">
              View history <ArrowRight />
            </Link>
          </div>
          <Button variant="outline" asChild className="w-full justify-between h-14 bg-card">
            <Link to="/services" search={{ category: "Plumbing" }}>
              <span className="flex items-center gap-3">
                <Wrench />
                Plumbing · Kitchen tap repair
              </span>
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <aside className="dashboard-right">
          {active && (
            <section className="active-panel">
              <div className="flex items-center justify-between">
                <h2>Your active request</h2>
                <span className="text-[9px] text-muted-foreground">#{active.id}</span>
              </div>
              <div className="active-service">
                <span className="category-icon tone-blue">
                  {active.category === "AC & Fridge" ? <CategoriesAir /> : <Wrench />}
                </span>
                <div>
                  <h3>{active.category} service</h3>
                  <p>{active.title}</p>
                </div>
              </div>
              <Status status={active.status} />
              <div className="mt-4">
                <MockMap />
              </div>
              <div className="worker-mini">
                <span className="avatar">
                  {active.worker
                    ? active.worker
                        .split(" ")
                        .map((s) => s[0])
                        .join("")
                    : "?"}
                </span>
                <div>
                  <h4>{active.worker || "Finding your professional"}</h4>
                  <p>{active.provider || "Request submitted"}</p>
                </div>
                <ShieldCheck size={15} className="ml-auto text-success" />
              </div>
              <div className="active-details">
                <Clock3 />
                <span>
                  {active.status === "on-way"
                    ? "Location sharing is not enabled"
                    : "View your request for the next step"}
                </span>
              </div>
              <Button asChild variant="outline" className="full-button">
                <Link to="/requests/$requestId" params={{ requestId: active.id }}>
                  Track request <ArrowRight />
                </Link>
              </Button>
            </section>
          )}
          <section className="how-section">
            <h2>Good help, in 3 simple steps</h2>
            {[
              { title: "Tell us what you need", text: "Choose a service or ask our AI assistant." },
              { title: "Find your professional", text: "Review offers and choose the right fit." },
              {
                title: "Get it taken care of",
                text: "Track your service, then share your feedback.",
              },
            ].map((s, i) => (
              <div className="how-step" key={s.title}>
                <span className="step-number">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </div>
            ))}
          </section>
          <div className="trust-note">
            <ShieldCheck />
            <span>
              Your home. Your peace of mind.
              <br />
              <strong>You approve the work and the cost.</strong>
            </span>
          </div>
        </aside>
      </div>
      <footer className="dashboard-footer">
        <span>ProntoGo · Local services, just a tap away.</span>
        <div className="footer-trust">
          <span>
            <ShieldCheck />
            Customer-first care
          </span>
          <span>
            <Headphones />
            Help when you need it
          </span>
        </div>
      </footer>
    </>
  );
}
function CategoriesAir() {
  const C = categories[4]?.icon;
  return C ? <C /> : <Wrench />;
}
