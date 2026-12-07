import PDFDocument from "pdfkit";
import { Response } from "express";

export function generateDepartmentBrochurePdf(res: Response) {
  const doc = new PDFDocument({
    margin: 46,
    size: "A4",
    info: {
      Title: "SRMIST Vadapalani — Department of CSE (Emerging Technologies) Brochure",
      Author: "SRM Institute of Science and Technology, Vadapalani Campus",
      Subject: "Official Department Brochure: Courses, 5 Labs, Faculty, Clubs, SAP & Admissions",
      Keywords: "SRMIST, Vadapalani, CSE, Emerging Technologies, AI, ML, Data Science, Cyber Security, Brochure",
    },
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="SRM_CSE_ETECH_Department_Brochure.pdf"'
  );

  doc.pipe(res);

  const PRIMARY = "#6b21a8";
  const ACCENT = "#7c3aed";
  const DARK_TEXT = "#1e1b4b";
  const BODY_TEXT = "#334155";
  const MUTED = "#64748b";
  const LIGHT_BG = "#f5f3ff";
  const BORDER = "#ddd6fe";
  const PAGE_W = doc.page.width - 92;

  const ensureSpace = (needed = 90) => {
    if (doc.y + needed > doc.page.height - 52) {
      doc.addPage();
      doc.y = 46;
    }
  };

  const addSectionHeading = (num: string, title: string) => {
    ensureSpace(70);
    doc.y += 6;
    doc
      .fillColor(PRIMARY)
      .fontSize(13)
      .font("Helvetica-Bold")
      .text(`${num}. ${title}`, 46, doc.y);

    doc
      .moveTo(46, doc.y + 3)
      .lineTo(doc.page.width - 46, doc.y + 3)
      .strokeColor(ACCENT)
      .lineWidth(1.4)
      .stroke();

    doc.y += 10;
  };

  const addBullet = (lead: string, detail: string) => {
    ensureSpace(34);
    const startY = doc.y;
    doc
      .fillColor(PRIMARY)
      .fontSize(9.5)
      .font("Helvetica-Bold")
      .text(`• ${lead}: `, 54, startY, { continued: true, width: PAGE_W - 12 });
    doc
      .fillColor(BODY_TEXT)
      .font("Helvetica")
      .text(detail, { width: PAGE_W - 12, lineGap: 2 });
    doc.y += 3;
  };

  // ==================== COVER / TOP BANNER ====================
  doc.rect(0, 0, doc.page.width, 128).fill(PRIMARY);
  doc.rect(0, 124, doc.page.width, 4).fill("#a855f7");

  doc
    .fillColor("#e9d5ff")
    .fontSize(9)
    .font("Helvetica-Bold")
    .text("SRM INSTITUTE OF SCIENCE AND TECHNOLOGY (SRMIST) — VADAPALANI CAMPUS, CHENNAI", 46, 22);

  doc
    .fillColor("#ffffff")
    .fontSize(18.5)
    .font("Helvetica-Bold")
    .text("Department of Computer Science & Engineering", 46, 40)
    .text("(Emerging Technologies)", 46, 62);

  doc
    .fillColor("#f3e8ff")
    .fontSize(9.5)
    .font("Helvetica")
    .text("Official Department Brochure  |  AICTE Approved  |  NAAC Accredited  |  100% Placement Assurance", 46, 88);

  doc
    .fillColor("#ddd6fe")
    .fontSize(8.5)
    .text("Portal: https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies", 46, 105);

  doc.y = 144;

  // ==================== HIGHLIGHTS STRIP ====================
  doc.roundedRect(46, doc.y, PAGE_W, 40, 6).fillAndStroke(LIGHT_BG, BORDER);
  doc
    .fillColor(DARK_TEXT)
    .fontSize(8.5)
    .font("Helvetica-Bold")
    .text(
      "AICTE Approved   |   NAAC Accredited   |   5 High-Tech Computing Labs (Apple iMac M3 & Core i7)   |   HOD: Dr. P. Chithra   |   95%+ Placement Track",
      54,
      doc.y + 14,
      { width: PAGE_W - 16, align: "center" }
    );
  doc.y += 52;

  // ==================== 1. ABOUT, VISION & MISSION ====================
  addSectionHeading("1", "About the Department, Vision & Mission");

  doc
    .fillColor(BODY_TEXT)
    .fontSize(9.5)
    .font("Helvetica")
    .text(
      "The Department of Computer Science and Engineering (Emerging Technologies) at SRMIST Vadapalani Campus, Chennai, stands as a hub of innovation and forward-thinking education. It blends foundational computer science with cutting-edge advancements in Artificial Intelligence, Machine Learning, Big Data Analytics, Cyber Security, Cloud Computing, Blockchain, and IoT.",
      46,
      doc.y,
      { width: PAGE_W, align: "justify", lineGap: 2.5 }
    );
  doc.y += 8;

  addBullet(
    "Our Vision",
    "To build a globally recognized academic ambience in the advanced and emerging domains of Computer Science and Engineering by imparting comprehensive knowledge, providing distinctive learning and research experiences through active collaboration with industries and leading national and international universities, contributing to technology, industry, and society while upholding ethical values."
  );
  addBullet(
    "Mission 1 (Global Excellence)",
    "Advance global excellence by fostering collaborations with industries and top-tier national and international universities to enhance learning, research, and innovation."
  );
  addBullet(
    "Mission 2 (Education & Research)",
    "Deliver comprehensive education and research opportunities that develop professionals with strong core foundations, entrepreneurial skills, and real-world problem-solving ability."
  );
  addBullet(
    "Mission 3 (Ethics & Values)",
    "Cultivate ethical and value-driven professionals in an empowering academic environment that nurtures creativity, critical thinking, and social responsibility."
  );

  // ==================== 2. ACADEMIC PROGRAMS OFFERED ====================
  addSectionHeading("2", "Featured Academic Programs (UG & PG)");

  addBullet("B.Tech - Artificial Intelligence", "4-Year Undergraduate Programme focused on core AI, deep learning, and intelligent systems.");
  addBullet("B.Tech CSE (AI & Machine Learning)", "Undergraduate specialisation in neural networks, NLP, computer vision, and predictive modeling.");
  addBullet("B.Tech CSE (Big Data Analytics)", "Undergraduate specialisation in large-scale data engineering, analytics pipelines, and distributed computing.");
  addBullet("B.Tech CSE (Cloud Computing)", "Undergraduate specialisation in cloud architecture, virtualization, DevOps, and microservices.");
  addBullet("B.Tech CSE (Cyber Security)", "Undergraduate specialisation in network defense, ethical hacking, cryptography, and digital forensics.");
  addBullet("M.Tech CSE (AI & Machine Learning)", "Postgraduate research and industry-oriented Master's degree in advanced AI & ML.");
  addBullet("Admission & Eligibility", "10+2 (PCM) with minimum 50%-60% aggregate via SRMJEEE counseling. Apply at https://www.srmist.edu.in/admission-india/");

  // ==================== 3. FIVE OFFICIAL DEPARTMENT LABORATORIES ====================
  addSectionHeading("3", "5 Official Department Computing Laboratories");

  doc
    .fillColor(BODY_TEXT)
    .fontSize(9.5)
    .font("Helvetica")
    .text(
      "All 5 laboratories feature high-speed internet connectivity and campus-wide Wi-Fi, serving UG/PG coursework, research, and Placement Cell online aptitude drives.",
      46,
      doc.y,
      { width: PAGE_W, lineGap: 2 }
    );
  doc.y += 6;

  const labs = [
    {
      name: "1. James Gosling Lab (C-Block, 1st Floor, A Wing) — 60 + 1 Systems",
      specs: "In-charge: Dr. R. Gayathri (gayathrr11@srmist.edu.in) | Staff: Ms. S. Sanjeevi, Ms. S. Sasikala | HW: HP Pro 12th Gen Intel Core i7-12700 (2.10 GHz), 8 GB RAM, 1 TB HDD | SW: Windows 10, Python 3.13.3, Cisco Packet Tracer, JDK, NetBeans 17, Turbo C++."
    },
    {
      name: "2. Bharat Ratna Dr. A. P. J. Abdul Kalam Lab (C-Block, 1st Floor, B Wing) — 30 Systems",
      specs: "In-charge: Dr. S. Jayalakshmi (jayalaks6@srmist.edu.in) | Staff: Ms. S. Sasikala | HW: HP Pro SFF 280 G9, Intel Core i7 (13th Gen), 16 GB RAM, 512 GB SSD + 1 TB HDD, 2 GB AMD Graphics | OS/SW: Windows 10 Pro & Red Hat Enterprise Linux 7.9, JDK 21, Python 3.13.5, NetBeans."
    },
    {
      name: "3. Padma Vibhushan Shri Ratan Naval Tata Lab [Apple iMac Lab] (C-Block, 1st Floor, B Wing) — 30 Systems",
      specs: "In-charge: Dr. J. Arun Nehru (arunnehj@srmist.edu.in) | Staff: Mr. L. Sivakumar | HW: Apple iMac M3 (24\" 4.5K Retina, M3 8-core CPU / 10-core GPU / 16-core Neural Engine, 16 GB Unified Memory, 512 GB SSD, Touch ID) | SW: macOS Sequoia 15.0.1, Xcode 16.0, Swift 6.0, VS Code, Node.js v22."
    },
    {
      name: "4. John Hop Croft Lab (C-Block, 2nd Floor, D Wing) — 59 Systems",
      specs: "In-charge: Dr. G. Jessy Sujana (jessysug@srmist.edu.in) | Staff: Ms. K. Hemamalini | HW: HP Pro Intel Core i5-14500 (2.60 GHz), 16 GB RAM, 1 TB HDD | SW: Windows 11 Pro, MS Office, ClamAV, Chrome, Firefox."
    },
    {
      name: "5. Tim Berners Lee Lab (C-Block, 2nd Floor, D Wing) — 60 Systems",
      specs: "In-charge: Mr. M. Rajavel (rajavelm@srmist.edu.in) | Staff: Mr. R. Jeeva | HW: HP Pro Intel Core i5-14500 (2.60 GHz), 16 GB RAM, 1 TB HDD | SW: Windows 11 Pro, MS Office, ClamAV, Chrome, Firefox."
    },
  ];

  labs.forEach((lab) => {
    ensureSpace(44);
    doc.fillColor(DARK_TEXT).fontSize(9.5).font("Helvetica-Bold").text(lab.name, 52, doc.y, { width: PAGE_W - 8 });
    doc.fillColor(BODY_TEXT).fontSize(8.8).font("Helvetica").text(lab.specs, 58, doc.y + 1, { width: PAGE_W - 14, lineGap: 1.5 });
    doc.y += 5;
  });

  // ==================== 4. LEADERSHIP & FACULTY DIRECTORY ====================
  addSectionHeading("4", "Department Leadership & Official Faculty Directory");

  addBullet("Head of the Department (HOD)", "Dr. P. Chithra — Professor & Head of Department (CSE - Emerging Technologies)");
  addBullet(
    "Associate Professors",
    "Dr. N. Bharathi Gopalsamy, Dr. C. Mahesh, Dr. B. Dhiyanesh, Dr. M. Ulagammai, Dr. J. Arun Nehru"
  );
  addBullet(
    "Assistant Professors (S.G & Sr.G)",
    "Dr. Neelam Sanjeev Kumar (S.G), Dr. S. Jayalakshmi (S.G), Dr. C. F. Theresa Cenate (S.G), Dr. K. Meenakshi (S.G), Dr. M. Lakshmi (S.G), Dr. Jessy Sujana. G (Sr.G), Dr. R. Gayathri (Sr.G), Dr. R. Dayana (Sr.G), Dr. P. Jayanthi (Sr.G)"
  );
  addBullet(
    "Assistant Professors (O.G & Jr.G)",
    "Mr. M. Rajavel (O.G), Dr. S. Bharathi (O.G), Dr. R. Preetha (O.G), Ms. V. Sowmiya (O.G), Ms. J. Nivitha, Ms. A. Vishnupriya, Ms. R. Praba, Ms. Sapna. S, Ms. S. Dhivya, Ms. S. Poornima, Ms. M. Kavitha, Ms. Lakshmi S V V"
  );
  addBullet(
    "Technical & Lab Support Staff",
    "Programmers: Ms. S. Sanjeevi, Mr. L. Sivakumar  |  Lab Assistants: Ms. B. Boomika, Ms. S. Sasikala, Ms. K. Hemamalini, Mr. R. Jeeva"
  );

  // ==================== 5. STUDENT CLUBS, SAP & ACHIEVEMENTS ====================
  addSectionHeading("5", "Technical Clubs, Global SAP & Achievements");

  addBullet(
    "Exadata Club",
    "Chair: Dr. P. Chithra; Coordinators: Dr. N. Bharathi & Ms. Deepa R. Hosts Exaverse Hackathon, coding challenges, and placement guidance webinars."
  );
  addBullet(
    "NextGen Intelligence Club",
    "Chair: Dr. P. Chithra; Coordinators: Dr. J. Arun Nehru & Dr. K. Meenakshi. Dedicated to AI/ML research paper talks, workshops, and industry sessions."
  );
  addBullet(
    "White Hat Hackers Club (WHHC)",
    "Chair: Dr. P. Chithra; Coordinators: Dr. P. Jayanthi & Dr. Prabha. 300+ active members focused on cybersecurity and ethical hacking (www.whhc.in)."
  );
  addBullet(
    "SRMVDP ACM Student Chapter & ArrowDev Club",
    "Student technical chapters fostering Demo Days, Codathons, and peer research collaboration."
  );
  addBullet(
    "Semester Abroad Programme (SAP)",
    "Students have studied at MIT, Carnegie Mellon University, UC Davis, Illinois State University, Umea University (Sweden), NUS (Singapore), National Taipei University, Lancaster University (UK), Teesside University, Tamkang University, and INTI International University Malaysia."
  );
  addBullet(
    "University Rank Holders & Awards",
    "Rank Holders include Sidharth K R, Nithyashree V S, Sivashankar B, Jeffrey G (2021-2025), Bhavya Jain, Akshitah R, Rithani Priyanka (2020-2024). Winners at HackHorizons, Innoserve Taiwan finalists, and International FIDE Chess champions."
  );

  // ==================== 6. PLACEMENTS, FACILITIES & GOVERNANCE ====================
  addSectionHeading("6", "Placements, Governance & Campus Facilities");

  addBullet("Placements & Career Outcome", "Over 95% placement consistency with highest CTC Rs. 40+ LPA and average Rs. 7.5-9.5 LPA. Top recruiters: Google, Microsoft, Amazon, Adobe, PayPal, Cisco, Barclays, Morgan Stanley, Zoho, TCS, Cognizant, Infosys.");
  addBullet("Governance (BoS & Corporate Advisory Board)", "Academic and industry leaders from SRMIST, Uber India R&D, TCS, CTS, IBM, HCL, L&T Infotech, MIT, Carnegie Mellon, UC Berkeley, Harvard, Stanford, and NUS.");
  addBullet("Workshops & Newsletters", "AICTE-ATAL & AICTE-VAANI workshops on Cyber-Physical Systems and Agentic AI; department newsletter 'Impressions' (Vol. 1-4).");
  addBullet("Campus Facilities", "Separate AC/non-AC boys & girls hostels, central library, auditorium, transport, sports complex, and Vadapalani Metro Station (Green Line, 2-min walk).");

  // ==================== 7. ADMISSION DESK & CONTACT ====================
  addSectionHeading("7", "Official Admission Desk & Campus Location");

  ensureSpace(95);
  doc.roundedRect(46, doc.y, PAGE_W, 82, 6).fillAndStroke(LIGHT_BG, BORDER);
  const boxTop = doc.y + 10;
  doc
    .fillColor(DARK_TEXT)
    .fontSize(9.5)
    .font("Helvetica-Bold")
    .text("SRMIST Vadapalani Campus — Engineering & Technology Admission Desk", 58, boxTop);
  doc
    .fillColor(BODY_TEXT)
    .fontSize(9)
    .font("Helvetica")
    .text("Address: University Building, C-Block, No. 1, 100 Feet Road, Jawaharlal Nehru Salai, Adjacent to SIMS Hospital, Vadapalani, Chennai - 600026", 58, boxTop + 15, { width: PAGE_W - 24 })
    .text("Landline: 044 4396 9956 / 044 4396 9966   |   Mobile & WhatsApp: +91 78239 41999", 58, boxTop + 40)
    .text("Email: admissions.vdp@srmist.edu.in   |   Apply Online: https://www.srmist.edu.in/admission-india/", 58, boxTop + 54);

  doc.y += 96;
  doc
    .fontSize(8)
    .fillColor(MUTED)
    .text(
      "Source: https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies  |  Generated by SRM LEXA",
      46,
      doc.y,
      { align: "center", width: PAGE_W }
    );

  doc.end();
}

export function generateProjectPdf(res: Response) {
  return generateDepartmentBrochurePdf(res);
}
