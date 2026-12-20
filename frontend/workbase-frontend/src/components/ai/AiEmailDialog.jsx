import { useState } from "react";
import { Sparkles, Copy, Check, Wand2, Send } from "lucide-react";
import { Dialog, Button, Field, Select, Textarea, Spinner, Input } from "../ui";
import { aiApi, emailApi } from "../../lib/services";
import { toast } from "sonner";

/**
 * AI email generator dialog. Given a lead, asks Gemini to draft a subject +
 * body for a chosen purpose & tone. The draft is editable before copying.
 */
export function AiEmailDialog({ open, onClose, lead }) {
  const [purpose, setPurpose] = useState("Follow-up");
  const [tone, setTone] = useState("Friendly & professional");
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState(null);
  const [generationError, setGenerationError] = useState("");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendState, setSendState] = useState(null);

  const generate = async () => {
    setLoading(true);
    setGenerationError("");
    try {
      const generated = await aiApi.generateEmail({
        leadId: lead._id,
        purpose,
        tone,
      });
      if (
        typeof generated?.subject !== "string" ||
        !generated.subject.trim() ||
        typeof generated?.body !== "string" ||
        !generated.body.trim()
      ) {
        throw new Error("The generated email draft is missing its subject or body.");
      }

      setDraft({ subject: generated.subject, body: generated.body });
      setCopied(false);
      setSendState(null);
    } catch (err) {
      const message = err.message || "Could not generate email";
      setGenerationError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const send = async () => {
    if (!draft?.subject.trim() || !draft?.body.trim()) {
      const message = "Add both a subject and an email body before sending.";
      setSendState({ type: "error", message });
      toast.error(message);
      return;
    }

    setSending(true);
    setSendState(null);
    try {
      const res = await emailApi.send({
        subject: draft.subject,
        body: draft.body,
      });
      const accepted = res.email?.status === "accepted";
      const message = accepted
        ? "Email sent successfully!"
        : "Email status is being updated.";
      setSendState({ type: accepted ? "accepted" : "pending", message });
      if (accepted) {
        toast.success(message);
      } else {
        toast(message);
      }
    } catch (err) {
      const message =
        err.message === "Email status is being updated."
          ? "Email status is being updated."
          : "Email could not be sent. Please try again.";
      const unknown = message === "Email status is being updated.";
      setSendState({ type: unknown ? "pending" : "error", message });
      if (unknown) {
        toast(message);
      } else {
        toast.error(message);
      }
    } finally {
      setSending(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
    setCopied(true);
    toast.success("Email copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="AI Email Generator"
      description={`Draft an email to ${lead?.name}`}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Purpose">
          <Select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
            {["Follow-up", "Sales pitch", "Meeting request", "Re-engagement", "Thank you"].map(
              (p) => (
                <option key={p}>{p}</option>
              )
            )}
          </Select>
        </Field>
        <Field label="Tone">
          <Select value={tone} onChange={(e) => setTone(e.target.value)}>
            {[
              "Friendly & professional",
              "Formal",
              "Concise & direct",
              "Warm & casual",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
      </div>

      <Button className="mt-4 w-full" onClick={generate} loading={loading}>
        <Wand2 className="h-4 w-4" /> {draft ? "Regenerate draft" : "Generate email"}
      </Button>
      {generationError && (
        <p className="mt-3 text-sm text-rose-700" role="alert">
          {generationError}
        </p>
      )}

      {loading && <Spinner />}

      {draft && !loading && (
        <div className="mt-5 space-y-3 animate-fade-up">
          <Field label="Subject">
            <Input
              value={draft.subject}
              maxLength={200}
              onChange={(e) => {
                setDraft((current) => ({ ...current, subject: e.target.value }));
                setSendState(null);
              }}
            />
          </Field>
          <Field label="Body">
            <Textarea
              rows={9}
              value={draft.body}
              maxLength={50000}
              onChange={(e) => {
                setDraft((current) => ({ ...current, body: e.target.value }));
                setSendState(null);
              }}
            />
          </Field>
          <p className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-soft">
            Test recipient: <span className="font-medium text-ink">***REMOVED***</span>
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={copy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button onClick={send} loading={sending} disabled={sending}>
              <Send className="h-4 w-4" /> Send test email
            </Button>
          </div>
          {sendState && (
            <p
              className={`text-sm ${sendState.type === "error" ? "text-rose-700" : "text-brand-700"}`}
              role={sendState.type === "error" ? "alert" : "status"}
            >
              {sendState.message}
            </p>
          )}
        </div>
      )}

      {!draft && !loading && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
          <Sparkles className="h-3.5 w-3.5" /> Generated by Google Gemini
        </p>
      )}
    </Dialog>
  );
}
