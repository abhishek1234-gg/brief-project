export const TONE = {
  green: {
    label: "Confirmed",
    badge: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    border: "border-l-emerald-500",
  },
  yellow: {
    label: "Unclear",
    badge: "bg-amber-50 text-amber-800 border border-amber-200",
    border: "border-l-amber-400",
  },
  red: {
    label: "Missing",
    badge: "bg-rose-50 text-rose-800 border border-rose-200",
    border: "border-l-rose-500",
  },
};

export const CATEGORIES = ["Website", "Mobile app", "Web application", "Design / branding", "Marketing", "Other"];

export const BRIEF_SECTIONS = [
  ["overview", "Project overview"],
  ["confirmed_requirements", "Confirmed requirements"],
  ["approved_answers", "User-approved answers"],
  ["features", "Features"],
  ["scope", "Scope"],
  ["technical_requirements", "Technical requirements"],
  ["unanswered_questions", "Unanswered questions"],
];

export const openGaps = (findings = []) =>
  findings.filter((f) => f.status !== "green" && !String(f.answer || "").trim() && !f.skipped).length;

export const confirmedCount = (findings = []) => findings.filter((f) => f.status === "green").length;

export const handledCount = (findings = []) =>
  findings.filter((f) => f.status !== "green" && (String(f.answer || "").trim() || f.skipped)).length;

export const openFindings = (findings = []) => findings.filter((f) => f.status !== "green");

export const SAMPLE_REQUEST =
  "We need a modern website for our bakery in Bandra. Customers should be able to see the menu and order cakes online. We want it soon, before the festive season.";