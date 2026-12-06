import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { pageHead } from "@/components/prontogo/shared";
export const Route = createFileRoute("/notifications")({
  head: () =>
    pageHead("Notifications", "See the latest updates about your ProntoGo service requests."),
  component: Notifications,
});
function Notifications() {
  const { notifications } = usePronto();
  return (
    <div className="content-narrow">
      <div className="page-heading">
        <h1>Notifications</h1>
        <p>Every update, in one place.</p>
      </div>
      <section className="surface p-0">
        {notifications.map((n, i) => (
          <div className="notification-row" key={`${i}-${n}`}>
            <span className="category-icon tone-mint">
              <Bell />
            </span>
            <div className="min-w-0">
              <p>{n.split(" · ").slice(1).join(" · ")}</p>
              <small>{n.split(" · ")[0]} · Sample update</small>
            </div>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="ml-auto shrink-0"
              aria-label={`View request ${n.split(" · ")[0]}`}
            >
              <Link
                to="/requests/$requestId"
                params={{ requestId: n.split(" · ")[0] ?? "PG-2048" }}
              >
                <ArrowRight />
              </Link>
            </Button>
          </div>
        ))}
      </section>
      <p className="reduced-note">
        Notifications reflect this prototype session. Push notifications are not connected.
      </p>
    </div>
  );
}
