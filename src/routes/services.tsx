import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories, problems } from "@/components/prontogo/categories";
import { RequestForm } from "@/components/prontogo/request-form";
import { pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/services")({
  validateSearch: (search: Record<string, unknown>): { q?: string; category?: string } => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["category"] === "string" ? { category: search["category"] } : {}),
  }),
  head: () =>
    pageHead(
      "Explore Services",
      "Browse ProntoGo local service categories and create a service request.",
    ),
  component: Services,
});
function Services() {
  const { q, category } = Route.useSearch();
  const navigate = useNavigate();
  const [search, setSearch] = useState(q ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  if (category && problem !== null)
    return <RequestForm category={category} problem={problem} onBack={() => setProblem(null)} />;
  if (category)
    return (
      <div className="content-narrow">
        <Button
          variant="ghost"
          className="back-link"
          onClick={() => navigate({ to: "/services", search: { q: "" } })}
        >
          <ArrowLeft />
          All services
        </Button>
        <div className="page-heading">
          <h1>{category === "Motorcycle" ? "Motorcycle Repair" : category}</h1>
          <p>What would you like help with?</p>
        </div>
        <div className="problem-grid">
          {(
            problems[category] ?? [
              "Not working",
              "Repair or maintenance",
              "Unusual noise",
              "Installation",
            ]
          ).map((p) => (
            <Button
              variant="outline"
              className="problem-option bg-card"
              key={p}
              onClick={() => setProblem(p)}
            >
              {p}
              <ArrowRight />
            </Button>
          ))}
        </div>
        <Button variant="outline" className="w-full h-12" onClick={() => setProblem("")}>
          Describe another problem <ArrowRight />
        </Button>
        <div className="notice">
          Not sure which problem fits?{" "}
          <Button asChild variant="link" className="p-0 h-auto">
            <Link to="/assistant">Ask the problem assistant</Link>
          </Button>
        </div>
      </div>
    );
  const filtered = categories.filter((c) =>
    `${c.name} ${c.detail}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">THE RIGHT HELP, CLOSE TO HOME</p>
        <h1>Explore services</h1>
        <p>From a small fix to a fresh start. Find what you need.</p>
      </div>
      <div className="searchbox mb-7">
        <Search />
        <input
          aria-label="Search categories"
          placeholder="Search services…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {filtered.length ? (
        <div className="category-grid">
          {filtered.map((c) => (
            <Button
              className="category-tile"
              variant="ghost"
              key={c.name}
              onClick={() => {
                setProblem(null);
                navigate({ to: "/services", search: { category: c.name } });
              }}
            >
              <span className={`category-icon tone-${c.tone}`}>
                <c.icon />
              </span>
              {c.name}
            </Button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search />
          <h2>No services found</h2>
          <p>Try another name or describe your problem to the assistant.</p>
          <Button onClick={() => setSearch("")}>Clear search</Button>
        </div>
      )}
      <div className="notice mt-8">
        <Sparkles size={18} className="inline mr-2" />
        Not sure what service you need?{" "}
        <Button asChild variant="link">
          <Link to="/assistant">Diagnose my problem</Link>
        </Button>
      </div>
    </>
  );
}
