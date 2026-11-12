export interface GuideSection {
  h: string;
  p?: string[];
  steps?: string[];
  list?: string[];
  template?: string;
  table?: { headers: string[]; rows: string[][] };
  warning?: string;
}
export interface Guide {
  slug: string; title: string; category: "Before you apply" | "Applying" | "Visa & documents" | "Arriving" | "Living in Italy";
  summary: string; sections: GuideSection[]; links: { label: string; url: string }[];
}

export const guides: Guide[] = [
  {
    slug: "how-to-contact-universities", title: "How to contact Italian universities", category: "Before you apply",
    summary: "Who to email, what to write and how to get a quick reply from admissions offices.",
    sections: [
      { h: "Who to contact", list: ["International admissions / International Office – for application, documents and offer letter questions.", "Programme coordinator (Course Secretary) – for subject-specific requirements.", "Welcome Office / Student Services – for housing, codice fiscale and permit of stay help.", "DSU / Regional scholarship office – for scholarship and accommodation questions."] },
      { h: "Tips", list: ["Find addresses on the 'International students' or 'Admissions' page of the university website.", "Use one clear subject line: 'Admission enquiry – MSc Data Science – Applicant from Bangladesh'.", "Write in English, short paragraphs, attach your CV only if asked.", "Wait 5–7 working days before a polite follow-up. Many offices also offer online helpdesk tickets or Zoom office hours – these are usually faster than email."] },
      { h: "Email template", template: "Subject: Admission enquiry – [Programme name] – A.Y. 2027/28\n\nDear Admissions Office,\n\nMy name is [Full name], a [degree] graduate from [University, Country] with a CGPA of [x.xx/4.00]. I am interested in applying to the [Programme] for the academic year 2027/28.\n\nCould you please confirm:\n1. The application window and deadline for non-EU students living abroad;\n2. Whether my [degree] meets the curricular requirements;\n3. Whether a CIMEA Statement of Comparability is accepted instead of a Declaration of Value.\n\nThank you for your time.\n\nKind regards,\n[Full name]\n[Passport no.] | [Phone / WhatsApp] | [Email]" },
    ],
    links: [{ label: "Universitaly – official portal", url: "https://www.universitaly.it/" }, { label: "Study in Italy (Ministry)", url: "https://studyinitaly.esteri.it/" }],
  },
  {
    slug: "europass-cv", title: "How to build a Europass CV", category: "Before you apply",
    summary: "Create the EU standard CV for free and export it as PDF for university applications.",
    sections: [
      { h: "Step by step", steps: ["Go to europa.eu/europass and create a free Europass account.", "Open 'My Library' → 'Create CV' and choose a template (the classic one is best for admissions).", "Fill in Personal information: full name as in passport, email, phone, nationality. A photo is optional.", "Add Education first (newest at top): degree, university, dates, CGPA, final thesis title.", "Add Work experience, internships and volunteering with 2–3 bullet points each.", "Language skills: use the CEFR self-assessment grid (A1–C2) and mention IELTS / MOI.", "Add digital skills, projects, publications and certificates.", "Download as PDF. Name it 'Surname_Name_CV.pdf'."] },
      { h: "Common mistakes", list: ["More than 2 pages – keep it focused.", "Unprofessional email addresses.", "Grades not matching your transcript.", "Missing dates (month/year) in education and work."] },
    ],
    links: [{ label: "Europass CV builder", url: "https://europass.europa.eu/en/create-europass-cv" }],
  },
  {
    slug: "cover-letter-offer-letter", title: "Standard cover letter / motivation letter for an offer letter", category: "Before you apply",
    summary: "A proven structure for the motivation letter universities ask for in pre-evaluation.",
    sections: [
      { h: "Structure (1 page, 400–600 words)", steps: ["Opening: programme name, academic year, why you are writing.", "Academic background: degree, key courses, CGPA, thesis or projects linked to the programme.", "Why this programme & university: mention 2–3 specific courses, labs or professors.", "Why Italy: quality of education, research, culture, career goals in Europe.", "Career goals: short-term and long-term.", "Closing: thank them and state your availability for an interview."] },
      { h: "Template", template: "Dear Members of the Admission Committee,\n\nI am writing to express my strong interest in the [Programme] at the [University] for the academic year 2027/28. I recently completed my [Degree] at [University] with a CGPA of [x.xx], where I developed a solid foundation in [subjects].\n\nDuring my studies, I [project / thesis / internship] which taught me [skill]. This experience motivated me to deepen my knowledge in [field].\n\nYour programme particularly attracts me because of [course 1], [course 2] and the opportunity to [lab / internship / exchange]. Studying in Italy will also allow me to experience a rich academic tradition and an international environment.\n\nAfter graduation, I aim to [career goal]. I am confident that the [Programme] will give me the knowledge and network to reach this goal.\n\nThank you for considering my application. I would be glad to attend an interview at your convenience.\n\nSincerely,\n[Full name]" },
    ],
    links: [{ label: "Universitaly", url: "https://www.universitaly.it/" }],
  },
  {
    slug: "offer-letter", title: "How to get a university offer (admission) letter", category: "Applying",
    summary: "From pre-evaluation to acceptance letter: the full process used by most Italian public universities.",
    sections: [
      { h: "Steps", steps: ["Shortlist programmes taught in English (see our Universities and Subjects pages).", "Check the call (bando) on the university portal: windows, fee, required documents and CGPA.", "Prepare documents: passport, transcripts, degree certificate, CV (Europass), motivation letter, English certificate / MOI, recommendation letters if required.", "Create an account on the university application portal and submit the pre-evaluation with the application fee.", "Attend an interview if invited (often online).", "Receive the admission / conditional acceptance letter by email or in your portal account.", "Pre-enrol on Universitaly selecting the same programme – the university validates it.", "Use the validated Universitaly summary + offer letter for your visa appointment."] },
      { h: "Multiple calls", p: ["Most universities run 2–3 (sometimes up to 6) calls. Apply in the first call when possible: places for non-EU students are limited and visa appointments fill fast. Check the live Deadlines page for open calls."] },
    ],
    links: [{ label: "Universitaly pre-enrolment", url: "https://www.universitaly.it/" }],
  },
  {
    slug: "apply-through-portal", title: "How to apply for a Bachelor's or Master's through the university portal", category: "Applying",
    summary: "Account, form, uploads, fee and submission – how online application portals (DreamApply, Apply@Unipd, Unito, etc.) work.",
    sections: [
      { h: "Before you start", list: ["Pick 3–6 programmes and open each one's call (bando) – it states the windows (1st/2nd/3rd call), fee, documents and minimum requirements.", "Check your status: 'non-EU citizen living abroad' (needs a visa) – choose this category in every portal.", "Scan every document as a clear colour PDF, one file per document, named like 'Surname_Transcript.pdf'.", "Use a personal email you check daily – all results and interview invites come there."] },
      { h: "Step by step", steps: ["Open the university's international application portal (link on each university page) and create an account with your name exactly as in your passport.", "Verify your email and log in.", "Choose the programme and intake (A.Y. 2027/28). Some portals let you add several programmes in one application, ranked by priority.", "Fill in personal data, contact details and passport number.", "Enter your education: SSC/HSC for Bachelor's, Bachelor's degree for Master's – institution, dates, grading scale, CGPA and (for Master's) the list of courses/credits if asked.", "Enter English proficiency: test name, date and scores, or select 'Medium of Instruction' if the university accepts it.", "Upload the required documents (see the checklist guide).", "Pay the application fee if any (often €0–€100, by card or PagoPA) and upload the receipt if asked.", "Review everything, then press Submit before the deadline (Italian time, CET/CEST). A saved draft is NOT an application.", "Watch your email and portal for: request of extra documents, an online interview, or the result (admitted / conditionally admitted / not admitted).", "If admitted: accept the offer in the portal, then pre-enrol on Universitaly for the visa."] },
      { h: "Tips", list: ["Apply in the first call when you can – non-EU places are limited and visa appointments fill quickly.", "If your final degree isn't finished yet, most portals let you apply with your latest transcript and a 'expected graduation' letter.", "Keep a screenshot/PDF of the submitted application.", "Never pay an agent to 'guarantee' admission – only the university decides."] },
    ],
    links: [{ label: "Universitaly", url: "https://www.universitaly.it/" }, { label: "Study in Italy (Ministry)", url: "https://studyinitaly.esteri.it/" }],
  },
  {
    slug: "application-requirements-documents", title: "Requirements & document checklist for Bachelor's and Master's", category: "Applying",
    summary: "What universities usually ask for – academic, English and documents – with a printable checklist.",
    sections: [
      { h: "Bachelor's – usual requirements", list: ["12 years of schooling (SSC + HSC or equivalent A-levels).", "Minimum grades if the call sets one (check the programme).", "English: IELTS (often 5.5–6.0), TOEFL, Duolingo if accepted, or MOI where allowed.", "Entrance test for many programmes: SAT, TOLC/English TOLC, IMAT (medicine) or the university's own test."] },
      { h: "Master's – usual requirements", list: ["A 3 or 4-year Bachelor's degree in a related field (some programmes ask for a minimum number of credits in specific subjects).", "CGPA – some programmes publish a minimum, others rank you on your full profile.", "English: IELTS (often 6.0–6.5, sometimes 'no band less than' 5.5/6.0), TOEFL, or MOI where accepted.", "Sometimes GRE/GMAT, a portfolio or an interview."] },
      { h: "Document checklist", list: ["☐ Valid passport (bio page)", "☐ SSC & HSC certificates and mark sheets", "☐ Bachelor's degree certificate & full transcript (for Master's)", "☐ Provisional certificate / expected-graduation letter if not finished", "☐ Course descriptions / syllabus (some Master's programmes)", "☐ English certificate (IELTS/TOEFL) or Medium of Instruction letter", "☐ Europass CV", "☐ Motivation letter / statement of purpose", "☐ 1–2 recommendation letters (if required)", "☐ Entrance test score (SAT/TOLC/GRE) if required", "☐ Passport-size photo", "☐ Application fee receipt (if any)", "☐ Later for enrolment & visa: CIMEA Statement of Comparability + Verification (or Declaration of Value), Universitaly summary, offer letter"] },
      { h: "Translations & attestation", p: ["Documents not in English or Italian need certified translations. Some universities and the embassy also want attested copies – in Bangladesh this usually means Education Board / university and Ministry of Foreign Affairs attestation. Always follow the specific call and the embassy's current list."] },
    ],
    links: [{ label: "Universitaly", url: "https://www.universitaly.it/" }, { label: "CIMEA", url: "https://www.cimea.it/EN/" }, { label: "Visa – Visto per l'Italia", url: "https://vistoperitalia.esteri.it/" }],
  },
  {
    slug: "what-is-cimea", title: "What is CIMEA and why you need it", category: "Applying",
    summary: "CIMEA is Italy's official centre for recognition of foreign qualifications.",
    sections: [
      { h: "About", p: ["CIMEA (Centro di Informazione sulla Mobilità e le Equivalenze Accademiche) is the Italian ENIC-NARIC centre. Many universities accept a CIMEA 'Statement of Comparability' and 'Statement of Verification' instead of the Declaration of Value (DOV) from the Italian embassy.", "It confirms that your foreign degree is comparable to an Italian degree and that the documents are authentic."] },
      { h: "Which statement?", list: ["Statement of Comparability – compares your degree to the Italian system (needed for enrolment).", "Statement of Verification – verifies authenticity of your degree.", "Many universities have an agreement and pay or simplify the process through the 'CIMEA Diplome' platform – check your university's instructions first."] },
    ],
    links: [{ label: "CIMEA official site", url: "https://www.cimea.it/EN/" }, { label: "Diplome platform", url: "https://www.cimea-diplome.it/" }],
  },
  {
    slug: "apply-cimea", title: "How to apply for CIMEA (step by step)", category: "Applying",
    summary: "Create a Diplome account, upload documents and order the comparability & verification statements.",
    sections: [
      { h: "Steps", steps: ["Register on cimea-diplome.it and verify your email.", "Fill in your personal data exactly as in your passport.", "Add your qualification: SSC/HSC for bachelor, Bachelor's degree for master.", "Upload clear colour scans: degree certificate, transcripts, passport. Add English translations if originals are not in English.", "If your university has a CIMEA agreement, select it and enter the code given by the university (often reduced or free).", "Choose services: Statement of Comparability + Statement of Verification.", "Pay online by card (fees depend on service and urgency – check the current price list).", "Track the request; the statements arrive in your Diplome wallet as PDFs with QR verification.", "Upload them to your university portal / Universitaly and bring them to the visa appointment."] },
      { h: "Timing", p: ["Standard processing can take several weeks. Apply as soon as you have your final documents – do not wait for the offer letter."] },
    ],
    links: [{ label: "CIMEA Diplome", url: "https://www.cimea-diplome.it/" }, { label: "CIMEA services & fees", url: "https://www.cimea.it/EN/" }],
  },
  {
    slug: "cover-letter-visa", title: "Cover letter for the Italian study visa", category: "Visa & documents",
    summary: "A clear cover letter for your National (D) study visa application at the embassy / VFS.",
    sections: [
      { h: "What to include", list: ["Purpose: enrolment in [programme] at [university] for A.Y. 2027/28.", "Academic background and why the programme fits.", "Financial means: sponsor, bank statement amount (minimum set yearly by the Ministry), scholarship (DSU) if any.", "Accommodation in Italy (booking / university residence / declaration).", "Health insurance and return intention after studies.", "List of attached documents."] },
      { h: "Template", template: "To\nThe Visa Officer\nEmbassy of Italy, [City]\n\nSubject: Application for National (D) Study Visa – [Full name], Passport no. [xxxx]\n\nDear Sir/Madam,\n\nI respectfully submit my application for a long-stay study visa to enrol in the [Programme] at the [University], [City], for the academic year 2027/28, as confirmed by my admission letter and Universitaly pre-enrolment summary (attached).\n\nI completed my [Degree] at [University] with a CGPA of [x.xx]. The programme directly builds on my background in [field] and will help me pursue a career as [goal] in my home country.\n\nMy studies will be financed by [sponsor/relation], whose bank statement and sponsorship letter are attached, showing sufficient funds for tuition and living costs. I have arranged accommodation at [address/residence] and hold valid health insurance.\n\nAttached documents:\n1. Visa application form  2. Passport  3. Admission letter  4. Universitaly summary  5. CIMEA / DOV  6. Financial documents  7. Accommodation proof  8. Insurance  9. Flight reservation\n\nI kindly request you to consider my application favourably.\n\nYours faithfully,\n[Full name]\n[Date]" },
    ],
    links: [{ label: "Visa for Italy (Ministry of Foreign Affairs)", url: "https://vistoperitalia.esteri.it/" }, { label: "Study in Italy", url: "https://studyinitaly.esteri.it/" }],
  },
  {
    slug: "dummy-air-ticket", title: "How to get a flight reservation (dummy ticket) for the visa", category: "Visa & documents",
    summary: "A legitimate, verifiable flight reservation for your visa file — without buying the full ticket.",
    sections: [
      { h: "What it is", p: ["Embassies usually ask for a flight itinerary, not a paid ticket. A 'dummy ticket' is a real, temporary reservation (with a PNR / booking code) in the airline's system, which you can show at the visa appointment and buy properly after the visa is issued.", "Never use an edited or fake PDF. Embassies verify the PNR on the airline website — a fake ticket can lead to visa refusal and a ban."] },
      { h: "Legitimate ways to get one", list: [
        "Airline 'hold' / 'pay later' option: many airlines (e.g. Emirates, Qatar Airways, Turkish Airlines, Etihad) let you hold a fare for 24–72 hours or longer for a small fee.",
        "Your travel agency: ask for a 'visa itinerary / booking for visa purpose' with a valid PNR (common and cheap in Bangladesh, India, Pakistan, Nepal).",
        "Refundable / flexible ticket: buy a fully refundable fare and cancel if the visa is delayed (check the cancellation fee).",
        "Online reservation services that issue a real PNR for a fee — check reviews and confirm the booking on the airline's 'Manage booking' page before using it.",
      ] },
      { h: "Step by step", steps: [
        "Choose a date about 1–2 weeks before your course start date (after the expected visa decision).",
        "Book a one-way flight from your city to the Italian airport closest to your university (see the airport guide).",
        "Make sure the reservation shows your full name exactly as in the passport, flight numbers, dates and the PNR / booking reference.",
        "Check that the PNR opens on the airline website ('Manage booking').",
        "Print it and add it to your visa file together with the visa cover letter.",
        "Check how long the reservation stays valid — it should still be active on your appointment day.",
      ] },
    ],
    links: [{ label: "Visa for Italy – required documents", url: "https://vistoperitalia.esteri.it/" }],
  },
  {
    slug: "student-visa", title: "Italian student visa (Type D) checklist & Embassy requirements", category: "Visa & documents",
    summary: "Official Embassy & VFS Dhaka document checklist, mandatory IELTS 6.0 rule, Type D application forms, and submission guidelines.",
    sections: [
      {
        h: "Mandatory Embassy Requirement: IELTS 6.0 Minimum",
        warning: "IELTS 6.0 is Mandatory for the Embassy of Italy in Dhaka! Even if an Italian public university accepted an English Medium of Instruction (MOI) certificate or granted an interview waiver during academic pre-evaluation, the Embassy of Italy in Dhaka and VFS Global strictly enforce an official IELTS Academic score of at least 6.0 overall (or certified TOEFL iBT equivalent) for the National Type D Study Visa. Applying for a visa relying solely on an MOI without meeting this threshold is one of the leading causes of visa refusals or administrative holds in Bangladesh.",
        list: [
          "Mandatory IELTS 6.0: The Embassy of Italy in Dhaka and VFS Global strictly enforce an official IELTS Academic score of at least 6.0 overall (or certified TOEFL iBT equivalent).",
          "Visa refusal risk: Submitting an application relying solely on an MOI without meeting this threshold is one of the leading causes of visa refusals or administrative holds in Bangladesh.",
          "Validity: Ensure your IELTS test report form (TRF) is valid throughout your visa submission and processing window."
        ]
      },
      {
        h: "Essential Submission Rules (Embassy & VFS Center)",
        list: [
          "A4 Photocopy Set: Applicants must bring a complete matching set of photocopies of all documents on standard A4 size paper to reduce queue and submission time at the VFS center.",
          "Passport Validity: The applicant's passport must be valid for at least 6 months from the date of submission at the VFS center, with at least two blank pages.",
          "Application Form: Must be printed on A4 paper, filled out legibly in Latin block letters, and signed identically to the passport.",
          "Recent Photographs: Two identical passport-size colour photographs (35x40mm or 35x45mm) on a clean white background, taken within the last 6 months."
        ]
      },
      {
        h: "Official Embassy & VFS Checklist Downloads (PDF)",
        list: [
          "Checklist for Study (University Pre-Enrolment): Mandatory checklist for Bachelor's, Master's and single cycle degree applicants.",
          "Checklist for Study (Internship / Tirocinio): For vocational or curriculum clinical internships.",
          "Checklist for Study (Single Courses, Student Exchange & Post-Graduation): For exchange programs, Erasmus, and post-grad courses.",
          "Checklist for Study (Vocational Training): For accredited Italian technical and vocational institutions.",
          "Long Term (Type D, >90 Days) Visa Application Form: The official statutory visa application form to be printed on A4 paper."
        ]
      },
      { h: "Document Dossier for Type D Study Visa", list: [
        "1. Valid passport (valid for at least 6 months + A4 photocopies of bio pages and previous visas).",
        "2. Long Term (Type D, >90 Days) Visa Application Form (printed on A4 paper and signed).",
        "3. Validated Universitaly pre-enrolment summary (Riepilogo) validated for the Embassy of Italy in Dhaka.",
        "4. University admission / offer letter from an Italian public university.",
        "5. Mandatory English proficiency: Official IELTS TRF (minimum 6.0 overall) or TOEFL iBT.",
        "6. Legalized academic qualification: Declaration of Value (DOV) from the Italian Embassy OR CIMEA Statement of Comparability + Statement of Verification.",
        "7. Personal and family financial solvency: 6-month active bank statements showing living support (at least €6,000–€8,500/year), sponsor affidavit of support, proof of family income/business, tax clearance (TIN/ITR), and Family Registration Certificate (FRC).",
        "8. Accommodation proof in Italy: Confirmed university residence contract, private tenancy agreement, or registered Host Declaration (Dichiarazione di Ospitalità).",
        "9. Valid travel health insurance: Minimum €30,000 Schengen medical coverage covering emergency hospitalization and repatriation for the initial stay.",
        "10. Flight itinerary / reservation: Verifiable booking with active PNR matching course start dates."
      ] },
      { h: "Process at VFS Global Dhaka", steps: [
        "Validate your pre-enrolment on the Universitaly portal and receive the embassy summary.",
        "Obtain your CIMEA comparability statements or Declaration of Value (DOV).",
        "Ensure your IELTS score meets the mandatory 6.0 threshold.",
        "Download and print the official Checklist and Long Term D-Type Form on A4 paper.",
        "Book an appointment on the VFS Global Italy Dhaka portal under National Study Visa.",
        "Organize original certificates plus a complete matching A4 photocopy set.",
        "Attend the appointment, submit biometric data (fingerprints & digital photo), and pay consular and service fees.",
        "Track passport processing status via the VFS reference number until ready for collection."
      ] },
    ],
    links: [
      { label: "Checklist for Study (University Pre-Enrolment) (PDF)", url: "https://assets.ctfassets.net/xxg4p8gt3sg6/6EJ2OKgv0gUVkTPBrrFKH2/6846d8e569a0b1420c2047af1bc2244e/Study_-_University_pre-enrolment.pdf" },
      { label: "Long Term (Type D, >90 Days) Visa Application Form (PDF)", url: "https://assets.ctfassets.net/xxg4p8gt3sg6/5AanIIEbAj8M0u9U5q5gc4/a7fb40356daf586dadb5fc5abbdb3e5b/visa-d-long-term.pdf" },
      { label: "Checklist for Study (Internship / Tirocinio) (PDF)", url: "https://assets.ctfassets.net/xxg4p8gt3sg6/6JrqGCgUEzKs8lEw33B0Lh/45c90ef3e9165026e9efbb0022d5e365/study_-_internship.pdf" },
      { label: "Checklist for Study (Single Courses, Student Exchange & Post-Graduation) (PDF)", url: "https://assets.ctfassets.net/xxg4p8gt3sg6/6gjHrbFijnoGZmkDvsvG5V/71496088024153f68a784e8823851367/Study_-_single_course.pdf" },
      { label: "Checklist for Study (Vocational Training) (PDF)", url: "https://assets.ctfassets.net/xxg4p8gt3sg6/7yZgg15nOHGTIXXxiTHTzz/d178a321bcf5431d123a6f9da1d6dac3/Study_-_vocational_training.pdf" },
      { label: "Declaration of Value (DOV) vs CIMEA: Full Guide & Application Process", url: "/guides/declaration-of-value-dov" },
      { label: "Official Italian Visa Portal (Visto per l'Italia)", url: "https://vistoperitalia.esteri.it/" }
    ],
  },
  {
    slug: "declaration-of-value-dov", title: "Declaration of Value (DOV) vs CIMEA: Full Guide & Application Process", category: "Visa & documents",
    summary: "What is DOV (Dichiarazione di Valore), why it is required, DOV vs CIMEA differences, and the step-by-step attestation process for Bangladeshi and South Asian students.",
    sections: [
      { h: "What is DOV (Dichiarazione di Valore)?", p: [
        "A Declaration of Value (Dichiarazione di Valore in loco - DOV) is an official legal and evaluative document issued exclusively by the competent diplomatic mission (Embassy or Consulate of Italy) in the country where your qualification was awarded (e.g., the Embassy of Italy in Dhaka).",
        "It certifies the legal validity and accreditation of the awarding educational institution, the cumulative duration of prior schooling (e.g., 12 years of primary and secondary education for SSC + HSC; 4-year bachelor's degree), and the equivalent academic level within the Italian National Qualifications Framework (Laurea Triennale, Laurea Magistrale).",
        "A DOV is an evaluative document of legal standing; it confirms academic eligibility for university enrolment in Italy."
      ] },
      { h: "Why is DOV Needed?", list: [
        "Italian University Matriculation: Under Italian educational law, foreign degrees must be legally recognized before a student can be formally matriculated (officially enrolled) at an Italian public university.",
        "Proof of 12 Years of Schooling: For Bachelor's admission, Italian universities mandate a minimum of 12 years of cumulative primary and secondary education (SSC + HSC). The DOV explicitly certifies that this 12-year requirement has been completed.",
        "Verification for Master's: For Master's (Laurea Magistrale), the DOV verifies that your foreign Bachelor's degree corresponds to at least a 3-year first-cycle Italian university degree.",
        "Consular Study Visa Processing: It serves as evidence of academic legitimacy for the Italian Embassy when issuing the National Type D study visa."
      ] },
      {
        h: "DOV vs CIMEA Comparison",
        table: {
          headers: ["Feature", "Declaration of Value (DOV)", "CIMEA Diplome"],
          rows: [
            ["Issuing Authority", "Embassy of Italy in Dhaka (Consular Section)", "CIMEA (Italian ENIC-NARIC Centre)"],
            ["Format", "Physical paper with consular stamps & seals", "100% digital PDF with cryptographic blockchain QR code"],
            ["Required Attestations", "Board + Ministry of Education + MOFA + Italian translation", "Clear colour scans of original certificates uploaded online"],
            ["Processing Time", "4–12+ weeks (subject to VFS legalisation slots)", "15–30 working days (or 7 days express)"],
            ["Consular Fees", "€0 (Free) for study purposes (only local attestation/translation costs)", "~€150–€300 (depending on university discount code)"],
            ["Acceptance", "Accepted by the Embassy and all public universities", "Accepted by the Embassy in Dhaka and all 47 public universities"],
          ]
        },
        list: [
          "Acceptance: The Embassy of Italy in Dhaka accepts BOTH DOV and CIMEA for study visa applications.",
          "Recommendation: Almost all 47 Italian public universities accept CIMEA; if time before pre-enrolment cutoffs is short, CIMEA is strongly recommended."
        ]
      },
      {
        h: "Step-by-Step DOV Application Process (for Bangladesh)",
        steps: [
          "Step 1 – Academic Document Collection: Gather original certificates and semester-wise transcripts (SSC & HSC for Bachelor's applicants; Bachelor's degree certificate & official transcripts for Master's applicants).",
          "Step 2 – Board & Ministry of Education Attestation: For SSC & HSC: Attest at the issuing Education Board (BISE), then submit to the Ministry of Education (Shikkha Bhaban, Dhaka). For Bachelor's: Attest with your University Registrar, the University Grants Commission (UGC), and the Ministry of Education.",
          "Step 3 – Ministry of Foreign Affairs (MOFA) Legalization: Submit all original certificates, transcripts, and photocopies to the Consular Section of the Ministry of Foreign Affairs (MOFA, Segunbagicha, Dhaka) for official apostille/legalization stamps.",
          "Step 4 – Sworn Italian Translation: Translate all MOFA-legalized documents into Italian through an Embassy-authorized certified translation agency.",
          "Step 5 – Book Legalization Appointment at VFS Global: Schedule an appointment on the VFS Global Italy Dhaka portal under the 'Legalization / Declaration of Value' category.",
          "Step 6 – Submission at VFS Center: Submit the original MOFA-attested documents, Italian translations, passport copy (valid for at least 6 months), university offer letter or Universitaly summary, and one matching set of A4 photocopies.",
          "Step 7 – Collection: Receive the sealed, consular-legalized Declaration of Value from VFS once verified by the Embassy."
        ]
      },
      { h: "Important DOV Rules & Common Mistakes", list: [
        "Strict Name Matching: Ensure your name, parents' names, and date of birth match character-for-character across your passport, National ID (NID), and educational certificates. Any discrepancy requires an official affidavit or certificate correction prior to submission.",
        "Passport 6-Month Rule: Your passport must be valid for at least 6 months from the date of submission at VFS.",
        "A4 Photocopies: Always bring one full photocopy set on clean A4 paper to prevent delays at the submission counter.",
        "IELTS 6.0 Still Mandatory: Holding a DOV does NOT exempt you from the Italian Embassy in Dhaka's mandatory IELTS 6.0 minimum requirement for the study visa."
      ] }
    ],
    links: [
      { label: "VFS Global Italy Dhaka (Legalization & DOV)", url: "https://visa.vfsglobal.com/bgd/en/ita" },
      { label: "Embassy of Italy in Dhaka", url: "https://ambdhaka.esteri.it/" },
      { label: "CIMEA Diplome Portal (Fast Digital Alternative)", url: "https://www.cimea-diplome.it/" },
      { label: "Universitaly Pre-Enrolment", url: "https://www.universitaly.it/" }
    ]
  },
  {
    slug: "codice-fiscale", title: "How to get your Codice Fiscale", category: "Arriving",
    summary: "Italy's tax code – needed for university enrolment, rent contracts, SIM card, bank and health service.",
    sections: [
      { h: "Ways to get it", list: ["Before arrival: at the Italian embassy/consulate in your country (some offer it with the visa).", "Through the university: many universities generate it during enrolment or via the Welcome Office.", "In Italy: at any Agenzia delle Entrate office – bring passport with visa and the AA4/8 form. It is free and usually issued the same day."] },
      { h: "Steps at Agenzia delle Entrate", steps: ["Book an appointment online (or go early in the morning).", "Fill in form AA4/8 with your passport data and Italian address.", "Show passport + visa.", "Receive the certificate with your codice fiscale. The plastic card (tessera sanitaria) arrives later by post."] },
    ],
    links: [{ label: "Agenzia delle Entrate – codice fiscale", url: "https://www.agenziaentrate.gov.it/portale/web/english" }],
  },
  {
    slug: "permesso-di-soggiorno", title: "How to apply for the Permit of Stay (TRC / Permesso di Soggiorno)", category: "Arriving",
    summary: "Within 8 working days of arrival you must request your residence permit for study.",
    sections: [
      { h: "Steps", steps: ["Collect the yellow 'kit' at a post office with a 'Sportello Amico' (many universities give it at the Welcome desk).", "Fill in Form 1 (Modulo 1) – your university helpdesk often helps.", "Attach copies: all passport pages, visa, admission letter / enrolment, insurance, financial proof, codice fiscale.", "Buy a €16 revenue stamp (marca da bollo) at a tobacco shop.", "Submit the unsealed envelope at the post office; pay the permit fee + postal fee (check current amounts).", "Keep the receipt (ricevuta) – it is your temporary permit.", "Go to the Questura appointment (date on the receipt / SMS) for fingerprints.", "Collect the electronic card (PSE) when notified – track it on the Polizia di Stato portal."] },
      { h: "Tips", list: ["Some cities (e.g. Milan, Bologna, Padua) have a university-Questura fast track – check your Welcome Office.", "Renew the permit before it expires, showing exam credits passed."] },
    ],
    links: [{ label: "Polizia di Stato – permit status", url: "https://questure.poliziadistato.it/stranieri" }, { label: "Portale Immigrazione", url: "https://www.portaleimmigrazione.it/" }],
  },
  {
    slug: "airport-to-city", title: "How to reach your city from the airport", category: "Arriving",
    summary: "Main airports, trains and buses for the most popular student cities.",
    sections: [
      { h: "Milan (Malpensa MXP / Linate LIN / Bergamo BGY)", list: ["MXP: Malpensa Express train to Cadorna / Centrale (~40–50 min).", "LIN: Metro M4 to the city centre (~15 min).", "BGY: ATB Airport Bus to Bergamo station, or buses to Milano Centrale (~1 h)."] },
      { h: "Rome (Fiumicino FCO / Ciampino CIA)", list: ["FCO: Leonardo Express to Roma Termini (32 min) or regional FL1 trains.", "CIA: buses to Termini or bus + train via Ciampino station."] },
      { h: "Bologna, Padua, Venice, Florence, Pisa", list: ["Bologna BLQ: Marconi Express monorail to Bologna Centrale (7 min).", "Venice VCE: ATVO/ACTV bus to Mestre / Piazzale Roma; for Padua take bus to Mestre then train.", "Florence FLR: T2 tram to Santa Maria Novella.", "Pisa PSA: PisaMover to Pisa Centrale (5 min)."] },
      { h: "Turin, Naples, South & Islands", list: ["Turin TRN: train or bus to Porta Susa / Porta Nuova.", "Naples NAP: Alibus to Napoli Centrale / port.", "Catania CTA, Palermo PMO: Alibus / Trinacria Express train.", "Smaller cities (Camerino, Macerata, Cassino, Sassari…): fly to the nearest hub then train or regional bus."] },
      { h: "General tips", list: ["Validate (stamp) regional tickets before boarding if they are paper.", "Download Trenitalia, Italo and Moovit apps.", "Arrive in daylight if possible and keep cash + a power bank."] },
    ],
    links: [{ label: "Trenitalia", url: "https://www.trenitalia.com/en.html" }, { label: "Italo", url: "https://www.italotreno.com/en" }],
  },
  {
    slug: "train-pass", title: "How to buy train & transport passes", category: "Arriving",
    summary: "Monthly city passes, regional student subscriptions and discount cards.",
    sections: [
      { h: "Trenitalia options", list: ["Regional monthly/annual subscriptions (abbonamento) – buy in the Trenitalia app or ticket machines; you need ID and sometimes a photo card.", "CartaFRECCIA Young / Trenitalia 'Young' offers for under-30 on high-speed trains.", "Italo 'Young' discounts for under-30."] },
      { h: "Local transport", list: ["Milan ATM: under-27 annual pass at reduced price.", "Rome ATAC: student annual pass (Metrebus).", "Bologna TPER, Turin GTT, Padua Busitalia: student passes via apps or offices.", "Many regions (Lombardy, Emilia-Romagna, Veneto, Piedmont) offer heavily discounted or free passes for under-26/university students – check your region each year."] },
      { h: "How to buy", steps: ["Get your codice fiscale and university enrolment certificate.", "Create an account in the operator app (Trenitalia / ATM / ATAC…).", "Upload a passport photo and student certificate if requested.", "Pay by card and keep the digital pass on your phone."] },
    ],
    links: [{ label: "Trenitalia subscriptions", url: "https://www.trenitalia.com/en.html" }],
  },
  {
    slug: "accommodation", title: "Accommodation: residences, shared flats & rent", category: "Living in Italy",
    summary: "Where students live and how much rent costs in different cities.",
    sections: [
      { h: "Options", list: ["DSU / Regional residences – cheapest; allocated with the regional scholarship.", "University or private student residences.", "Shared flat (single or double room) – the most common choice.", "Temporary stay first (hostel / Airbnb) and search on arrival."] },
      { h: "Approximate monthly rent for a single room", list: ["Milan: €600–900", "Rome, Bologna, Florence: €450–700", "Turin, Padua, Pavia, Pisa, Trento: €350–550", "Genoa, Parma, Verona, Siena: €300–450", "South & islands (Naples, Palermo, Catania, Messina, Cosenza): €200–350", "Small cities (Camerino, Macerata, Cassino, Teramo): €180–300"] },
      { h: "Websites", list: ["Spotahome, HousingAnywhere, Uniplaces (verified listings).", "Idealista, Immobiliare.it, Subito.it (local listings).", "Facebook groups of your university / city – beware of scams."] },
      { h: "Avoid scams", list: ["Never pay before seeing the room (video call at least) or signing a contract.", "Ask for a registered contract (contratto registrato) – needed for residence and permit.", "The deposit is usually 1–2 months."] },
    ],
    links: [{ label: "HousingAnywhere", url: "https://housinganywhere.com/" }, { label: "Idealista", url: "https://www.idealista.it/en/" }],
  },
  {
    slug: "scholarship-dsu", title: "How to apply for the regional scholarship (DSU)", category: "Applying",
    summary: "Step-by-step application for the need-based regional scholarship, tuition waiver, free housing and meals.",
    sections: [
      { h: "Step by step", steps: [
        "Find your agency: each region (sometimes each university) has its own DSU agency – see the Scholarships page.",
        "Collect family documents from your home country (previous calendar year): income of each family member, property / land ownership (or 'no property' certificate), family composition certificate.",
        "Get them translated into Italian and legalised / apostilled at the Italian embassy, or as the agency's call (bando) specifies. Some agencies accept English.",
        "Register on the agency portal once the call opens (usually July) and get your login (often via the university credentials or SPID once in Italy).",
        "Get an 'ISEE parificato' from an authorised CAF if your agency asks for it (many CAFs work online for students abroad).",
        "Fill in the online application: choose scholarship + accommodation + canteen, upload documents, submit before the deadline.",
        "Check the provisional ranking (graduatoria), usually published in September–October, and accept the accommodation if offered.",
        "Keep your enrolment, permit of stay and required credits (e.g. 20 CFU by 10 August for 1st year) to receive the 2nd instalment.",
      ] },
      { h: "What you get", list: ["Yearly grant (amount depends on region and income).", "Tuition fee waiver.", "Free or discounted canteen meals and housing in DSU residences."] },
      { h: "Documents", list: ["Family income and property certificates from your home country, translated and legalised (or 'ISEE parificato' through a CAF).", "Family composition certificate.", "Passport and admission letter."] },
      { h: "Main agencies", list: ["Lombardy: each university (e.g. PoliMi, UniMi, Pavia EDiSU)", "Veneto: ESU Padova / Venezia / Verona", "Emilia-Romagna: ER.GO", "Tuscany: DSU Toscana", "Lazio: DiSCo", "Piedmont: EDISU Piemonte", "Campania: ADISURC", "Sicily: ERSU Palermo / Catania / Messina"] },
    ],
    links: [{ label: "DSU Toscana", url: "https://www.dsu.toscana.it/" }, { label: "ER.GO", url: "https://www.er-go.it/" }, { label: "DiSCo Lazio", url: "https://www.laziodisco.it/" }],
  },
  {
    slug: "culture", title: "Italian culture & student life", category: "Living in Italy",
    summary: "What to expect: food, manners, weekly rhythm and making friends.",
    sections: [
      { h: "Everyday life", list: ["Coffee is drunk standing at the bar; cappuccino mostly in the morning.", "Lunch 12:30–14:00, dinner after 19:30. Many shops close in the early afternoon in small cities.", "Greet with 'Buongiorno' / 'Buonasera'; use 'Lei' (formal) with professors and offices.", "Sunday is quiet – supermarkets may have reduced hours."] },
      { h: "University culture", list: ["Exams are often oral; you can choose among several exam dates (appelli).", "Grades are out of 30 (18 = pass, 30 e lode = top). Final degree out of 110.", "Join ESN (Erasmus Student Network) for trips and events."] },
      { h: "Learn some Italian", p: ["Even in English-taught programmes, A2 Italian makes housing, offices and part-time jobs much easier. Most universities offer free Italian courses for international students."] },
    ],
    links: [{ label: "ESN Italy", url: "https://esnitalia.org/" }],
  },
  {
    slug: "health-insurance", title: "Health insurance & SSN registration", category: "Living in Italy",
    summary: "Private insurance for the visa, then optional voluntary enrolment in the national health service.",
    sections: [
      { h: "Steps", steps: ["Buy travel/health insurance valid for the visa and first months.", "After the permit receipt, you can register voluntarily with the SSN (Servizio Sanitario Nazionale) at your local ASL by paying the yearly student fee.", "Choose a family doctor (medico di base) and receive the tessera sanitaria."] },
    ],
    links: [{ label: "Ministry of Health", url: "https://www.salute.gov.it/" }],
  },
  {
    slug: "bank-sim-jobs", title: "Bank account, SIM card & part-time jobs", category: "Living in Italy",
    summary: "Practical setup in your first week.",
    sections: [
      { h: "SIM card", list: ["Iliad, Vodafone, WindTre, TIM, ho. – bring passport + codice fiscale.", "Monthly plans cost about €6–12 with 100GB+."] },
      { h: "Bank", list: ["Online banks (e.g. N26, Revolut, Hype, BBVA) are easiest to open.", "Traditional banks (Intesa, UniCredit) may ask for permit receipt and address."] },
      { h: "Part-time work", list: ["Student permits allow up to 20 hours/week (1,040 hours/year).", "University 150-hour collaborations (collaborazioni studentesche) are paid and flexible."] },
    ],
    links: [],
  },
  {
    slug: "phd-in-italy",
    title: "How to apply for a PhD in Italy (100% Fully Funded)",
    category: "Applying",
    summary: "Complete guide to Italian doctoral research (Dottorato di Ricerca): €1,200–€1,650/month tax-free stipends, PNRR scholarships, research proposals, supervisor outreach, and admission interview tips.",
    sections: [
      {
        h: "Why pursue a PhD in Italy?",
        list: [
          "3-year doctoral research degree (EQF Level 8) awarded as 'Dottorato di Ricerca', globally recognized across academia and industry.",
          "100% Fully Funded: Every standard doctoral position with scholarship (posto con borsa) receives a statutory tax-free monthly stipend.",
          "Active integration in European research networks: Horizon Europe, PNRR, Marie Skłodowska-Curie partnerships, and joint dual-degrees (co-tutelle de thèse).",
          "Social security & healthcare: Enrollment in INPS Gestione Separata for pension contributions and parental protections. Non-EU doctoral fellows with a study permit can register voluntarily with the Italian National Health Service (SSN) for an annual statutory student fee (approx. €700/year under current regulations) or purchase private health insurance, depending on university guidelines.",
          "Complete tuition waiver: You pay zero university tuition (only ~€140–€160/year regional stamp duty, often reimbursed).",
        ],
      },
      {
        h: "Scholarship & Financial Support",
        list: [
          "Base MUR Monthly Stipend: Minimum gross €16,243/year under Ministerial Decree 247/2022, translating to approximately €1,195 to €1,250 net per month deposited tax-free into your Italian bank account.",
          "PNRR & Departmental Fellowships: Grants funded by the National Recovery and Resilience Plan (PNRR) or industry partners frequently provide €1,400 to €1,650+ net/month.",
          "50% Increase for Research Abroad: When you travel abroad for research, archival work, or lab experiments (up to 12 months, or 18 for co-tutelle), your monthly scholarship legally increases by 50% (approx. +€600/month extra).",
          "Dedicated Research Budget: Every PhD fellow receives an annual research budget of at least 10% of the scholarship (approx. €1,624/year) dedicated to conference travel, registration fees, hardware, and open-access publication costs.",
        ],
      },
      {
        h: "Eligibility & Academic Requirements",
        list: [
          "Master's Degree: 2-year Master's degree (Laurea Magistrale, 120 ECTS) or recognized foreign equivalent following a 3–4 year Bachelor's (total 5 years of university education).",
          "Graduating Students Allowed: Many calls allow pending Master's students to apply provided you obtain your degree before the specific deadline in that university's call (usually between September 30 and October 31 of the intake year). Always verify the exact cutoff in the official Bando.",
          "English Proficiency: Most PhD programs are conducted 100% in English. B2 or C1 proficiency is required (IELTS 6.0–6.5+, TOEFL 80+, or Medium of Instruction / MOI certificate). Some disciplines may require Italian language skills.",
          "No Age Limits: Italian public university doctoral admissions have strictly no age limit.",
        ],
      },
      {
        h: "How to Find Supervisors & Calls",
        steps: [
          "Check Bandi di Dottorato (Official Calls): Public calls are published between March and July each year for the academic cycle starting in November (e.g., Cycle 40, Cycle 41, Cycle 42).",
          "Browse Target University Departments: Visit university websites (e.g. PoliMi, UniBo, UniPd, Sapienza, PoliTo), navigate to 'Dipartimenti', and inspect professors' research groups and recent publications.",
          "Reach out to Prospective Supervisors: Send a concise academic email 4–6 weeks before the call. Introduce your background, attach an academic CV and a 1-page summary of your proposed research idea, and ask if their group is recruiting under the upcoming cycle.",
          "Explore National PhD Programmes (Dottorati Nazionali): Italy offers inter-university nationwide PhDs in key strategic fields: AI (PhD-AI.it), Sustainable Development & Climate Change (PhD-SDC), Robotics, and Space Science.",
        ],
      },
      {
        h: "Writing the Research Proposal (Progetto di Ricerca)",
        steps: [
          "Length: Typically 3 to 5 pages (1,500–2,500 words), following the specific guidelines in the university's Bando.",
          "Title & Abstract: A concise, impactful title and a 200-word summary explaining research problem and expected contributions.",
          "State of the Art: Brief literature review demonstrating knowledge of recent advances and existing gaps in the discipline.",
          "Research Objectives & Novelty: What original hypotheses or questions will you investigate?",
          "Methodology & Work Plan: Clear description of theoretical models, datasets, experimental protocols, and software tools to be utilized.",
          "Gantt Chart & Timeline: Break down the 3-year timeline into 6-month milestones (Year 1: Literature & foundational setup; Year 2: Data collection & experiment execution; Year 3: Analysis, journal papers & thesis writing).",
          "Bibliography: 15–30 high-impact peer-reviewed references formatted consistently.",
        ],
      },
      {
        h: "Selection Stages & Interview",
        steps: [
          "Stage 1 – Valutazione dei Titoli (Qualifications & Proposal Evaluation): The doctoral committee reviews your CV, grades, publications, and research proposal (typically scored out of 40–60 points). Passing the threshold (e.g. 30/60) qualifies you for the interview.",
          "Stage 2 – Colloquio Orale (Oral Interview & Defense): Conducted online via MS Teams, Zoom, or Google Meet in English. You present your research project (10–15 min presentation) followed by Q&A on your methodology, background knowledge, and motivation.",
          "Graduatoria Finale (Final Ranking): The merit list is published online. Candidates ranked within the available positions with scholarship (posti con borsa) receive the formal admission decree.",
        ],
      },
      {
        h: "Visa, Italian Permesso & Career Advantages",
        list: [
          "Visa Financial Documentation: The official scholarship award decree (decreto di ammissione con borsa) serves as strong proof of financial subsistence. However, embassies (such as the Embassy of Italy in Dhaka) still require applicants to submit standard financial solvency evidence, sponsor documents, and family bank records per their official student visa checklist.",
          "Permesso di Soggiorno: Apply for a Permit of Stay for Study or Scientific Research (Permesso per Studio / Ricerca) within 8 working days in Italy.",
          "Post-PhD 1-Year Job Search Visa: Italian immigration law allows PhD graduates to obtain a 12-month permit to seek work or establish a startup (Permesso di Soggiorno per Ricerca Lavoro o Imprenditorialità), paving the way for EU permanent residency.",
        ],
      },
    ],
    links: [
      { label: "Dottorato.it – Official Italian PhD Portal", url: "https://dottorato.it/" },
      { label: "Universitaly – PhD Course Directory", url: "https://www.universitaly.it/" },
      { label: "Euraxess Italy – Research Jobs & Fellowships", url: "https://www.euraxess.it/" },
      { label: "MUR – Ministry of University and Research", url: "https://www.mur.gov.it/" },
    ],
  },
];

export const guideBySlug = (s: string) => guides.find((g) => g.slug === s);
export const guideCategories = ["Before you apply", "Applying", "Visa & documents", "Arriving", "Living in Italy"] as const;
