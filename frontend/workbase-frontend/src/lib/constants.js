/* Shared domain constants kept in one place so UI + filters stay in sync
   with the backend enums. */

export const LEAD_STAGES = ["New", "Qualified", "Proposal", "Won", "Lost"];

export const PIPELINE_STAGES = ["New", "Qualified", "Proposal", "Won", "Lost"];

export const LEAD_PRIORITIES = ["Low", "Medium", "High"];

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "Cold Outreach",
  "Social",
  "Event",
  "Other",
];

export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High"];

/** Tailwind class tokens for each lead stage (badge + kanban accents). */
export const STAGE_STYLES = {
  New: { dot: "bg-brand-400", badge: "bg-brand-50 text-brand-700", bar: "bg-brand-400" },
  Qualified: {
    dot: "bg-brand-400",
    badge: "bg-brand-100 text-brand-700",
    bar: "bg-brand-400",
  },
  Proposal: {
    dot: "bg-amber-700",
    badge: "bg-amber-50 text-amber-700",
    bar: "bg-amber-700",
  },
  Won: {
    dot: "bg-brand-500",
    badge: "bg-brand-50 text-brand-700",
    bar: "bg-brand-500",
  },
  Lost: { dot: "bg-rose-500", badge: "bg-rose-50 text-rose-700", bar: "bg-rose-500" },
};

export const PRIORITY_STYLES = {
  Low: "bg-brand-50 text-ink-soft",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-rose-50 text-rose-700",
};

export const TASK_STATUS_STYLES = {
  Pending: "bg-brand-50 text-ink-soft",
  "In Progress": "bg-brand-100 text-brand-700",
  Completed: "bg-brand-50 text-brand-700",
};
