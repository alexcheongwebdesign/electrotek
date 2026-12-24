import { sitePath } from "@/lib/base";
/** The three technical questions of a service, under its worked example. */
import { useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { foldClick } from "@/lib/fold";
import { serviceCopy } from "@/lib/service-copy";
import { movedQuestion, service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { useScene } from "./kit";

const slug = (id: string) => service(id).path.split("/").at(-1)!;
/** The address of one question, such as #cim300-q2. */
export const askAnchor = (id: string, n: number) => `${slug(id)}-q${n}`;

export function AskItem({ id, n, className }: { id: string; n: number; className?: string }) {
  const [q, a] = serviceCopy(id).asks[n - 1]!, anchor = askAnchor(id, n);
  const box = useRef<HTMLDetailsElement>(null);
  const hash = useRouterState({ select: s => s.location.hash });
  // Open or closed belongs to this visit, like the worked example, so Back from an enquiry finds it as it was.
  const [s, set] = useScene<{ open: boolean }>(`${id}-ask${n}`, { open: false });
  useEffect(() => {
    if ((hash || window.location.hash.slice(1)) !== anchor) return;
    set({ open: true });
    const t = window.setTimeout(() => box.current?.scrollIntoView({ block: "start" }), 160); // after any panel around it has opened
    return () => window.clearTimeout(t);
  }, [hash, anchor, set]);
  return <details ref={box} id={anchor} className={cn("qna", className)} open={s.open} onToggle={e => { if (e.currentTarget.open !== s.open) set({ open: e.currentTarget.open }); }}>
    <summary onClick={foldClick}><span>{q}</span><span className="et-pm" aria-hidden="true" /></summary>
    <div><p>{a}</p></div>
  </details>;
}

/** An overview address that names a question opens it on the service page instead, replacing the entry so Back does not bounce. */
export function useMovedQuestion() {
  const navigate = useNavigate();
  const hash = useRouterState({ select: s => s.location.hash });
  useLayoutEffect(() => {
    const h = hash || window.location.hash.slice(1), to = movedQuestion(sitePath(), h);
    if (to) void navigate({ to, hash: h, replace: true } as never);
  }, [hash, navigate]);
}
/** Where that address lands without script: beside the link to the service page. */
export const OldQuestion = ({ id }: { id: string }) => <span id={askAnchor(id, serviceCopy(id).hub)} className="spot-id" />;

export const QUESTIONS = "technical-questions";
export function AskGroup({ id }: { id: string }) {
  const head = useRef<HTMLHeadingElement>(null);
  const focus = () => head.current?.focus({ preventScroll: true });
  const hash = useRouterState({ select: s => s.location.hash });
  useEffect(() => { if ((hash || window.location.hash.slice(1)) === QUESTIONS) focus(); }, [hash]);
  return <section id={QUESTIONS} className="sd-asks"><div className="page-grid"><div><p className="sd-asks-k">Technical questions</p><h2 ref={head} tabIndex={-1} className="section-title">{serviceCopy(id).heading}</h2></div>
    <div className="qnas">{[1, 2, 3].map(n => <AskItem key={n} id={id} n={n} />)}</div></div></section>;
}
