import type { ReturnType } from "@/features/policy/terms";

/** The day every document below was read, and checked to be the one on sale. */
export const READ_ON = "2026-12-28";

/** What an insurer says in public about a plan anyone can be sold. */
export interface PublicPlan {
  name: string;
  /** The code IRDAI gives each version. The 4th character is L or N. */
  uin: string;
  returns: ReturnType;
  /** The years to pay that a buyer can choose from. None if paid once. */
  years?: { choices: string; shortest: number };
  canPayOnce?: boolean;
  /** Years before any money can be taken out of a market-linked plan. */
  yearsLockedIn?: number;
  canStopAfterOneYear?: boolean;
  /** The part of 2 paid premiums that is guaranteed when stopping in year 2. */
  percentInSecondYear?: number;
  document: string;
}

const LIC = "https://licindia.in/documents/20121";

/** LIC's savings plans share these rules, each checked in its own brochure. */
const LIC_SAVINGS = {
  canStopAfterOneYear: true,
  percentInSecondYear: 30,
} as const;

export const PUBLIC_PLANS = {
  jeevan_labh: {
    ...LIC_SAVINGS,
    name: "LIC Jeevan Labh",
    uin: "512N304V03",
    returns: "bonus",
    years: { choices: "10, 15, 16", shortest: 10 },
    document: `${LIC}/1319704/LIC_Jeevan+labh_Sales+Brochure_Eng.pdf/cafcd0b7-8f9d-6b65-f5e9-b2aad0788c98`,
  },
  jeevan_umang: {
    ...LIC_SAVINGS,
    name: "LIC Jeevan Umang",
    uin: "512N312V03",
    returns: "bonus",
    years: { choices: "15, 20, 25, 30", shortest: 15 },
    document: `${LIC}/1248984/LIC_Jeevan+Umang_Sales+Brochure_4+inch+x+9+inch_Eng+(4).pdf/49408411-b3fa-8a15-19be-e17069f4558c`,
  },
  new_jeevan_anand: {
    ...LIC_SAVINGS,
    name: "LIC New Jeevan Anand",
    uin: "512N279V03",
    returns: "bonus",
    years: { choices: "15–35", shortest: 15 },
    document: `${LIC}/1319704/LICs-New+Jeevan+Anand+sales+brochure+Eng_11072025.pdf/c557d941-c747-e31d-71e8-54ee25313fb1`,
  },
  new_endowment: {
    ...LIC_SAVINGS,
    name: "LIC New Endowment Plan",
    uin: "512N277V03",
    returns: "bonus",
    years: { choices: "12–35", shortest: 12 },
    document: `${LIC}/1243952/Lic+NEW+ENDOWMENT+PLAN+2024++4x9+inches+English+single+pages.pdf+-+Final.pdf/f349087a-22b0-ca6a-6150-c4cb530a1d2a`,
  },
  jeevan_utsav: {
    ...LIC_SAVINGS,
    name: "LIC Jeevan Utsav",
    uin: "512N363V02",
    returns: "guaranteed",
    years: { choices: "5–16", shortest: 5 },
    document: `${LIC}/1248984/102268-+Jeevan+Utsav+Sales+Brochure_WEB+PDF.pdf`,
  },
  index_plus: {
    name: "LIC Index Plus",
    uin: "512L354V01",
    returns: "market",
    years: { choices: "10–25", shortest: 10 },
    yearsLockedIn: 5,
    document: `${LIC}/1319704/LIC++Index+Plus+Sales+Brochure_141025.pdf/94818313-c077-a709-fde7-58833a5874a3`,
  },
  siip: {
    name: "LIC SIIP",
    uin: "512L334V02",
    returns: "market",
    years: { choices: "10–25", shortest: 10 },
    yearsLockedIn: 5,
    document: `${LIC}/104176/SIIP+Sales+Brochure+(3).pdf/9fd04fac-5bb5-2e6d-c014-da9c532c7598`,
  },
  nivesh_plus: {
    name: "LIC Nivesh Plus",
    uin: "512L317V02",
    returns: "market",
    canPayOnce: true,
    yearsLockedIn: 5,
    document: `${LIC}/103490/LIC_Nivesh+Plus+_Sales+Brochure+Eng..pdf/648a7ca6-8776-5cd4-a017-b2346dc8120a`,
  },
  smart_platina_plus: {
    name: "SBI Life Smart Platina Plus",
    uin: "111N133V06",
    returns: "guaranteed",
    years: { choices: "6, 7, 8, 10", shortest: 6 },
    canStopAfterOneYear: true,
    document:
      "https://www.sbilife.co.in/documents/d/sbil/sbi_life_-_smart_platina_plus_brochure_eng",
  },
  sanchay_plus: {
    name: "HDFC Life Sanchay Plus",
    uin: "101N134V30",
    returns: "guaranteed",
    years: { choices: "5–10, 12, 15, 20", shortest: 5 },
    canPayOnce: true,
    percentInSecondYear: 30,
    document:
      "https://www.hdfclife.com/content/dam/hdfclifeinsurancecompany/products-page/brochure-pdf/Sanchay-Plus-brochure.pdf",
  },
} satisfies Record<string, PublicPlan>;

export type PlanId = keyof typeof PUBLIC_PLANS;

export const PLAN_IDS = Object.keys(PUBLIC_PLANS) as [PlanId, ...PlanId[]];

export const findPlan = (id: PlanId): PublicPlan => PUBLIC_PLANS[id];
