import { z } from "zod";

export const APP_CONSENT_VERSION = "v1";

export const applicationStatuses = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "WAITLISTED",
  "MATCH_PROPOSED",
  "CONTACTED",
  "CLOSED"
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];

export const statusTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  DRAFT: ["SUBMITTED"],
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["WAITLISTED", "MATCH_PROPOSED", "CLOSED"],
  WAITLISTED: ["UNDER_REVIEW", "CLOSED"],
  MATCH_PROPOSED: ["CONTACTED", "WAITLISTED", "CLOSED"],
  CONTACTED: ["CLOSED"],
  CLOSED: []
};

export const ageBandValues = ["20s", "30s", "40s", "50s", "60s", "60plus"] as const;
export const teamRelationshipValues = [
  "SOLO",
  "FRIENDS",
  "COUPLE",
  "COMMUNITY",
  "FAMILY",
  "OTHER"
] as const;
export const flightBookingValues = ["BOOKED", "PLANNED"] as const;
export const tripCourseValues = ["GOBI", "CENTRAL", "KHOVSGOL", "UNDECIDED", "OTHER"] as const;
export const agencySelectionValues = ["BRANDERS", "OTHER", "UNDECIDED"] as const;

export const step1ConsentSchema = z.object({
  privacyConsent: z.literal(true),
  thirdPartyConsent: z.literal(true),
  safetyConsent: z.literal(true)
});

export const step2TeamSchema = z.object({
  representativeName: z.string().min(2).max(50),
  phone: z
    .string()
    .regex(/^(01[016789])-?(\d{3,4})-?(\d{4})$/, "전화번호 형식이 올바르지 않습니다."),
  ageBands: z.array(z.enum(ageBandValues)).min(1),
  currentCompanionCount: z.number().int().min(1).max(20),
  currentCompanionGender: z.string().min(2).max(100),
  additionalCompanionWanted: z.number().int().min(0).max(20),
  teamRelationship: z.enum(teamRelationshipValues),
  teamRelationshipEtc: z.string().max(200).optional()
});

export const step3TripSchema = z.object({
  scheduleText: z.string().min(2).max(300),
  flightBooked: z.enum(flightBookingValues),
  flightTimeText: z.string().max(200).optional(),
  tripDurations: z.array(z.string().min(1)).min(1),
  tripCourses: z.array(z.enum(tripCourseValues)).min(1),
  tripCourseEtc: z.string().max(200).optional()
});

export const step4PreferenceSchema = z.object({
  agencySelection: z.enum(agencySelectionValues),
  preferredCompanion: z.string().min(2).max(200),
  notes: z.string().max(1000).optional()
});

export const saveStepSchema = z.object({
  step: z.number().int().min(1).max(5),
  payload: z.record(z.string(), z.unknown())
});

export type Step1ConsentInput = z.infer<typeof step1ConsentSchema>;
export type Step2TeamInput = z.infer<typeof step2TeamSchema>;
export type Step3TripInput = z.infer<typeof step3TripSchema>;
export type Step4PreferenceInput = z.infer<typeof step4PreferenceSchema>;

export function assertStatusTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return statusTransitions[from].includes(to);
}

export function hasRequiredSubmissionFields(data: {
  consent?: Partial<Step1ConsentInput> | null;
  representativeName?: string | null;
  phone?: string | null;
  ageBands?: string[] | null;
  currentCompanionCount?: number | null;
  currentCompanionGender?: string | null;
  additionalCompanionWanted?: number | null;
  teamRelationship?: string | null;
  scheduleText?: string | null;
  flightBooked?: string | null;
  tripDurations?: string[] | null;
  tripCourses?: string[] | null;
  agencySelection?: string | null;
  preferredCompanion?: string | null;
}) {
  const consentOk = !!(
    data.consent?.privacyConsent && data.consent?.thirdPartyConsent && data.consent?.safetyConsent
  );
  return (
    consentOk &&
    !!data.representativeName &&
    !!data.phone &&
    !!data.ageBands?.length &&
    typeof data.currentCompanionCount === "number" &&
    !!data.currentCompanionGender &&
    typeof data.additionalCompanionWanted === "number" &&
    !!data.teamRelationship &&
    !!data.scheduleText &&
    !!data.flightBooked &&
    !!data.tripDurations?.length &&
    !!data.tripCourses?.length &&
    !!data.agencySelection &&
    !!data.preferredCompanion
  );
}
