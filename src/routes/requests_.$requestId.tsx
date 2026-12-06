import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  UserRoundCheck,
  MapPin,
  ShieldCheck,
  Wrench,
  CheckCircle2,
  Star,
  Phone,
  MessageSquare,
  XCircle,
  Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { MockMap, Modal, Status, pageHead } from "@/components/prontogo/shared";
import { providers } from "@/components/prontogo/providers";
import {
  canCancel,
  canConfirmReservation,
  reservationRemaining,
  totalCharges,
} from "@/lib/prontogo";
export const Route = createFileRoute("/requests_/$requestId")({
  head: () =>
    pageHead(
      "Service Request",
      "Review offers, confirm your worker and follow your ProntoGo service through completion.",
    ),
  component: RequestDetail,
});
function RequestDetail() {
  const { requestId } = Route.useParams();
  const store = usePronto();
  const r = store.requests.find((x) => x.id === requestId);
  const [now, setNow] = useState(Date.now());
  const [declined, setDeclined] = useState<string[]>([]);
  const [modal, setModal] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [ratings, setRatings] = useState([0, 0, 0, 0]);
  const [review, setReview] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const remaining = reservationRemaining(r?.reservationStarted ?? now, now);
  useEffect(() => {
    if (r?.status !== "reserved") return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [r?.status]);
  useEffect(() => {
    if (r?.status === "reserved" && remaining === 0) store.advance(requestId, "expired");
  }, [remaining, r?.status, requestId]);
  if (!r)
    return (
      <div className="empty-state">
        <Search />
        <h2>Request not found</h2>
        <p>Prototype requests are available during the current session.</p>
        <Button asChild>
          <Link to="/requests">Back to my requests</Link>
        </Button>
      </div>
    );
  const stage = r.status;
  const relevant = providers.find((p) => p.category === r.category) ?? providers[0];
  const offers = relevant
    ? [
        relevant,
        {
          ...relevant,
          name: `Gulberg ${r.category} Services`,
          worker: "Bilal Ahmed",
          initials: "BA",
          fee: relevant.fee + 150,
          rating: "4.7",
          distance: "2.4 km",
        },
      ]
    : [];
  function reserve(name: string, worker: string, fee: number) {
    store.updateRequest(requestId, {
      provider: name,
      worker,
      inspectionFee: fee,
      reservationStarted: Date.now(),
    });
    setNow(Date.now());
    store.advance(requestId, "reserved");
  }
  function report() {
    if (!r) return;
    store.updateRequest(requestId, {
      history: [...r.history, "Customer reported unresolved problem", `Support report: ${message}`],
    });
    setSent(true);
  }
  return (
    <>
      <Button asChild variant="ghost" className="back-link">
        <Link to="/requests">
          <ArrowLeft />
          My requests
        </Link>
      </Button>
      <div className="page-heading flex justify-between items-start gap-4">
        <div>
          <p className="eyebrow">REQUEST #{r.id}</p>
          <h1>{r.title}</h1>
          <p>
            {r.category} · {r.created}
          </p>
        </div>
        <Status status={stage} />
      </div>
      <div className="request-layout">
        <section className="request-stage">
          {stage === "searching" ? (
            <>
              <div className="stage-icon">
                <Search />
              </div>
              <h2>Finding the right professional near you…</h2>
              <p>Searching {r.radius} km around your service location.</p>
              <div className="search-radar">
                <MapPin />
              </div>
              <MockMap />
              <div className="notice">
                Sample discovery · no requests are sent to real providers. Choose a response to test
                the next step.
              </div>
              <div className="form-actions">
                <Button variant="outline" onClick={() => store.advance(requestId, "no-provider")}>
                  No provider responds
                </Button>
                <Button
                  onClick={() => {
                    setDeclined([]);
                    store.advance(requestId, "offers");
                  }}
                >
                  Receive sample offers <ArrowRight />
                </Button>
              </div>
              <p className="reduced-note">
                The configured provider response pool is approximately 3 minutes.
              </p>
            </>
          ) : stage === "no-provider" ? (
            <>
              <div className="stage-icon">
                <Search />
              </div>
              <h2>No available provider right now</h2>
              <p>
                We couldn’t find an available provider for this request. You can try again or change
                the service location.
              </p>
              <div className="form-actions">
                <Button variant="outline" onClick={() => setModal("location")}>
                  Change location
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    store.updateRequest(requestId, { radius: r.radius + 5 });
                    store.advance(requestId, "searching");
                  }}
                >
                  Expand to {r.radius + 5} km
                </Button>
                <Button onClick={() => store.advance(requestId, "searching")}>Search again</Button>
              </div>
            </>
          ) : stage === "offers" ? (
            <>
              <div className="stage-icon">
                <UserRoundCheck />
              </div>
              <h2>Choose your professional</h2>
              <p>Compare the sample offers. Nothing is accepted until you choose.</p>
              {offers
                .filter((p) => !declined.includes(p.name))
                .map((p, i) => (
                  <article className="offer-card" key={p.name}>
                    <div className="offer-top">
                      <span className="avatar">{p.initials}</span>
                      <div>
                        <h3>{p.name}</h3>
                        <p>
                          Sample rating {p.rating} · sample distance {p.distance} · {r.category}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                      “We can inspect your {r.category.toLowerCase()} problem. Any repair cost will
                      be shared for approval.”
                    </p>
                    <div className="summary-row">
                      <span>Inspection fee</span>
                      <strong>Rs. {p.fee}</strong>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Repair charges are separate. Inspection fee is payable if repair is declined
                      after inspection.
                    </p>
                    <div className="offer-actions">
                      <Button variant="outline" onClick={() => setModal(`provider:${p.name}`)}>
                        View details
                      </Button>
                      <Button variant="ghost" onClick={() => setDeclined((a) => [...a, p.name])}>
                        Decline
                      </Button>
                      <Button onClick={() => reserve(p.name, p.worker, p.fee)}>
                        Accept offer <ArrowRight />
                      </Button>
                    </div>
                  </article>
                ))}
              {offers.filter((p) => !declined.includes(p.name)).length === 0 && (
                <div className="empty-state">
                  <h3>All offers declined</h3>
                  <Button
                    onClick={() => {
                      setDeclined([]);
                      store.advance(requestId, "searching");
                    }}
                  >
                    Continue searching
                  </Button>
                </div>
              )}
              <p className="reduced-note">
                Offers are sample data, not real provider availability.
              </p>
            </>
          ) : stage === "reserved" ? (
            <>
              <div className="stage-icon">
                <Clock3 />
              </div>
              <h2>Please confirm your worker</h2>
              <p>
                Your selected provider has reserved a worker for your service. This is not a
                confirmed assignment yet.
              </p>
              <div className="offer-card">
                <div className="offer-top">
                  <span className="avatar">
                    {r.worker
                      .split(" ")
                      .map((s) => s[0])
                      .join("")}
                  </span>
                  <div>
                    <h3>{r.worker}</h3>
                    <p>
                      {r.provider} · {r.category} specialist
                    </p>
                  </div>
                </div>
                <div className="summary-row">
                  <span>Experience</span>
                  <span>6 years · sample profile</span>
                </div>
                <div className="summary-row">
                  <span>Reservation status</span>
                  <span>Reserved, awaiting your confirmation</span>
                </div>
              </div>
              <div className="reservation-clock" aria-live="polite">
                00:{String(remaining).padStart(2, "0")}
              </div>
              <p className="text-xs text-muted-foreground">Please respond within 30 seconds.</p>
              <div className="form-actions">
                <Button
                  variant="outline"
                  onClick={() => {
                    store.advance(requestId, "expired");
                    store.updateRequest(requestId, {
                      history: [...r.history, "Customer declined worker"],
                    });
                  }}
                >
                  Decline worker
                </Button>
                <Button
                  disabled={remaining === 0}
                  onClick={() => {
                    if (canConfirmReservation(r.status, r.reservationStarted ?? now, Date.now()))
                      store.advance(requestId, "confirmed");
                    else store.advance(requestId, "expired");
                  }}
                >
                  Confirm worker <CheckCircle2 />
                </Button>
              </div>
            </>
          ) : stage === "expired" ? (
            <>
              <div className="stage-icon">
                <Clock3 />
              </div>
              <h2>Worker reservation ended</h2>
              <p>
                The worker confirmation time expired or the worker was declined. No assignment was
                confirmed.
              </p>
              <div className="notice warning">
                Your request remains open. The provider can propose another eligible worker.
              </div>
              <Button onClick={() => reserve(r.provider, r.worker, r.inspectionFee)}>
                Receive another sample reservation <ArrowRight />
              </Button>
            </>
          ) : stage === "confirmed" || stage === "on-way" || stage === "arrived" ? (
            <>
              <div className="stage-icon">
                <UserRoundCheck />
              </div>
              <h2>
                {stage === "confirmed"
                  ? "Your worker is confirmed"
                  : stage === "on-way"
                    ? "Your professional is on the way"
                    : "Your professional has arrived"}
              </h2>
              <p>
                {r.worker} from {r.provider} will help with your service.
              </p>
              <MockMap />
              <div className="notice">
                Live worker location and ETA are not available in this prototype.
              </div>
              <div className="offer-top my-6">
                <span className="avatar">
                  {r.worker
                    .split(" ")
                    .map((s) => s[0])
                    .join("")}
                </span>
                <div>
                  <h3>{r.worker}</h3>
                  <p>{r.category} specialist · Sample worker</p>
                </div>
                <ShieldCheck className="ml-auto text-success" />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setModal("contact")}>
                  <Phone />
                  Call provider
                </Button>
                <Button variant="outline" onClick={() => setModal("contact")}>
                  <MessageSquare />
                  Contact worker
                </Button>
              </div>
              <div className="notice mt-6">Sample service updates</div>
              <Button
                className="w-full"
                onClick={() =>
                  store.advance(
                    requestId,
                    stage === "confirmed"
                      ? "on-way"
                      : stage === "on-way"
                        ? "arrived"
                        : "inspection",
                  )
                }
              >
                {stage === "confirmed"
                  ? "Simulate worker departure"
                  : stage === "on-way"
                    ? "Simulate worker arrival"
                    : "Receive sample inspection"}
                <ArrowRight />
              </Button>
            </>
          ) : stage === "inspection" ? (
            <>
              <div className="stage-icon">
                <Wrench />
              </div>
              <h2>Review the inspection & repair</h2>
              <p>
                Your professional’s sample findings are separate from any earlier assistant
                suggestions.
              </p>
              <div className="summary-row">
                <span>Reported problem</span>
                <span>{r.title}</span>
              </div>
              <div className="summary-row">
                <span>Inspection findings</span>
                <span>
                  {r.category === "AC & Fridge"
                    ? "Airflow restriction and dirty filter"
                    : r.category === "Motorcycle"
                      ? "Moisture at ignition connector"
                      : "Worn connection needs servicing"}
                  <br />
                  <small>Sample technician finding</small>
                </span>
              </div>
              <div className="summary-row">
                <span>Proposed work</span>
                <span>Clean, service and replace worn connector if required</span>
              </div>
              <div className="summary-row">
                <span>Disclosed inspection fee</span>
                <span>Rs. {r.inspectionFee}</span>
              </div>
              <div className="summary-row">
                <span>Proposed repair</span>
                <span>Rs. {r.repairFee}</span>
              </div>
              <div className="summary-row">
                <span>Total if approved</span>
                <strong>Rs. {r.inspectionFee + r.repairFee}</strong>
              </div>
              <div className="notice warning">
                Repair has not started. Approving authorizes only the charges shown above. No online
                payment will be processed.
              </div>
              <div className="form-actions">
                <Button variant="outline" onClick={() => setModal("decline-repair")}>
                  Decline service
                </Button>
                <Button
                  onClick={() => {
                    store.updateRequest(requestId, { approved: true });
                    store.advance(requestId, "in-progress");
                  }}
                >
                  Approve service · Rs. {r.inspectionFee + r.repairFee}
                </Button>
              </div>
            </>
          ) : stage === "in-progress" ? (
            <>
              <div className="stage-icon">
                <Wrench />
              </div>
              <h2>Your service is in progress</h2>
              <p>{r.worker} is carrying out the work you approved.</p>
              <div className="summary-row">
                <span>Approved repair</span>
                <span>Inspection, cleaning and connector service</span>
              </div>
              <div className="summary-row">
                <span>Approved total</span>
                <strong>Rs. {totalCharges(r)}</strong>
              </div>
              <div className="notice">
                Additional charges require a separate approval. No unsupported progress percentages
                are shown.
              </div>
              <Button className="w-full mt-6" onClick={() => store.advance(requestId, "completed")}>
                Receive sample completion update <ArrowRight />
              </Button>
            </>
          ) : stage === "completed" ? (
            <>
              <div className="stage-icon">
                <CheckCircle2 />
              </div>
              <h2>
                {thanks
                  ? "Thank you for your feedback!"
                  : feedback
                    ? "How was your service?"
                    : "Your service has been completed"}
              </h2>
              {thanks ? (
                <>
                  <p>Your feedback has been saved to this sample request.</p>
                  <Button asChild className="mt-5">
                    <Link to="/services" search={{ q: "" }}>
                      Book another service <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="ml-3">
                    <Link to="/">Return home</Link>
                  </Button>
                </>
              ) : feedback ? (
                <>
                  <p>Help us make everyday services better.</p>
                  {[
                    "Overall service",
                    "Worker professionalism",
                    "Service quality",
                    "Provider experience",
                  ].map((label, i) => (
                    <div key={label}>
                      <label>{label}</label>
                      <div className="stars">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Button
                            variant="ghost"
                            size="icon"
                            key={s}
                            className={`star-button ${(ratings[i] ?? 0) >= s ? "selected" : ""}`}
                            aria-label={`${label} ${s} stars`}
                            onClick={() => setRatings((a) => a.map((v, j) => (j === i ? s : v)))}
                          >
                            <Star />
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="field">
                    <label htmlFor="review">Written feedback (optional)</label>
                    <textarea
                      id="review"
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                    />
                  </div>
                  <div className="tag-list">
                    {["Professional", "On time", "Clear pricing", "Helpful"].map((t) => (
                      <Button
                        variant={tags.includes(t) ? "secondary" : "outline"}
                        key={t}
                        onClick={() =>
                          setTags((a) => (a.includes(t) ? a.filter((v) => v !== t) : [...a, t]))
                        }
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                  <div className="notice">
                    Original problem resolved: {r.resolved ? "Yes" : "No"}. This is your
                    confirmation, not the technician’s diagnosis.
                  </div>
                  <Button
                    className="w-full mt-5"
                    disabled={ratings.some((v) => v === 0)}
                    onClick={() => {
                      store.updateRequest(requestId, {
                        rating: ratings[0] ?? 0,
                        feedback: [review, ...tags].filter(Boolean).join(" · "),
                        history: [...r.history, "Customer feedback submitted"],
                      });
                      setFeedback(false);
                      setThanks(true);
                    }}
                  >
                    Submit feedback
                  </Button>
                </>
              ) : (
                <>
                  <p>{r.worker} has marked this sample service complete.</p>
                  <div className="summary-row">
                    <span>Work performed</span>
                    <span>
                      {r.approved
                        ? "Inspection, cleaning and connector service"
                        : "Inspection only"}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>Inspection fee</span>
                    <span>Rs. {r.inspectionFee}</span>
                  </div>
                  <div className="summary-row">
                    <span>Approved repair</span>
                    <span>Rs. {r.approved ? r.repairFee : 0}</span>
                  </div>
                  <div className="summary-row">
                    <span>Total amount</span>
                    <strong>Rs. {totalCharges(r)}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Payment arrangement</span>
                    <span>Pay directly to provider · cash</span>
                  </div>
                  <div className="summary-row">
                    <span>Payment status</span>
                    <span>Not confirmed by platform</span>
                  </div>
                  <div className="notice">
                    ProntoGo has not collected or processed a payment. Settle disclosed charges
                    directly with your provider.
                  </div>
                  <h3 className="mt-7">Has your original problem been resolved?</h3>
                  <div className="flex gap-3 flex-wrap mt-4">
                    <Button
                      variant={r.resolved === true ? "default" : "outline"}
                      onClick={() =>
                        store.updateRequest(requestId, {
                          resolved: true,
                          history: [...r.history, "Customer confirmed problem resolved"],
                        })
                      }
                    >
                      Yes, problem resolved
                    </Button>
                    <Button
                      variant={r.resolved === false ? "destructive" : "outline"}
                      onClick={() => {
                        store.updateRequest(requestId, {
                          resolved: false,
                          history: [...r.history, "Customer reported problem unresolved"],
                        });
                      }}
                    >
                      No, problem still exists
                    </Button>
                  </div>
                  {r.resolved === false && (
                    <div className="notice error">
                      We’re sorry the problem is still there.{" "}
                      <Button variant="link" onClick={() => setModal("support")}>
                        Report the issue / contact support
                      </Button>
                    </div>
                  )}
                  {r.rating > 0 ? (
                    <div className="notice">
                      Your rating: {r.rating}/5 · {r.feedback}
                    </div>
                  ) : (
                    <Button
                      className="w-full mt-6"
                      disabled={r.resolved === null}
                      onClick={() => setFeedback(true)}
                    >
                      Rate your service <Star />
                    </Button>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <div className="stage-icon">
                <XCircle />
              </div>
              <h2>Request cancelled</h2>
              <p>{r.notes || "This service request was cancelled."}</p>
              <Button asChild>
                <Link to="/services" search={{ q: "" }}>
                  Find another service
                </Link>
              </Button>
            </>
          )}
        </section>
        <aside className="request-aside">
          <section className="surface">
            <h3 className="m-0">Request details</h3>
            <div className="summary-row">
              <span>Request ID</span>
              <span>{r.id}</span>
            </div>
            <div className="summary-row">
              <span>Service</span>
              <span>{r.category}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              <MapPin className="inline mr-1" size={13} />
              {r.location}
            </p>
            <p className="text-xs text-muted-foreground">{r.description}</p>
            {r.symptoms && <p className="text-xs">Symptoms: {r.symptoms}</p>}
            {r.diagnosis && (
              <div className="notice">
                <strong>Assistant suggestions</strong>
                <p>{r.diagnosis.causes.join(" · ")}</p>Not a confirmed diagnosis.
              </div>
            )}
            {r.attachments.length > 0 && (
              <div className="attachment-list">
                {r.attachments.map((a, i) => (
                  <img src={a} key={i} alt={`Problem photo ${i + 1}`} />
                ))}
              </div>
            )}
            <Button variant="link" className="p-0 text-xs" onClick={() => setModal("support")}>
              Contact support <ArrowRight />
            </Button>
            {canCancel(stage) && (
              <Button
                variant="ghost"
                className="w-full text-destructive mt-3"
                onClick={() => setModal("cancel")}
              >
                Cancel request
              </Button>
            )}
          </section>
          <section className="surface mt-5">
            <h3 className="m-0">Your service timeline</h3>
            <ol className="timeline">
              {r.history.map((h, i) => (
                <li className="done" key={i}>
                  {h}
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
      {modal && (
        <Modal
          title={
            modal === "cancel"
              ? "Cancel your request?"
              : modal === "decline-repair"
                ? "Decline the proposed repair?"
                : modal === "location"
                  ? "Change service location"
                  : modal.startsWith("provider:")
                    ? "Provider details"
                    : modal === "contact"
                      ? "Contact your professional"
                      : "Report an issue"
          }
          onClose={() => {
            setModal("");
            setSent(false);
          }}
        >
          {modal === "cancel" ? (
            <>
              <p>
                Please share a reason. No cancellation fee applies before inspection in this
                prototype.
              </p>
              <textarea
                aria-label="Cancellation reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for cancelling"
              />
              <Button
                variant="destructive"
                className="w-full mt-5"
                disabled={!reason.trim()}
                onClick={() => {
                  store.updateRequest(requestId, { notes: reason });
                  store.advance(requestId, "cancelled");
                  setModal("");
                }}
              >
                Confirm cancellation
              </Button>
            </>
          ) : modal === "decline-repair" ? (
            <>
              <p>
                The disclosed inspection fee of Rs. {r.inspectionFee} remains payable directly to
                the provider. No repair charges will be applied.
              </p>
              <Button
                className="w-full"
                onClick={() => {
                  store.updateRequest(requestId, { approved: false });
                  store.advance(requestId, "completed");
                  setModal("");
                }}
              >
                Decline repair and finish inspection
              </Button>
            </>
          ) : modal === "location" ? (
            <>
              <input
                aria-label="New service location"
                defaultValue={r.location}
                onChange={(e) => setReason(e.target.value)}
              />
              <Button
                className="w-full mt-5"
                disabled={reason.trim().length < 6}
                onClick={() => {
                  store.updateRequest(requestId, { location: reason });
                  store.advance(requestId, "searching");
                  setModal("");
                }}
              >
                Save and search again
              </Button>
            </>
          ) : modal.startsWith("provider:") ? (
            <>
              <h3>{modal.slice(9)}</h3>
              <p>Sample local business · experienced service team</p>
              <p>Skills: {r.category} inspection, repair and maintenance.</p>
              <div className="notice">
                Profile, experience, ratings and availability are sample data. No real provider is
                being contacted.
              </div>
            </>
          ) : modal === "contact" ? (
            <>
              <p>
                {r.worker} · {r.provider}
              </p>
              <div className="notice">
                Calling and messaging are not connected in this prototype. No real phone number is
                displayed.
              </div>
              <Button onClick={() => setModal("support")}>Contact sample support</Button>
            </>
          ) : sent ? (
            <>
              <CheckCircle2 className="text-success" />
              <h3>Sample report recorded</h3>
              <p>
                Your report appears in this request’s history. No message has been sent to a real
                support team.
              </p>
            </>
          ) : (
            <>
              <p>Tell us what’s still wrong or what you need help with.</p>
              <textarea
                aria-label="Issue report"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the issue…"
              />
              <Button className="w-full mt-5" disabled={!message.trim()} onClick={report}>
                Submit sample report
              </Button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
