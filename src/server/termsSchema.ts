import { z } from "zod";
import {
  FREQUENCIES,
  PLAN_TYPES,
  RETURN_TYPES,
  type PolicyTerms,
} from "@/features/policy/terms";

const MAX_NAME_LENGTH = 120;
const MAX_YEARS = 100;
const MAX_WAIT = 1000;
const MAX_PAGE = 100;

const nameSchema = z.string().trim().max(MAX_NAME_LENGTH);
const rupeesSchema = z.number().positive();
const yearsSchema = z.int().positive().max(MAX_YEARS);
/** Days or months. */
const waitSchema = z.int().positive().max(MAX_WAIT);
const percentSchema = z.number().positive().max(100);

const termOf = <Value extends z.ZodType>(value: Value) =>
  z.object({ value, page: z.int().positive().max(MAX_PAGE) }).optional();

/** The page sends these back to us, so they are checked like any other input. */
export const termsSchema: z.ZodType<PolicyTerms> = z.object({
  insurer: nameSchema,
  planName: nameSchema,
  isMadeUp: z.boolean().optional(),
  planType: termOf(z.enum(PLAN_TYPES)),
  returns: termOf(z.enum(RETURN_TYPES)),
  premium: termOf(rupeesSchema),
  laterPremium: termOf(rupeesSchema),
  frequency: termOf(z.enum(FREQUENCIES)),
  yearsToPay: termOf(yearsSchema),
  lifeCover: termOf(rupeesSchema),
  yearsLockedIn: termOf(yearsSchema),
  sumInsured: termOf(rupeesSchema),
  daysBeforeCover: termOf(waitSchema),
  monthsForOldIllness: termOf(waitSchema),
  monthsForListedIllness: termOf(waitSchema),
  shareOfEveryClaim: termOf(percentSchema),
  shareOfSomeClaims: termOf(percentSchema),
  roomRentPerDay: termOf(rupeesSchema),
  roomRentPercent: termOf(percentSchema),
  deductible: termOf(rupeesSchema),
});
