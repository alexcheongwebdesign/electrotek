import { sitePath } from "@/lib/base";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import {
  CONTEXT_LABEL, DETAILS, DETAIL_PARAMS, ENQUIRY_TYPES, contactSchema, detailFromQuery, detailValue, enquiryFromQuery, findDetail, helpFor, labelFor,
  type EnquiryValue,
} from "@/lib/contact-schema";
import { Disclosure } from "@/components/site/Shell";
import { Art } from "@/components/service/Art";
import { SDK_REQUIREMENTS, SDKS } from "@/lib/catalogue";
import { BOARD_EVALUATION, takeNote } from "@/lib/enquiry-note";
import { NAME_ONLY } from "@/lib/service-photos";
import { serviceByAsk } from "@/lib/services";
import { cn } from "@/lib/utils";
import { EMAIL, OFFICES, PHONE, PHONE_HREF, WEB3FORMS_KEY } from "@/lib/site";

type Fields = { name: string; email: string; company: string; type: EnquiryValue | ""; message: string; phone: string; purpose: string | null };
type Key = keyof Fields | "detail";
/** `purpose` is null until an enquiry arrives with one, such as a board evaluation. Then it is an ordinary, editable field. */
const EMPTY: Fields = { name: "", email: "", company: "", type: "", message: "", phone: "", purpose: null };
const ORDER: Key[] = ["type", "detail", "purpose", "message", "name", "email", "company", "phone"];
const LABELS: Record<Key, string> = { purpose: "Purpose", type: "Enquiry type", detail: "Detail", name: "Full name", email: "Work email", company: "Company", phone: "Phone number (optional)", message: "Your message" };
const FIELD_ID: Record<Key, string> = { purpose: "c-purpose", type: "c-type", detail: "c-sub", name: "c-name", email: "c-email", company: "c-company", phone: "c-phone", message: "c-message" };
const PREVIEW = !WEB3FORMS_KEY;

/**
 * In-memory drafts for this tab only, keyed by the router's opaque history-entry key. No field
 * data goes into storage, history state or the URL. Back/Forward to the same entry restores that
 * entry's draft; a fresh visit starts from its own link. Only the browser ever writes here.
 */
type Draft = { f: Fields; detail: string; conflict: boolean; choosing: boolean };
const drafts = new Map<string, Draft>();
const NEW_DRAFT: Draft = { f: EMPTY, detail: "", conflict: false, choosing: true };

const entryKey = (state: unknown) => {
  const st = state as { __TSR_key?: string; key?: string } | null | undefined;
  return st?.__TSR_key ?? st?.key ?? "default";
};

/** Keep the address in step with the chosen topic and detail, replacing the entry in place.
 *  The router queues its own history writes, so first apply any pending push: otherwise, on arrival, this replace
 *  lands on the previous page's entry and strips its query. */
let flushHistory: (() => void) | undefined;
function syncUrl(type: EnquiryValue | "", detail: string) {
  if (typeof window === "undefined") return;
  flushHistory?.();
  if (sitePath() !== "/contact-us") return;
  const url = new URL(window.location.href);
  ["enquiry", ...DETAIL_PARAMS].forEach(k => url.searchParams.delete(k));
  if (type) url.searchParams.set("enquiry", type);
  const d = findDetail(type, detail);
  if (d) url.searchParams.set(d.param, d.key);
  window.history.replaceState(window.history.state, "", url);
}

/** The service behind the current choice. A named standard shows the toolkit that starts from it. */
function chosenService(type: string, detail: string) {
  const std = detail.startsWith("standard:") ? SDK_REQUIREMENTS.find(r => `standard:${r.key}` === detail) : undefined;
  const sdk = std && SDKS.find(d => d.anchor === std.detail);
  return sdk ? serviceByAsk("sdk", `product:${sdk.key}`) : serviceByAsk(type, detail);
}

export function ContactPage() {
  const router = useRouter();
  flushHistory = () => router.history.flush();
  const searchStr = useRouterState({ select: s => s.location.searchStr });
  const key = useRouterState({ select: s => entryKey(s.location.state) });
  const initial = (typeof window !== "undefined" && drafts.get(key)) || NEW_DRAFT;
  const [f, setFState] = useState<Fields>(initial.f);
  const [detail, setDetailState] = useState(initial.detail);
  const [conflict, setConflictState] = useState(initial.conflict);
  const [choosing, setChoosingState] = useState(initial.choosing); // the subject as editable lists, or as one line with Change
  const keyRef = useRef(key);
  const save = (patch: Partial<Draft>) => { const k = keyRef.current; drafts.set(k, { ...(drafts.get(k) ?? NEW_DRAFT), ...patch }); };
  const setF = (u: Fields | ((p: Fields) => Fields)) => setFState(p => { const n = typeof u === "function" ? u(p) : u; save({ f: n }); return n; });
  const setDetail = (v: string, c = false) => { save({ detail: v, conflict: c }); setDetailState(v); setConflictState(c); };
  const setChoosing = (v: boolean) => { save({ choosing: v }); setChoosingState(v); };
  const focusOn = (id: string) => requestAnimationFrame(() => { const el = document.getElementById(id); el?.scrollIntoView({ block: "center" }); el?.focus({ preventScroll: true }); });
  const sendingRef = useRef(false);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<"idle" | "review" | "sending" | "error" | "sent">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const reviewRef = useRef<HTMLHeadingElement>(null);

  // Each history entry has its own draft. With no draft yet, the link's allowlisted topic and
  // detail preselect the form; afterwards the visitor's own choices win.
  useEffect(() => {
    keyRef.current = key;
    const d = drafts.get(key);
    if (d) { setFState(d.f); setDetailState(d.detail); setConflictState(d.conflict); setChoosingState(d.choosing); return; }
    const q = new URLSearchParams(searchStr);
    const t = enquiryFromQuery(q.get("enquiry"));
    const { detail: nd, conflict: nc } = detailFromQuery(t, q);
    const { text, purpose } = takeNote(searchStr);
    const nextF = { ...EMPTY, type: t, message: text, purpose: purpose || null }, open = !t || nc;
    setFState(nextF); setDetailState(nd); setConflictState(nc); setChoosingState(open);
    drafts.set(key, { f: nextF, detail: nd, conflict: nc, choosing: open });
    setErrors({}); setStatus("idle");
    // Normalise aliases and drop unknown or unrelated values without adding an entry.
    // A conflicting pair stays in the address until the visitor chooses.
    if (!nc && (q.has("enquiry") || DETAIL_PARAMS.some(p => q.has(p)))) syncUrl(t, nd);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearError = (k: Key) => { if (errors[k]) setErrors(p => { const n = { ...p }; delete n[k]; return n; }); };

  /** A topic change removes the previous detail, its hint and errors, and leaves personal fields alone. */
  const setType = (t: EnquiryValue | "") => {
    // An untouched purpose belongs to the subject it arrived with. Anything the visitor wrote stays.
    setF(p => ({ ...p, type: t, purpose: p.purpose === BOARD_EVALUATION && t !== "glint" ? null : p.purpose }));
    setDetail("");
    syncUrl(t, "");
    clearError("type"); clearError("detail");
  };
  const changeDetail = (v: string) => { setDetail(v); syncUrl(f.type, v); clearError("detail"); };
  const set = (k: keyof Fields) => (e: { target: { value: string } }) => { setF(p => ({ ...p, [k]: e.target.value })); clearError(k); };

  /** The first press checks the fields: focus goes to the first one that needs work, or to the review. */
  function check(e: FormEvent) {
    e.preventDefault();
    const r = contactSchema.safeParse({ ...f, purpose: f.purpose ?? "" });
    const next: Partial<Record<Key, string>> = {};
    if (!r.success) {
      const fe = r.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      ORDER.forEach(k => { if (fe[k]?.[0]) next[k] = fe[k]![0]; });
    }
    if (conflict) next.detail = "Choose a requirement or a product, or clear the detail.";
    if (!r.success || conflict) {
      setErrors(next);
      if (next.type || next.detail) setChoosing(true);
      const first = ORDER.find(k => next[k]);
      requestAnimationFrame(() => { const el = first && document.getElementById(FIELD_ID[first]); el?.scrollIntoView({ block: "center" }); el?.focus({ preventScroll: true }); });
      return;
    }
    setErrors({}); setStatus("review");
    requestAnimationFrame(() => { reviewRef.current?.scrollIntoView({ block: "center" }); reviewRef.current?.focus({ preventScroll: true }); });
  }
  /** Back to the form with everything still in place. */
  const edit = () => { setStatus("idle"); requestAnimationFrame(() => { const el = document.getElementById("c-message"); el?.scrollIntoView({ block: "center" }); el?.focus({ preventScroll: true }); }); };

  async function send() {
    if (sendingRef.current || PREVIEW) return;
    const r = contactSchema.safeParse({ ...f, purpose: f.purpose ?? "" });
    if (!r.success || conflict) { setStatus("idle"); return; }
    const startKey = keyRef.current;
    sendingRef.current = true;
    setStatus("sending");
    const d = findDetail(r.data.type, detail);
    const topic = labelFor(r.data.type);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Website enquiry: ${topic}${d ? ` / ${d.name}` : ""}`,
          from_name: "Electrotek website",
          botcheck: "",
          enquiry_type: topic,
          ...(d ? { enquiry_context: `${CONTEXT_LABEL[d.param]}: ${d.name}` } : {}),
          ...(r.data.purpose ? { enquiry_purpose: r.data.purpose } : {}),
          name: r.data.name, email: r.data.email, company: r.data.company, phone: r.data.phone || "",
          message: r.data.message,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const j = await res.json().catch(() => ({}));
      const okSent = res.ok && j.success === true;
      // A late answer belongs to the enquiry that sent it, never to another entry.
      if (okSent) drafts.delete(startKey);
      if (keyRef.current === startKey) setStatus(okSent ? "sent" : "error");
    } catch { if (keyRef.current === startKey) setStatus("error"); }
    finally { sendingRef.current = false; }
  }

  const startAnother = () => {
    drafts.delete(keyRef.current);
    setFState(EMPTY); setDetailState(""); setConflictState(false); setChoosingState(true); setErrors({}); setStatus("idle");
    syncUrl("", "");
  };

  const errKeys = ORDER.filter(k => errors[k]);
  const desc = (k: Key, hint?: boolean) => [hint && `c-${k}-hint`, errors[k] && `c-${k}-err`].filter(Boolean).join(" ") || undefined;
  const groups = f.type ? DETAILS[f.type] : undefined;
  const chosen = findDetail(f.type, detail);
  const detailLabel = groups && groups.length > 1 ? "Requirement or product" : groups?.[0]?.label;
  const shown = conflict ? undefined : chosenService(f.type, detail);
  const summary = f.type ? `${labelFor(f.type)}${chosen ? ` / ${chosen.name}` : ""}` : "";

  const reviewing = status === "review" || status === "sending" || status === "error";
  const told: [string, string][] = [["About", summary], ...(f.purpose?.trim() ? [["Purpose", f.purpose.trim()] as [string, string]] : []), ["Your note", f.message], ["Name", f.name], ["Email", f.email], ["Company", f.company], ["Phone", f.phone || "Not given"]];

  return <>
    <section className="contact-band">
      <div className="page-grid contact-grid">
        <div className="contact-head"><h1 className="open-title">Tell us what you need.</h1></div>
        <div className="contact-rail" role="group" aria-label="Contact Electrotek directly">
          <a href={`mailto:${EMAIL}`} className="contact-link"><Mail aria-hidden />{EMAIL}</a>
          <a href={PHONE_HREF} className="contact-link"><Phone aria-hidden /><span><span className="contact-rail-l">Singapore and Penang</span> {PHONE}</span></a>
        </div>
        <div className="contact-panel" id="enquiry">
          {status === "sent" ? (
            <div role="status" tabIndex={-1} ref={el => el?.focus()}>
              <h2 className="text-primary">Thank you. We’ve received your enquiry.</h2>
              <p className="body mt-3 text-muted-foreground">The Electrotek team will reply using the contact details you provided.</p>
              <button type="button" className="contact-submit mt-5" onClick={startAnother}>Start another enquiry</button>
            </div>
          ) : reviewing ? (
            <div className="enq-review">
              <h2 ref={reviewRef} tabIndex={-1} className="text-primary">Check enquiry</h2>
              <dl>{told.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <div aria-live="polite" className="sr-only">{status === "sending" ? "Sending enquiry…" : ""}</div>
              <div role="alert">{status === "error" && <div className="contact-alert mt-4">
                <p className="font-bold">We couldn’t send your enquiry. Your details are still here.</p>
                <p className="mt-1">Try again, or email <a href={`mailto:${EMAIL}`} className="font-bold underline">{EMAIL}</a> or call <a href={PHONE_HREF} className="font-bold underline">{PHONE}</a>.</p>
              </div>}</div>
              {PREVIEW && <div className="contact-preview mt-4"><p className="font-bold done"><i aria-hidden="true" />Your details were checked. Nothing was sent.</p><p className="mt-1">This form is not connected yet. Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> to reach Electrotek.</p></div>}
              <div className="review-do">{!PREVIEW && <button type="button" disabled={status === "sending"} className="contact-submit" onClick={() => void send()}>{status === "sending" ? "Sending enquiry…" : status === "error" ? "Retry" : "Send enquiry"}</button>}
                <button type="button" disabled={status === "sending"} className="et-btn et-btn-outline" onClick={edit}>Edit enquiry</button></div>
              <CopyEnquiry text={told.map(([k, v]) => `${k}: ${v}`).join("\n")} />
            </div>
          ) : <>
            <h2 className="sr-only">Your enquiry</h2>
            <p className="text-sm text-muted-foreground contact-js">Fields marked with an asterisk (*) are required.</p>
            {errKeys.length > 0 && <div role="alert" className="contact-alert mt-4">
              <p className="font-bold">Please check these fields</p>
              <ul className="mt-2">{errKeys.map(k => <li key={k}><a href={`#${FIELD_ID[k]}`} onClick={ev => { ev.preventDefault(); const el = formRef.current?.querySelector<HTMLElement>(`#${FIELD_ID[k]}`); el?.scrollIntoView({ block: "center" }); el?.focus({ preventScroll: true }); }} className="underline">{LABELS[k]}: {errors[k]}</a></li>)}</ul>
            </div>}
            <noscript dangerouslySetInnerHTML={{ __html: `<style>.contact-js{display:none!important}</style><p class="contact-preview mt-4">This form needs JavaScript. Email <a href="mailto:${EMAIL}">${EMAIL}</a> or call <a href="${PHONE_HREF}">${PHONE}</a>.</p>` }} />
            {!choosing && f.type && <div key={shown?.id ?? f.type} className={cn("chosen contact-js", (!shown || NAME_ONLY.includes(shown.id)) && "is-name")}>{shown && !NAME_ONLY.includes(shown.id) && <Art id={shown.id} decorative sizes="125px" />}<p><span>You are asking about</span><strong>{chosen?.name ?? labelFor(f.type)}</strong></p>
              <button id="c-change" type="button" className="et-textbtn" aria-expanded={false} aria-controls="c-subject" onClick={() => { setChoosing(true); focusOn(groups ? "c-sub" : "c-type"); }}>Change<span className="sr-only"> what you are asking about</span></button></div>}
            <form ref={formRef} noValidate onSubmit={check} className="contact-form contact-js mt-6">
              <div id="c-subject" className="contact-span contact-subject" hidden={!choosing}>
                <Field k="type" label="Enquiry type *" err={errors.type}>
                  <select id="c-type" value={f.type} onChange={e => setType(e.target.value as EnquiryValue | "")} aria-invalid={!!errors.type || undefined} aria-describedby={desc("type")} className="contact-select">
                    <option value="">Select an enquiry type</option>
                    {ENQUIRY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </Field>
                {groups && <div className="contact-context">
                  <label htmlFor="c-sub">{detailLabel} (optional)</label>
                  {conflict && <p className="contact-hint">This link named both a requirement and a product. Choose one, or clear it.</p>}
                  <div className="contact-context-row">
                    <select id="c-sub" value={detail} onChange={e => changeDetail(e.target.value)} className="contact-select" aria-invalid={!!errors.detail || undefined} aria-describedby={desc("detail")}>
                      <option value="">{groups.length > 1 ? "Not specified" : "Help me choose"}</option>
                      {groups.length > 1
                        ? groups.map(g => <optgroup key={g.label} label={g.label}>{g.options.map(o => <option key={detailValue(o)} value={detailValue(o)}>{o.name}</option>)}</optgroup>)
                        : groups[0]!.options.map(o => <option key={detailValue(o)} value={detailValue(o)}>{o.name}</option>)}
                    </select>
                    {(detail || conflict) && <button type="button" className="et-textbtn" onClick={() => { changeDetail(""); requestAnimationFrame(() => document.getElementById("c-sub")?.focus()); }}>Clear</button>}
                  </div>
                  {errors.detail && <p id="c-detail-err" className="contact-err">{errors.detail}</p>}
                </div>}
                {f.type && !conflict ? <button type="button" className="et-textbtn" onClick={() => { setChoosing(false); focusOn("c-change"); }}>Done</button>
                  : !f.type && <button type="button" className="et-textbtn" onClick={() => { setType("general"); focusOn("c-message"); }}>Help me choose</button>}
              </div>
              <p className="sr-only contact6-sum" aria-live="polite">{summary && <>Selected: {labelFor(f.type as EnquiryValue)}{chosen ? <> · {chosen.name}</> : null}</>}</p>
              {f.purpose !== null && <div className="contact-span contact-purpose">
                <Field k="purpose" label="Purpose" err={errors.purpose}><input id="c-purpose" type="text" value={f.purpose} maxLength={120} onChange={set("purpose")} aria-invalid={!!errors.purpose || undefined} aria-describedby={desc("purpose")} /></Field>
                <button type="button" className="et-textbtn" onClick={() => { setF(p => ({ ...p, purpose: null })); clearError("purpose"); focusOn("c-message"); }}>Remove</button>
              </div>}
              <div className="contact-span">
                <Field k="message" label="Your message *" err={errors.message} hint={f.type === "glint" && f.purpose !== null ? helpFor("glint") : helpFor(f.type, chosen)}>
                  <textarea id="c-message" value={f.message} onChange={set("message")} aria-invalid={!!errors.message || undefined} aria-describedby={desc("message", true)} />
                </Field>
              </div>
              <Field k="name" label="Full name *" err={errors.name}><input id="c-name" type="text" autoComplete="name" value={f.name} onChange={set("name")} aria-invalid={!!errors.name || undefined} aria-describedby={desc("name")} /></Field>
              <Field k="email" label="Work email *" err={errors.email}><input id="c-email" type="email" autoComplete="email" placeholder="name@company.com" value={f.email} onChange={set("email")} aria-invalid={!!errors.email || undefined} aria-describedby={desc("email")} /></Field>
              <Field k="company" label="Company *" err={errors.company}><input id="c-company" type="text" autoComplete="organization" value={f.company} onChange={set("company")} aria-invalid={!!errors.company || undefined} aria-describedby={desc("company")} /></Field>
              <Field k="phone" label="Phone number (optional)" err={errors.phone} hint="Include your country code" hintBelow><input id="c-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} aria-invalid={!!errors.phone || undefined} aria-describedby={desc("phone", true)} /></Field>
              <div className="contact-span">
                <Disclosure summary="What helps us reply"><ul className="et-checks"><li>The machine or product, and its version if known</li><li>What happens today</li><li>The result you want</li><li>Where it is installed</li></ul></Disclosure>
                <p className="mt-4 text-sm text-muted-foreground">Leave passwords, customer records and confidential production files out of this form.</p>
                <button type="submit" className="contact-submit is-go mt-5">Check enquiry<span aria-hidden="true">→</span></button>
              </div>
            </form>
          </>}
        </div>
        <aside aria-labelledby="direct" className="contact-offices" id="offices">
          <h2 id="direct">Our offices</h2>
          {OFFICES.map(o => <address key={o.id}><strong><MapPin aria-hidden />{o.name}</strong>{o.lines.map(l => <span key={l}>{l}</span>)}</address>)}
        </aside>
      </div>
    </section>
  </>;
}

/** Copies the checked enquiry when asked. Where the browser refuses, the same words appear selected, ready to copy by hand. */
function CopyEnquiry({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const area = useRef<HTMLTextAreaElement>(null);
  const manual = () => { setState("manual"); requestAnimationFrame(() => { area.current?.focus(); area.current?.select(); }); };
  const copy = () => { if (!navigator.clipboard?.writeText) { manual(); return; } navigator.clipboard.writeText(text).then(() => setState("copied"), manual); };
  return <div className="copy-enq"><button type="button" className="et-textbtn" onClick={copy}>Copy this enquiry</button>
    <p role="status">{state === "copied" ? <span className="done"><i aria-hidden="true" />Copied. Paste it into your own email.</span> : state === "manual" ? "Select the text below and copy it." : ""}</p>
    {state === "manual" && <textarea ref={area} readOnly aria-label="Your enquiry as text" value={text} rows={7} onFocus={e => e.currentTarget.select()} />}</div>;
}

function Field({ k, label, err, hint, hintBelow, children }: { k: Key; label: string; err?: string | undefined; hint?: string | undefined; hintBelow?: boolean; children: React.ReactNode }) {
  const h = hint && <p id={`c-${k}-hint`} className="contact-hint">{hint}</p>;
  return <div className="contact-field">
    <label htmlFor={FIELD_ID[k]}>{label}</label>
    {!hintBelow && h}
    {children}
    {hintBelow && h}
    {err && <p id={`c-${k}-err`} className="contact-err">{err}</p>}
  </div>;
}
