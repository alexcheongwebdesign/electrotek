import { cn } from "@/lib/utils";

export type WorkflowView = "current" | "proposed" | "missing";

/** Two inputs and the operator's displays. The same two displays stand apart (current) or close into one (proposed).
 *  A missing ID stops the line and clears the old match. Every state has the same size, so nothing below moves. */
export function OperatorView({ view }: { view: WorkflowView }) {
  const missing = view === "missing";
  return <div className={cn("ov", `is-${view}`)}>
    <ul className="ov-in" aria-label="Inputs">
      <li className={cn(missing && "is-held")}><span>Board ID reader</span><strong>{missing ? "No ID read" : "Sends ID"}</strong></li>
      <li><span>Inspection application</span><strong>{missing ? "Result held" : "Sends result"}</strong></li>
    </ul>
    <span className="ov-line" aria-hidden="true"><span>{missing ? "×" : "→"}</span></span>
    <div className="ov-screens" role="group" aria-label={view === "current" ? "Two separate screens" : "One operator view"}>
      <div className="ov-screen"><span>Board ID</span><strong>{missing ? "Not read" : "B-014"}</strong></div>
      <div className="ov-screen"><span>Inspection result</span><strong>{missing ? "No match" : "Review"}</strong></div>
    </div>
  </div>;
}
