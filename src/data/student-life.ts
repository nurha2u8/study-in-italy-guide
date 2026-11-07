import facts from "./uni-facts.json";
import cities from "./city-life.json";

export interface UniFacts {
  slug: string;
  founded: number | null;
  about: string | null;
  housing_url: string | null;
  intl_office_url: string | null;
  sources: string[];
}
export interface CityLife {
  city: string;
  transit: { operator: string | null; operator_url: string | null; student_pass: string | null; how_to_get: string | null } | null;
  agenzia_entrate: { office: string | null; url: string | null } | null;
  questura: { address: string | null; url: string | null } | null;
  rent_range: string | null;
  part_time_jobs: string | null;
  sources: string[];
}

export const uniFacts = (slug: string) => (facts as UniFacts[]).find((f) => f.slug === slug);
export const cityLife = (city: string) => (cities as CityLife[]).find((c) => c.city === city);

/** Date the student-life research (uni-facts.json, city-life.json, NATIONAL) was last checked against official sources. Update when re-verified. */
export const FACTS_CHECKED_ON = "2026-11-07";

/** Nationwide facts that apply in every city (official sources linked). */
export const NATIONAL = {
  sim: [
    { name: "TIM", url: "https://www.tim.it/" },
    { name: "Vodafone", url: "https://www.vodafone.it/" },
    { name: "WindTre", url: "https://www.windtre.it/" },
    { name: "Iliad", url: "https://www.iliad.it/" },
    { name: "ho. Mobile", url: "https://www.ho-mobile.it/" },
    { name: "Very Mobile", url: "https://verymobile.it/" },
  ],
  codiceFiscaleUrl: "https://www.agenziaentrate.gov.it/portale/web/english/information-for-specific-categories-of-non-residents/tax-code-for-non-residents",
  permessoUrl: "https://www.portaleimmigrazione.it/",
  ssnUrl: "https://www.salute.gov.it/portale/temi/p2_6.jsp?area=Assistenza%20sanitaria&id=1149",
  workRule:
    "Non-EU students with a study permit may work part-time up to 20 hours per week, for a maximum of 1,040 hours per year (Presidential Decree 394/1999, art. 14).",
  jobTypes: [
    "University “150 ore” paid collaborations (library, offices, tutoring) – apply through your university",
    "Restaurants, cafés and hotels (tourism & hospitality)",
    "Food and parcel delivery",
    "Retail and supermarkets",
    "Babysitting, private tutoring and language lessons",
    "Seasonal work in agriculture or events",
  ],
};
