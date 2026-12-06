import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Sparkles,
  Mic,
  ImagePlus,
  Send,
  ArrowRight,
  RotateCcw,
  ShieldAlert,
  CheckCircle2,
  Square,
  Bike,
  AirVent,
  Wrench,
  Laptop,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, pageHead } from "@/components/prontogo/shared";
import { RequestForm } from "@/components/prontogo/request-form";
import { diagnose, followUp, suggestedReplies, type Diagnosis } from "@/lib/prontogo";
export const Route = createFileRoute("/assistant")({
  head: () =>
    pageHead(
      "AI Problem Assistant",
      "Describe your service problem with text, voice or a photo and find the appropriate local professional.",
    ),
  component: Assistant,
});
type Message = { role: "assistant" | "user"; text: string };
function Assistant() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [question, setQuestion] = useState(0);
  const [result, setResult] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [request, setRequest] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [record, setRecord] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("Roman Urdu");
  const [images, setImages] = useState<string[]>([]);
  const [checks, setChecks] = useState(false);
  useEffect(() => {
    if (!recording) return;
    const i = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [recording]);
  function send(value = text) {
    if (!value.trim()) return;
    setText("");
    if (!diagnosis) {
      const d = diagnose(value);
      setDiagnosis(d);
      setMessages([
        { role: "user", text: value },
        {
          role: "assistant",
          text: `I can help you understand possible causes. ${d.questions[0] ?? "When did the problem begin?"}`,
        },
      ]);
      setQuestion(0);
    } else {
      const next = question + 1;
      const updated = [...messages, { role: "user" as const, text: value }];
      setQuestion(next);
      if (next >= diagnosis.questions.length) {
        setMessages(updated);
        setProcessing(true);
        setTimeout(() => {
          setDiagnosis((d) =>
            d ? { ...d, symptoms: updated.filter((m) => m.role === "user").map((m) => m.text) } : d,
          );
          setProcessing(false);
          setResult(true);
        }, 900);
      } else
        setMessages([
          ...updated,
          { role: "assistant", text: followUp(diagnosis.category,next,value,diagnosis.questions[next] ?? "Please tell me more.") },
        ]);
    }
  }
  function reset() {
    setMessages([]);
    setDiagnosis(null);
    setQuestion(0);
    setResult(false);
    setResolved(false);
    setText("");
    setImages([]);
    setRequest(false);
  }
  if (request && diagnosis)
    return (
      <RequestForm
        category={diagnosis.category}
        problem={diagnosis.title}
        diagnosis={diagnosis}
        initialAttachments={images}
        onBack={() => setRequest(false)}
      />
    );
  const examples = [
    { text: "My motorcycle is not starting.", icon: Bike },
    { text: "My AC is not cooling.", icon: AirVent },
    { text: "Water is leaking from a pipe.", icon: Wrench },
    { text: "My laptop is overheating.", icon: Laptop },
  ];
  return (
    <div className="chat-layout">
      <div className="flex items-center justify-between mb-5">
        <span className="ai-tag">
          <Sparkles size={14} /> PRONTOGO PROBLEM ASSISTANT
        </span>
        {messages.length > 0 && (
          <Button variant="ghost" className="text-xs" onClick={reset}>
            <RotateCcw />
            New diagnosis
          </Button>
        )}
      </div>
      <p className="reduced-note">
        Prototype assistant · contextual sample guidance, not a live AI integration
      </p>
      {resolved ? (
        <div className="empty-state">
          <CheckCircle2 />
          <h2>Glad you got it sorted.</h2>
          <p>Your problem has been marked resolved in this diagnosis.</p>
          <Button onClick={reset}>Start a new diagnosis</Button>
        </div>
      ) : result && diagnosis ? (
        <>
          <div className="page-heading">
            <h1>Here’s what might be happening</h1>
            <p>Based on the symptoms you shared. A professional can confirm the fault.</p>
          </div>
          {diagnosis.safety && (
            <div className="notice error">
              <ShieldAlert className="inline mr-2" />
              Safety first: stop using the affected equipment. Do not attempt a repair. Contact a
              qualified professional or emergency services if there is immediate danger.
            </div>
          )}
          <section className="surface">
            <span className="status-pill completed">{diagnosis.category}</span>
            <h2 className="mt-5">{diagnosis.title}</h2>
            <h3 className="mt-6">Reported symptoms & answers</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-2">
              {diagnosis.symptoms.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
            <h3 className="mt-6">Possible causes</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-2">
              {diagnosis.causes.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h3 className="mt-6">Safe checks</h3>
            {diagnosis.checks.map((s) => (
              <p key={s} className="text-sm flex gap-2">
                <ShieldAlert size={17} className="text-success shrink-0 mt-1" />
                {s}
              </p>
            ))}
            <div className="summary-row">
              <span>Recommended service</span>
              <strong>{diagnosis.category} professional</strong>
            </div>
            <div className="summary-row">
              <span>Professional inspection</span>
              <strong>Recommended</strong>
            </div>
            <div className="notice warning">
              These are possible causes based on your answers, not a confirmed physical diagnosis.
            </div>
            <Button className="w-full" onClick={() => setRequest(true)}>
              Find a nearby service provider <ArrowRight />
            </Button>
            <div className="flex flex-wrap gap-2 mt-4">
              <Button variant="outline" onClick={() => setChecks(!checks)}>
                Try suggested steps
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setResult(false);
                  setQuestion(0);
                  setMessages([
                    { role: "user", text: diagnosis.title },
                    {
                      role: "assistant",
                      text: diagnosis.questions[0] ?? "What symptoms have you noticed?",
                    },
                  ]);
                }}
              >
                Edit my answers
              </Button>
              <Button variant="ghost" onClick={reset}>
                Start new diagnosis
              </Button>
            </div>
            {checks && (
              <div className="notice">
                Only attempt the safe external checks above. If it’s unsafe or the issue persists,
                request a professional.
              </div>
            )}
            <Button variant="link" className="w-full mt-3" onClick={() => setResolved(true)}>
              Mark problem as resolved <CheckCircle2 />
            </Button>
          </section>
        </>
      ) : processing ? (
        <div className="empty-state">
          <div className="search-radar">
            <Sparkles />
          </div>
          <h2>Preparing your recommendations</h2>
          <p>Reviewing the symptoms and answers you shared…</p>
        </div>
      ) : (
        <>
          {messages.length === 0 ? (
            <>
              <div className="assistant-intro">
                <div className="assistant-icon">
                  <Sparkles size={30} />
                </div>
                <h1>
                  Tell us what’s wrong.
                  <br />
                  We’ll help you find the solution.
                </h1>
                <p>
                  Describe your problem, answer a few questions and find the right professional.
                </p>
              </div>
              <div className="suggestions">
                {examples.map((e) => (
                  <Button
                    variant="outline"
                    className="suggestion"
                    key={e.text}
                    onClick={() => send(e.text)}
                  >
                    <e.icon className="text-success" />
                    {e.text}
                    <ArrowRight className="ml-auto" />
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <div className="chat-log">
              {messages.map((m, i) => (
                <div className={`chat-bubble ${m.role === "user" ? "user" : ""}`} key={i}>
                  {m.role === "assistant" && (
                    <span className="chat-author">✧ PRONTO ASSISTANT</span>
                  )}
                  {m.text}
                </div>
              ))}
            </div>
          )}
          {diagnosis && (
            <div className="flex flex-wrap gap-2">
              {suggestedReplies(diagnosis.category,question).map((s) => (
                <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>
                  {s}
                </Button>
              ))}
            </div>
          )}
          <form
            className="chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              aria-label="Describe your problem or reply"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                messages.length ? "Type your answer…" : "What’s happening? Describe your problem…"
              }
            />
            <div className="attachment-list">
              {images.map((s, i) => (
                <img key={i} src={s} alt={`Problem photo ${i + 1}`} />
              ))}
            </div>
            <div className="chat-tools">
              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Record a voice description"
                  title="Voice description"
                  onClick={() => {
                    setRecord(true);
                    setTranscript("");
                    setSeconds(0);
                  }}
                >
                  <Mic />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Upload a problem photo"
                  title="Upload image"
                  onClick={() => document.getElementById("assistant-image")?.click()}
                >
                  <ImagePlus />
                </Button>
                <input
                  id="assistant-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          const v = reader.result;
                          setImages((a) => [...a, v]);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <select
                  aria-label="Voice language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option>Roman Urdu</option>
                  <option>Urdu</option>
                  <option>English</option>
                </select>
              </div>
              <Button type="submit" disabled={!text.trim()}>
                <Send />
                {messages.length ? "Send" : "Start diagnosis"}
              </Button>
            </div>
          </form>
          <p className="reduced-note">
            Only share non-sensitive problem details. For immediate danger, contact local emergency
            services.
          </p>
        </>
      )}
      {record && (
        <Modal
          title={transcript ? "Review your transcription" : "Voice problem description"}
          onClose={() => {
            setRecord(false);
            setRecording(false);
          }}
        >
          <p>
            Voice recording and transcription are simulated. You can edit the sample transcription
            before using it.
          </p>
          {transcript ? (
            <>
              <label htmlFor="transcript">{language} transcription</label>
              <textarea
                id="transcript"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
              />
              <div className="form-actions">
                <Button
                  variant="outline"
                  onClick={() => {
                    setTranscript("");
                    setSeconds(0);
                  }}
                >
                  Record again
                </Button>
                <Button
                  onClick={() => {
                    setRecord(false);
                    send(transcript);
                  }}
                >
                  Use transcription <Send />
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center py-8">
                <Mic size={48} className="mx-auto text-success mb-5" />
                {recording && <span className="recording-dot" />}
                <strong>{recording ? "Recording demo" : "Ready to record"}</strong>
                <div className="text-3xl mt-4 font-semibold">
                  00:{String(seconds).padStart(2, "0")}
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  if (recording) {
                    setRecording(false);
                    setTranscript(
                      language === "Urdu"
                        ? "میری موٹرسائیکل بارش کے بعد اسٹارٹ نہیں ہو رہی۔"
                        : language === "Roman Urdu"
                          ? "My motorcycle rain ke baad start nahi ho rahi."
                          : "My motorcycle does not start after the rain.",
                    );
                  } else setRecording(true);
                }}
              >
                {recording ? (
                  <>
                    <Square />
                    Stop recording demo
                  </>
                ) : (
                  <>
                    <Mic />
                    Start recording demo
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                className="w-full mt-3"
                onClick={() => {
                  setRecord(false);
                  setRecording(false);
                }}
              >
                Cancel
              </Button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
