import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MapPin, ImagePlus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "./store";
import { LocationModal, MockMap } from "./shared";
import { type Diagnosis } from "@/lib/prontogo";
export function RequestForm({
  category,
  problem,
  onBack,
  diagnosis,
  initialAttachments = [],
}: {
  category: string;
  problem: string;
  onBack: () => void;
  diagnosis?: Diagnosis;
  initialAttachments?: string[];
}) {
  const { location, customer, createRequest } = usePronto();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(problem);
  const [description, setDescription] = useState(diagnosis?.title ?? "");
  const [symptoms, setSymptoms] = useState(diagnosis?.symptoms.join("\n") ?? "");
  const [notes, setNotes] = useState("");
  const [attachments, setAttachments] = useState<string[]>(initialAttachments);
  const [loc, setLoc] = useState(false);
  const [voice, setVoice] = useState(false);
  function submit() {
    const id = createRequest({
      category,
      title,
      description,
      symptoms,
      notes,
      location,
      attachments,
      ...(diagnosis ? { diagnosis } : {}),
    });
    navigate({ to: "/requests/$requestId", params: { requestId: id } });
  }
  return (
    <div className="content-narrow">
      <Button
        variant="ghost"
        className="back-link"
        onClick={() => (step ? setStep(step - 1) : onBack())}
      >
        <ArrowLeft />
        Back
      </Button>
      <div className="page-heading">
        <p className="eyebrow">{category.toUpperCase()}</p>
        <h1>
          {step === 0
            ? "Tell us about the problem"
            : step === 1
              ? "Where do you need help?"
              : "Review your request"}
        </h1>
        <p>
          {step === 2
            ? "One last check before we find your professional."
            : "A few details help us find the right professional."}
        </p>
      </div>
      <div className="wizard-steps">
        {["1. Problem details", "2. Your location", "3. Review & submit"].map((s, i) => (
          <div className={`wizard-step ${step === i ? "current" : ""}`} key={s}>
            {s}
          </div>
        ))}
      </div>
      <section className="surface">
        {step === 0 ? (
          <>
            <div className="field">
              <label htmlFor="problem-title">Problem title</label>
              <input
                id="problem-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="problem-description">Describe the problem</label>
              <textarea
                id="problem-description"
                placeholder="What happened? When did it start?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="symptoms">Symptoms (optional)</label>
              <input
                id="symptoms"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Unusual sounds, leaks, error messages…"
              />
            </div>
            <div className="field">
              <label htmlFor="photos">Photos (optional)</label>
              <div className="flex items-center gap-3">
                <ImagePlus className="text-muted-foreground" size={20} />
                <input
                  id="photos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    Array.from(e.target.files ?? [])
                      .slice(0, 4)
                      .forEach((file) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            const result = reader.result;
                            setAttachments((a) => [...a, result]);
                          }
                        };
                        reader.readAsDataURL(file);
                      });
                  }}
                />
              </div>
              <div className="attachment-list">
                {attachments.map((s, i) => (
                  <img key={i} src={s} alt={`Problem attachment ${i + 1}`} />
                ))}
              </div>
            </div>
            <Button variant="outline" onClick={() => setVoice(!voice)}>
              Add voice description
            </Button>
            {voice && (
              <div className="notice">
                Voice description demo: type or edit your spoken description above. Speech
                recognition is not connected.
              </div>
            )}
          </>
        ) : step === 1 ? (
          <>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <MapPin size={20} />
                <strong>{location}</strong>
              </div>
              <Button variant="link" onClick={() => setLoc(true)}>
                Change
              </Button>
            </div>
            <MockMap />
            <div className="field mt-6">
              <label htmlFor="notes">Access instructions (optional)</label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="House number, landmark, gate or parking details…"
              />
            </div>
            <div className="summary-row">
              <span>Contact person</span>
              <span>{customer.name}</span>
            </div>
            <div className="summary-row">
              <span>Phone</span>
              <span>{customer.phone}</span>
            </div>
          </>
        ) : (
          <>
            <div className="summary-row">
              <span>Service</span>
              <span>{category}</span>
            </div>
            <div className="summary-row">
              <span>Problem</span>
              <span>{title}</span>
            </div>
            <div className="summary-row">
              <span>Description</span>
              <span>{description}</span>
            </div>
            {symptoms && (
              <div className="summary-row">
                <span>Symptoms</span>
                <span>{symptoms}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Location</span>
              <span>{location}</span>
            </div>
            <div className="summary-row">
              <span>Contact</span>
              <span>
                {customer.name}
                <br />
                {customer.phone}
              </span>
            </div>
            {notes && (
              <div className="summary-row">
                <span>Instructions</span>
                <span>{notes}</span>
              </div>
            )}
            {attachments.length > 0 && (
              <div className="attachment-list">
                {attachments.map((s, i) => (
                  <img src={s} key={i} alt={`Attachment ${i + 1}`} />
                ))}
              </div>
            )}
            {diagnosis && (
              <div className="notice">
                <strong>Assistant summary included</strong>
                <p>{diagnosis.causes.join(" · ")}</p>Possible causes, not a confirmed diagnosis.
              </div>
            )}
            <div className="notice warning">
              Sample inspection fees start at Rs. 300. The exact fee is disclosed with each offer.
              Additional repair charges always require your approval. Payment is made directly to
              the provider.
            </div>
            <p className="reduced-note">
              Prototype request · no real professional will be contacted.
            </p>
          </>
        )}
        <div className="form-actions">
          <Button variant="outline" onClick={() => (step ? setStep(step - 1) : onBack())}>
            {step === 2 ? "Edit details" : "Back"}
          </Button>
          <Button
            disabled={step === 0 && (!title.trim() || !description.trim())}
            onClick={() => (step < 2 ? setStep(step + 1) : submit())}
          >
            {step === 2 ? (
              <>
                <CheckCircle2 />
                Submit service request
              </>
            ) : (
              <>
                Continue
                <ArrowRight />
              </>
            )}
          </Button>
        </div>
      </section>
      {loc && <LocationModal onClose={() => setLoc(false)} />}
    </div>
  );
}
