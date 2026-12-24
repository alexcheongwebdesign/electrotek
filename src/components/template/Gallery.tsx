import { asset } from "@/lib/base";
import type { CSSProperties } from "react";
import { Expand } from "lucide-react";
import { ImageViewer } from "@/components/site/ImageViewer";

type Crop = readonly [number, number, number, number];
export type ShotImage = { key: string; src: string; w: number; h: number; /** width the crop was measured at */ base: number; crop: Crop; mcrop?: Crop; title: string; caption: string; alt: string };

/** Nexus screens and the part of each one that is shown. */
export const SHOTS = {
  yield: { key: "yield", src: asset("/images/06-gallery-live-yield.png"), w: 2110, h: 1150, base: 1920, crop: [0, 268, 1920, 778], mcrop: [0, 300, 1440, 746], title: "Live yield", caption: "Compare yield and inspection counts across workstations.", alt: "Nexus dashboard: daily yield across four machines, 12 to 18 October" },
  stations: { key: "stations", src: asset("/images/07-gallery-workstations.png"), w: 1560, h: 562, base: 1560, crop: [20, 150, 890, 390], title: "Workstations", caption: "Check what each station is running and whether it’s online.", alt: "Workstation table in Nexus showing status, target and product" },
  alerts: { key: "alerts", src: asset("/images/08-gallery-defect-alerts.png"), w: 2088, h: 676, base: 1920, crop: [20, 305, 1015, 315], mcrop: [20, 350, 780, 245], title: "Alerts", caption: "Review alarm rules and recent alerts.", alt: "Alarm rules and recent yield alerts in Nexus" },
  team: { key: "team", src: asset("/images/09-gallery-team-access.png"), w: 1020, h: 755, base: 1020, crop: [20, 100, 990, 630], title: "Team access", caption: "See which roles are assigned and which accounts are active.", alt: "User list with roles and status" },
  reports: { key: "reports", src: asset("/images/10-gallery-ai-reports.png"), w: 1387, h: 946, base: 1387, crop: [0, 0, 1387, 345], mcrop: [0, 0, 1030, 345], title: "Reports", caption: "Create reports and schedule email delivery.", alt: "Reports page in Nexus with report filters and a scheduled report" },
  log: { key: "log", src: asset("/images/11-gallery-traceability.png"), w: 1569, h: 655, base: 1569, crop: [380, 0, 1189, 655], mcrop: [380, 130, 920, 470], title: "Activity log", caption: "Review who did what in Nexus, and when.", alt: "Activity log in Nexus with filters and a list of user actions" },
  // Closer views of the same three screens, for the reading notes on the service pages.
  yieldDays: { key: "yield", src: asset("/images/06-gallery-live-yield.png"), w: 2110, h: 1150, base: 1920, crop: [0, 495, 1920, 546], mcrop: [1040, 640, 880, 400], title: "Daily yield", caption: "Each line is one workstation, over the same seven days.", alt: "Daily yield chart, 12 to 18 October: machine-d starts on 16 October and stays below the other three" },
  alertRule: { key: "alerts", src: asset("/images/08-gallery-defect-alerts.png"), w: 2088, h: 676, base: 1920, crop: [0, 0, 1370, 250], mcrop: [20, 95, 760, 145], title: "Alarm rules", caption: "A rule names its condition and who is told.", alt: "Alarm rule for machine-a: below 85% over 300 runs, critical below 80%, tells Engineers and Admins" },
  alarms: { key: "alerts", src: asset("/images/08-gallery-defect-alerts.png"), w: 2088, h: 676, base: 2088, crop: [0, 0, 2088, 676], mcrop: [30, 340, 960, 300], title: "Alarm rules and recent alarms", caption: "A rule names its condition and who is told. Ended alarms keep their times.", alt: "Alarm rules and recent alarms in Nexus: a low yield rule for machine-a and two alarms that ended when yield recovered" },
  schedule: { key: "reports", src: asset("/images/10-gallery-ai-reports.png"), w: 1387, h: 946, base: 1387, crop: [0, 158, 1060, 206], mcrop: [0, 170, 840, 180], title: "Scheduled reports", caption: "A schedule sets the scope, the people and the next date.", alt: "Scheduled report: Daily Production Report, all machines and products, sent to two people each day at 09:00" },
} satisfies Record<string, ShotImage>;

function vars(w: number, [x, y, cw, ch]: Crop, p: string) {
  return { [`--${p}r`]: cw / ch, [`--${p}w`]: `${w / cw * 100}%`, [`--${p}x`]: `${-x / cw * 100}%`, [`--${p}y`]: `${-y / ch * 100}%` };
}
/** `tight` uses the closer phone crop at every width, for narrow cards. */
export function CropShot({ shot, tight }: { shot: ShotImage; tight?: boolean }) {
  return <span className="gallery-crop" style={{ ...vars(shot.base, tight && shot.mcrop ? shot.mcrop : shot.crop, ""), ...vars(shot.base, shot.mcrop ?? shot.crop, "m") } as CSSProperties}><img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" /></span>;
}
export const viewerImage = (s: ShotImage) => ({ src: s.src, alt: s.alt, width: s.w, height: s.h, title: s.title, description: `Glint AI – Nexus. ${s.caption}` });

/** One screen as a picture button. It opens full size by click, tap or keyboard. */
export function Shot({ shot, tight }: { shot: ShotImage; tight?: boolean }) {
  return <ImageViewer image={viewerImage(shot)} trigger={<button type="button" className="shot">
    <span className="gallery-media"><CropShot shot={shot} tight={!!tight} /></span>
    <span className="shot-tag"><span className="shot-open"><Expand aria-hidden="true" />Enlarge<span className="sr-only"> {shot.title}</span></span></span>
  </button>} />;
}

/** The Visual Inspection operator screen, on the homepage and in the station journey. */
export const PASS = { src: asset("/images/05-glint-inspection-pass-screen.png"), width: 512, height: 404, title: "Glint AI – Visual Inspection operator screen", alt: "Visual Inspection operator screen showing a PASS result beside the inspected board", description: "The result, the inspected board and the counts for the run, on one screen." };
