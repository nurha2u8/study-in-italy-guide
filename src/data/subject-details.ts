/**
 * Subject Intelligence & Educational Guidance Knowledge Base
 * 
 * Provides rich, authoritative educational intelligence for any English-taught programme
 * across Italian public universities:
 * - Field Overview (কী পড়ানো হয় / বিষয় বিবরণী)
 * - Target Audience & Eligibility (কাদের জন্য প্রযোজ্য ও ব্যাকগ্রাউন্ড)
 * - Why Study in Italy (কেন ইতালিতে পড়বেন, রিজিয়নাল ক্লাস্টার ও স্কলারশিপ)
 * - Career Scope & Realistic Salaries (ক্যারিয়ার সুযোগ ও ইউরোপিয়ান বেতন কাঠামো)
 * - European Stay-Back & Post-Study Work Rights
 */

export interface SubjectDetailInfo {
  clusterId: string;
  categoryName: string;
  badge: string;
  icon: string;
  // Oi subject kemon (What is this subject about?)
  overview: {
    bangla: string;
    english: string;
    coreFocus: string[];
  };
  // Kader jonne (Who is it for? Eligibility & Target students)
  targetAudience: {
    bangla: string;
    eligibleDegrees: string[];
    recommendedCgpa: string;
    prerequisites: string[];
  };
  // Keno porbe (Why study in Italy? Regional advantages & Scholarships)
  whyStudyInItaly: {
    bangla: string;
    reasons: { title: string; desc: string; icon: string }[];
    scholarshipInfo: string;
  };
  // Future career & salaries (ভবিষ্যত ক্যারিয়ার ও চাকরির সুযোগ)
  careerScope: {
    bangla: string;
    roles: string[];
    salaryItaly: string;
    salaryEurope: string;
    topHiringSectors: string[];
  };
  // European work visa & migration
  workRights: {
    visaType: string;
    duration: string;
    stayBackNote: string;
  };
}

export const SUBJECT_CLUSTERS: Record<string, SubjectDetailInfo> = {
  "ai-robotics": {
    clusterId: "ai-robotics",
    categoryName: "Artificial Intelligence, Machine Learning & Robotics",
    badge: "High-Priority STEM • Cutting-Edge Tech",
    icon: "🤖",
    overview: {
      bangla: "এই বিষয়ে আধুনিক কৃত্রিম বুদ্ধিমত্তা (AI), ডিপ নিউরাল নেটওয়ার্ক, মেশিন লার্নিং অ্যালগরিদম, কম্পিউটার ভিশন, ন্যাচারাল ল্যাঙ্গুয়েজ প্রসেসিং (LLM) এবং ইন্ডাস্ট্রিয়াল রোবোটিক্স অটোমেশন গভীরভাবে পড়ানো হয়। শিক্ষার্থীরা বাস্তব জীবনের সমস্যা সমাধানে বুদ্ধিমান সফটওয়্যার ও রোবোটিক এজেন্ট তৈরি করতে শেখে।",
      english: "Covers advanced Artificial Intelligence, deep learning neural networks, computer vision, natural language processing, intelligent autonomous robotics, and cyber-physical control architectures.",
      coreFocus: ["Deep Learning & Neural Networks", "Natural Language Processing (NLP)", "Autonomous Robotics & Automation", "Computer Vision & Image Processing", "Edge AI & Embedded Intelligence"]
    },
    targetAudience: {
      bangla: "যারা কম্পিউটার সায়েন্স, সফটওয়্যার, ট্রিপল-ই, পরিসংখ্যান বা ফলিত গণিতে স্নাতক শেষ করেছেন এবং আধুনিক এআই প্রযুক্তিতে ক্যারিয়ার গড়তে দৃঢ়ভাবে আগ্রহী।",
      eligibleDegrees: ["BSc in CSE / Software Engineering", "BSc in EEE / ECE", "BSc in Statistics / Applied Mathematics", "BSc in Robotics / Mechatronics"],
      recommendedCgpa: "Min. 2.80 / 4.00 (Polimi / UniBo: 3.20+ recommended)",
      prerequisites: ["Strong foundation in Python or C++", "Linear Algebra, Probability & Multivariable Calculus", "Data Structures & Algorithms fundamentals"]
    },
    whyStudyInItaly: {
      bangla: "ইতালি ইউরোপের অন্যতম বড় এআই ও সুপারকম্পিউটিং কেন্দ্র। বোলোনিয়াতে অবস্থিত CINECA Leonardo সুপারকম্পিউটার বিশ্বের ৪র্থ শক্তিশালী এআই সিস্টেম। এছাড়া পলিটেকনিকো দি মিলানো এবং তুরিন এআই রিসার্চে ইউরোপে শীর্ষ সারির।",
      reasons: [
        { icon: "⚡", title: "CINECA Leonardo Supercomputer", desc: "বিশ্বের ৪র্থ পরাক্রমশালী এআই সুপারকম্পিউটার ইতালির বোলোনিয়ায় অবস্থিত, যা শিক্ষার্থীদের অত্যাধুনিক গবেষণার সুযোগ দেয়।" },
        { icon: "🏆", title: "Top Ranked Tech Universities", desc: "Politecnico di Milano এবং Politecnico di Torino ইউরোপীয় ইউনিয়ন এবং বিশ্বের শীর্ষ ৫০ প্রযুক্তি বিশ্ববিদ্যালয়ের অন্তর্ভুক্ত।" },
        { icon: "💶", title: "100% Tuition Waiver + DSU Cash", desc: "ইতালির রিজিয়নাল ডিএসইউ স্কলারশিপ পেলে পুরো টিউশন ফি ফ্রি এবং বছরে প্রায় ৮,৫০০ ইউরো পর্যন্ত ক্যাশ স্টাইপেন্ড ও ডরমিটরি পাওয়া যায়।" }
      ],
      scholarshipInfo: "DSU Scholarship provides 100% tuition exemption + up to €8,500/year annual cash grant + subsidized meals."
    },
    careerScope: {
      bangla: "ইউরোপ জুড়ে এআই ইঞ্জিনিয়ারদের চাহিদা আকাশচুম্বী। মাস্টার্স শেষে ইতালি ও পুরো ইউরোপের শীর্ষ টেক ও অটোমেশন প্রতিষ্ঠানে সরাসরি রিক্রুটমেন্ট হয়ে থাকে।",
      roles: ["AI / Machine Learning Engineer", "Robotics Software Specialist", "Computer Vision Engineer", "Data & Algorithms Architect", "Autonomous Systems Developer"],
      salaryItaly: "€35,000 – €48,000 / year (Entry to Mid)",
      salaryEurope: "€65,000 – €95,000+ / year (Germany, Netherlands, Switzerland)",
      topHiringSectors: ["Autonomous Automotive (Ferrari, Stellantis)", "Industrial Robotics (Comau)", "European Tech & Cloud Consultancy (Reply, Accenture)", "CINECA Research Institutes"]
    },
    workRights: {
      visaType: "Permesso di Soggiorno per Ricerca Lavoro",
      duration: "1 Year Post-Study Work Search Visa",
      stayBackNote: "গ্র্যাজুয়েশনের পর ১ বছর বৈধভাবে ইতালি ও পুরো সেনজেন জোনে চাকরির সন্ধান ও ওয়ার্ক পারমিটে রূপান্তরের সুযোগ রয়েছে।"
    }
  },

  "computer-science": {
    clusterId: "computer-science",
    categoryName: "Computer Science & Software Engineering",
    badge: "Most In-Demand STEM • Global Tech Mobility",
    icon: "💻",
    overview: {
      bangla: "কম্পিউটার সায়েন্স ও সফটওয়্যার ইঞ্জিনিয়ারিং আধুনিক ডিজিটাল বিশ্বের চালিকাশক্তি। এতে ডিস্ট্রিবিউটেড সিস্টেমস, ক্লাউড কম্পিউটিং, অ্যাডভান্সড সফটওয়্যার আর্কিটেকচার, ডেটাবেস সিস্টেমস এবং অ্যালগরিদম ডিজাইন নিয়ে প্র্যাকটিক্যাল ল্যাব ও প্রজেক্ট নির্ভর পাঠদান করা হয়।",
      english: "Comprehensive master's curriculum covering scalable software engineering, distributed systems, cloud computing, operating systems, algorithms, and secure enterprise software architectures.",
      coreFocus: ["Distributed Systems & Cloud Architecture", "Advanced Software Engineering", "Scalable Database Systems", "Network Protocols & Distributed Computing", "Human-Computer Interaction (HCI)"]
    },
    targetAudience: {
      bangla: "যেকোনো স্বীকৃত বিশ্ববিদ্যালয় থেকে সিএসই, আইটি, সফটওয়্যার ইঞ্জিনিয়ারিং অথবা সমমানের টেকনিক্যাল বিষয়ে স্নাতক সম্পন্নকারী ছাত্র-ছাত্রী।",
      eligibleDegrees: ["BSc in Computer Science & Engineering (CSE)", "BSc in Information Technology (IT)", "BSc in Software Engineering", "BSc in EEE with strong programming coursework"],
      recommendedCgpa: "Min. 2.70 / 4.00 (Competitive unis: 3.00+)",
      prerequisites: ["Object-Oriented Programming (Java, C++, or Python)", "Data Structures and Algorithm Analysis", "Basic Computer Networking and Database Systems"]
    },
    whyStudyInItaly: {
      bangla: "মিলান ও তুরিন ইউরোপের অন্যতম দ্রুত বর্ধনশীল টেক হাব। আন্তর্জাতিক শিক্ষার্থীদের কোনো টিউশন ফি ছাড়াই বিশ্বমানের ডিগ্রি এবং বিশ্বখ্যাত ইউরোপীয় ক্লাউড কোম্পানিতে কাজের সংযোগ দেয় ইতালি।",
      reasons: [
        { icon: "🌐", title: "Thriving Milan & Turin Tech Ecosystem", desc: "ইতালির শিল্প কেন্দ্র মিলান ও তুরিনে আমাজন, গুগল, ওরাকল, রিপ্লাই এবং মাইক্রোসফটের বিশাল ইউরোপীয় অফিস রয়েছে।" },
        { icon: "🎓", title: "Bologna Accord Global Recognition", desc: "ইতালির বিশ্ববিদ্যালয় ডিগ্রি ১২০ ক্রেডিট (ECTS) যুক্ত হওয়ায় সমগ্র ইউরোপ, কানাডা এবং আমেরিকায় সরাসরি স্বীকৃত।" },
        { icon: "💰", title: "Zero Financial Burden", desc: "রিজিওনাল স্কলারশিপের মাধ্যমে বাংলাদেশি শিক্ষার্থীরা বিনা খরচে মাস্টার্স সম্পন্ন করে পরিবারে টাকা পাঠানো শুরু করতে পারে।" }
      ],
      scholarshipInfo: "100% University Tuition Waiver + €7,500–€8,500/year DSU Stipend + Free University Canteen Meals."
    },
    careerScope: {
      bangla: "কম্পিউটার সায়েন্স গ্র্যাজুয়েটদের চাকরির জন্য কোনো সীমানা নেই। ইতালিতে পড়াশোনা শেষ করে জার্মান ব্লু কার্ড, নেদারল্যান্ডস নলেজ মাইগ্রেন্ট বা ইতালিয়ান ওয়ার্ক পারমিটে দ্রুত স্থায়ী হওয়া যায়।",
      roles: ["Full-Stack Software Engineer", "Cloud Infrastructure Architect", "DevOps & SRE Engineer", "Backend Systems Engineer", "Technical Solutions Architect"],
      salaryItaly: "€32,000 – €44,000 / year",
      salaryEurope: "€60,000 – €85,000+ / year",
      topHiringSectors: ["Enterprise Software (SAP, Oracle)", "Fintech & Banking Systems", "Global IT Consulting (Deloitte, Accenture, Capgemini)", "Aerospace & Automotive Embedded Tech"]
    },
    workRights: {
      visaType: "Job Search Residence Permit (Ricerca Lavoro)",
      duration: "12 Months Post-Graduation Extension",
      stayBackNote: "ইতালিতে ১ বছরের জব সার্চ পারমিটের সময় পুরো সেনজেনভুক্ত ২৭টি দেশে ইন্টারভিউ ও চাকরির সুযোগ পাওয়া যায়।"
    }
  },

  "data-science": {
    clusterId: "data-science",
    categoryName: "Data Science, Big Data & Business Analytics",
    badge: "Fastest Growing Discipline • Corporate Analytics",
    icon: "📊",
    overview: {
      bangla: "বিগ ডেটা অ্যানালাইটিক্স, স্ট্যাটিস্টিক্যাল লার্নিং, ডেটা ইঞ্জিনিয়ারিং পাইপলাইন এবং বিজনেস ডিসিশন মেকিংয়ের সমন্বয়ে এই কোর্সটি গড়ে উঠেছে। কর্পোরেট জটিল ডেটা থেকে কার্যকর পূর্বাভাস ও ব্যবসায়িক সিদ্ধান্ত তৈরিতে প্রয়োজনীয় দক্ষতা শেখানো হয়।",
      english: "Focuses on statistical modeling, big data distributed processing, predictive analytics, enterprise business intelligence, and scalable data engineering infrastructures.",
      coreFocus: ["Statistical Machine Learning", "Big Data Engineering (Spark, Hadoop, Kafka)", "Data Warehousing & Cloud Data Lakes", "Business Analytics & Predictive Modeling", "Data Visualization & Executive Reporting"]
    },
    targetAudience: {
      bangla: "সিএসই, গণিত, পরিসংখ্যান, অর্থনীতি, ফিন্যান্স বা ইঞ্জিনিয়ারিং ব্যাকগ্রাউন্ডের শিক্ষার্থীরা যারা ডেটা-ড্রিভেন টেকনিক্যাল ও স্ট্র্যাটেজিক ভূমিকায় কাজ করতে চান।",
      eligibleDegrees: ["BSc in CSE / Software Engineering", "BSc in Statistics / Mathematics", "BBA / BSc in Economics or Finance with quantitative focus", "BSc in Industrial or Electrical Engineering"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Proficiency in Python or R", "Linear Algebra and Applied Probability", "Basic SQL and relational database queries"]
    },
    whyStudyInItaly: {
      bangla: "ইতালির এমিলিয়া-রোমানিয়া রিজিয়নকে ইউরোপের 'বিগ ডেটা ভ্যালি' (Big Data Valley) বলা হয়, যেখানে ইউরোপের ৭০% কম্পিউটিং সক্ষমতা কেন্দ্রীভূত। শীর্ষ গবেষণা প্রতিষ্ঠান ও ব্যাংকিং নেটওয়ার্কের কারণে ডেটা সায়েন্টিস্টদের প্রচুর চাহিদা রয়েছে।",
      reasons: [
        { icon: "🏢", title: "European Big Data Valley", desc: "বোলোনিয়া টেকনোপোল ইউরোপের আবহাওয়া, মহাকাশ এবং স্বাস্থ্য বিষয়ক সবচেয়ে বড় ডেটা হাব।" },
        { icon: "📈", title: "Massive Enterprise Demand", desc: "ব্যাংকিং, ফ্যাশন এবং অটোমোটিভ সেক্টরে ডেটা সায়েন্স গ্র্যাজুয়েটদের দ্রুত উচ্চ বেতনে নিয়োগ দেওয়া হয়।" },
        { icon: "🆓", title: "Full DSU Regional Grant", desc: "পরিবারের আর্থিক অসচ্ছলতা প্রমাণে বার্ষিক সম্পূর্ণ বিনামূল্যে থাকা, খাওয়া ও পড়ার ব্যবস্থা।" }
      ],
      scholarshipInfo: "Eligible for 100% regional tuition exemption + free hostel + €8,000+ yearly living stipend."
    },
    careerScope: {
      bangla: "ডেটা সায়েন্স ও বিগ ডেটা প্রফেশনালরা বর্তমানে ইউরোপের অন্যতম শীর্ষ বেতনভোগী টেক এক্সপার্ট।",
      roles: ["Data Scientist", "Big Data Engineer", "Business Intelligence (BI) Analyst", "Machine Learning Pipeline Engineer", "Quantitative Risk Analyst"],
      salaryItaly: "€34,000 – €46,000 / year",
      salaryEurope: "€65,000 – €92,000 / year",
      topHiringSectors: ["Financial Services & Fintech (UniCredit, Intesa)", "Telecoms (Vodafone, TIM)", "Fashion Analytics (Gucci, Prada, Yoox)", "E-commerce & Global Supply Chain"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "গ্র্যাজুয়েশনের পর ১২ মাস সেনজেন এরিয়ায় ফুল-টাইম কাজ খুঁজতে পারা যায় এবং অফার পেলে সাথে সাথে ব্লু-কার্ডে কনভার্ট করা সম্ভব।"
    }
  },

  "cybersecurity": {
    clusterId: "cybersecurity",
    categoryName: "Cybersecurity & Information Security",
    badge: "Mission Critical • Zero Unemployment",
    icon: "🛡️",
    overview: {
      bangla: "সাইবার নিরাপত্তা, এথিক্যাল হ্যাকিং, ডিজিটাল ফরেনসিক্স, ক্রিপ্টোগ্রাফি, নেটওয়ার্ক ডিফেন্স এবং ক্লাউড সিকিউরিটি আর্কিটেকচার নিয়ে এই আধুনিক মাস্টার্স পরিচালিত হয়। কীভাবে সাইবার হামলা প্রতিরোধ করতে হয় এবং স্পর্শকাতর ডেটা সুরক্ষিত রাখতে হয় তা হাতে-কলমে শেখানো হয়।",
      english: "Advanced defense against cyber warfare, ethical hacking, digital forensics, modern cryptography, cloud infrastructure hardening, network protocol security, and privacy compliance.",
      coreFocus: ["Applied Cryptography & Privacy", "Ethical Hacking & Penetration Testing", "Digital Forensics & Incident Response", "Cloud & Network Security Hardening", "Cyber Threat Intelligence"]
    },
    targetAudience: {
      bangla: "কম্পিউটার সায়েন্স, টেলিকমিউনিকেশন, ইনফরমেশন সিকিউরিটি বা সমমানের বিষয়ের গ্র্যাজুয়েটরা যারা সাইবার সিকিউরিটি স্পেশালিস্ট হিসেবে কাজ করতে চান।",
      eligibleDegrees: ["BSc in CSE / Software Engineering", "BSc in Information Security / Telecommunications", "BSc in EEE / Applied Physics with networking knowledge"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Computer Networking (TCP/IP, OSI model, routing)", "Operating System Internals (Linux command line)", "Scripting skills in Python or Bash"]
    },
    whyStudyInItaly: {
      bangla: "ইতালির ন্যাশনাল সাইবারসিকিউরিটি এজেন্সি (ACN) এবং ইউরোপীয় ইউনিয়নের সাইবার নির্দেশিকা (NIS2) এর কারণে ইতালির বিশ্ববিদ্যালয়গুলো সাইবার গবেষণায় ইউরোপের প্রথম সারিতে রয়েছে।",
      reasons: [
        { icon: "🔒", title: "National Cyber Security Hubs", desc: "রোম সাপিয়েঞ্জা ও মিলান বাইকোকা বিশ্ববিদ্যালয় সরাসরি ইউরোপীয় সাইবার সিকিউরিটি প্রজেক্টে যুক্ত।" },
        { icon: "💼", title: "Zero Global Unemployment", desc: "বিশ্বব্যাপী এবং বিশেষ করে ইউরোপীয় ইউনিয়নের দেশগুলোতে সাইবার সিকিউরিটি প্রফেশনালদের তীব্র সংকট রয়েছে।" },
        { icon: "💶", title: "Full Regional Scholarships", desc: "টিউশন ফি ১০০% ফ্রি এবং পর্যাপ্ত মাসিক খরচের টাকা প্রদান করা হয় রিজিয়নাল স্কলারশিপ থেকে।" }
      ],
      scholarshipInfo: "Zero tuition + up to €8,500/year DSU scholarship coverage."
    },
    careerScope: {
      bangla: "সাইবার সিকিউরিটি ইঞ্জিনিয়ারদের কর্পোরেট এবং সরকারি উভয় সেক্টরে সর্বোচ্চ অগ্রাধিকার দিয়ে নিয়োগ দেওয়া হয়।",
      roles: ["Cybersecurity Specialist", "Security Operations Center (SOC) Analyst", "Penetration Tester / Ethical Hacker", "Cloud Security Architect", "Information Security Officer (CISO track)"],
      salaryItaly: "€36,000 – €50,000 / year",
      salaryEurope: "€70,000 – €105,000+ / year",
      topHiringSectors: ["Defense & Aerospace (Leonardo, Thales)", "Banking & FinTech Infrastructure", "European Cybersecurity Consultancies", "Government Critical Infrastructure"]
    },
    workRights: {
      visaType: "Italian Stay Back Work Permit",
      duration: "1 Year Search Period",
      stayBackNote: "ইউরোপের হাই-ডিমান্ড ফিল্ড হওয়ায় সাইবার গ্র্যাজুয়েটদের দ্রুততম সময়ে ওয়ার্ক পারমিট ও স্পন্সরশিপ মিলতে দেখা যায়।"
    }
  },

  "mechanical-aerospace": {
    clusterId: "mechanical-aerospace",
    categoryName: "Mechanical, Automotive & Aerospace Engineering",
    badge: "World Famous Motor Valley • Italian Engineering Pride",
    icon: "🏎️",
    overview: {
      bangla: "মেকানিক্যাল, অটোমোটিভ এবং অ্যারোস্পেস ইঞ্জিনিয়ারিং ইতালির সবচেয়ে ঐতিহ্যবাহী এবং পৃথিবীখ্যাত বিষয়। আধুনিক থার্মোডাইনামিক্স, সিএডি/সিএই (CAD/CAE) সিমুলেশন, ফর্মুলা-১ কার ডিজাইন, মেকাট্রনিক্স, হাইব্রিড ভেহিকেল পাওয়ারট্রেন এবং এরোস্পেস প্রপালশন সিস্টেম এই ডিগ্রিগুলোতে পড়ানো হয়।",
      english: "World-class mechanical design, automotive powertrain engineering, CAD/CAM finite element analysis, computational fluid dynamics (CFD), robotics, aerospace structures, and propulsion systems.",
      coreFocus: ["Automotive Powertrain & Hybrid Electric Vehicles", "Advanced CAD/CAE Finite Element Analysis", "Aerospace Structures & Orbital Mechanics", "Mechatronics & Control Systems", "Industrial Manufacturing & Materials Selection"]
    },
    targetAudience: {
      bangla: "মেকানিক্যাল, মেকাট্রনিক্স, অ্যারোনটিক্যাল, অটোমোবাইল, ইন্ডাস্ট্রিয়াল অ্যান্ড প্রোডাকশন (IPE) ইঞ্জিনিয়ারিং ব্যাকগ্রাউন্ডের শিক্ষার্থী।",
      eligibleDegrees: ["BSc in Mechanical Engineering", "BSc in Aeronautical / Aerospace Engineering", "BSc in Mechatronics / Automotive Engineering", "BSc in Industrial & Production Engineering (IPE)"],
      recommendedCgpa: "Min. 2.80 / 4.00 (PoliTo / Polimi: 3.10+ recommended)",
      prerequisites: ["Engineering Mechanics, Thermodynamics & Fluid Dynamics", "Proficiency in CAD software (SolidWorks, CATIA, AutoCAD)", "Differential Equations and Numerical Methods"]
    },
    whyStudyInItaly: {
      bangla: "ইতালি সুপারকারের জন্মভূমি! ফেরারি, ল্যাম্বরগিনি, মাসেরাতী, ডুকাটি, ডাল্লারা এবং পাগানির কারখানাগুলো যে অঞ্চলে অবস্থিত তাকে 'Motor Valley' বলা হয় (Modena, Bologna, Parma)। শিক্ষার্থীরা সরাসরি এই কোম্পানিগুলোতে ইন্টার্নশিপ ও প্রজেক্ট করার সুযোগ পায়।",
      reasons: [
        { icon: "🏎️", title: "Direct Ties to Motor Valley", desc: "MUNER কনসোর্টিয়ামের মাধ্যমে ফেরারি, ল্যাম্বরগিনি ও ডুকাটি সরাসরি ক্লাসরুম ও ল্যাবে যুক্ত থাকে।" },
        { icon: "🚀", title: "Aerospace Epicenter in Turin & Naples", desc: "তুরিন এবং নেপলসে অবস্থিত লিওনার্দো এবং ইউরোপীয় মহাকাশ গবেষণা সংস্থা (ESA) এর বিশাল ফ্যাসিলিটি রয়েছে।" },
        { icon: "💯", title: "100% Scholarship + Canteen", desc: "মেকানিক্যাল ইঞ্জিনিয়ারিংয়ের জন্য প্রতিটি রিজিয়ন সম্পূর্ণ স্কলারশিপ অফার করে।" }
      ],
      scholarshipInfo: "100% Tuition Waiver via Regional Agency (ER.GO / Edisu) + ~€8,500/year living allowance."
    },
    careerScope: {
      bangla: "ইতালিয়ান মেকানিক্যাল ডিগ্রি সারা ইউরোপ ও আমেরিকায় অত্যন্ত সমীহ জাগানিয়া। শিক্ষার্থীরা গাড়ি নির্মাতা কোম্পানি, মহাকাশ গবেষণা ও ম্যানুফ্যাকচারিংয়ে নেতৃত্ব দেয়।",
      roles: ["Automotive Design Engineer", "Aerospace Systems Specialist", "CFD / Aerodynamics Engineer", "Powertrain Development Engineer", "Robotics & Automation Project Lead"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€62,000 – €90,000 / year (Germany, France, UK)",
      topHiringSectors: ["Automotive Giants (Ferrari, Lamborghini, Stellantis, Ducati)", "Aerospace & Defense (Leonardo, Airbus)", "Motorsport Teams (F1 Racing)", "Industrial Machine Manufacturing"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year (Convertible to EU Blue Card)",
      stayBackNote: "গ্র্যাজুয়েশনের পর ১ বছরের মধ্যে ইতালিয়ান ইঞ্জিনিয়ারিং চেম্বারে রেজিস্ট্রেশন ও ইউরোপীয় ইউনিয়নের ফুল-টাইম ওয়ার্ক ভিসা পাওয়া যায়।"
    }
  },

  "electrical-electronics": {
    clusterId: "electrical-electronics",
    categoryName: "Electrical, Electronics & Telecommunications",
    badge: "Hardware & Semiconductor Innovation • 5G/6G Networks",
    icon: "⚡",
    overview: {
      bangla: "সেমিকন্ডাক্টর মাইক্রোচিপস, ভিএলএসআই (VLSI), ওয়্যারলেস 5G/6G টেলিকমিউনিকেশন, পাওয়ার গ্রিড অটোমেশন, আইওটি (IoT) সেন্সর এবং এমবেডেড ইলেকট্রনিক্স সিস্টেম নিয়ে এই ডিগ্রি সাজানো হয়েছে।",
      english: "Focuses on semiconductor physics, microelectronics VLSI circuit design, optical communications, RF & microwave engineering, wireless networks, embedded systems, and power electronics.",
      coreFocus: ["VLSI Microchip & Integrated Circuit Design", "Semiconductor Physics & Nanotechnology", "5G/6G Wireless Telecommunications", "Embedded Firmware & IoT Systems", "Power Electronics & Smart Grid Systems"]
    },
    targetAudience: {
      bangla: "ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক্স (EEE), ইলেকট্রনিক্স অ্যান্ড কমিউনিকেশন (ECE), টেলিকমিউনিকেশন বা ফলিত পদার্থবিজ্ঞানে স্নাতক করা শিক্ষার্থীরা।",
      eligibleDegrees: ["BSc in Electrical & Electronic Engineering (EEE)", "BSc in Electronics & Communication Engineering (ECE)", "BSc in Telecommunication Engineering", "BSc in Applied Physics / Electronic Science"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Circuit Theory & Signals and Systems", "Electromagnetic Fields & Waves", "Basic understanding of microprocessors and C/Verilog"]
    },
    whyStudyInItaly: {
      bangla: "ইউরোপের অন্যতম বৃহৎ সেমিকন্ডাক্টর জায়ান্ট STMicroelectronics-এর প্রধান চিপ ডিজাইন ও ম্যানুফ্যাকচারিং প্ল্যান্ট ইতালির কাতানিয়া ও মিলানে অবস্থিত। এছাড়াও ইউরোপীয় টেলিকম গবেষণায় ইতালি শীর্ষ দেশগুলোর একটি।",
      reasons: [
        { icon: "🔬", title: "European Semiconductor Silicon Hub", desc: "STMicroelectronics এবং ইন্টেলের বিশাল বিনিয়োগ ইতালিতে মাইক্রোচিপ ও সেমিকন্ডাক্টরে বিপুল চাকরির সুযোগ তৈরি করেছে।" },
        { icon: "📡", title: "Pioneer in Telecommunications", desc: "মার্কোনির দেশ ইতালি বেতার ও টেলিকমিউনিকেশনের আঁতুড়ঘর। এর বিশ্ববিদ্যালয়গুলো ওয়্যারলেস প্রযুক্তিতে বিশ্বখ্যাত।" },
        { icon: "💰", title: "Zero Tuition via DSU", desc: "বাংলাদেশি শিক্ষার্থীরা ১০০% টিউশন ফি ছাড় এবং প্রতি বছর বড় অঙ্কের ব্যাংক স্টাইপেন্ড পায়।" }
      ],
      scholarshipInfo: "100% Tuition waiver + ~€8,000–€8,500/year annual living grant from Italian regional authorities."
    },
    careerScope: {
      bangla: "চিপ ডিজাইনার এবং হার্ডওয়্যার ইঞ্জিনিয়ারদের বৈশ্বিক চাহিদা অত্যন্ত বেশি। ডিগ্রি শেষে ইউরোপের শীর্ষ ইলেকট্রনিক্স কোম্পানিতে সরাসরি কাজ পাওয়া যায়।",
      roles: ["VLSI Design Engineer", "Semiconductor Process Engineer", "Embedded Systems Firmware Developer", "Telecommunications Network Architect", "RF & Hardware Test Specialist"],
      salaryItaly: "€32,000 – €45,000 / year",
      salaryEurope: "€62,000 – €88,000 / year",
      topHiringSectors: ["Semiconductor Giants (STMicroelectronics, Infineon)", "Telecommunications Operators & Vendors (Ericsson, Nokia)", "Automotive Electronics (Bosch, Marelli)", "Renewable Energy Grid Management"]
    },
    workRights: {
      visaType: "Italian 1-Year Job Search Permit",
      duration: "12 Months Post-Graduation",
      stayBackNote: "গ্র্যাজুয়েশন সম্পন্ন করার পর সেনজেন দেশগুলোতে কাজ খুঁজতে পারে এবং চাকরি পেলে ইইউ ব্লু কার্ডের মাধ্যমে স্থায়ী বসবাসের আবেদন করা যায়।"
    }
  },

  "civil-environmental": {
    clusterId: "civil-environmental",
    categoryName: "Civil, Structural & Environmental Engineering",
    badge: "World Heritage Engineering • Green Infrastructure",
    icon: "🌉",
    overview: {
      bangla: "বিল্ডিং আর্কিটেকচারাল স্ট্রাকচার, সিজমিক (ভূমিকম্প-প্রতিরোধী) ডিজাইন, দীর্ঘ সেতু ও টানেল নির্মাণ, পরিবেশবান্ধব গ্রিন কনস্ট্রাকশন, বন্যা ব্যবস্থাপনা এবং টেকসই জলসম্পদ রক্ষা নিয়ে এই প্রোগ্রামগুলো অত্যন্ত জনপ্রিয়।",
      english: "Covers structural design, earthquake & seismic engineering, geotechnical underground works, hydrological modeling, environmental impact mitigation, and sustainable green infrastructure.",
      coreFocus: ["Earthquake & Seismic Resistant Structural Design", "Megastructure Bridge & Tunnel Geotechnics", "Environmental Impact Mitigation & Green Building", "Hydrology, Coastal & Water Resource Management", "Smart Cities & Urban Resilience Engineering"]
    },
    targetAudience: {
      bangla: "সিভিল ইঞ্জিনিয়ারিং, এনভায়রনমেন্টাল ইঞ্জিনিয়ারিং, ওয়াটার রিসোর্স বা বিল্ডিং আর্কিটেকচারাল ইঞ্জিনিয়ারিংয়ে স্নাতক করা ছাত্র-ছাত্রী।",
      eligibleDegrees: ["BSc in Civil Engineering", "BSc in Environmental Engineering", "BSc in Water Resources Engineering", "BSc in Building / Structural Engineering"],
      recommendedCgpa: "Min. 2.70 / 4.00",
      prerequisites: ["Solid Mechanics & Structural Analysis", "Fluid Mechanics & Hydraulics", "Geotechnical Engineering and Foundation Design"]
    },
    whyStudyInItaly: {
      bangla: "প্রাচীন রোমান অ্যাকুডাক্ট ও কলোসিয়াম থেকে শুরু করে আধুনিক ইউরোপের দীর্ঘতম টানেল ও ব্রিজ তৈরির জন্য ইতালির সিভিল ইঞ্জিনিয়াররা বিশ্ববিখ্যাত। ইতালিয়ান কোম্পানি Webuild বিশ্বের অন্যতম বড় মেগাপ্রজেক্ট নির্মাতা।",
      reasons: [
        { icon: "🏛️", title: "Centuries of Civil Engineering Legacy", desc: "রোমান আর্কিটেকচার ও সিভিল স্ট্রাকচারাল ইঞ্জিনিয়ারিংয়ের শতাব্দী প্রাচীন জ্ঞান আধুনিক প্রযুক্তির সাথে পড়ানো হয়।" },
        { icon: "🌍", title: "Global Infrastructure Mega-Builders", desc: "Webuild (Salini Impregilo) পানামা খাল সম্প্রসারণ সহ বিশ্বের মেগা টানেল ও বাঁধ নির্মাণকারী শীর্ষ কোম্পানি।" },
        { icon: "💶", title: "Full DSU Scholarship Coverage", desc: "১০০% টিউশন ফি ছাড় ও বার্ষিক সাড়ে আট হাজার ইউরো পর্যন্ত হাতখরচের স্টাইপেন্ড প্রাপ্তি।" }
      ],
      scholarshipInfo: "100% Tuition waiver + free dormitory accommodation + €8,500/year stipend via regional DSU."
    },
    careerScope: {
      bangla: "ইউরোপের গ্রিন ট্রানজিশন এবং মেগা কনস্ট্রাকশনে সিভিল ও এনভায়রনমেন্টাল ইঞ্জিনিয়ারদের চাহিদা সবসময় স্থিতিশীল।",
      roles: ["Structural Design Engineer", "BIM Specialist / Project Manager", "Geotechnical Consultant", "Environmental Sustainability Auditor", "Water Resources Project Lead"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€55,000 – €78,000 / year",
      topHiringSectors: ["Global Mega-Contractors (Webuild, Astaldi)", "Multinational Engineering Consultancies (Arup, Mott MacDonald)", "Environmental Protection Agencies", "Municipal Infrastructure Authorities"]
    },
    workRights: {
      visaType: "Italian Stay Back Permit (Ricerca Lavoro)",
      duration: "1 Year Post-Study",
      stayBackNote: "ইউরোপের যেকোনো দেশে ইঞ্জিনিয়ার হিসেবে রেজিস্ট্রেশন করে দীর্ঘমেয়াদী বসবাসের পথ উন্মুক্ত হয়।"
    }
  },

  "biomedical-biotech": {
    clusterId: "biomedical-biotech",
    categoryName: "Biomedical Engineering, Biotechnology & Bioinformatics",
    badge: "Medical Device Cluster • High Biotech R&D",
    icon: "🧬",
    overview: {
      bangla: "মেডিকেল ডিভাইস ইনোভেশন (এমআরআই, কৃত্রিম অঙ্গ, পেসমেকার, বায়োসেন্সর), জেনেটিক অ্যান্ড মলিকুলার বায়োটেকনোলজি, ড্রাগ ডেলিভারি সিস্টেম এবং কম্পিউটেশনাল বায়োইনফরমেটিক্স নিয়ে আধুনিক স্বাস্থ্যবিজ্ঞানের সমন্বয়ে এই কোর্সগুলো পরিচালিত হয়।",
      english: "Interdisciplinary study combining medical imaging, artificial organs, biomaterials, molecular genetics, bioinformatics computing, pharmaceutical biotechnology, and clinical instrumentation.",
      coreFocus: ["Medical Device Instrumentation & Biomechanics", "Molecular Biotechnology & Cell Engineering", "Bioinformatics & Computational Genomics", "Biomaterials & Tissue Engineering", "Clinical Data Analysis & Biopharma Regulatory"]
    },
    targetAudience: {
      bangla: "বায়োমেডিকেল ইঞ্জিনিয়ারিং, বায়োটেকনোলজি, জেনেটিক ইঞ্জিনিয়ারিং, ফার্মেসি, প্রাণরসায়ন বা সিএসই (বায়োইনফরমেটিক্সের জন্য) ব্যাকগ্রাউন্ডের শিক্ষার্থী।",
      eligibleDegrees: ["BSc in Biomedical Engineering", "BSc in Biotechnology / Genetic Engineering", "BSc in Pharmacy / Biochemistry / Microbiology", "BSc in CSE (for Bioinformatics tracks)"],
      recommendedCgpa: "Min. 2.80 / 4.00",
      prerequisites: ["Human Physiology & Cell Biology fundamentals", "Organic Chemistry and Biomolecules", "Basic programming skills (Python/MATLAB) for bio-signals/bioinformatics"]
    },
    whyStudyInItaly: {
      bangla: "ইতালির এমিলিয়া-রোমানিয়ার 'মিরান্ডোলা বায়োমেডিকেল ডিস্ট্রিক্ট' ইউরোপের সবচেয়ে বড় এবং বিশ্বের ৩য় বৃহত্তম মেডিকেল ডিভাইস হাব। এছাড়াও সিয়েনায় রয়েছে ইউরোপের শীর্ষস্থানীয় ভ্যাকসিন ভ্যালি (GSK Vaccine Hub)।",
      reasons: [
        { icon: "💉", title: "Mirandola Biomedical Cluster", desc: "১০০টির বেশি বহুজাতিক মেডিকেল ডিভাইস কোম্পানি মিরান্ডোলায় অবস্থিত, যা ইন্টার্নশিপ ও জবের নিশ্চয়তা দেয়।" },
        { icon: "🔬", title: "Siena Vaccine Valley", desc: "সিয়েনাতে অবস্থিত আন্তর্জাতিক ভ্যাকসিন গবেষণা হাব যা বায়োটেকনোলজি শিক্ষার্থীদের বিশ্বমানের সুযোগ দেয়।" },
        { icon: "💶", title: "Full DSU Scholarship Coverage", desc: "১০০% ফি ছাড়, ফ্রি হোস্টেল এবং বার্ষিক বিশাল অঙ্কের নগদ স্কলারশিপ সুবিধা।" }
      ],
      scholarshipInfo: "100% Tuition Waiver + Free Canteen Meals + ~€8,500/year living stipend from regional authority."
    },
    careerScope: {
      bangla: "বায়োমেডিকেল এবং বায়োটেক এক্সপার্টদের ইউরোপিয়ান হেলথকেয়ার সেক্টরে আকাশচুম্বী চাহিদা রয়েছে।",
      roles: ["Biomedical Device Development Engineer", "Bioinformatics Computational Scientist", "Clinical Research Associate (CRA)", "Bioprocess Development Specialist", "Quality & Regulatory Affairs Officer"],
      salaryItaly: "€30,000 – €44,000 / year",
      salaryEurope: "€60,000 – €88,000 / year (Switzerland, Germany, Denmark)",
      topHiringSectors: ["Global Medical Devices (Medtronic, Baxter, Bellco)", "Pharmaceutical Companies (Novartis, Menarini, GSK)", "Genomics Sequencing Centers", "Hospital Clinical Engineering Departments"]
    },
    workRights: {
      visaType: "Italian Graduate Work Search Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "গ্র্যাজুয়েশন শেষে ইউরোপের যেকোনো স্বনামধন্য ল্যাব ও হেলথকেয়ার কোম্পানিতে নিয়োগ পেয়ে সহজেই রেসিডেন্সি পারমিট পাওয়া যায়।"
    }
  },

  "medicine-pharmacy": {
    clusterId: "medicine-pharmacy",
    categoryName: "Medicine, Surgery (IMAT) & Pharmaceutical Sciences",
    badge: "EU Medical Doctor License • Prestigious Health Track",
    icon: "🩺",
    overview: {
      bangla: "ইতালির সরকারি মেডিকেল কলেজে ৬ বছর মেয়াদী ইংরেজি মাধ্যমের মেডিসিন ও সার্জারি (IMAT পরীক্ষার মাধ্যমে ভর্তি) এবং মাস্টার্স ইন ফার্মাসিউটিক্যাল সায়েন্সেস ও ড্রাগ ডিসকভারি। এটি ইউরোপের অন্যতম সেরা এবং সম্পূর্ণ ইউরোপিয়ান ইউনিয়নে স্বীকৃত মেডিকেল ডিগ্রি।",
      english: "6-year single-cycle Medicine & Surgery degrees taught entirely in English (entry via IMAT exam), clinical hospital rotations, pathology, pharmacology, and clinical pharmacology research.",
      coreFocus: ["Human Anatomy, Pathology & Clinical Diagnostics", "Internal Medicine & General Surgery", "Hospital Clinical Rotations & Patient Management", "Pharmaceutical Chemistry & Drug Formulation", "Public Health, Epidemiology & Global Medicine"]
    },
    targetAudience: {
      bangla: "এইচএসসি/এ-লেভেল পাস করা শিক্ষার্থী (মেডিসিনের জন্য IMAT পরীক্ষা দিতে হয়) অথবা ফার্মেসি, রসায়ন, মাইক্রোবায়োলজি বা বায়োলজিতে স্নাতক সম্পন্নকারী শিক্ষার্থী।",
      eligibleDegrees: ["HSC / A-Levels with Physics, Chemistry, Biology (for IMAT Medicine)", "Bachelor of Pharmacy (BPharm)", "BSc in Chemistry / Biochemistry / Medical Laboratory Sciences"],
      recommendedCgpa: "Competitive IMAT exam score (Cutoff varies 40–55+ out of 90) or CGPA 2.80+ for Pharmacy Master's",
      prerequisites: ["Thorough mastery of Biology, Chemistry, Physics & Mathematics", "Strong analytical reasoning and scientific English proficiency"]
    },
    whyStudyInItaly: {
      bangla: "অন্যান্য পশ্চিমা দেশের (ইউকে, ইউএসএ, অস্ট্রেলিয়া) তুলনায় ইতালিতে মেডিসিন পড়ার খরচ অত্যন্ত কম। সরকারি বিশ্ববিদ্যালয়ে চান্স পেলে রিজিওনাল স্কলারশিপের মাধ্যমে সম্পূর্ণ ফ্রিতে ডাক্তার হওয়া যায় এবং এই ডিগ্রি পুরো ইউরোপে সরাসরি প্র্যাকটিসের অনুমতি দেয়।",
      reasons: [
        { icon: "🩺", title: "Direct EU Medical License", desc: "ইতালি থেকে পাস করার সাথে সাথে ইউরোপের ২৭টি দেশের যেকোনোটিতে সরাসরি ডাক্তার হিসেবে কাজের লাইসেন্স কার্যকর হয়।" },
        { icon: "🏥", title: "Top-Tier University Hospitals", desc: "পাদুয়া, বোলোনিয়া, মিলান এবং রোমের ৫০০ বছরের পুরনো বিখ্যাত মেডিকেল হাসপাতালগুলোতে সরাসরি ইন্টার্নশিপ।" },
        { icon: "💰", title: "Complete Free Education via DSU", desc: "মেডিকেল শিক্ষার্থীদেরও পরিবারিক আয়ের ভিত্তিতে বার্ষিক পুরো ফি মওকুফ ও নগদ স্কলারশিপ দেওয়া হয়।" }
      ],
      scholarshipInfo: "100% University fee waiver + free hospital canteen + ~€8,500/year living grant."
    },
    careerScope: {
      bangla: "মেডিসিন বা ফার্মাসিউটিক্যাল সায়েন্সে ইউরোপিয়ান ডিগ্রিধারীদের কর্মসংস্থানের নিরাপত্তা ১০০%। পাস করার পর ইউরোপের যেকোনো দেশে রেসিডেন্সি বা ডাক্তার হিসেবে ক্যারিয়ার শুরু করা যায়।",
      roles: ["Medical Doctor / Resident Physician", "Clinical Pharmacologist", "Pharmaceutical Formulation Scientist", "Hospital Medical Officer", "Regulatory Affairs Medical Director"],
      salaryItaly: "€38,000 – €55,000 / year (Resident / Specialist)",
      salaryEurope: "€75,000 – €125,000+ / year (Germany, UK, Ireland, France)",
      topHiringSectors: ["European National Health Services (SSN, NHS)", "Global Pharmaceutical Corporations (Roche, Sanofi, Pfizer)", "Clinical Research Organizations (CRO)", "Academic University Medical Centers"]
    },
    workRights: {
      visaType: "Italian Stay Back & Medical License Recognition",
      duration: "Automatic Medical Registration",
      stayBackNote: "গ্র্যাজুয়েশনের পর ইতালিয়ান মেডিকেল চেম্বারে সরাসরি রেজিস্ট্রেশন হয় এবং ইউরোপীয় ইউনিয়নে ফুল-টাইম ডাক্তার হিসেবে কাজ করা যায়।"
    }
  },

  "business-management": {
    clusterId: "business-management",
    categoryName: "Business Administration, Management & Marketing",
    badge: "Milan Commercial Capital • Corporate Leadership",
    icon: "💼",
    overview: {
      bangla: "কর্পোরেট স্ট্র্যাটেজি, সাপ্লাই চেইন অ্যান্ড অপারেশনস, ইন্টারন্যাশনাল বিজনেস নেগোসিয়েশন, গ্লোবাল ব্র্যান্ডিং, লাক্সারি গুডস ম্যানেজমেন্ট এবং স্টার্টআপ এন্ট্রাপ্রেনিউরশিপ নিয়ে বাস্তবধর্মী বিজনেস কেইস স্টাডির মাধ্যমে এই কোর্স সাজানো হয়েছে।",
      english: "Strategic international business management, corporate operations, global supply chain, luxury brand marketing, business models, financial reporting, and cross-cultural corporate leadership.",
      coreFocus: ["Strategic Corporate Leadership & Negotiation", "Global Supply Chain & Logistics Operations", "Luxury & Brand Marketing Management", "Digital Business Transformation & E-commerce", "Entrepreneurship & Venture Capital Funding"]
    },
    targetAudience: {
      bangla: "বিবিএ, মার্কেটিং, ম্যানেজমেন্ট, কমার্স অথবা ইঞ্জিনিয়ারিং শেষ করা গ্র্যাজুয়েট যারা ব্যবসায়িক নেতৃত্ব ও ম্যানেজমেন্টে পদার্পণ করতে চান।",
      eligibleDegrees: ["BBA / Bachelor in Business Studies / Commerce", "BSc in Engineering (aiming for Management Engineering)", "BSc in Economics / International Business", "Bachelor in Social Sciences / Communications"],
      recommendedCgpa: "Min. 2.70 / 4.00 (Competitive business schools: 3.00+)",
      prerequisites: ["Foundations of Management, Marketing, and Accounting", "Strong English oral presentation and professional writing skills", "Analytical problem-solving and team collaboration abilities"]
    },
    whyStudyInItaly: {
      bangla: "মিলান হলো ইউরোপের অন্যতম বাণিজ্যিক ও ফ্যাশন ক্যাপিটাল। বিশ্বের নামীদামী ফ্যাশন ব্র্যান্ড (Gucci, Prada, Armani), গ্লোবাল কনসাল্টিং ফার্ম এবং বহুজাতিক বাণিজ্যিক কর্পোরেশনগুলোর সদর দপ্তর ইতালিতে।",
      reasons: [
        { icon: "🛍️", title: "Milan Business & Fashion Hub", desc: "ইউরোপের অর্থনৈতিক প্রাণকেন্দ্রে অবস্থিত হওয়ায় শীর্ষ আন্তর্জাতিক কর্পোরেট নেটওয়ার্কের সাথে সরাসরি যোগাযোগ।" },
        { icon: "🚢", title: "Global Supply Chain Excellence", desc: "ইতালি ইউরোপের দ্বিতীয় বৃহত্তম ম্যানুফ্যাকচারিং দেশ, যা সাপ্লাই চেইন শিক্ষার্থীদের বাস্তব অভিজ্ঞতা দেয়।" },
        { icon: "💶", title: "Full DSU Regional Scholarship", desc: "প্রাইভেট বিজনেস স্কুলের লাখ টাকার কোর্স সরকারি বিশ্ববিদ্যালয়ে সম্পূর্ণ ফ্রিতে পড়ার সুবর্ণ সুযোগ।" }
      ],
      scholarshipInfo: "100% Tuition Fee Exemption + up to €8,500/year living stipend + subsidized dining pass."
    },
    careerScope: {
      bangla: "ম্যানেজমেন্ট গ্র্যাজুয়েটরা ইউরোপের কর্পোরেট জগতে প্রজেক্ট ম্যানেজার, স্ট্র্যাটেজিক কনসালট্যান্ট এবং বিজনেস অ্যানালিস্ট হিসেবে উচ্চ বেতনে ক্যারিয়ার শুরু করে।",
      roles: ["International Business Development Manager", "Global Supply Chain & Logistics Director", "Brand Strategist / Marketing Director", "Management Consultant", "Operations & Quality Assurance Lead"],
      salaryItaly: "€30,000 – €44,000 / year",
      salaryEurope: "€58,000 – €85,000 / year (Netherlands, Germany, Ireland)",
      topHiringSectors: ["Global Management Consultancies (McKinsey, BCG, Deloitte, PwC)", "Luxury & Fashion Houses (LVMH, Kering, Prada)", "FMCG Conglomerates (Unilever, Ferrero, Nestlé)", "International Logistics & Freight Forwarding"]
    },
    workRights: {
      visaType: "Italian 1-Year Job Search Residence Permit",
      duration: "12 Months Post-Study",
      stayBackNote: "গ্র্যাজুয়েশনের পর ১ বছর পুরো সেনজেন জোনে বাণিজ্যিক ও ম্যানেজমেন্ট পদে চাকরির আবেদন এবং স্থায়ী বসবাসের সুযোগ রয়েছে।"
    }
  },

  "economics-finance": {
    clusterId: "economics-finance",
    categoryName: "Economics, Finance, Banking & FinTech",
    badge: "European Financial Centers • Quantitative Analytics",
    icon: "📈",
    overview: {
      bangla: "ম্যাক্রো-মাইক্রো ইকোনমিক্স, ইনভেস্টমেন্ট ব্যাংকিং, কর্পোরেট ফিন্যান্স, কোয়ান্টিটেটিভ ফিন্যান্সিয়াল অ্যানালিটিক্স, ফিনটেক ব্লকচেইন এবং পলিসি ইকোনোমেট্রিক্স এতে পড়ানো হয়। শিক্ষার্থীরা আন্তর্জাতিক আর্থিক বাজার ও ব্যাংকিং সিস্টেমের ওপর দক্ষতা অর্জন করে।",
      english: "Advanced quantitative economics, econometric modeling, corporate finance, investment asset valuation, algorithmic trading, FinTech innovations, and central banking macroeconomic policy.",
      coreFocus: ["Econometric Modeling & Quantitative Analytics", "Corporate Finance & Mergers and Acquisitions (M&A)", "Investment Portfolio & Risk Management", "FinTech, Blockchain & Algorithmic Trading", "Public Economics & Central Banking Policy"]
    },
    targetAudience: {
      bangla: "অর্থনীতি, ফিন্যান্স, অ্যাকাউন্টিং, গণিত, পরিসংখ্যান বা কমার্স ব্যাকগ্রাউন্ডের শিক্ষার্থী যাদের অ্যানালাইটিক্যাল দক্ষতা ভালো।",
      eligibleDegrees: ["BSc / BSS in Economics", "BBA / Bachelor in Finance or Accounting", "BSc in Mathematics / Statistics", "BSc in Engineering seeking Quantitative Finance transition"],
      recommendedCgpa: "Min. 2.75 / 4.00 (Padua, Bologna, Tor Vergata: 3.00+)",
      prerequisites: ["Microeconomics and Macroeconomics fundamentals", "Calculus, Linear Algebra and Probability", "Introductory Statistics and Regression Analysis"]
    },
    whyStudyInItaly: {
      bangla: "বিশ্বের প্রথম আধুনিক ব্যাংকিং সিস্টেমের জন্ম ইতালিতে (Banca Monte dei Paschi di Siena, বিশ্বের প্রাচীনতম ব্যাংক)। ইতালির বোরসা ইতালিয়া মিলানে অবস্থিত এবং বোলোনিয়া ও রোম সাপিয়েঞ্জার অর্থনীতি বিভাগ সারা ইউরোপে সমাদৃত।",
      reasons: [
        { icon: "🏛️", title: "Birthplace of Modern Banking", desc: "আধুনিক ব্যাংকিং ও ডাবল এন্ট্রি বুককিপিংয়ের জন্মস্থান ইতালি, যা আর্থিক শিক্ষার এক ঐতিহাসিক ও সমৃদ্ধ কেন্দ্র।" },
        { icon: "🏦", title: "Milan Financial District", desc: "ইউরোপের অন্যতম প্রধান শেয়ারবাজার বোরসা ইতালিয়া, ইউনিক্রেডিট এবং ইনতেসা সানপাওলো ব্যাংকের সদর দপ্তর।" },
        { icon: "💰", title: "100% Scholarship + Canteen", desc: "ডিএসইউ স্কলারশিপের মাধ্যমে টিউশন ফি সম্পূর্ণ ফ্রি এবং বছরে সাড়ে আট হাজার ইউরো নগদ অনুদান।" }
      ],
      scholarshipInfo: "100% University Tuition Waiver + €7,500–€8,500/year DSU Stipend + Meal vouchers."
    },
    careerScope: {
      bangla: "ফিন্যান্স ও ইকোনমিক্স প্রফেশনালদের ইউরোপীয় ব্যাংকিং ও ইনভেস্টমেন্ট সেক্টরে প্রচুর কদর রয়েছে।",
      roles: ["Financial Analyst / Quantitative Strategist", "Investment Banking Associate", "Risk Management Specialist", "Economic Policy Researcher", "Auditor / Corporate Controller"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€65,000 – €95,000 / year (Frankfurt, London, Amsterdam, Zurich)",
      topHiringSectors: ["International Banking (Intesa Sanpaolo, BNP Paribas, UniCredit)", "Big 4 Accounting (KPMG, EY, PwC, Deloitte)", "Central Banks & International Monetary Agencies (ECB, IMF)", "Fintech Platforms & Asset Management Funds"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "গ্র্যাজুয়েশনের পর ফ্রাঙ্কফুর্ট, আমস্টারডাম বা মিলানের ব্যাংক ও আর্থিক প্রতিষ্ঠানে কাজ পাওয়ার দারুণ সুযোগ তৈরি হয়।"
    }
  },

  "architecture-design": {
    clusterId: "architecture-design",
    categoryName: "Architecture, Landscape & Sustainable Urban Design",
    badge: "World Capital of Architecture • Renowned Italian Design",
    icon: "🏛️",
    overview: {
      bangla: "আর্কিটেকচারাল ডিজাইন, ল্যান্ডস্কেপ আর্কিটেকচার, সাসটেইনেবল গ্রিন সিটি প্ল্যানিং, বিআইএম (BIM) টেকনোলজি এবং ইউনেস্কো ঐতিহ্যবাহী স্থাপত্য সংরক্ষণ নিয়ে এই মাস্টার্স পরিচালিত হয়। ইতালি হলো বিশ্বের আর্কিটেকচারাল রাজধানী।",
      english: "Architectural design studio practice, sustainable urban landscape planning, heritage restoration & historic conservation, Building Information Modeling (BIM), and ecological smart cities.",
      coreFocus: ["Architectural Design Studio & Building Theory", "Historic Heritage Preservation & Restoration", "Sustainable Urbanism & Smart Green Cities", "Landscape Architecture & Ecological Planning", "BIM (Building Information Modeling) & Digital Fabrication"]
    },
    targetAudience: {
      bangla: "ব্যাচেলর অফ আর্কিটেকচার (BArch), আরবান প্ল্যানিং, ল্যান্ডস্কেপ ডিজাইন অথবা ইন্টেরিয়র আর্কিটেকচারের গ্র্যাজুয়েট যাদের একটি ক্রিয়েটিভ পোর্টফোলিও রয়েছে।",
      eligibleDegrees: ["Bachelor of Architecture (BArch - 5 Years)", "BSc in Urban & Regional Planning", "BSc in Architectural Engineering", "Bachelor in Interior or Landscape Architecture"],
      recommendedCgpa: "Min. 2.75 / 4.00 + High-Quality Design Portfolio (PDF)",
      prerequisites: ["Creative design portfolio showing studio projects", "Proficiency in AutoCAD, Revit, Rhino, or SketchUp", "Hand drawing, spatial concepts, and architectural rendering skills"]
    },
    whyStudyInItaly: {
      bangla: "স্থাপত্যের ইতিহাসে ইতালির সমকক্ষ পৃথিবীতে আর কোনো দেশ নেই। পলিটেকনিকো দি মিলানোর আর্কিটেকচার ফ্যাকাল্টি কিউএস ওয়ার্ল্ড র‍্যাংকিংয়ে বিশ্বের ৭ম স্থানে অবস্থিত। ভেনিস, ফ্লোরেন্স এবং রোম নিজেই একেকটি জীবন্ত আর্কিটেকচারাল মিউজিয়াম।",
      reasons: [
        { icon: "🏛️", title: "World #7 Architecture School (Polimi)", desc: "পলিটেকনিকো দি মিলানো স্থাপত্যে বিশ্বের সেরা ১০টি বিশ্ববিদ্যালয়ের একটি এবং ডিগ্রি বিশ্বব্যাপী সমাদৃত।" },
        { icon: "🎨", title: "Living Open-Air Architectural Museum", desc: "রেনেসাঁ থেকে শুরু করে আধুনিক ইউরোপীয় স্থাপত্যের সরাসরি অভিজ্ঞতা শ্রেণীকক্ষে মেলে।" },
        { icon: "💶", title: "Full DSU Regional Scholarship", desc: "সম্পূর্ণ টিউশন ফি ফ্রি এবং ইউরোপে থাকার জন্য পর্যাপ্ত নগদ স্কলারশিপ সুবিধা।" }
      ],
      scholarshipInfo: "100% Tuition Waiver + Free University Hostel + ~€8,500/year annual stipend."
    },
    careerScope: {
      bangla: "ইতালি থেকে আর্কিটেকচার ডিগ্রি সম্পন্ন করলে ইউরোপীয় আর্কিটেক্ট হিসেবে লাইসেন্সিং ও কর্মসংস্থানের দিগন্ত খুলে যায়।",
      roles: ["Architect / Lead Project Designer", "Urban Planner & Smart City Strategist", "Heritage Restoration Consultant", "BIM Coordinator / Computational Designer", "Landscape Architect"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€52,000 – €76,000 / year (Netherlands, Germany, Switzerland)",
      topHiringSectors: ["International Architectural Studios (Renzo Piano, Foster+Partners, Zaha Hadid)", "Urban Planning Authorities & Municipalities", "Historic Heritage Conservation Organizations", "Real Estate Development & Green Construction"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "গ্র্যাজুয়েশনের পর পুরো ইউরোপের আর্কিটেকচার ফার্মগুলোতে কাজের আবেদন এবং প্র্যাকটিস পারমিট পাওয়া যায়।"
    }
  },

  "food-agriculture": {
    clusterId: "food-agriculture",
    categoryName: "Food Science, Gastronomy & Agricultural Sciences",
    badge: "World Famous 'Made in Italy' • FAO Rome Partner",
    icon: "🌾",
    overview: {
      bangla: "ইতালির পৃথিবীখ্যাত ফুড কোয়ালিটি কন্ট্রোল, গ্যাস্ট্রোনমিক সায়েন্সেস, অর্গানিক ফার্মিং টেকনোলজি, ওয়াইন মেকিং (এলোনোলজি), ফুড প্যাকেজিং ইনোভেশন এবং গ্লোবাল ফুড সিকিউরিটি নিয়ে এই প্রোগ্রামগুলো পরিচালিত হয়।",
      english: "Advanced food quality assurance, food chemistry & microbiology, post-harvest engineering, precision agriculture, viticulture & enology (wine science), and sustainable food supply chains.",
      coreFocus: ["Food Microbiology & Safety Certification (HACCP, ISO)", "Food Processing Technology & Packaging Innovation", "Precision Sustainable Agriculture & Crop Science", "Viticulture & Enology (Wine Sciences)", "Global Food Security & Agri-business Economics"]
    },
    targetAudience: {
      bangla: "ফুড সায়েন্স, এগ্রিকালচার, বায়োকেমিস্ট্রি, মাইক্রোবায়োলজি, পুষ্টিবিজ্ঞান বা বায়োটেকনোলজির স্নাতক শিক্ষার্থীরা।",
      eligibleDegrees: ["BSc in Food Engineering / Food Science & Technology", "BSc in Agriculture / Agronomy / Horticulture", "BSc in Biochemistry / Microbiology", "BSc in Nutrition & Food Sciences"],
      recommendedCgpa: "Min. 2.65 / 4.00",
      prerequisites: ["Organic Chemistry, Biochemistry & Biology fundamentals", "Basic understanding of microbiology and laboratory techniques", "Interest in sustainable agriculture and industrial food processing"]
    },
    whyStudyInItaly: {
      bangla: "খাদ্য ও কৃষিতে ইতালির মর্যাদা অদ্বিতীয়। পারমিজিয়ানো পনির, অলিভ অয়েল, পাস্তা এবং ইউরোপীয় ইউনিয়নের 'Made in Italy' স্ট্যান্ডার্ড বিশ্বমানের। এছাড়াও জাতিসংঘের খাদ্য ও কৃষি সংস্থা (FAO) এর বৈশ্বিক সদর দপ্তর ইতালির রোমে অবস্থিত।",
      reasons: [
        { icon: "🍕", title: "World Capital of Food Excellence", desc: "ইতালিয়ান ফুড ইন্ডাস্ট্রি ইউরোপের অন্যতম লাভজনক ও উদ্ভাবনী অর্থনৈতিক স্তম্ভ।" },
        { icon: "🇺🇳", title: "UN FAO Headquarters in Rome", desc: "জাতিসংঘের খাদ্য ও কৃষি সংস্থা (FAO) এবং WFP রোমে অবস্থিত, যা শিক্ষার্থীদের ইন্টার্নশিপের বড় সুযোগ দেয়।" },
        { icon: "💶", title: "100% Scholarship Coverage", desc: "রিজিওনাল স্কলারশিপের মাধ্যমে শিক্ষার্থীরা সম্পূর্ণ ফ্রিতে পড়ালেখা ও থাকার সুবিধা পায়।" }
      ],
      scholarshipInfo: "100% University fee waiver + €8,000+ living stipend via regional DSU authority."
    },
    careerScope: {
      bangla: "ফুড টেকনোলজিস্ট ও এগ্রিকালচারাল সায়েন্টিস্টরা ইউরোপের ফুড প্রসেসিং ও আন্তর্জাতিক সহায়তা সংস্থায় গুরুত্বপূর্ণ দায়িত্ব পালন করেন।",
      roles: ["Food Quality Assurance Manager", "R&D Food Product Developer", "Agribusiness Supply Chain Specialist", "Viticulturist / Wine Production Lead", "UN / NGO Food Security Analyst"],
      salaryItaly: "€28,000 – €42,000 / year",
      salaryEurope: "€54,000 – €78,000 / year",
      topHiringSectors: ["Global Food Giants (Ferrero, Barilla, Nestlé, Danone)", "UN Agencies (FAO, World Food Programme)", "Agrochemical & Seed Corporations (Syngenta, Bayer)", "Food Safety & Quality Certification Bodies"]
    },
    workRights: {
      visaType: "Italian Graduate Work Search Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "গ্র্যাজুয়েশনের পর ইউরোপের বিখ্যাত ফুড কর্পোরেশনগুলোতে সহজে কর্মসংস্থান পাওয়া যায়।"
    }
  },

  "physics-math": {
    clusterId: "physics-math",
    categoryName: "Physics, Mathematics & Material Sciences",
    badge: "Galileo Legacy • Nobel Laureate Labs",
    icon: "🔬",
    overview: {
      bangla: "কোয়ান্টাম মেকানিক্স, অ্যাস্ট্রোফিজিক্স অ্যান্ড কসমোলজি, ফলিত গণিত, কোয়ান্টাম কম্পিউটিং এবং কনডেন্সড ম্যাটার ফিজিক্স নিয়ে এই প্রোগ্রাম পরিচালিত হয়। এটি থিওরেটিক্যাল ও কম্পিউটেশনাল গবেষণার সর্বোচ্চ পর্যায়।",
      english: "Theoretical physics, quantum computing, astrophysics & cosmology, applied partial differential equations, scientific computing, condensed matter physics, and advanced nanomaterials.",
      coreFocus: ["Quantum Computing & Quantum Information Theory", "Astrophysics, Gravitational Waves & Cosmology", "Condensed Matter & Nanomaterial Physics", "Scientific Computing & Numerical Simulations", "Applied Mathematics & Complex Systems Analysis"]
    },
    targetAudience: {
      bangla: "পদার্থবিজ্ঞান, গণিত, ফলিত গণিত অথবা তাত্ত্বিক বিজ্ঞানে স্নাতক শেষ করা শিক্ষার্থীরা।",
      eligibleDegrees: ["BSc in Physics", "BSc in Mathematics / Applied Mathematics", "BSc in Astronomy / Astrophysics", "BSc in Engineering Physics / Materials Science"],
      recommendedCgpa: "Min. 2.80 / 4.00 (Competitive research tracks: 3.10+)",
      prerequisites: ["Classical Mechanics, Quantum Mechanics, and Electrodynamics", "Linear Algebra, Real and Complex Analysis, Differential Equations", "Computational programming in Python, C++, or Julia"]
    },
    whyStudyInItaly: {
      bangla: "গ্যালিলিও গ্যালিলির জন্মভূমি ইতালি পদার্থবিজ্ঞানের ঐতিহ্যবাহী তীর্থস্থান। ইতালিতে রয়েছে গ্রান সাসো ন্যাশনাল ল্যাবরেটরি (বিশ্বের সর্ববৃহৎ ভূগর্ভস্থ রিসার্চ সেন্টার) এবং ট্রিয়েস্টে অবস্থিত আইসিটিপি (ICTP) ও সার্ন (CERN) এর ঘনিষ্ঠ গবেষণা পার্টনারশিপ।",
      reasons: [
        { icon: "🌌", title: "Gran Sasso Underground Laboratory", desc: "ডার্ক ম্যাটার ও নিউট্রিনো গবেষণার জন্য পৃথিবীর সবচেয়ে সংবেদনশীল ভূগর্ভস্থ ল্যাবরেটরি ইতালিতে অবস্থিত।" },
        { icon: "⚛️", title: "Direct Collaborations with CERN", desc: "সার্নের লার্জ হ্যাড্রন কোলাইডার (LHC) গবেষণার প্রধান অংশীদার ইতালির আইএনএফএন (INFN)।" },
        { icon: "💰", title: "Full DSU Regional Scholarship", desc: "১০০% ফি মওকুফ এবং গবেষণার জন্য চমৎকার সুযোগ-সুবিধা ও স্টাইপেন্ড।" }
      ],
      scholarshipInfo: "100% Tuition waiver + ~€8,500/year living stipend + campus accommodation support."
    },
    careerScope: {
      bangla: "পদার্থ ও গণিতের গ্র্যাজুয়েটরা ইউরোপের শীর্ষ গবেষণা ল্যাব, কোয়ান্টাম টেক কোম্পানি এবং ফিনান্সিয়াল কোয়ান্ট ট্রেডিংয়ে সর্বাধিক চাহিদাসম্পন্ন।",
      roles: ["Research Scientist / Postdoctoral Fellow", "Quantitative Researcher / Algorithmic Modeler", "Quantum Computing Software Engineer", "Data & Simulation Engineer", "Optics & Photonics Specialist"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€65,000 – €92,000 / year",
      topHiringSectors: ["European Research Laboratories (INFN, CNR, CERN)", "Quantum Computing Startups", "Hedge Funds & Quantitative Trading Desks", "Semiconductor & Optical Manufacturing"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year Search Period",
      stayBackNote: "ইউরোপের পিএইচডি পজিশন বা ইন্ডাস্ট্রিয়াল আরঅ্যান্ডডি ল্যাবে সরাসরি কাজের সুযোগ।"
    }
  },

  "international-relations": {
    clusterId: "international-relations",
    categoryName: "International Relations, Global Governance & Diplomacy",
    badge: "UN & European Diplomacy • Geopolitical Strategy",
    icon: "🌐",
    overview: {
      bangla: "আন্তর্জাতিক ভূ-রাজনীতি, ইউরোপীয় ইউনিয়ন পলিসি মেকিং, কূটনীতি (ডিপ্লোম্যাসি), মানবাধিকার রক্ষা, শান্তি ও সংঘাত নিরসন এবং বৈশ্বিক উন্নয়ন অর্থনীতি নিয়ে বিস্তারিত বিশ্লেষণাত্মক পাঠদান।",
      english: "Interdisciplinary study of international diplomacy, European Union integration, geopolitical strategies, conflict resolution, global development economics, and human rights advocacy.",
      coreFocus: ["International Law & European Governance", "Geopolitical Strategy & Global Security Analysis", "Conflict Resolution & International Mediation", "Human Rights Advocacy & Refugee Law", "Global Economic Development & Multilateral Aid"]
    },
    targetAudience: {
      bangla: "আন্তর্জাতিক সম্পর্ক, রাষ্ট্রবিজ্ঞান, আইন, সমাজবিজ্ঞান, অর্থনীতি বা ডেভেলপমেন্ট স্টাডিজের গ্র্যাজুয়েট।",
      eligibleDegrees: ["BSS in International Relations / Political Science", "LLB / Bachelor of Laws", "BSS in Sociology / Public Administration", "BSc in Economics / Development Studies"],
      recommendedCgpa: "Min. 2.70 / 4.00",
      prerequisites: ["Understanding of contemporary world history and political theories", "Excellent analytical essay writing and debate skills in English", "Interest in international treaties and multilateral diplomacy"]
    },
    whyStudyInItaly: {
      bangla: "ইতালির রাজধানী রোম আন্তর্জাতিক কূটনীতির অন্যতম কেন্দ্রবিন্দু। জাতিসংঘের একাধিক সংস্থা এবং ইউরোপীয় ইউনিয়নের রোম চুক্তি (Treaty of Rome)-এর মাধ্যমে ইউরোপের ভিত্তি স্থাপিত হয়েছিল এখানে।",
      reasons: [
        { icon: "🏛️", title: "Treaty of Rome Historic Diplomatic Hub", desc: "ইউরোপীয় ইউনিয়নের জন্মস্থান ইতালি, যা আন্তর্জাতিক কূটনীতি অধ্যয়নে অতুলনীয় প্রেক্ষাপট দেয়।" },
        { icon: "🕊️", title: "Direct Access to UN Headquarters in Rome", desc: "জাতিসংঘের তিনটি গুরুত্বপূর্ণ সংস্থা (FAO, WFP, IFAD) রোমে অবস্থিত, যা শিক্ষার্থীদের ইন্টার্নশিপ দেয়।" },
        { icon: "💶", title: "Zero Tuition via Regional Grants", desc: "১০০% ফি ছাড় এবং সম্পূর্ণ থাকা-খাওয়ার স্টাইপেন্ড প্রাপ্তির নিশ্চয়তা।" }
      ],
      scholarshipInfo: "100% University fee exemption + up to €8,500/year annual living grant."
    },
    careerScope: {
      bangla: "গ্র্যাজুয়েটরা আন্তর্জাতিক দূতাবাস, জাতিসংঘ, ইউরোপীয় কমিশন এবং গ্লোবাল থিংকট্যাংকগুলোতে ক্যারিয়ার গড়ে তোলে।",
      roles: ["Policy Analyst / Diplomatic Attache", "UN / NGO International Programme Director", "EU Affairs & Public Policy Specialist", "Risk & Geopolitical Intelligence Consultant", "Humanitarian Aid Coordinator"],
      salaryItaly: "€28,000 – €42,000 / year",
      salaryEurope: "€55,000 – €82,000 / year (Brussels, Geneva, Vienna, The Hague)",
      topHiringSectors: ["United Nations Agencies & EU Institutions", "International Non-Governmental Organizations (Amnesty, Red Cross)", "Global Risk & Political Consultancies", "Foreign Ministries & Diplomatic Corps"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "ব্রাসেলস, জেনেভা ও রোমের আন্তর্জাতিক সংস্থাগুলোতে কাজের সুযোগ পাওয়া সহজ হয়।"
    }
  },

  "general-studies": {
    clusterId: "general-studies",
    categoryName: "Interdisciplinary & Advanced Academic Studies",
    badge: "Official Degree in English • Full DSU Eligible",
    icon: "🎓",
    overview: {
      bangla: "ইতালির সরকারি বিশ্ববিদ্যালয়ের এই ইংরেজি প্রোগ্রামটি গভীর তাত্ত্বিক এবং বাস্তবিক প্রয়োগের সমন্বয়ে গঠিত। আধুনিক সিলেবাস, আন্তর্জাতিক ফ্যাকাল্টি এবং ব্যবহারিক ফিল্ডওয়ার্কের মাধ্যমে শিক্ষার্থীদের বিশ্বমানের ক্যারিয়ারের জন্য প্রস্তুত করা হয়।",
      english: "An internationally accredited English-taught master's or bachelor's degree offering comprehensive academic foundations, practical laboratory modules, and global employability across Europe.",
      coreFocus: ["Interdisciplinary Academic Curriculum", "Applied Research Methodologies", "European Credit Transfer System (ECTS - 120 Credits)", "International Faculty Mentorship", "Direct Path to European Employment or PhD"]
    },
    targetAudience: {
      bangla: "স্বীকৃত বিশ্ববিদ্যালয় থেকে প্রাসঙ্গিক বিষয়ে স্নাতক সম্পন্নকারী যেকোনো আগ্রহী শিক্ষার্থী।",
      eligibleDegrees: ["Bachelor's degree in a relevant discipline with minimum 180 ECTS credits", "Diverse academic backgrounds with strong foundational coursework"],
      recommendedCgpa: "Min. 2.60–2.80 / 4.00 (University and programme specific)",
      prerequisites: ["Proof of English proficiency (MOI or IELTS 6.0+)", "Bachelor transcript aligning with European academic requirements"]
    },
    whyStudyInItaly: {
      bangla: "ইতালির ডিগ্রি বিশ্বব্যাপী স্বীকৃত। ইতালির সরকারি বিশ্ববিদ্যালয়ে পড়ার সবচেয়ে বড় সুবিধা হলো শতভাগ টিউশন ফি ছাড় এবং থাকা-খাওয়ার সম্পূর্ণ খরচ ডিএসইউ রিজিওনাল স্কলারশিপ থেকে পাওয়া যায়।",
      reasons: [
        { icon: "🌍", title: "Globally Recognized Bologna Degree", desc: "ইউরোপীয় ইউনিয়নের বোলোগ্না প্রসেস অনুযায়ী ডিগ্রি বিশ্বের যেকোনো দেশে স্বীকৃত।" },
        { icon: "💰", title: "100% Tuition Waiver + DSU Cash", desc: "পরিবারের আর্থিক আয়ের ভিত্তিতে বার্ষিক পুরো ফি মওকুফ ও প্রায় ৮,৫০০ ইউরো নগদ অনুদান।" },
        { icon: "🛂", title: "1-Year European Stay-Back Visa", desc: "পাস করার পর পুরো সেনজেনভুক্ত ২৭টি দেশে বৈধভাবে ফুল-টাইম চাকরি খোঁজার সুযোগ।" }
      ],
      scholarshipInfo: "100% University Tuition Waiver + up to €8,500/year living allowance from regional DSU."
    },
    careerScope: {
      bangla: "ডিগ্রি সম্পন্ন করার পর ইউরোপীয় চাকরির বাজারে সহজে কাজের সুযোগ মেলে এবং পরবর্তীতে স্থায়ী বসবাসের (PR) আবেদন করা যায়।",
      roles: ["Domain Specialist / Associate Consultant", "Project Manager / Technical Lead", "Junior Research Associate", "Corporate Specialist"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€52,000 – €75,000 / year",
      topHiringSectors: ["European Corporate Enterprises", "Multinational Consultancies", "Academic & Research Institutions", "Public Sector & Non-Profit Organizations"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit (Permesso per Ricerca Lavoro)",
      duration: "1 Year Post-Study",
      stayBackNote: "গ্র্যাজুয়েশনের পর ১ বছর বৈধভাবে সেনজেন দেশগুলোতে চাকরি সন্ধান ও স্পন্সরশিপের সুযোগ রয়েছে।"
    }
  }
};

/**
 * Keyword routing rules to match subject titles to appropriate clusters
 */
const CLUSTER_KEYWORDS: { clusterId: string; terms: string[] }[] = [
  {
    clusterId: "ai-robotics",
    terms: ["artificial intelligence", "ai", "machine learning", "robotics", "intelligent systems", "automation", "autonomous", "control systems", "cyber-physical"]
  },
  {
    clusterId: "cybersecurity",
    terms: ["cybersecurity", "cyber security", "cyber risk", "information security", "cryptography"]
  },
  {
    clusterId: "data-science",
    terms: ["data science", "big data", "business analytics", "data analytics", "data engineering", "computational data", "social data", "data, algorithms"]
  },
  {
    clusterId: "computer-science",
    terms: ["computer science", "computer engineering", "software", "informatics", "information technology", "computing", "human-computer", "information engineering", "ict"]
  },
  {
    clusterId: "mechanical-aerospace",
    terms: ["mechanical", "aerospace", "automotive", "mechatronics", "space engineering", "vehicle", "propulsion", "aeronautical", "naval engineering", "mobility engineering"]
  },
  {
    clusterId: "electrical-electronics",
    terms: ["electrical", "electronic", "telecommunication", "communications engineering", "microelectronics", "nanotechnology", "photonics", "semiconductor", "quantum engineering"]
  },
  {
    clusterId: "civil-environmental",
    terms: ["civil", "structural", "environmental", "water", "building engineering", "hydraulic", "geotechnical", "earth dynamics", "geological", "geosciences", "geoengineering"]
  },
  {
    clusterId: "biomedical-biotech",
    terms: ["biomedical", "biotechnology", "bioinformatics", "medical engineering", "cellular", "biopharma", "bioengineering", "bionics", "molecular biology", "genetics"]
  },
  {
    clusterId: "medicine-pharmacy",
    terms: ["medicine and surgery", "imat", "pharmacy", "pharmaceutical", "nursing", "medical", "dental", "health", "clinical", "dietistic", "midwifery"]
  },
  {
    clusterId: "economics-finance",
    terms: ["economics", "finance", "banking", "fintech", "accounting", "econometrics", "economic analysis", "financial"]
  },
  {
    clusterId: "business-management",
    terms: ["business", "management", "marketing", "entrepreneurship", "strategy", "supply chain", "logistics", "administration", "commerce", "circular economy", "innovation and sustainability"]
  },
  {
    clusterId: "architecture-design",
    terms: ["architecture", "architectural", "urban", "landscape", "design", "heritage conservation", "interior design", "architettura", "spatial planning"]
  },
  {
    clusterId: "food-agriculture",
    terms: ["food", "agriculture", "agricultural", "viticulture", "agronomy", "gastronom", "enology", "crop", "agritech", "nutrizione"]
  },
  {
    clusterId: "physics-math",
    terms: ["physics", "mathematics", "mathematical", "astrophysics", "cosmology", "astronomy", "geophysics", "physical engineering"]
  },
  {
    clusterId: "international-relations",
    terms: ["international relations", "global governance", "diplomacy", "european studies", "global studies", "development", "human rights", "intercultural", "relazioni internazionali", "migrations", "global politics"]
  }
];

/**
 * Returns complete Subject Intelligence for any given course name
 */
export function getSubjectIntelligence(subjectName: string, level?: string): SubjectDetailInfo {
  if (!subjectName) return SUBJECT_CLUSTERS["general-studies"];

  const clean = subjectName.toLowerCase();

  for (const rule of CLUSTER_KEYWORDS) {
    if (rule.terms.some((term) => clean.includes(term))) {
      const match = SUBJECT_CLUSTERS[rule.clusterId];
      if (match) return match;
    }
  }

  return SUBJECT_CLUSTERS["general-studies"];
}
