/**
 * Subject Intelligence & Educational Guidance Knowledge Base
 * 
 * Provides comprehensive, authoritative educational intelligence for all English-taught programmes
 * across Italian public universities:
 * - Programme Overview & Curriculum Structure
 * - Target Audience & Entry Eligibility Criteria
 * - Why Study in Italy (Regional Industry Clusters & Scholarships)
 * - Career Scope & European Salary Benchmarks
 * - European Stay-Back & Post-Study Work Rights
 */

export interface SubjectDetailInfo {
  clusterId: string;
  categoryName: string;
  badge: string;
  icon: string;
  // Programme Overview
  overview: {
    description: string;
    coreFocus: string[];
  };
  // Target Audience & Eligibility
  targetAudience: {
    description: string;
    eligibleDegrees: string[];
    recommendedCgpa: string;
    prerequisites: string[];
  };
  // Why Study in Italy (Regional Advantages & DSU Scholarships)
  whyStudyInItaly: {
    description: string;
    reasons: { title: string; desc: string; icon: string }[];
    scholarshipInfo: string;
  };
  // Career Opportunities & Salaries
  careerScope: {
    description: string;
    roles: string[];
    salaryItaly: string;
    salaryEurope: string;
    topHiringSectors: string[];
  };
  // European Post-Study Work Rights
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
      description: "Covers modern artificial intelligence, deep learning neural networks, machine learning algorithms, computer vision, natural language processing (LLMs), and autonomous robotics automation. Students gain hands-on laboratory experience building intelligent agents and deploying scalable AI systems for real-world industry challenges.",
      coreFocus: ["Deep Learning & Neural Networks", "Natural Language Processing (NLP & LLMs)", "Autonomous Robotics & Motion Control", "Computer Vision & Advanced Image Processing", "Edge AI & Embedded Intelligence Architectures"]
    },
    targetAudience: {
      description: "Designed for graduates with a strong computational, mathematical, or engineering background who want to pioneer next-generation intelligent algorithms and autonomous systems.",
      eligibleDegrees: ["BSc in Computer Science & Engineering (CSE)", "BSc in Electrical & Electronic Engineering (EEE)", "BSc in Statistics / Applied Mathematics", "BSc in Robotics / Mechatronics Engineering"],
      recommendedCgpa: "Min. 2.80 / 4.00 (Politecnico di Milano / UniBo recommend 3.20+)",
      prerequisites: ["Strong foundation in Python, C++, or modern programming", "Linear Algebra, Multivariable Calculus, and Probability Theory", "Data Structures, Algorithms, and Discrete Mathematics"]
    },
    whyStudyInItaly: {
      description: "Italy is one of Europe's foremost supercomputing and AI hubs. Bologna hosts the CINECA Leonardo Supercomputer—ranked the 4th most powerful supercomputer in the world. Furthermore, Politecnico di Milano, Politecnico di Torino, and University of Pisa maintain top-tier European research collaborations with major tech institutions.",
      reasons: [
        { icon: "⚡", title: "CINECA Leonardo Supercomputer", desc: "Access the world's 4th most powerful AI supercomputer in Bologna, enabling cutting-edge deep learning research." },
        { icon: "🏆", title: "World-Ranked Engineering Faculties", desc: "Politecnico di Milano and Politecnico di Torino consistently rank among Europe's top 20 universities for technical sciences." },
        { icon: "💶", title: "100% Tuition Waiver via DSU", desc: "Regional DSU scholarships provide complete tuition exemption, free campus accommodation, and up to €8,500/year cash stipend." }
      ],
      scholarshipInfo: "Eligible for 100% tuition waiver + up to €8,500/year living grant and subsidized campus dining."
    },
    careerScope: {
      description: "Graduates are in exceptionally high demand across Europe's tech, automotive, and automation ecosystems, commanding competitive starting packages and immediate recruitment into research labs and global tech multinationals.",
      roles: ["AI / Machine Learning Engineer", "Robotics Software Specialist", "Computer Vision Scientist", "Autonomous Systems Architect", "Applied AI Research Scientist"],
      salaryItaly: "€35,000 – €48,000 / year (Entry to Mid)",
      salaryEurope: "€65,000 – €95,000+ / year (Germany, Netherlands, Switzerland)",
      topHiringSectors: ["Autonomous Automotive (Ferrari, Stellantis)", "Industrial Robotics (Comau)", "European Tech & Cloud Consultancy (Reply, Accenture)", "Supercomputing & Research Institutes"]
    },
    workRights: {
      visaType: "Permesso di Soggiorno per Ricerca Lavoro",
      duration: "12 Months Post-Study Work Search Visa",
      stayBackNote: "Graduates are granted a 1-year residence permit to seek full-time employment across the 27 Schengen countries, directly convertible into an EU Blue Card."
    }
  },

  "computer-science": {
    clusterId: "computer-science",
    categoryName: "Computer Science & Software Engineering",
    badge: "Most In-Demand STEM • Global Tech Mobility",
    icon: "💻",
    overview: {
      description: "A comprehensive curriculum focused on large-scale distributed systems, enterprise software engineering, cloud computing architectures, secure operating systems, algorithm design, and human-computer interaction. Emphasizes rigorous software methodologies, scalable backend architectures, and production-grade software delivery.",
      coreFocus: ["Distributed Systems & Cloud Architecture", "Advanced Software Engineering Methodologies", "High-Performance Computing & Database Systems", "Network Protocols & Distributed Security", "Full-Stack Web & Mobile Architectures"]
    },
    targetAudience: {
      description: "Tailored for university graduates in computer science, software engineering, information technology, or related technical disciplines looking to excel in international software engineering and distributed infrastructure.",
      eligibleDegrees: ["BSc in Computer Science & Engineering (CSE)", "BSc in Information Technology (IT)", "BSc in Software Engineering", "BSc in EEE with substantial programming and algorithms coursework"],
      recommendedCgpa: "Min. 2.70 / 4.00 (Competitive universities: 3.00+)",
      prerequisites: ["Object-Oriented Programming (Java, C++, or Python)", "Data Structures and Algorithm Analysis", "Relational Database Management Systems (SQL) & Operating Systems"]
    },
    whyStudyInItaly: {
      description: "Milan and Turin serve as northern Italy's thriving tech corridors, hosting major European engineering offices for Amazon, Google, Microsoft, Oracle, and Reply. Italian public universities offer 120 ECTS Bologna-compliant degrees that are recognized seamlessly worldwide.",
      reasons: [
        { icon: "🌐", title: "Thriving Milan & Turin Tech Hubs", desc: "Direct access to multinational tech corporations, venture incubators, and enterprise software hubs in northern Italy." },
        { icon: "🎓", title: "Bologna Accord Global Recognition", desc: "120 ECTS master's degree accredited across the EU, the United States, Canada, and Australia." },
        { icon: "💰", title: "Zero Financial Burden", desc: "Regional DSU scholarships enable international students to complete their master's degree free of tuition costs with generous living stipends." }
      ],
      scholarshipInfo: "100% University Tuition Waiver + €7,500–€8,500/year DSU Stipend + Free University Canteen Meals."
    },
    careerScope: {
      description: "Computer science graduates enjoy zero unemployment and flexible international career mobility across Europe, easily qualifying for skilled worker status and EU Blue Cards upon securing an engineering contract.",
      roles: ["Full-Stack Software Engineer", "Cloud Infrastructure Architect", "DevOps & SRE Engineer", "Backend Systems Engineer", "Technical Solutions Architect"],
      salaryItaly: "€32,000 – €44,000 / year",
      salaryEurope: "€60,000 – €85,000+ / year",
      topHiringSectors: ["Enterprise Software Platforms (SAP, Oracle)", "Fintech & Banking Systems", "Global IT Consulting (Deloitte, Accenture, Capgemini)", "Aerospace & Automotive Embedded Tech"]
    },
    workRights: {
      visaType: "Job Search Residence Permit (Ricerca Lavoro)",
      duration: "12 Months Post-Graduation Extension",
      stayBackNote: "The 1-year post-study residence permit allows you to interview, intern, and transition into full-time employment throughout Italy and the European Union."
    }
  },

  "data-science": {
    clusterId: "data-science",
    categoryName: "Data Science, Big Data & Business Analytics",
    badge: "Fastest Growing Discipline • Corporate Analytics",
    icon: "📊",
    overview: {
      description: "Combines big data distributed computing, statistical machine learning, predictive modeling, data pipeline engineering, and strategic business intelligence. Equips students with the technical and quantitative analytical acumen required to extract actionable foresight from massive corporate and scientific datasets.",
      coreFocus: ["Statistical Machine Learning & Predictive Modeling", "Big Data Engineering (Spark, Hadoop, Kafka)", "Data Warehousing & Cloud Data Lakes", "Business Analytics & Quantitative Decision Theory", "Data Visualization & Executive Storytelling"]
    },
    targetAudience: {
      description: "Geared towards graduates in computer science, statistics, mathematics, quantitative economics, finance, or engineering who want to drive strategic, data-centric innovation.",
      eligibleDegrees: ["BSc in CSE / Software Engineering", "BSc in Statistics / Applied Mathematics", "BBA / BSc in Economics or Finance with quantitative focus", "BSc in Industrial or Electrical Engineering"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Proficiency in Python or R", "Linear Algebra, Multivariate Calculus, and Applied Probability", "Basic SQL and relational database query construction"]
    },
    whyStudyInItaly: {
      description: "Emilia-Romagna is recognized as Europe's 'Big Data Valley,' concentrating over 70% of Italy's scientific computing resources. With major European financial institutions and manufacturing conglomerates headquartered in northern Italy, data scientists enjoy high placement rates.",
      reasons: [
        { icon: "🏢", title: "European Big Data Valley", desc: "Bologna Technopole hosts major European weather, astrophysics, and scientific data facilities." },
        { icon: "📈", title: "High Enterprise Demand", desc: "Rapidly recruited by Italian banking giants, luxury automotive firms, and European retail analytics teams." },
        { icon: "🆓", title: "Full DSU Regional Grant", desc: "Eligible for complete fee exemptions, free dormitory housing, and annual cash allowances." }
      ],
      scholarshipInfo: "Eligible for 100% regional tuition exemption + free hostel + €8,000+ yearly living stipend."
    },
    careerScope: {
      description: "Data scientists and big data engineers consistently rank among the most lucrative and sought-after tech professionals across European corporate markets.",
      roles: ["Data Scientist", "Big Data Engineer", "Business Intelligence (BI) Analyst", "Machine Learning Pipeline Engineer", "Quantitative Risk Analyst"],
      salaryItaly: "€34,000 – €46,000 / year",
      salaryEurope: "€65,000 – €92,000 / year",
      topHiringSectors: ["Financial Services & Fintech (UniCredit, Intesa)", "Telecommunications (Vodafone, TIM)", "Fashion & Retail Analytics (Gucci, Prada, Yoox)", "Supply Chain & Logistics Conglomerates"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "Provides 12 months to secure full-time professional employment across all 27 Schengen nations, facilitating swift conversion to an EU Blue Card."
    }
  },

  "cybersecurity": {
    clusterId: "cybersecurity",
    categoryName: "Cybersecurity & Information Security",
    badge: "Mission Critical • Zero Unemployment",
    icon: "🛡️",
    overview: {
      description: "A specialized master's curriculum addressing modern cyber defense, penetration testing, cryptography, cloud security architecture, ethical hacking, digital forensics, and compliance frameworks. Students learn to protect enterprise infrastructures against sophisticated threat actors and state-sponsored cyber warfare.",
      coreFocus: ["Applied Cryptography & Privacy Protocols", "Ethical Hacking & Penetration Testing", "Digital Forensics & Incident Response (DFIR)", "Cloud Infrastructure & Network Hardening", "Threat Intelligence & Risk Governance (NIS2)"]
    },
    targetAudience: {
      description: "Ideal for computer science, software engineering, telecommunications, or networking graduates aiming to become enterprise security architects and cyber defense specialists.",
      eligibleDegrees: ["BSc in CSE / Software Engineering", "BSc in Information Security / Telecommunications", "BSc in EEE / Applied Physics with networking coursework"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Computer Networking (TCP/IP, routing protocols, firewalls)", "Operating Systems Internals & Linux Command Line", "Scripting competency in Python, Bash, or PowerShell"]
    },
    whyStudyInItaly: {
      description: "With the European Union's NIS2 cybersecurity directive and the expansion of Italy's National Cybersecurity Agency (ACN), Italian universities are at the forefront of European defense research and public-private security partnerships.",
      reasons: [
        { icon: "🔒", title: "National Cyber Security Ecosystem", desc: "Leading research laboratories partnered with the Italian Cyber Security Agency and defense agencies." },
        { icon: "💼", title: "Zero Global Unemployment", desc: "An acute talent shortage across the European Union guarantees immediate career opportunities for qualified cyber specialists." },
        { icon: "💶", title: "Full Regional Scholarships", desc: "Complete tuition coverage and substantial annual living grants through regional student welfare bodies." }
      ],
      scholarshipInfo: "Zero tuition + up to €8,500/year DSU scholarship coverage."
    },
    careerScope: {
      description: "Cybersecurity professionals enjoy exceptional compensation, rapid career progression, and priority employment visa processing across European member states.",
      roles: ["Cybersecurity Specialist", "Security Operations Center (SOC) Analyst", "Penetration Tester / Ethical Hacker", "Cloud Security Architect", "Information Security Officer (CISO track)"],
      salaryItaly: "€36,000 – €50,000 / year",
      salaryEurope: "€70,000 – €105,000+ / year",
      topHiringSectors: ["Defense & Aerospace (Leonardo, Thales)", "Banking & FinTech Infrastructure", "European Cybersecurity Consultancies", "Government Critical Infrastructure Agencies"]
    },
    workRights: {
      visaType: "Italian Stay Back Work Permit",
      duration: "1 Year Search Period",
      stayBackNote: "Because cybersecurity is classified as an EU shortage occupation, graduates typically receive immediate corporate sponsorship and residency conversion."
    }
  },

  "mechanical-aerospace": {
    clusterId: "mechanical-aerospace",
    categoryName: "Mechanical, Automotive & Aerospace Engineering",
    badge: "World Famous Motor Valley • Italian Engineering Pride",
    icon: "🏎️",
    overview: {
      description: "Mechanical, automotive, and aerospace engineering represent Italy's proudest industrial heritage. The curriculum integrates advanced thermodynamics, finite element analysis (CAD/CAE), computational fluid dynamics (CFD), Formula 1 racecar dynamics, hybrid electric powertrains, structural mechatronics, and aerospace orbital propulsion.",
      coreFocus: ["Automotive Powertrain & Hybrid Electric Vehicles", "Advanced CAD/CAE Finite Element Analysis", "Aerospace Structures & Orbital Mechanics", "Mechatronics & Real-Time Control Systems", "Industrial Manufacturing & Advanced Materials"]
    },
    targetAudience: {
      description: "Designed for mechanical, mechatronics, automotive, aeronautical, or industrial engineering graduates seeking elite technical master's degrees connected to world-renowned manufacturers.",
      eligibleDegrees: ["BSc in Mechanical Engineering", "BSc in Aeronautical / Aerospace Engineering", "BSc in Mechatronics / Automotive Engineering", "BSc in Industrial & Production Engineering (IPE)"],
      recommendedCgpa: "Min. 2.80 / 4.00 (PoliTo / Polimi recommend 3.10+)",
      prerequisites: ["Engineering Mechanics, Thermodynamics & Fluid Dynamics", "Proficiency in CAD software (SolidWorks, CATIA, or AutoCAD)", "Differential Equations, Linear Algebra, and Numerical Methods"]
    },
    whyStudyInItaly: {
      description: "Italy is the global epicenter of supercar and performance engineering. Emilia-Romagna's 'Motor Valley' hosts Ferrari, Lamborghini, Maserati, Ducati, Dallara, and Pagani, providing direct student internships through the MUNER university consortium. Turin and Naples house aerospace giants Leonardo and Avio Aero.",
      reasons: [
        { icon: "🏎️", title: "Direct Ties to Motor Valley", desc: "Collaborate directly with Ferrari, Lamborghini, Maserati, and Ducati through university racing projects and internships." },
        { icon: "🚀", title: "Aerospace Epicenter in Turin & Naples", desc: "Close ties with Leonardo, Thales Alenia Space, and the European Space Agency (ESA)." },
        { icon: "💯", title: "100% Scholarship + Campus Living", desc: "Full regional DSU scholarship coverage including accommodation and canteen benefits." }
      ],
      scholarshipInfo: "100% Tuition Waiver via Regional Agency (ER.GO / Edisu) + ~€8,500/year living allowance."
    },
    careerScope: {
      description: "Italian mechanical and aerospace degrees enjoy extraordinary prestige throughout Europe and North America, positioning graduates for leadership roles in motorsports, automotive OEMs, and aerospace programs.",
      roles: ["Automotive Design Engineer", "Aerospace Systems Specialist", "CFD / Aerodynamics Engineer", "Powertrain Development Engineer", "Robotics & Automation Project Lead"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€62,000 – €90,000 / year (Germany, France, UK)",
      topHiringSectors: ["Automotive Giants (Ferrari, Lamborghini, Stellantis, Ducati)", "Aerospace & Defense (Leonardo, Airbus)", "Formula 1 & Motorsports Teams", "Precision Industrial Machinery"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year (Convertible to EU Blue Card)",
      stayBackNote: "Graduates register directly with the Italian Order of Engineers and transition smoothly into full European work permits upon signing an employment agreement."
    }
  },

  "electrical-electronics": {
    clusterId: "electrical-electronics",
    categoryName: "Electrical, Electronics & Telecommunications",
    badge: "Hardware & Semiconductor Innovation • 5G/6G Networks",
    icon: "⚡",
    overview: {
      description: "Focuses on semiconductor physics, microelectronics VLSI circuit design, optical communications, RF & microwave engineering, 5G/6G wireless networks, embedded microcontrollers, and high-efficiency power electronics for smart energy grids.",
      coreFocus: ["VLSI Microchip & Integrated Circuit Design", "Semiconductor Physics & Nanotechnology", "5G/6G Wireless Telecommunications", "Embedded Firmware & IoT Sensing Systems", "Power Electronics & Renewable Grid Integration"]
    },
    targetAudience: {
      description: "Geared towards graduates in electrical and electronic engineering (EEE), electronics and communications (ECE), telecommunications, or applied physics seeking cutting-edge hardware and communication systems expertise.",
      eligibleDegrees: ["BSc in Electrical & Electronic Engineering (EEE)", "BSc in Electronics & Communication Engineering (ECE)", "BSc in Telecommunication Engineering", "BSc in Applied Physics / Electronic Science"],
      recommendedCgpa: "Min. 2.75 / 4.00",
      prerequisites: ["Circuit Theory, Signals and Systems, and Semiconductor Devices", "Electromagnetic Fields & Wave Propagation", "Foundations of Microprocessors, Digital Logic, and C/Verilog"]
    },
    whyStudyInItaly: {
      description: "Italy is home to STMicroelectronics—one of the world's largest semiconductor innovators—with major R&D and fabrication complexes in Catania and Milan. As the historic home of Guglielmo Marconi, Italy also remains a global leader in wireless communications.",
      reasons: [
        { icon: "🔬", title: "European Semiconductor Silicon Hub", desc: "Significant investments by STMicroelectronics and Intel make Italy an ideal hub for microchip careers." },
        { icon: "📡", title: "Historic Telecom Pioneer", desc: "World-class research in 5G/6G cellular protocols, optical networks, and satellite communications." },
        { icon: "💰", title: "Zero Tuition via DSU", desc: "Full tuition waiver and substantial annual living grants for qualified international students." }
      ],
      scholarshipInfo: "100% Tuition waiver + ~€8,000–€8,500/year annual living grant from Italian regional authorities."
    },
    careerScope: {
      description: "The global hardware and microchip surge has made electronics and RF engineers some of the most sought-after technical experts across the European continent.",
      roles: ["VLSI Design Engineer", "Semiconductor Process Engineer", "Embedded Systems Firmware Developer", "Telecommunications Network Architect", "RF & Hardware Validation Specialist"],
      salaryItaly: "€32,000 – €45,000 / year",
      salaryEurope: "€62,000 – €88,000 / year",
      topHiringSectors: ["Semiconductor Giants (STMicroelectronics, Infineon)", "Telecommunications Operators & Vendors (Ericsson, Nokia)", "Automotive Electronics (Bosch, Marelli)", "Renewable Energy Grid Management"]
    },
    workRights: {
      visaType: "Italian 1-Year Job Search Permit",
      duration: "12 Months Post-Graduation",
      stayBackNote: "Enables graduates to pursue roles throughout Schengen Europe and transition effortlessly into EU Blue Card residence permits."
    }
  },

  "civil-environmental": {
    clusterId: "civil-environmental",
    categoryName: "Civil, Structural & Environmental Engineering",
    badge: "World Heritage Engineering • Green Infrastructure",
    icon: "🌉",
    overview: {
      description: "Delivers comprehensive master's-level training in structural design, earthquake-resistant seismic engineering, long-span bridge and tunnel geotechnical works, green building certification, environmental impact mitigation, and sustainable water management.",
      coreFocus: ["Earthquake & Seismic Resistant Structural Design", "Megastructure Bridge & Tunnel Geotechnics", "Environmental Impact Mitigation & Green Building", "Hydrology, Coastal & Water Resource Management", "Smart Cities & Urban Resilience Engineering"]
    },
    targetAudience: {
      description: "Built for civil, environmental, water resources, or structural engineering graduates seeking international master's qualifications in modern and seismic-resilient infrastructure.",
      eligibleDegrees: ["BSc in Civil Engineering", "BSc in Environmental Engineering", "BSc in Water Resources Engineering", "BSc in Building / Structural Engineering"],
      recommendedCgpa: "Min. 2.70 / 4.00",
      prerequisites: ["Solid Mechanics & Structural Analysis", "Fluid Mechanics & Hydraulics", "Geotechnical Engineering and Foundation Design"]
    },
    whyStudyInItaly: {
      description: "From ancient Roman aqueducts and the Colosseum to modern record-breaking alpine tunnels and high-speed rail viaducts, Italy is celebrated worldwide for monumental engineering. Italian general contractor Webuild is an undisputed global infrastructure builder.",
      reasons: [
        { icon: "🏛️", title: "Centuries of Engineering Mastery", desc: "Study structural preservation and seismic resilience in the birthplace of classical civil engineering." },
        { icon: "🌍", title: "Global Infrastructure Mega-Builders", desc: "Webuild (Salini Impregilo) constructs world-renowned mega-tunnels, dams, and metro systems globally." },
        { icon: "💶", title: "Full DSU Scholarship Coverage", desc: "Complete exemption from tuition fees, subsidized student housing, and annual living stipends." }
      ],
      scholarshipInfo: "100% Tuition waiver + free dormitory accommodation + €8,500/year stipend via regional DSU."
    },
    careerScope: {
      description: "With the European Union's monumental green transition and infrastructure renewal programs, civil and environmental engineers enjoy consistent career stability and competitive compensation.",
      roles: ["Structural Design Engineer", "BIM Specialist / Project Manager", "Geotechnical Consultant", "Environmental Sustainability Auditor", "Water Resources Project Lead"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€55,000 – €78,000 / year",
      topHiringSectors: ["Global Mega-Contractors (Webuild, Astaldi)", "Multinational Engineering Consultancies (Arup, Mott MacDonald)", "Environmental Protection Agencies", "Municipal Infrastructure Authorities"]
    },
    workRights: {
      visaType: "Italian Stay Back Permit (Ricerca Lavoro)",
      duration: "1 Year Post-Study",
      stayBackNote: "Direct eligibility to sit for the state licensing exam and practice as a certified professional engineer throughout the European Union."
    }
  },

  "biomedical-biotech": {
    clusterId: "biomedical-biotech",
    categoryName: "Biomedical Engineering, Biotechnology & Bioinformatics",
    badge: "Medical Device Cluster • High Biotech R&D",
    icon: "🧬",
    overview: {
      description: "An advanced interdisciplinary curriculum linking medical device innovation (MRI, pacemakers, neural prosthetics, biosensors), cellular and molecular biotechnology, drug delivery technologies, and computational bioinformatics algorithms.",
      coreFocus: ["Medical Device Instrumentation & Biomechanics", "Molecular Biotechnology & Cell Engineering", "Bioinformatics & Computational Genomics", "Biomaterials & Tissue Engineering", "Clinical Data Analysis & Biopharma Regulatory"]
    },
    targetAudience: {
      description: "Ideal for graduates in biomedical engineering, biotechnology, genetic engineering, pharmacy, biochemistry, or computer science (bioinformatics specialization).",
      eligibleDegrees: ["BSc in Biomedical Engineering", "BSc in Biotechnology / Genetic Engineering", "BSc in Pharmacy / Biochemistry / Microbiology", "BSc in CSE (for Bioinformatics tracks)"],
      recommendedCgpa: "Min. 2.80 / 4.00",
      prerequisites: ["Human Physiology & Cell Biology fundamentals", "Organic Chemistry and Biomolecules", "Basic programming skills (Python/MATLAB) for bio-signals and computational genetics"]
    },
    whyStudyInItaly: {
      description: "Emilia-Romagna's Mirandola Biomedical District is Europe's largest and the world's 3rd largest medical device cluster, concentrating over 100 specialized healthcare multinationals. Siena hosts one of Europe's premier vaccine research complexes (GSK Vaccines).",
      reasons: [
        { icon: "💉", title: "Mirandola Biomedical Cluster", desc: "Europe's foremost medical device manufacturing hub, offering unparalleled internship and clinical placement paths." },
        { icon: "🔬", title: "Siena Vaccine Valley", desc: "World-class vaccine and biopharmaceutical R&D centers located in Tuscany." },
        { icon: "💶", title: "Full DSU Scholarship Coverage", desc: "100% tuition waiver, campus housing, and annual cash allowances through regional student welfare agencies." }
      ],
      scholarshipInfo: "100% Tuition Waiver + Free Canteen Meals + ~€8,500/year living stipend from regional authority."
    },
    careerScope: {
      description: "Graduates are snapped up by European healthcare innovators, clinical contract research organizations (CROs), and multinational biopharmaceutical laboratories.",
      roles: ["Biomedical Device Development Engineer", "Bioinformatics Computational Scientist", "Clinical Research Associate (CRA)", "Bioprocess Development Specialist", "Quality & Regulatory Affairs Officer"],
      salaryItaly: "€30,000 – €44,000 / year",
      salaryEurope: "€60,000 – €88,000 / year (Switzerland, Germany, Denmark)",
      topHiringSectors: ["Global Medical Devices (Medtronic, Baxter, Bellco)", "Pharmaceutical Companies (Novartis, Menarini, GSK)", "Genomics Sequencing Centers", "Hospital Clinical Engineering Departments"]
    },
    workRights: {
      visaType: "Italian Graduate Work Search Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "Enables international graduates to secure employment and convert to long-term European work permits in biotechnology hubs."
    }
  },

  "medicine-pharmacy": {
    clusterId: "medicine-pharmacy",
    categoryName: "Medicine, Surgery (IMAT) & Pharmaceutical Sciences",
    badge: "EU Medical Doctor License • Prestigious Health Track",
    icon: "🩺",
    overview: {
      description: "Prestigious 6-year single-cycle Medicine & Surgery degrees taught entirely in English (entry via the national IMAT examination), alongside advanced master's programmes in pharmaceutical sciences, pharmacology, and drug discovery.",
      coreFocus: ["Human Anatomy, Pathology & Clinical Diagnostics", "Internal Medicine & General Surgery", "Hospital Clinical Rotations & Patient Management", "Pharmaceutical Chemistry & Drug Formulation", "Public Health, Epidemiology & Global Medicine"]
    },
    targetAudience: {
      description: "Open to high school graduates (A-Levels / HSC with science for IMAT Medicine) or bachelor graduates in pharmacy, chemistry, biology, or clinical lab sciences.",
      eligibleDegrees: ["HSC / A-Levels with Physics, Chemistry, Biology (for IMAT Medicine)", "Bachelor of Pharmacy (BPharm)", "BSc in Chemistry / Biochemistry / Medical Laboratory Sciences"],
      recommendedCgpa: "Competitive IMAT exam score (Cutoff varies 40–55+ out of 90) or CGPA 2.80+ for Pharmacy Master's",
      prerequisites: ["Thorough mastery of Biology, Chemistry, Physics & Mathematics", "Strong analytical reasoning and scientific English proficiency"]
    },
    whyStudyInItaly: {
      description: "Italian medical education offers a direct, universally accredited Medical Doctor (MD) license recognized throughout all 27 EU member states, the UK, the US (ECFMG), and Canada, with tuition fully covered by regional DSU scholarships.",
      reasons: [
        { icon: "🩺", title: "Direct EU Medical License", desc: "Graduates are automatically licensed to practice medicine across the European Union without additional qualifying exams." },
        { icon: "🏥", title: "Historic University Hospitals", desc: "Clinical rotations inside historic teaching hospitals in Padua, Bologna, Milan, Rome, and Naples." },
        { icon: "💰", title: "Complete Free Education via DSU", desc: "Need-based regional scholarships cover full tuition fees and provide annual living allowances." }
      ],
      scholarshipInfo: "100% University fee waiver + free hospital canteen + ~€8,500/year living grant."
    },
    careerScope: {
      description: "Medical doctors and clinical pharmacists enjoy virtually 100% job placement, with immediate pathways into residency training or clinical practice across the EU.",
      roles: ["Medical Doctor / Resident Physician", "Clinical Pharmacologist", "Pharmaceutical Formulation Scientist", "Hospital Medical Officer", "Regulatory Affairs Medical Director"],
      salaryItaly: "€38,000 – €55,000 / year (Resident / Specialist)",
      salaryEurope: "€75,000 – €125,000+ / year (Germany, UK, Ireland, France)",
      topHiringSectors: ["European National Health Services (SSN, NHS)", "Global Pharmaceutical Corporations (Roche, Sanofi, Pfizer)", "Clinical Research Organizations (CRO)", "Academic University Medical Centers"]
    },
    workRights: {
      visaType: "Italian Stay Back & Medical License Recognition",
      duration: "Automatic Medical Registration",
      stayBackNote: "Direct registration with the Italian Medical Council enables seamless employment across public healthcare systems and clinical research facilities."
    }
  },

  "business-management": {
    clusterId: "business-management",
    categoryName: "Business Administration, Management & Marketing",
    badge: "Milan Commercial Capital • Corporate Leadership",
    icon: "💼",
    overview: {
      description: "A dynamic curriculum covering corporate strategy, international negotiations, global supply chains, luxury brand marketing, business transformation, and venture capital entrepreneurship, grounded in authentic European case studies.",
      coreFocus: ["Strategic Corporate Leadership & Negotiation", "Global Supply Chain & Logistics Operations", "Luxury & Brand Marketing Management", "Digital Business Transformation & E-commerce", "Entrepreneurship & Venture Capital Funding"]
    },
    targetAudience: {
      description: "Ideal for graduates in business administration, marketing, commerce, economics, or engineering seeking management leadership in multinational enterprises.",
      eligibleDegrees: ["BBA / Bachelor in Business Studies / Commerce", "BSc in Engineering (aiming for Management Engineering)", "BSc in Economics / International Business", "Bachelor in Social Sciences / Communications"],
      recommendedCgpa: "Min. 2.70 / 4.00 (Competitive business schools: 3.00+)",
      prerequisites: ["Foundations of Management, Marketing, and Accounting", "Strong English oral presentation and professional writing skills", "Analytical problem-solving and team collaboration abilities"]
    },
    whyStudyInItaly: {
      description: "Milan is Italy's economic powerhouse and the fashion capital of the world. Global luxury brands (Gucci, Prada, Armani), financial institutions, and multinational consultancies maintain major European headquarters in northern Italy.",
      reasons: [
        { icon: "🛍️", title: "Milan Business & Fashion Hub", desc: "Direct networking, corporate visits, and recruitment events in Europe's most vibrant commercial hub." },
        { icon: "🚢", title: "Global Supply Chain Excellence", desc: "Italy is Europe's 2nd largest manufacturing powerhouse, offering deep industrial supply chain exposure." },
        { icon: "💶", title: "Full DSU Regional Scholarship", desc: "Enjoy world-class business education at public universities with zero tuition and full financial aid." }
      ],
      scholarshipInfo: "100% Tuition Fee Exemption + up to €8,500/year living stipend + subsidized dining pass."
    },
    careerScope: {
      description: "Graduates are recruited into corporate consulting, luxury marketing, supply chain planning, and international business management across European capitals.",
      roles: ["International Business Development Manager", "Global Supply Chain & Logistics Director", "Brand Strategist / Marketing Director", "Management Consultant", "Operations & Quality Assurance Lead"],
      salaryItaly: "€30,000 – €44,000 / year",
      salaryEurope: "€58,000 – €85,000 / year (Netherlands, Germany, Ireland)",
      topHiringSectors: ["Global Management Consultancies (McKinsey, BCG, Deloitte, PwC)", "Luxury & Fashion Houses (LVMH, Kering, Prada)", "FMCG Conglomerates (Unilever, Ferrero, Nestlé)", "International Logistics & Freight Forwarding"]
    },
    workRights: {
      visaType: "Italian 1-Year Job Search Residence Permit",
      duration: "12 Months Post-Study",
      stayBackNote: "Provides a full year to secure qualifying employment in Italy or across the 27 Schengen nations, with direct conversion to work residency."
    }
  },

  "economics-finance": {
    clusterId: "economics-finance",
    categoryName: "Economics, Finance, Banking & FinTech",
    badge: "European Financial Centers • Quantitative Analytics",
    icon: "📈",
    overview: {
      description: "Delivers rigorous training in macroeconomic and microeconomic policy, investment asset valuation, corporate finance, quantitative econometrics, algorithmic trading, FinTech blockchain systems, and monetary economics.",
      coreFocus: ["Econometric Modeling & Quantitative Analytics", "Corporate Finance & Mergers and Acquisitions (M&A)", "Investment Portfolio & Risk Management", "FinTech, Blockchain & Algorithmic Trading", "Public Economics & Central Banking Policy"]
    },
    targetAudience: {
      description: "Aimed at graduates in economics, finance, accounting, mathematics, statistics, or engineering with strong quantitative and analytical aptitudes.",
      eligibleDegrees: ["BSc / BSS in Economics", "BBA / Bachelor in Finance or Accounting", "BSc in Mathematics / Statistics", "BSc in Engineering seeking Quantitative Finance transition"],
      recommendedCgpa: "Min. 2.75 / 4.00 (Padua, Bologna, Tor Vergata recommend 3.00+)",
      prerequisites: ["Microeconomics and Macroeconomics fundamentals", "Calculus, Linear Algebra and Probability Theory", "Introductory Statistics and Regression Analysis"]
    },
    whyStudyInItaly: {
      description: "Italy is the historical birthplace of modern commercial banking and double-entry bookkeeping. Milan hosts Borsa Italiana (Italian Stock Exchange) and major European banking conglomerates (UniCredit, Intesa Sanpaolo).",
      reasons: [
        { icon: "🏛️", title: "Birthplace of Modern Banking", desc: "Study financial systems in the country that originated modern commercial banking." },
        { icon: "🏦", title: "Milan Financial District", desc: "Proximity to Borsa Italiana, investment asset management firms, and leading European banks." },
        { icon: "💰", title: "100% Scholarship + Campus Benefits", desc: "Complete tuition waiver and generous living allowances awarded through regional DSU programs." }
      ],
      scholarshipInfo: "100% University Tuition Waiver + €7,500–€8,500/year DSU Stipend + Meal vouchers."
    },
    careerScope: {
      description: "Graduates transition into premier roles in investment banking, risk management, central banking, and economic advisory across Europe's primary financial centers.",
      roles: ["Financial Analyst / Quantitative Strategist", "Investment Banking Associate", "Risk Management Specialist", "Economic Policy Researcher", "Auditor / Corporate Controller"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€65,000 – €95,000 / year (Frankfurt, London, Amsterdam, Zurich)",
      topHiringSectors: ["International Banking (Intesa Sanpaolo, BNP Paribas, UniCredit)", "Big 4 Accounting (KPMG, EY, PwC, Deloitte)", "Central Banks & International Monetary Agencies (ECB, IMF)", "Fintech Platforms & Asset Management Funds"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "Enables graduates to pursue roles in financial hubs like Frankfurt, Amsterdam, Dublin, or Milan with full work authorization."
    }
  },

  "architecture-design": {
    clusterId: "architecture-design",
    categoryName: "Architecture, Landscape & Sustainable Urban Design",
    badge: "World Capital of Architecture • Renowned Italian Design",
    icon: "🏛️",
    overview: {
      description: "An intensive studio-based curriculum covering architectural design theory, sustainable urban planning, historic heritage conservation, Building Information Modeling (BIM), and ecological smart city development.",
      coreFocus: ["Architectural Design Studio & Building Theory", "Historic Heritage Preservation & Restoration", "Sustainable Urbanism & Smart Green Cities", "Landscape Architecture & Ecological Planning", "BIM (Building Information Modeling) & Digital Fabrication"]
    },
    targetAudience: {
      description: "Designed for graduates with a 5-year Bachelor of Architecture (BArch), urban planning, landscape design, or interior architecture degree with a creative design portfolio.",
      eligibleDegrees: ["Bachelor of Architecture (BArch - 5 Years)", "BSc in Urban & Regional Planning", "BSc in Architectural Engineering", "Bachelor in Interior or Landscape Architecture"],
      recommendedCgpa: "Min. 2.75 / 4.00 + High-Quality Design Portfolio (PDF)",
      prerequisites: ["Creative design portfolio showing studio projects", "Proficiency in AutoCAD, Revit, Rhino, or SketchUp", "Hand drawing, spatial concepts, and architectural rendering skills"]
    },
    whyStudyInItaly: {
      description: "Italy has an unmatched architectural legacy. Politecnico di Milano ranks #7 globally for architecture (QS World Rankings). Cities like Florence, Venice, and Rome serve as living, open-air architectural masterclasses.",
      reasons: [
        { icon: "🏛️", title: "World #7 Architecture School (Polimi)", desc: "Politecnico di Milano is internationally renowned for architectural excellence and alumni influence." },
        { icon: "🎨", title: "Living Architectural Masterclass", desc: "Experience historic renaissance preservation and contemporary avant-garde designs firsthand." },
        { icon: "💶", title: "Full DSU Regional Scholarship", desc: "Complete exemption from tuition fees, subsidized student housing, and annual living stipends." }
      ],
      scholarshipInfo: "100% Tuition Waiver + Free University Hostel + ~€8,500/year annual stipend."
    },
    careerScope: {
      description: "Graduates are sought after by premier international architecture studios, municipal planning bodies, and heritage restoration organizations across Europe.",
      roles: ["Architect / Lead Project Designer", "Urban Planner & Smart City Strategist", "Heritage Restoration Consultant", "BIM Coordinator / Computational Designer", "Landscape Architect"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€52,000 – €76,000 / year (Netherlands, Germany, Switzerland)",
      topHiringSectors: ["International Architectural Studios (Renzo Piano, Foster+Partners, Zaha Hadid)", "Urban Planning Authorities & Municipalities", "Historic Heritage Conservation Organizations", "Real Estate Development & Green Construction"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "Direct pathway to professional architectural registration and practice across all 27 European Union member states."
    }
  },

  "food-agriculture": {
    clusterId: "food-agriculture",
    categoryName: "Food Science, Gastronomy & Agricultural Sciences",
    badge: "World Famous 'Made in Italy' • FAO Rome Partner",
    icon: "🌾",
    overview: {
      description: "Examines world-renowned food quality management, gastronomic sciences, sustainable precision agriculture, viticulture and enology (wine science), food packaging innovations, and global food security economics.",
      coreFocus: ["Food Microbiology & Safety Certification (HACCP, ISO)", "Food Processing Technology & Packaging Innovation", "Precision Sustainable Agriculture & Crop Science", "Viticulture & Enology (Wine Sciences)", "Global Food Security & Agri-business Economics"]
    },
    targetAudience: {
      description: "Tailored for graduates in food science, agronomy, agriculture, biochemistry, microbiology, nutrition, or biotechnology looking to lead the sustainable agri-food sector.",
      eligibleDegrees: ["BSc in Food Engineering / Food Science & Technology", "BSc in Agriculture / Agronomy / Horticulture", "BSc in Biochemistry / Microbiology", "BSc in Nutrition & Food Sciences"],
      recommendedCgpa: "Min. 2.65 / 4.00",
      prerequisites: ["Organic Chemistry, Biochemistry & Biology fundamentals", "Basic understanding of microbiology and laboratory techniques", "Interest in sustainable agriculture and industrial food processing"]
    },
    whyStudyInItaly: {
      description: "Italian food quality is celebrated globally. Italy is the world's leading wine producer and culinary trendsetter. Furthermore, the Food and Agriculture Organization of the United Nations (FAO) and WFP are headquartered in Rome.",
      reasons: [
        { icon: "🍕", title: "World Capital of Food Excellence", desc: "Italy's agri-food industry is renowned for rigorous standards, innovation, and PDO/PGI certifications." },
        { icon: "🇺🇳", title: "UN FAO Headquarters in Rome", desc: "Direct access to the Food and Agriculture Organization of the UN and World Food Programme." },
        { icon: "💶", title: "100% Scholarship Coverage", desc: "Full tuition waiver and annual cash stipends provided under regional student welfare programmes." }
      ],
      scholarshipInfo: "100% University fee waiver + €8,000+ living stipend via regional DSU authority."
    },
    careerScope: {
      description: "Graduates secure high-impact roles in multinational food corporations, agricultural technology companies, certification agencies, and international humanitarian bodies.",
      roles: ["Food Quality Assurance Manager", "R&D Food Product Developer", "Agribusiness Supply Chain Specialist", "Viticulturist / Wine Production Lead", "UN / NGO Food Security Analyst"],
      salaryItaly: "€28,000 – €42,000 / year",
      salaryEurope: "€54,000 – €78,000 / year",
      topHiringSectors: ["Global Food Giants (Ferrero, Barilla, Nestlé, Danone)", "UN Agencies (FAO, World Food Programme)", "Agrochemical & Seed Corporations (Syngenta, Bayer)", "Food Safety & Quality Certification Bodies"]
    },
    workRights: {
      visaType: "Italian Graduate Work Search Permit",
      duration: "1 Year Schengen Extension",
      stayBackNote: "Enables international graduates to take up professional roles in Europe's agricultural and food manufacturing sectors."
    }
  },

  "physics-math": {
    clusterId: "physics-math",
    categoryName: "Physics, Mathematics & Material Sciences",
    badge: "Galileo Legacy • Nobel Laureate Labs",
    icon: "🔬",
    overview: {
      description: "Advanced theoretical and experimental exploration of quantum mechanics, astrophysics and cosmology, applied partial differential equations, scientific high-performance computing, and condensed matter nanomaterials.",
      coreFocus: ["Quantum Computing & Quantum Information Theory", "Astrophysics, Gravitational Waves & Cosmology", "Condensed Matter & Nanomaterial Physics", "Scientific Computing & Numerical Simulations", "Applied Mathematics & Complex Systems Analysis"]
    },
    targetAudience: {
      description: "Aimed at graduates in physics, mathematics, theoretical physics, or materials science who want to pursue fundamental scientific breakthroughs or quantitative engineering.",
      eligibleDegrees: ["BSc in Physics", "BSc in Mathematics / Applied Mathematics", "BSc in Astronomy / Astrophysics", "BSc in Engineering Physics / Materials Science"],
      recommendedCgpa: "Min. 2.80 / 4.00 (Competitive research tracks recommend 3.10+)",
      prerequisites: ["Classical Mechanics, Quantum Mechanics, and Electrodynamics", "Linear Algebra, Real and Complex Analysis, Differential Equations", "Computational programming in Python, C++, or Julia"]
    },
    whyStudyInItaly: {
      description: "As the birthplace of Galileo Galilei and Enrico Fermi, Italy remains an elite scientific superpower. Italy hosts the Gran Sasso National Laboratory (world's largest underground research center) and ICTP Trieste, in deep collaboration with CERN.",
      reasons: [
        { icon: "🌌", title: "Gran Sasso Underground Laboratory", desc: "The world's premier underground facility for dark matter and neutrino astrophysics." },
        { icon: "⚛️", title: "Direct Collaborations with CERN", desc: "INFN is a founding partner in the Large Hadron Collider experiments." },
        { icon: "💰", title: "Full DSU Regional Scholarship", desc: "Complete tuition waiver and generous living allowances awarded through regional DSU programs." }
      ],
      scholarshipInfo: "100% Tuition waiver + ~€8,500/year living stipend + campus accommodation support."
    },
    careerScope: {
      description: "Graduates are recruited by leading research institutes, quantum tech startups, quantitative financial trading desks, and optical instrumentation corporations.",
      roles: ["Research Scientist / Postdoctoral Fellow", "Quantitative Researcher / Algorithmic Modeler", "Quantum Computing Software Engineer", "Data & Simulation Engineer", "Optics & Photonics Specialist"],
      salaryItaly: "€32,000 – €46,000 / year",
      salaryEurope: "€65,000 – €92,000 / year",
      topHiringSectors: ["European Research Laboratories (INFN, CNR, CERN)", "Quantum Computing Startups", "Hedge Funds & Quantitative Trading Desks", "Semiconductor & Optical Manufacturing"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit",
      duration: "1 Year Search Period",
      stayBackNote: "Direct pathway to funded European PhD positions or high-paying industrial R&D positions across Schengen Europe."
    }
  },

  "international-relations": {
    clusterId: "international-relations",
    categoryName: "International Relations, Global Governance & Diplomacy",
    badge: "UN & European Diplomacy • Geopolitical Strategy",
    icon: "🌐",
    overview: {
      description: "An interdisciplinary study of global geopolitics, European Union policymaking, multilateral diplomacy, international human rights law, conflict mediation, and international development economics.",
      coreFocus: ["International Law & European Governance", "Geopolitical Strategy & Global Security Analysis", "Conflict Resolution & International Mediation", "Human Rights Advocacy & Refugee Law", "Global Economic Development & Multilateral Aid"]
    },
    targetAudience: {
      description: "For graduates in international relations, political science, law, sociology, or public administration pursuing careers in foreign affairs, diplomacy, and global NGOs.",
      eligibleDegrees: ["BSS in International Relations / Political Science", "LLB / Bachelor of Laws", "BSS in Sociology / Public Administration", "BSc in Economics / Development Studies"],
      recommendedCgpa: "Min. 2.70 / 4.00",
      prerequisites: ["Understanding of contemporary world history and political theories", "Excellent analytical essay writing and debate skills in English", "Interest in international treaties and multilateral diplomacy"]
    },
    whyStudyInItaly: {
      description: "Rome is an epicenter of global diplomacy. The historic Treaty of Rome laid the foundation for the European Union, and Rome hosts three major UN organizations (FAO, WFP, IFAD) alongside world-ranked diplomacy institutes in Bologna, Padua, and Rome.",
      reasons: [
        { icon: "🏛️", title: "Treaty of Rome Historic Diplomatic Hub", desc: "Study European and Mediterranean governance in the historic birthplace of European integration." },
        { icon: "🕊️", title: "Direct Access to UN Headquarters in Rome", desc: "Internship and career opportunities at the UN FAO, World Food Programme, and diplomatic missions." },
        { icon: "💶", title: "Zero Tuition via Regional Grants", desc: "Full tuition exemption and annual living stipends for qualified international candidates." }
      ],
      scholarshipInfo: "100% University fee exemption + up to €8,500/year annual living grant."
    },
    careerScope: {
      description: "Graduates build distinguished careers in diplomatic corps, the United Nations, the European Commission, and leading international think tanks.",
      roles: ["Policy Analyst / Diplomatic Attache", "UN / NGO International Programme Director", "EU Affairs & Public Policy Specialist", "Risk & Geopolitical Intelligence Consultant", "Humanitarian Aid Coordinator"],
      salaryItaly: "€28,000 – €42,000 / year",
      salaryEurope: "€55,000 – €82,000 / year (Brussels, Geneva, Vienna, The Hague)",
      topHiringSectors: ["United Nations Agencies & EU Institutions", "International Non-Governmental Organizations (Amnesty, Red Cross)", "Global Risk & Political Consultancies", "Foreign Ministries & Diplomatic Corps"]
    },
    workRights: {
      visaType: "Italian Graduate Job Search Permit",
      duration: "1 Year Schengen Wide",
      stayBackNote: "Provides a full year to secure qualifying employment in international policy centers such as Brussels, Geneva, Rome, or Vienna."
    }
  },

  "general-studies": {
    clusterId: "general-studies",
    categoryName: "Interdisciplinary & Advanced Academic Studies",
    badge: "Official Degree in English • Full DSU Eligible",
    icon: "🎓",
    overview: {
      description: "An internationally accredited English-taught degree combining rigorous academic theory with practical research projects. Taught by distinguished international faculty, the curriculum prepares students for global employability or doctoral study.",
      coreFocus: ["Interdisciplinary Academic Curriculum", "Applied Research Methodologies", "European Credit Transfer System (ECTS - 120 Credits)", "International Faculty Mentorship", "Direct Path to European Employment or PhD"]
    },
    targetAudience: {
      description: "Open to qualified international students holding a recognized bachelor's degree meeting European entry prerequisites.",
      eligibleDegrees: ["Bachelor's degree in a relevant discipline with minimum 180 ECTS credits", "Diverse academic backgrounds with strong foundational coursework"],
      recommendedCgpa: "Min. 2.60–2.80 / 4.00 (University and programme specific)",
      prerequisites: ["Proof of English proficiency (MOI or IELTS 6.0+)", "Bachelor transcript aligning with European academic requirements"]
    },
    whyStudyInItaly: {
      description: "Italian public universities offer world-class, globally accredited degrees adhering to the Bologna Process. Students benefit from 100% tuition fee waivers and generous annual living stipends through regional DSU scholarships.",
      reasons: [
        { icon: "🌍", title: "Globally Recognized Bologna Degree", desc: "120 ECTS master's or 180 ECTS bachelor's degree recognized seamlessly across the globe." },
        { icon: "💰", title: "100% Tuition Waiver + DSU Cash", desc: "Need-based scholarships cover full tuition fees and provide annual living allowances up to €8,500/year." },
        { icon: "🛂", title: "1-Year European Stay-Back Visa", desc: "12-month post-study visa allowing full-time job search throughout the 27 Schengen countries." }
      ],
      scholarshipInfo: "100% University Tuition Waiver + up to €8,500/year living allowance from regional DSU."
    },
    careerScope: {
      description: "Graduates enjoy strong international mobility, progressing into technical consulting, project management, corporate operations, or European PhD programs.",
      roles: ["Domain Specialist / Associate Consultant", "Project Manager / Technical Lead", "Junior Research Associate", "Corporate Specialist"],
      salaryItaly: "€28,000 – €40,000 / year",
      salaryEurope: "€52,000 – €75,000 / year",
      topHiringSectors: ["European Corporate Enterprises", "Multinational Consultancies", "Academic & Research Institutions", "Public Sector & Non-Profit Organizations"]
    },
    workRights: {
      visaType: "Italian Graduate Stay-Back Permit (Permesso per Ricerca Lavoro)",
      duration: "1 Year Post-Study",
      stayBackNote: "Provides 12 months to seek employment across the Schengen zone, directly convertible to long-term European residency upon signing a contract."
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
  const fallback = SUBJECT_CLUSTERS["general-studies"];
  if (!fallback) throw new Error("General subject guidance is missing");
  if (!subjectName) return fallback;

  const clean = subjectName.toLowerCase();

  for (const rule of CLUSTER_KEYWORDS) {
    if (rule.terms.some((term) => clean.includes(term))) {
      const match = SUBJECT_CLUSTERS[rule.clusterId];
      if (match) return match;
    }
  }

  return fallback;
}
