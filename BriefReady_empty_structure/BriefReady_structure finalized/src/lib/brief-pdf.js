import { jsPDF } from "jspdf";
import { BRIEF_SECTIONS } from "@/lib/brief";

export function exportPdf(project, brief) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 20;
  const write = (text, size = 11, bold = false, indent = 18) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    for (const line of doc.splitTextToSize(String(text).replace(/₹/g, "Rs "), 174)) {
      if (y > 278) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, indent, y);
      y += size * 0.5;
    }
  };

  write(project.name, 18, true);
  write(`${project.category} · Project brief · ${new Date().toLocaleDateString("en-GB")}`, 10);
  y += 3;
  write("Prepared with BriefReady — Understand Before You Build.", 9);

  for (const [key, title] of BRIEF_SECTIONS) {
    y += 5;
    write(title, 13, true);
    const value = brief?.[key];
    if (Array.isArray(value)) {
      const items = value.filter((x) => String(x).trim());
      (items.length ? items : ["None recorded"]).forEach((item) => write("• " + item));
    } else {
      write(value || "None recorded");
    }
  }

  doc.save(project.name.replace(/[^\w-]+/g, "-") + "-brief.pdf");
}