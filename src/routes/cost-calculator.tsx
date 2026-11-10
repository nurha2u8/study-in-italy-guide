import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { BRAND } from "@/data/brand";
import universitiesData from "@/data/universities.json";
import callsData from "@/data/calls.json";
import { getUniversityImage } from "@/data/university-images";

export const Route = createFileRoute("/cost-calculator")({
  head: () => ({
    meta: [
      { title: "Study in Italy Cost Calculator (All 47 Universities) – Tuition, Living & DSU Savings" },
      { name: "description", content: "Calculate the exact cost of studying in Italy across all 47 Italian universities. Compare tuition fees, application fees, pre-departure visa costs in Bangladesh, monthly living expenses, and DSU scholarship stipends." },
      { property: "og:title", content: "Study in Italy Cost & Living Expense Calculator – All 47 Universities" },
      { property: "og:description", content: "Compare tuition fees, application fees, and living costs for Milan, Rome, Turin, Bologna, Padua, and all 47 Italian public universities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CostCalculator,
});

export interface UniversityCostItem {
  slug: string;
  name: string;
  city: string;
  region: string;
  tier: "High" | "Medium" | "Low";
  applicationFeeEur: number;
  annualTuitionStandardEur: number;
  annualTuitionWithDsuEur: number;
  dsuAgency: string;
  annualDsuStipendEur: number;
  baseRentSingle: number;
  baseRentShared: number;
  baseRentDorm: number;
  monthlyTransit: number;
  groceriesBase: number;
}

// City tier standards across Italy
const CITY_PROFILES: Record<string, {
  tier: "High" | "Medium" | "Low";
  baseRentSingle: number;
  baseRentShared: number;
  baseRentDorm: number;
  monthlyTransit: number;
  groceriesBase: number;
}> = {
  // High Tier
  "Milan": { tier: "High", baseRentSingle: 650, baseRentShared: 400, baseRentDorm: 250, monthlyTransit: 22, groceriesBase: 220 },
  "Rome": { tier: "High", baseRentSingle: 550, baseRentShared: 350, baseRentDorm: 220, monthlyTransit: 35, groceriesBase: 210 },
  "Florence": { tier: "High", baseRentSingle: 550, baseRentShared: 360, baseRentDorm: 220, monthlyTransit: 28, groceriesBase: 210 },
  "Venice": { tier: "High", baseRentSingle: 540, baseRentShared: 350, baseRentDorm: 210, monthlyTransit: 25, groceriesBase: 210 },
  "Bologna": { tier: "High", baseRentSingle: 520, baseRentShared: 340, baseRentDorm: 210, monthlyTransit: 27, groceriesBase: 210 },
  "Bolzano": { tier: "High", baseRentSingle: 580, baseRentShared: 380, baseRentDorm: 230, monthlyTransit: 25, groceriesBase: 220 },

  // Medium Tier
  "Turin": { tier: "Medium", baseRentSingle: 450, baseRentShared: 280, baseRentDorm: 190, monthlyTransit: 25, groceriesBase: 190 },
  "Padua": { tier: "Medium", baseRentSingle: 440, baseRentShared: 270, baseRentDorm: 180, monthlyTransit: 24, groceriesBase: 190 },
  "Genoa": { tier: "Medium", baseRentSingle: 400, baseRentShared: 250, baseRentDorm: 170, monthlyTransit: 25, groceriesBase: 180 },
  "Pisa": { tier: "Medium", baseRentSingle: 390, baseRentShared: 250, baseRentDorm: 170, monthlyTransit: 22, groceriesBase: 180 },
  "Pavia": { tier: "Medium", baseRentSingle: 420, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 20, groceriesBase: 190 },
  "Bergamo": { tier: "Medium", baseRentSingle: 420, baseRentShared: 270, baseRentDorm: 180, monthlyTransit: 22, groceriesBase: 190 },
  "Brescia": { tier: "Medium", baseRentSingle: 410, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 22, groceriesBase: 190 },
  "Verona": { tier: "Medium", baseRentSingle: 430, baseRentShared: 270, baseRentDorm: 180, monthlyTransit: 24, groceriesBase: 190 },
  "Trento": { tier: "Medium", baseRentSingle: 460, baseRentShared: 290, baseRentDorm: 190, monthlyTransit: 20, groceriesBase: 200 },
  "Trieste": { tier: "Medium", baseRentSingle: 390, baseRentShared: 240, baseRentDorm: 170, monthlyTransit: 20, groceriesBase: 180 },
  "Udine": { tier: "Medium", baseRentSingle: 380, baseRentShared: 230, baseRentDorm: 160, monthlyTransit: 20, groceriesBase: 180 },
  "Ferrara": { tier: "Medium", baseRentSingle: 380, baseRentShared: 240, baseRentDorm: 170, monthlyTransit: 20, groceriesBase: 180 },
  "Parma": { tier: "Medium", baseRentSingle: 420, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 22, groceriesBase: 190 },
  "Modena": { tier: "Medium", baseRentSingle: 420, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 22, groceriesBase: 190 },
  "Siena": { tier: "Medium", baseRentSingle: 410, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 20, groceriesBase: 190 },
  "Perugia": { tier: "Medium", baseRentSingle: 360, baseRentShared: 230, baseRentDorm: 160, monthlyTransit: 20, groceriesBase: 180 },
  "Ancona": { tier: "Medium", baseRentSingle: 370, baseRentShared: 230, baseRentDorm: 160, monthlyTransit: 20, groceriesBase: 180 },
  "Macerata": { tier: "Medium", baseRentSingle: 340, baseRentShared: 210, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 170 },
  "Camerino": { tier: "Medium", baseRentSingle: 320, baseRentShared: 190, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 165 },
  "Urbino": { tier: "Medium", baseRentSingle: 350, baseRentShared: 220, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 170 },
  "L'Aquila": { tier: "Medium", baseRentSingle: 330, baseRentShared: 200, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 170 },
  "Viterbo": { tier: "Medium", baseRentSingle: 340, baseRentShared: 210, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 170 },

  // Low Tier (Southern & Island Cities)
  "Naples": { tier: "Low", baseRentSingle: 350, baseRentShared: 220, baseRentDorm: 160, monthlyTransit: 20, groceriesBase: 160 },
  "Bari": { tier: "Low", baseRentSingle: 340, baseRentShared: 210, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 160 },
  "Palermo": { tier: "Low", baseRentSingle: 300, baseRentShared: 190, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 150 },
  "Messina": { tier: "Low", baseRentSingle: 280, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  "Catania": { tier: "Low", baseRentSingle: 300, baseRentShared: 190, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 155 },
  "Salerno": { tier: "Low", baseRentSingle: 320, baseRentShared: 200, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 160 },
  "Caserta": { tier: "Low", baseRentSingle: 280, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 16, groceriesBase: 150 },
  "Lecce": { tier: "Low", baseRentSingle: 300, baseRentShared: 190, baseRentDorm: 150, monthlyTransit: 15, groceriesBase: 155 },
  "Foggia": { tier: "Low", baseRentSingle: 280, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  "Reggio Calabria": { tier: "Low", baseRentSingle: 270, baseRentShared: 170, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  "Cosenza": { tier: "Low", baseRentSingle: 260, baseRentShared: 160, baseRentDorm: 130, monthlyTransit: 15, groceriesBase: 145 },
  "Catanzaro": { tier: "Low", baseRentSingle: 270, baseRentShared: 170, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  "Potenza": { tier: "Low", baseRentSingle: 280, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  "Sassari": { tier: "Low", baseRentSingle: 290, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 16, groceriesBase: 155 },
  "Cagliari": { tier: "Low", baseRentSingle: 330, baseRentShared: 210, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 160 },
  "Teramo": { tier: "Low", baseRentSingle: 290, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 155 },
  "Campobasso": { tier: "Low", baseRentSingle: 280, baseRentShared: 170, baseRentDorm: 135, monthlyTransit: 15, groceriesBase: 150 },
};

// Regional DSU Agency mapping
const REGION_DSU: Record<string, { agency: string; annualStipend: number }> = {
  "Lombardy": { agency: "DSU Lombardia / EDISU Pavia", annualStipend: 7800 },
  "Lazio": { agency: "LazioDiSCo", annualStipend: 7655 },
  "Emilia-Romagna": { agency: "ER.GO", annualStipend: 7800 },
  "Veneto": { agency: "ESU (Padova / Venezia / Verona)", annualStipend: 7800 },
  "Piedmont": { agency: "EDISU Piemonte", annualStipend: 7800 },
  "Tuscany": { agency: "DSU Toscana", annualStipend: 7800 },
  "Liguria": { agency: "ALiSEO Liguria", annualStipend: 7400 },
  "Campania": { agency: "ADISURC Campania", annualStipend: 7400 },
  "Sicily": { agency: "ERSU (Palermo / Messina / Catania)", annualStipend: 7400 },
  "Apulia": { agency: "ADISU Puglia", annualStipend: 7500 },
  "Friuli-Venezia Giulia": { agency: "ARDiS FVG", annualStipend: 7600 },
  "Marche": { agency: "ERDIS Marche", annualStipend: 7500 },
  "Umbria": { agency: "ADiSU Umbria", annualStipend: 7500 },
  "Calabria": { agency: "Centro Residenziale UNICAL / Reggio", annualStipend: 7400 },
  "Abruzzo": { agency: "ADSU (L'Aquila / Teramo / Chieti)", annualStipend: 7400 },
  "Trentino-Alto Adige": { agency: "Opera Universitaria Trento", annualStipend: 8500 },
  "Sardinia": { agency: "ERSU (Cagliari / Sassari)", annualStipend: 7400 },
};

// Application fee parser helper
function getApplicationFee(slug: string): number {
  const c = (callsData as any[]).find((x) => x.university_slug === slug);
  if (!c || !c.fee) return 30; // standard default
  const s = String(c.fee).toLowerCase();
  if (s.includes("free") || s.includes("no fee") || s === "0") return 0;
  const num = parseInt(s.replace(/[^\d]/g, ""), 10);
  return isNaN(num) ? 30 : num;
}

// Build list of all 47 universities
const ALL_UNIVERSITIES: UniversityCostItem[] = (universitiesData as any[]).map((u) => {
  const profile = CITY_PROFILES[u.city] || {
    tier: "Medium" as const,
    baseRentSingle: 380,
    baseRentShared: 240,
    baseRentDorm: 170,
    monthlyTransit: 20,
    groceriesBase: 180,
  };

  const regDsu = REGION_DSU[u.region] || { agency: "Regional DSU Agency", annualStipend: 7500 };
  const appFee = getApplicationFee(u.slug);

  // Standard tuition estimate: Polytechs/top north €2800-€3890; general €1500-€2600; south €1000-€1800
  let standardTuition = 2200;
  if (u.slug.includes("polimi") || u.slug.includes("polito")) standardTuition = 3890;
  else if (u.slug.includes("bologna") || u.slug.includes("padua") || u.slug.includes("sapienza")) standardTuition = 2800;
  else if (profile.tier === "Low") standardTuition = 1400;

  return {
    slug: u.slug,
    name: u.name,
    city: u.city,
    region: u.region,
    tier: profile.tier,
    applicationFeeEur: appFee,
    annualTuitionStandardEur: standardTuition,
    annualTuitionWithDsuEur: 156, // Fixed statutory regional stamp duty in Italy
    dsuAgency: regDsu.agency,
    annualDsuStipendEur: regDsu.annualStipend,
    baseRentSingle: profile.baseRentSingle,
    baseRentShared: profile.baseRentShared,
    baseRentDorm: profile.baseRentDorm,
    monthlyTransit: profile.monthlyTransit,
    groceriesBase: profile.groceriesBase,
  };
}).sort((a, b) => a.name.localeCompare(b.name));

function CostCalculator() {
  // Selected University
  const [selectedSlug, setSelectedSlug] = useState<string>("polimi");
  const [degreeLevel, setDegreeLevel] = useState<"bachelors" | "masters">("masters");
  const [roomType, setRoomType] = useState<"single" | "shared" | "dorm">("shared");
  const [hasScholarship, setHasScholarship] = useState<boolean>(true);
  const [foodLifestyle, setFoodLifestyle] = useState<"home" | "mixed">("home");
  const [currency, setCurrency] = useState<"EUR" | "BDT">("BDT");
  const [exchangeRate, setExchangeRate] = useState<number>(132); // 1 EUR = ~132 BDT
  const [tableSearch, setTableSearch] = useState<string>("");
  const [tableTierFilter, setTableTierFilter] = useState<string>("all");

  const uni = useMemo(() => {
    return ALL_UNIVERSITIES.find((u) => u.slug === selectedSlug) || ALL_UNIVERSITIES[0]!;
  }, [selectedSlug]);

  // Monthly breakdown calculation
  const monthlyRent = useMemo(() => {
    if (roomType === "single") return uni.baseRentSingle;
    if (roomType === "dorm") return uni.baseRentDorm;
    return uni.baseRentShared;
  }, [uni, roomType]);

  const monthlyFood = useMemo(() => {
    return foodLifestyle === "home" ? uni.groceriesBase : uni.groceriesBase + 100;
  }, [uni, foodLifestyle]);

  const monthlyTransit = uni.monthlyTransit;
  const monthlySimInternet = 15; // Mobile SIM + Home Wifi share
  const monthlyPersonalMisc = 60; // Clothes, study materials, coffee

  const totalMonthlyLivingCost = monthlyRent + monthlyFood + monthlyTransit + monthlySimInternet + monthlyPersonalMisc;

  // Pre-arrival costs in Bangladesh
  const preArrivalItems = useMemo(() => [
    { name: `${uni.name} Application Fee`, eur: uni.applicationFeeEur, bdt: uni.applicationFeeEur * exchangeRate },
    { name: "IELTS / Language Exam (British Council / IDP)", eur: 190, bdt: 25000 },
    { name: "CIMEA Statement of Comparability / Verification", eur: 200, bdt: 200 * exchangeRate },
    { name: "Ministry Legalization & Italian Translation", eur: 150, bdt: 20000 },
    { name: "Italian Embassy Visa Fee", eur: 50, bdt: 6600 },
    { name: "VFS Global Appointment & Biometric Fees", eur: 45, bdt: 6000 },
    { name: "Medical Travel Insurance (90 Days Entry)", eur: 120, bdt: 15800 },
    { name: "One-Way Flight Ticket (Dhaka → Italy)", eur: 550, bdt: 72000 },
  ], [uni, exchangeRate]);

  const totalPreArrivalEur = useMemo(() => preArrivalItems.reduce((acc, it) => acc + it.eur, 0), [preArrivalItems]);
  const totalPreArrivalBdt = useMemo(() => preArrivalItems.reduce((acc, it) => acc + it.bdt, 0), [preArrivalItems]);

  // Landing & Settlement Month 1
  const settlementItems = useMemo(() => [
    { name: "Apartment Security Deposit (usually 2 months)", eur: monthlyRent * 2 },
    { name: "First Month Rent", eur: monthlyRent },
    { name: "Permesso di Soggiorno (Residence Permit Postal Kit)", eur: 118 },
    { name: "Codice Fiscale (Italian Tax Code)", eur: 0 },
    { name: "Italian SIM Card & Initial Activation", eur: 15 },
    { name: "Public Transit Card Registration", eur: 10 },
    { name: "Italian Health Registration (SSN or Private Student Policy)", eur: hasScholarship ? 150 : 700 },
  ], [monthlyRent, hasScholarship]);

  const totalSettlementEur = useMemo(() => settlementItems.reduce((acc, it) => acc + it.eur, 0), [settlementItems]);

  // DSU Scholarship benefit
  const annualDsuStipend = uni.annualDsuStipendEur;
  const monthlyDsuBenefitEur = Math.round(annualDsuStipend / 12); // ~650€/mo

  const netMonthlyCostWithScholarship = Math.max(0, totalMonthlyLivingCost - (hasScholarship ? monthlyDsuBenefitEur : 0));

  const formatMoney = (eur: number) => {
    if (currency === "BDT") {
      const bdt = Math.round(eur * exchangeRate);
      return `BDT ${bdt.toLocaleString("en-US")}`;
    }
    return `€ ${eur.toLocaleString("en-US")}`;
  };

  // Table filtering
  const tableFiltered = useMemo(() => {
    return ALL_UNIVERSITIES.filter((u) => {
      if (tableTierFilter !== "all" && u.tier !== tableTierFilter) return false;
      if (tableSearch.trim()) {
        const q = tableSearch.toLowerCase();
        return u.name.toLowerCase().includes(q) || u.city.toLowerCase().includes(q) || u.region.toLowerCase().includes(q);
      }
      return true;
    });
  }, [tableSearch, tableTierFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Title & Currency Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-olive bg-olive/10 px-3 py-1 rounded-full">
            All 47 Italian Universities Included
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
            Study in Italy Cost Calculator
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Calculate your exact financial budget for studying in Italy: university tuition fees, pre-departure visa expenses in Bangladesh, initial landing costs, and monthly living budget with DSU scholarship offsets.
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-2 rounded-2xl border bg-card p-1.5 shadow-sm">
          <button
            onClick={() => setCurrency("BDT")}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              currency === "BDT" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            BDT (Taka)
          </button>
          <button
            onClick={() => setCurrency("EUR")}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              currency === "EUR" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            € EUR (Euro)
          </button>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1.4fr]">
        {/* Left Column: University & Preference Selection */}
        <div className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-soft space-y-5">
            <h2 className="text-lg font-bold text-foreground">1. Select Target University & Profile</h2>

            {/* University Selection Dropdown */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-foreground">
                  Target Italian University ({ALL_UNIVERSITIES.length} Available)
                </label>
                <span className="text-[11px] font-semibold text-olive">{uni.region}</span>
              </div>
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {ALL_UNIVERSITIES.map((u) => (
                  <option key={u.slug} value={u.slug}>
                    {u.name} — {u.city} ({u.tier} Cost)
                  </option>
                ))}
              </select>
            </div>

            {/* University Campus Snapshot */}
            {(() => {
              const uniImg = getUniversityImage(uni.slug);
              return (
                <div className="relative h-28 w-full overflow-hidden rounded-xl border border-border/70 bg-muted">
                  <img
                    src={uniImg.campusImage}
                    alt={uniImg.alt}
                    className="h-full w-full object-cover transition duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                    <span className="font-semibold drop-shadow-sm truncate max-w-[210px]" title={uniImg.caption}>
                      🏛️ {uniImg.caption}
                    </span>
                    <span className="shrink-0 bg-white/20 backdrop-blur-md rounded px-2 py-0.5 text-[10px] font-bold">
                      {uni.tier} Cost Tier
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* University Fee & Scholarship Snapshot Badge */}
            <div className="rounded-2xl border bg-muted/40 p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Application Fee:</span>
                <span className="font-bold text-foreground">
                  {uni.applicationFeeEur === 0 ? "Free Application (€0)" : `€${uni.applicationFeeEur} (~${formatMoney(uni.applicationFeeEur)})`}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Tuition Fee with DSU:</span>
                <span className="font-bold text-emerald-700">€156 / year (100% Waived)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Tuition without DSU:</span>
                <span className="font-semibold text-foreground">~{formatMoney(uni.annualTuitionStandardEur)} / year</span>
              </div>
              <div className="flex justify-between items-center border-t border-border/60 pt-2">
                <span className="text-muted-foreground">Regional DSU Agency:</span>
                <span className="font-bold text-olive">{uni.dsuAgency}</span>
              </div>
            </div>

            {/* Degree Level */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Degree Level</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDegreeLevel("masters")}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    degreeLevel === "masters" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  Master's (2 Years)
                </button>
                <button
                  type="button"
                  onClick={() => setDegreeLevel("bachelors")}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    degreeLevel === "bachelors" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  Bachelor's (3 Years)
                </button>
              </div>
            </div>

            {/* Accommodation Type */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Accommodation Style</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRoomType("shared")}
                  className={`rounded-xl border p-2 text-center transition ${
                    roomType === "shared" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  <p className="text-xs font-bold">Shared Room</p>
                  <p className="text-[10px] opacity-80 mt-0.5">Most common</p>
                </button>

                <button
                  type="button"
                  onClick={() => setRoomType("single")}
                  className={`rounded-xl border p-2 text-center transition ${
                    roomType === "single" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  <p className="text-xs font-bold">Single Room</p>
                  <p className="text-[10px] opacity-80 mt-0.5">Private room</p>
                </button>

                <button
                  type="button"
                  onClick={() => setRoomType("dorm")}
                  className={`rounded-xl border p-2 text-center transition ${
                    roomType === "dorm" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  <p className="text-xs font-bold">DSU Dorm</p>
                  <p className="text-[10px] opacity-80 mt-0.5">Subsidized</p>
                </button>
              </div>
            </div>

            {/* DSU Regional Scholarship Toggle */}
            <div className="rounded-2xl border border-olive/30 bg-olive/5 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasScholarship}
                  onChange={(e) => setHasScholarship(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded text-olive"
                />
                <div>
                  <span className="text-xs font-bold text-foreground">
                    Applying for DSU Regional Scholarship? (Recommended)
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    Most Bangladeshi students qualify based on family income (ISEE &lt; €27,000). DSU gives you <strong>100% tuition waiver</strong>, up to <strong>{formatMoney(uni.annualDsuStipendEur)}/yr cash in your bank</strong>, and <strong>1 free meal per day</strong>.
                  </p>
                </div>
              </label>
            </div>

            {/* Food Style */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Food & Groceries</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFoodLifestyle("home")}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    foodLifestyle === "home" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  Cooking at Home (~{formatMoney(uni.groceriesBase)}/mo)
                </button>
                <button
                  type="button"
                  onClick={() => setFoodLifestyle("mixed")}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    foodLifestyle === "mixed" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  Mixed + Dining Out (~{formatMoney(uni.groceriesBase + 100)}/mo)
                </button>
              </div>
            </div>

            {/* Exchange Rate Adjustment */}
            {currency === "BDT" && (
              <div className="pt-2 border-t text-[11px] text-muted-foreground flex items-center justify-between">
                <span>Calculated at 1 EUR = {exchangeRate} BDT</span>
                <button
                  type="button"
                  onClick={() => {
                    const r = prompt("Enter exchange rate (BDT per EUR):", exchangeRate.toString());
                    if (r && !isNaN(parseFloat(r))) setExchangeRate(parseFloat(r));
                  }}
                  className="text-primary underline font-semibold"
                >
                  Adjust Rate
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Calculated Results & Summary */}
        <div className="space-y-6">
          {/* Key Net Monthly Output Card */}
          <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 shadow-soft">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Estimated Monthly Living Budget</span>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-4xl font-black text-foreground">
                  {formatMoney(hasScholarship ? netMonthlyCostWithScholarship : totalMonthlyLivingCost)}
                  <span className="text-sm font-semibold text-muted-foreground"> / month</span>
                </p>
                {hasScholarship && (
                  <p className="mt-1 text-xs text-olive font-bold">
                    ✓ Reduced by ~{formatMoney(monthlyDsuBenefitEur)}/mo via DSU Scholarship Stipend!
                  </p>
                )}
              </div>

              <div className="text-right">
                <span className="text-xs text-muted-foreground">Campus Location</span>
                <p className="text-sm font-bold text-foreground">{uni.city} ({uni.tier} Cost Tier)</p>
              </div>
            </div>

            {/* Cost Breakdown Progress Bars */}
            <div className="mt-6 space-y-3 pt-4 border-t border-border/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">🏠 Rent & Utilities ({roomType})</span>
                <span className="font-bold text-foreground">{formatMoney(monthlyRent)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">🥗 Groceries & Meals</span>
                <span className="font-bold text-foreground">{formatMoney(monthlyFood)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">🚇 City Student Transit Pass</span>
                <span className="font-bold text-foreground">{formatMoney(monthlyTransit)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">📱 SIM Card & Mobile Data</span>
                <span className="font-bold text-foreground">{formatMoney(monthlySimInternet)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">☕ Personal & Study Expenses</span>
                <span className="font-bold text-foreground">{formatMoney(monthlyPersonalMisc)}</span>
              </div>
            </div>
          </div>

          {/* Phase 1: Pre-Arrival Costs (In Bangladesh) */}
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-foreground text-sm">
                ✈️ Pre-Arrival Expenses (In Bangladesh)
              </h3>
              <span className="text-xs font-black text-primary">
                {currency === "BDT" ? `BDT ${totalPreArrivalBdt.toLocaleString("en-US")}` : `€ ${totalPreArrivalEur}`}
              </span>
            </div>

            <ul className="mt-3 divide-y divide-border/60 text-xs text-muted-foreground">
              {preArrivalItems.map((item, idx) => (
                <li key={idx} className="py-2 flex justify-between items-center">
                  <span>{item.name}</span>
                  <span className="font-semibold text-foreground">
                    {currency === "BDT" ? `BDT ${item.bdt.toLocaleString("en-US")}` : `€ ${item.eur}`}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl bg-muted/60 p-3 text-[11px] text-muted-foreground">
              💡 <em>Note:</em> The Italian Embassy requires a personal bank balance showing approximately <strong>€6,000 (~800,000 BDT)</strong> as proof of subsistence, which stays in your own bank account.
            </div>
          </div>

          {/* Phase 2: Landing & Settlement Month 1 */}
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-foreground text-sm">
                🧳 Month 1 Settlement in {uni.city}
              </h3>
              <span className="text-xs font-black text-primary">
                {formatMoney(totalSettlementEur)}
              </span>
            </div>

            <ul className="mt-3 divide-y divide-border/60 text-xs text-muted-foreground">
              {settlementItems.map((item, idx) => (
                <li key={idx} className="py-2 flex justify-between items-center">
                  <span>{item.name}</span>
                  <span className="font-semibold text-foreground">{formatMoney(item.eur)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Consultation CTA */}
          <div className="rounded-2xl border border-olive/30 bg-olive/10 p-5 text-center sm:text-left sm:flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-foreground">Want a personalized budget review for {uni.name}?</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Our helpline assesses your bank statement, translation, and DSU scholarship eligibility for free.
              </p>
            </div>
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                `Hello! I calculated costs for ${uni.name} (${uni.city}). I would like guidance on application deadlines and DSU scholarship.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 sm:mt-0 inline-block shrink-0 rounded-full bg-olive px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-olive/90 transition"
            >
              Consult with Advisor ↗
            </a>
          </div>
        </div>
      </div>

      {/* ALL 47 UNIVERSITIES EXPENSE COMPARISON TABLE */}
      <div className="mt-16 rounded-3xl border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Comprehensive Comparison</span>
            <h2 className="text-xl font-bold text-foreground mt-0.5">
              All 47 Italian Public Universities Expense Table
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Compare application fees, standard annual tuition, DSU regional scholarship support, and estimated monthly living costs across all Italian campuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={tableTierFilter}
              onChange={(e) => setTableTierFilter(e.target.value)}
              className="rounded-full border bg-background px-3 py-1.5 text-xs font-semibold"
            >
              <option value="all">All Cost Tiers</option>
              <option value="High">High Cost (Milan, Rome, Bologna...)</option>
              <option value="Medium">Medium Cost (Turin, Padua, Genoa...)</option>
              <option value="Low">Low Cost (Naples, Bari, Sicily...)</option>
            </select>

            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Search university or city..."
              className="rounded-full border bg-background px-4 py-1.5 text-xs shadow-sm w-48 sm:w-56"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">University</th>
                <th className="px-3 py-3">City & Region</th>
                <th className="px-3 py-3">Cost Tier</th>
                <th className="px-3 py-3">Application Fee</th>
                <th className="px-3 py-3">Tuition (With DSU)</th>
                <th className="px-3 py-3">Tuition (Standard)</th>
                <th className="px-3 py-3">Est. Monthly Living</th>
                <th className="px-3 py-3">DSU Agency</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {tableFiltered.map((item) => {
                const isSelected = item.slug === selectedSlug;
                const monthlyTotal = item.baseRentShared + item.groceriesBase + item.monthlyTransit + 75;
                return (
                  <tr
                    key={item.slug}
                    className={`hover:bg-muted/40 transition ${isSelected ? "bg-primary/5 font-semibold" : ""}`}
                  >
                    <td className="px-4 py-3 font-bold text-foreground">
                      {item.name}
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {item.city}, {item.region}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.tier === "High" ? "bg-red-50 text-red-700 border border-red-200" :
                        item.tier === "Medium" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                        "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}>
                        {item.tier} Cost
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {item.applicationFeeEur === 0 ? (
                        <span className="text-emerald-700 font-bold">€0 Free</span>
                      ) : (
                        `€${item.applicationFeeEur}`
                      )}
                    </td>
                    <td className="px-3 py-3 text-emerald-700 font-bold">
                      €156 / yr
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      ~{formatMoney(item.annualTuitionStandardEur)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-foreground">
                      ~{formatMoney(monthlyTotal)}/mo
                    </td>
                    <td className="px-3 py-3 text-muted-foreground text-[11px]">
                      {item.dsuAgency}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSlug(item.slug);
                          window.scrollTo({ top: 180, behavior: "smooth" });
                        }}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
                        }`}
                      >
                        {isSelected ? "Active ✓" : "Calculate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
