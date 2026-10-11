import PDFDocument from "pdfkit";
import { Response } from "express";

export function generateProjectPdf(res: Response) {
  const doc = new PDFDocument({
    margin: 50,
    size: "A4",
    info: {
      Title: "SRM LEXA - CSE ETECH Department Admission & Course Guide",
      Author: "SRMIST Vadapalani Campus",
      Subject: "CSE Emerging Technologies Admission Brochure & Infrastructure",
      Keywords: "SRM, LEXA, CSE, ETECH, Vadapalani, Admissions, AI, ML, Data Science",
    },
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="SRM_CSE_ETECH_Admission_Guide.pdf"'
  );

  doc.pipe(res);

  const PRIMARY_COLOR = "#b91c1c"; // SRM Crimson Red
  const DARK_TEXT = "#0f172a";
  const MUTED_TEXT = "#475569";
  const LIGHT_BG = "#fef2f2";
  const BORDER_COLOR = "#fca5a5";

  // Header Banner
  doc.rect(0, 0, doc.page.width, 110).fill(PRIMARY_COLOR);

  doc
    .fillColor("#ffffff")
    .fontSize(22)
    .font("Helvetica-Bold")
    .text("SRMIST Vadapalani Campus — CSE (ETECH)", 50, 26);

  doc
    .fontSize(12)
    .font("Helvetica")
    .text("Department of Computer Science & Engineering (Emerging Technologies)", 50, 56);

  doc
    .fontSize(9)
    .text(`Admission & Course Guide | Contact: admissions.vdp@srmist.edu.in | +91 78239 41999`, 50, 78);

  doc.y = 130;

  const addSectionHeading = (title: string) => {
    if (doc.y > 680) doc.addPage();
    doc
      .fillColor(PRIMARY_COLOR)
      .fontSize(14)
      .font("Helvetica-Bold")
      .text(title, 50, doc.y);

    doc
      .moveTo(50, doc.y + 4)
      .lineTo(doc.page.width - 50, doc.y + 4)
      .strokeColor(PRIMARY_COLOR)
      .lineWidth(1.5)
      .stroke();

    doc.y += 12;
  };

  addSectionHeading("1. About CSE (Emerging Technologies)");
  doc
    .fillColor(DARK_TEXT)
    .fontSize(10)
    .font("Helvetica")
    .text(
      "The Department of Computer Science and Engineering (Emerging Technologies) at SRM Institute of Science and Technology, Vadapalani Campus, is dedicated to shaping future-ready tech leaders. We offer cutting-edge B.Tech programs specialized in Artificial Intelligence, Machine Learning, Data Science, Cyber Security, Cloud Computing, and IoT.",
      50,
      doc.y,
      { width: doc.page.width - 100, align: "justify", lineGap: 3 }
    );

  doc.y += 15;

  addSectionHeading("2. Key Programs & Specializations");
  const courses = [
    "B.Tech CSE with AI & Machine Learning (AI&ML)",
    "B.Tech CSE with Data Science & Big Data Analytics",
    "B.Tech CSE with Cyber Security & Ethical Hacking",
    "B.Tech CSE with Cloud Computing & DevOps",
    "B.Tech CSE with Internet of Things (IoT) & Robotics",
  ];

  courses.forEach((c) => {
    if (doc.y > 720) doc.addPage();
    doc.fillColor(MUTED_TEXT).fontSize(9.5).font("Helvetica-Bold").text(`• ${c}`, 65, doc.y);
    doc.y += 4;
  });

  doc.y += 10;
  addSectionHeading("3. Department Infrastructure & Labs");
  doc
    .fillColor(DARK_TEXT)
    .fontSize(10)
    .font("Helvetica")
    .text(
      "Our department features state-of-the-art computing laboratories equipped with high-performance GPU workstations for deep learning research, IoT hardware prototyping kits, cloud-integrated development environments, high-speed campus-wide Wi-Fi, and smart air-conditioned seminar halls.",
      50,
      doc.y,
      { width: doc.page.width - 100, align: "justify", lineGap: 3 }
    );

  doc.y += 15;
  addSectionHeading("4. Faculty & Student Excellence");
  doc
    .fillColor(DARK_TEXT)
    .fontSize(10)
    .font("Helvetica")
    .text(
      "• Faculty: Highly qualified PhD holders and industry experts with extensive publications in top-tier journals and patents.\n• Student-Faculty Ratio: Favorable 15:1 ratio ensuring personalized mentorship and project guidance.\n• Student Achievements: National hackathon winners, IEEE/ACM student chapters, competitive coding champions, and 95%+ placement record in top MNCs like Google, Amazon, Microsoft, TCS, and Cognizant.",
      50,
      doc.y,
      { width: doc.page.width - 100, align: "justify", lineGap: 4 }
    );

  doc.y += 15;
  addSectionHeading("5. Admission Desk & Enquiries");
  doc
    .fillColor(DARK_TEXT)
    .fontSize(10)
    .font("Helvetica")
    .text(
      "For admissions, eligibility criteria, SRMJEEE scholarship details, and campus tours, reach out to our admission desk:\n\n• Phone: 044 4396 9956 / 9966\n• Mobile: +91 78239 41999\n• Email: admissions.vdp@srmist.edu.in\n• Website: https://www.srmistvdp.edu.in",
      50,
      doc.y,
      { width: doc.page.width - 100, align: "justify", lineGap: 4 }
    );

  doc.y += 20;
  doc
    .fontSize(8)
    .fillColor(MUTED_TEXT)
    .text("SRM LEXA — AI Admission Assistant | SRMIST Vadapalani Campus", 50, doc.y, { align: "center", width: doc.page.width - 100 });

  doc.end();
}
