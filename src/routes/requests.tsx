import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ClipboardList, ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { Status, pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/requests")({
  head: () =>
    pageHead("My Requests", "Manage your active and completed ProntoGo service requests."),
  component: RequestList,
});
function RequestList() {
  const { requests } = usePronto();
  const [tab, setTab] = useState("Active");
  const filtered = requests.filter((r) =>
    tab === "Completed"
      ? r.status === "completed"
      : tab === "Cancelled"
        ? r.status === "cancelled"
        : tab === "Pending"
          ? ["searching", "offers", "reserved", "expired", "no-provider"].includes(r.status)
          : ![
              "completed",
              "cancelled",
              "searching",
              "offers",
              "reserved",
              "expired",
              "no-provider",
            ].includes(r.status),
  );
  return (
    <>
      <div className="page-heading flex justify-between gap-4">
        <div>
          <h1>My requests</h1>
          <p>A little peace of mind, every step of the way.</p>
        </div>
        <Button asChild>
          <Link to="/services" search={{ q: "" }}>
            <Plus />
            New request
          </Link>
        </Button>
      </div>
      <div className="request-tabs">
        {["Active", "Pending", "Completed", "Cancelled"].map((t) => (
          <Button
            variant="ghost"
            className={`tab-button ${tab === t ? "selected" : ""}`}
            onClick={() => setTab(t)}
            key={t}
          >
            {t}
          </Button>
        ))}
      </div>
      {filtered.length ? (
        filtered.map((r) => (
          <article className="request-list-card" key={r.id}>
            <div>
              <p>
                #{r.id} · {r.created}
              </p>
              <h3>{r.title}</h3>
              <p>
                {r.category} · {r.provider || "Finding your provider"}
              </p>
              {r.resolved === false && (
                <p className="text-destructive mt-2">Problem reported unresolved</p>
              )}
            </div>
            <div className="text-right">
              <Status status={r.status} />
              <div className="mt-3">
                <Button asChild variant="link" className="p-0 h-auto text-xs">
                  <Link to="/requests/$requestId" params={{ requestId: r.id }}>
                    View details <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        ))
      ) : (
        <div className="empty-state">
          <ClipboardList />
          <h2>No {tab.toLowerCase()} requests</h2>
          <p>Your {tab.toLowerCase()} service requests will appear here.</p>
          <Button asChild>
            <Link to="/services" search={{ q: "" }}>
              Find a service <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
