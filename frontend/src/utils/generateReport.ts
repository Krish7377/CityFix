// src/utils/generateReport.ts
// Generates a PDF complaint history report using jsPDF

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Complaint } from "@/types";

export function generateComplaintReport(
  complaints: Complaint[],
  filterEmail?: string,
): void {
  const pdf = new jsPDF();

  // Header bar
  pdf.setFillColor(22, 163, 74);
  pdf.rect(0, 0, 210, 28, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("CityFix – Complaint Report", 14, 18);

  // Meta info
  pdf.setTextColor(30, 30, 30);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 14, 38);
  if (filterEmail) pdf.text(`Filter: ${filterEmail}`, 14, 46);

  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === "resolved").length;
  const pending = complaints.filter((c) => c.status === "pending").length;
  const progress = complaints.filter((c) => c.status === "in-progress").length;

  const summaryY = filterEmail ? 54 : 46;
  pdf.text(
    `Total: ${total}   Resolved: ${resolved}   In-Progress: ${progress}   Pending: ${pending}`,
    14,
    summaryY,
  );

  // Table
  const rows = complaints.map((c, i) => [
    i + 1,
    c.userName,
    c.description.length > 45
      ? c.description.slice(0, 45) + "…"
      : c.description,
    c.location,
    c.status.toUpperCase(),
    new Date(c.createdAt).toLocaleDateString("en-IN"),
    c.resolvedAt ? new Date(c.resolvedAt).toLocaleDateString("en-IN") : "—",
  ]);

  autoTable(pdf, {
    startY: summaryY + 8,
    head: [
      [
        "#",
        "Name",
        "Description",
        "Location",
        "Status",
        "Submitted",
        "Resolved",
      ],
    ],
    body: rows,
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [22, 163, 74], textColor: 255 },
    alternateRowStyles: { fillColor: [240, 253, 244] },
  });

  // Footer on every page
  const pages = (
    pdf as unknown as { internal: { getNumberOfPages: () => number } }
  ).internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(160);
    pdf.text(`CityFix – Page ${i} of ${pages}  |  Academic Project`, 14, 290);
  }

  pdf.save(`CityFix_Report_${Date.now()}.pdf`);
}
