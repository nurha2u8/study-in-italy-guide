import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { BRAND } from "@/data/brand";

export const Route = createFileRoute("/cost-calculator")({
  head: () => ({
    meta: [
      { title: "Study in Italy Cost Calculator – Tuition, Living Expenses & DSU Savings" },
      { name: "description", content: "Calculate the exact cost of studying in Italy from Bangladesh. Compare pre-arrival expenses, monthly rent, food, health insurance, and DSU scholarship stipends." },
      { property: "og:title", content: "Study in Italy Cost & Living Expense Calculator" },
      { property: "og:description", content: "Estimate pre-arrival visa costs, monthly living expenses in Milan, Rome, Turin, Bologna, and see how DSU scholarships cover your degree." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CostCalculator,
});

interface CityTier {
  name: string;
  region: string;
  tier: "High" | "Medium" | "Low";
  baseRentSingle: number;
  baseRentShared: number;
  baseRentDorm: number;
  monthlyTransit: number;
  groceriesBase: number;
}

const CITIES: CityTier[] = [
  { name: "Milano (Milan)", region: "Lombardia", tier: "High", baseRentSingle: 650, baseRentShared: 400, baseRentDorm: 250, monthlyTransit: 22, groceriesBase: 220 },
  { name: "Roma (Rome)", region: "Lazio", tier: "High", baseRentSingle: 550, baseRentShared: 350, baseRentDorm: 220, monthlyTransit: 35, groceriesBase: 210 },
  { name: "Bologna", region: "Emilia-Romagna", tier: "Medium", baseRentSingle: 500, baseRentShared: 330, baseRentDorm: 200, monthlyTransit: 27, groceriesBase: 200 },
  { name: "Torino (Turin)", region: "Piemonte", tier: "Medium", baseRentSingle: 450, baseRentShared: 280, baseRentDorm: 190, monthlyTransit: 25, groceriesBase: 190 },
  { name: "Padova (Padua)", region: "Veneto", tier: "Medium", baseRentSingle: 420, baseRentShared: 270, baseRentDorm: 180, monthlyTransit: 24, groceriesBase: 190 },
  { name: "Firenze (Florence)", region: "Toscana", tier: "High", baseRentSingle: 550, baseRentShared: 360, baseRentDorm: 220, monthlyTransit: 28, groceriesBase: 210 },
  { name: "Pisa", region: "Toscana", tier: "Medium", baseRentSingle: 380, baseRentShared: 250, baseRentDorm: 170, monthlyTransit: 22, groceriesBase: 180 },
  { name: "Genova (Genoa)", region: "Liguria", tier: "Medium", baseRentSingle: 390, baseRentShared: 250, baseRentDorm: 170, monthlyTransit: 25, groceriesBase: 180 },
  { name: "Pavia", region: "Lombardia", tier: "Medium", baseRentSingle: 400, baseRentShared: 260, baseRentDorm: 180, monthlyTransit: 20, groceriesBase: 190 },
  { name: "Napoli (Naples)", region: "Campania", tier: "Low", baseRentSingle: 350, baseRentShared: 220, baseRentDorm: 160, monthlyTransit: 20, groceriesBase: 160 },
  { name: "Messina", region: "Sicilia", tier: "Low", baseRentSingle: 280, baseRentShared: 180, baseRentDorm: 140, monthlyTransit: 15, groceriesBase: 150 },
  { name: "Palermo", region: "Sicilia", tier: "Low", baseRentSingle: 300, baseRentShared: 190, baseRentDorm: 150, monthlyTransit: 18, groceriesBase: 150 },
];

function CostCalculator() {
  // Input parameters
  const [selectedCityName, setSelectedCityName] = useState("Milano (Milan)");
  const [degreeLevel, setDegreeLevel] = useState<"bachelors" | "masters">("masters");
  const [roomType, setRoomType] = useState<"single" | "shared" | "dorm">("shared");
  const [hasScholarship, setHasScholarship] = useState(true);
  const [foodLifestyle, setFoodLifestyle] = useState<"home" | "mixed">("home");
  const [currency, setCurrency] = useState<"EUR" | "BDT">("BDT");
  const [exchangeRate, setExchangeRate] = useState(132); // 1 EUR = ~132 BDT

  const city = useMemo(() => {
    return CITIES.find((c) => c.name === selectedCityName) || CITIES[0]!;
  }, [selectedCityName]);

  // Monthly breakdown calculation
  const monthlyRent = useMemo(() => {
    if (roomType === "single") return city.baseRentSingle;
    if (roomType === "dorm") return city.baseRentDorm;
    return city.baseRentShared;
  }, [city, roomType]);

  const monthlyFood = useMemo(() => {
    return foodLifestyle === "home" ? city.groceriesBase : city.groceriesBase + 100;
  }, [city, foodLifestyle]);

  const monthlyTransit = city.monthlyTransit;
  const monthlySimInternet = 15; // Mobile SIM + Home Wifi share
  const monthlyPersonalMisc = 60; // Clothes, study materials, coffee

  const totalMonthlyLivingCost = monthlyRent + monthlyFood + monthlyTransit + monthlySimInternet + monthlyPersonalMisc;

  // Pre-arrival costs in Bangladesh (Fixed estimates)
  const preArrivalItems = useMemo(() => [
    { name: "University Application Fees (3 portals avg.)", eur: 90, bdt: 90 * exchangeRate },
    { name: "IELTS / Language Test Exam", eur: 190, bdt: 25000 },
    { name: "CIMEA Statement of Comparability / Verification", eur: 200, bdt: 200 * exchangeRate },
    { name: "Ministry Legalization & Italian Translation", eur: 150, bdt: 20000 },
    { name: "Italian Embassy Visa Fee", eur: 50, bdt: 6600 },
    { name: "VFS Global Appointment & Biometric Fees", eur: 45, bdt: 6000 },
    { name: "Medical Travel Insurance (90 Days Entry)", eur: 120, bdt: 15800 },
    { name: "One-Way Flight Ticket (Dhaka → Italy)", eur: 550, bdt: 72000 },
  ], [exchangeRate]);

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

  // Scholarship Financial Aid Offset
  // DSU Regional Scholarship gives tuition waiver + stipend + free meal
  const annualDsuStipendEur = 7800; // ~7,800€/year for off-site international students
  const monthlyDsuBenefitEur = Math.round(annualDsuStipendEur / 12); // ~650€/mo

  const netMonthlyCostWithScholarship = Math.max(0, totalMonthlyLivingCost - (hasScholarship ? monthlyDsuBenefitEur : 0));

  const formatMoney = (eur: number) => {
    if (currency === "BDT") {
      const bdt = Math.round(eur * exchangeRate);
      return `৳ ${bdt.toLocaleString("en-BD")}`;
    }
    return `€ ${eur.toLocaleString("en-US")}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Title & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-olive bg-olive/10 px-3 py-1 rounded-full">
            Financial Assessment Tool
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
            Study in Italy Cost Calculator
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Calculate your exact financial budget for studying in Italy: pre-departure visa expenses in Bangladesh, initial landing costs, and monthly living budget with DSU scholarship offsets.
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
            ৳ BDT (Taka)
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
        {/* Left Column: Interactive Preferences Form */}
        <div className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-soft space-y-5">
            <h2 className="text-lg font-bold text-foreground">1. Select Your Profile & Location</h2>

            {/* City Selection */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                Target Italian University City
              </label>
              <select
                value={selectedCityName}
                onChange={(e) => setSelectedCityName(e.target.value)}
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-xs font-semibold"
              >
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} — {c.tier} Cost Tier ({c.region})
                  </option>
                ))}
              </select>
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
                    Most Bangladeshi students qualify based on family income (ISEE &lt; €27,000). DSU provides a <strong>100% tuition fee waiver</strong>, up to <strong>€7,800/yr cash stipend</strong>, and <strong>1 free meal per day</strong>.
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
                  Cooking at Home (~{formatMoney(city.groceriesBase)}/mo)
                </button>
                <button
                  type="button"
                  onClick={() => setFoodLifestyle("mixed")}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    foodLifestyle === "mixed" ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground"
                  }`}
                >
                  Mixed + Dining Out (~{formatMoney(city.groceriesBase + 100)}/mo)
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
                <span className="text-xs text-muted-foreground">Location Tier</span>
                <p className="text-sm font-bold text-foreground">{city.name} ({city.tier} Cost)</p>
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
                {currency === "BDT" ? `৳ ${totalPreArrivalBdt.toLocaleString("en-BD")}` : `€ ${totalPreArrivalEur}`}
              </span>
            </div>

            <ul className="mt-3 divide-y divide-border/60 text-xs text-muted-foreground">
              {preArrivalItems.map((item, idx) => (
                <li key={idx} className="py-2 flex justify-between items-center">
                  <span>{item.name}</span>
                  <span className="font-semibold text-foreground">
                    {currency === "BDT" ? `৳ ${item.bdt.toLocaleString("en-BD")}` : `€ ${item.eur}`}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl bg-muted/60 p-3 text-[11px] text-muted-foreground">
              💡 <em>Note:</em> The Italian Embassy requires a bank statement showing approximately <strong>€6,000 (~8,00,000 ৳)</strong> as living financial proof, which remains in your personal bank account.
            </div>
          </div>

          {/* Phase 2: Landing & Settlement Month 1 */}
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-foreground text-sm">
                🧳 Month 1 Settlement in Italy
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
              <p className="text-xs font-bold text-foreground">Want a personalized budget review for your profile?</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Our helpline assesses your bank statement, translation, and DSU scholarship eligibility for free.
              </p>
            </div>
            <a
              href={`${BRAND.whatsappUrl}?text=${encodeURIComponent(
                `Hello! I ran the Study in Italy Cost Calculator for ${selectedCityName}. I would like personal guidance on university applications and DSU scholarship.`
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
    </div>
  );
}
