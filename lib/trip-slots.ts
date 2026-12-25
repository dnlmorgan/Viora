import type { ChatMessage } from "@/lib/trip-types";

export type TripSlots = {
  destination: string | null;
  duration: string | null;
  groupSize: string | null;
  budget: string | null;
  origin: string | null;
  interests: string | null;
};

export type PlannerUi =
  | "destination"
  | "groupSize"
  | "budget"
  | "tripDuration"
  | "final"
  | null;

export const EMPTY_SLOTS: TripSlots = {
  destination: null,
  duration: null,
  groupSize: null,
  budget: null,
  origin: null,
  interests: null,
};

const KNOWN_DESTINATIONS = [
  "Banff",
  "Los Angeles",
  "New York City",
  "New York",
  "San Francisco",
  "Vancouver",
  "Paris",
  "London",
  "Rome",
  "Amalfi Coast",
  "Santorini",
  "Tokyo",
  "Kyoto",
  "Seoul",
  "Shanghai",
  "Singapore",
  "Bali",
  "Sydney",
  "Dubai",
  "Reykjavik",
  "Reykjavík",
  "Interlaken",
  "Iceland",
  "Japan",
  "Italy",
  "France",
  "Canada",
  "Greece",
  "Switzerland",
];

const INTEREST_WORDS = [
  "food",
  "foodie",
  "adventure",
  "sightseeing",
  "relaxing",
  "nightlife",
  "nature",
  "culture",
  "shopping",
  "hiking",
  "beach",
  "museums",
  "history",
  "outdoor",
];

function clean(value: string | null | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^(null|undefined|none|n\/a|unknown)$/i.test(trimmed)) return null;
  return trimmed;
}

function normalizeBudget(value: string | null) {
  if (!value) return null;
  if (/\b(low|cheap|budget)\b/i.test(value)) return "Low";
  if (/\b(moderate|medium|mid)\b/i.test(value)) return "Moderate";
  if (/\b(high|luxury|premium)\b/i.test(value)) return "High";
  return value;
}

function normalizeGroupSize(value: string | null) {
  if (!value) return null;
  if (/\bsolo\b/i.test(value)) return "Solo";
  if (/\bcouple\b/i.test(value)) return "Couple";
  if (/\bfamily\b/i.test(value)) return "Family";
  if (/\bfriends\b/i.test(value)) return "Friends";
  return value;
}

function normalizeDuration(value: string | null) {
  if (!value) return null;
  const match = value.match(/(\d+)/);
  return match ? `${match[1]} Days` : value;
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function mergeSlots(base: TripSlots, incoming?: Partial<TripSlots> | null): TripSlots {
  return {
    destination: clean(incoming?.destination) ?? base.destination,
    duration: normalizeDuration(clean(incoming?.duration)) ?? base.duration,
    groupSize: normalizeGroupSize(clean(incoming?.groupSize)) ?? base.groupSize,
    budget: normalizeBudget(clean(incoming?.budget)) ?? base.budget,
    origin: clean(incoming?.origin) ?? base.origin,
    interests: clean(incoming?.interests) ?? base.interests,
  };
}

export function fillMissingSlots(base: TripSlots, incoming?: Partial<TripSlots> | null): TripSlots {
  return {
    destination: base.destination ?? clean(incoming?.destination),
    duration: base.duration ?? normalizeDuration(clean(incoming?.duration)),
    groupSize: base.groupSize ?? normalizeGroupSize(clean(incoming?.groupSize)),
    budget: base.budget ?? normalizeBudget(clean(incoming?.budget)),
    origin: base.origin ?? clean(incoming?.origin),
    interests: base.interests ?? clean(incoming?.interests),
  };
}

function extractDuration(text: string) {
  if (/\b(solo|couple|family|friends)\b/i.test(text) && /\(\d/.test(text)) {
    return null;
  }

  const dayMatch = text.match(/\b(\d+)\s*-?\s*(day|days|night|nights)\b/i);
  if (dayMatch) {
    const count = Number(dayMatch[1]);
    if (count > 0 && count <= 30) return `${count} Days`;
  }

  if (/\bweekend\b/i.test(text)) return "2 Days";
  if (/\b(a|one)\s+week\b/i.test(text)) return "7 Days";
  if (/\btwo\s+weeks\b/i.test(text)) return "14 Days";
  return null;
}

function extractBudget(text: string) {
  if (/\b(low|cheap|budget-friendly|backpack|on a budget)\b/i.test(text)) return "Low";
  if (/\b(moderate|medium|mid-range|midrange)\b/i.test(text)) return "Moderate";
  if (/\b(high|luxury|splurge|premium|indulge)\b/i.test(text)) return "High";
  if (/^low\b/i.test(text.trim())) return "Low";
  if (/^moderate\b/i.test(text.trim())) return "Moderate";
  if (/^high\b/i.test(text.trim())) return "High";
  return null;
}

function extractGroupSize(text: string) {
  if (/\b(solo|alone|myself|just me|by myself)\b/i.test(text)) return "Solo";
  if (/\b(couple|partner|wife|husband|girlfriend|boyfriend|for two|two of us)\b/i.test(text)) {
    return "Couple";
  }
  if (/\b(family|kids|children)\b/i.test(text)) return "Family";
  if (/\b(friends|group of friends)\b/i.test(text)) return "Friends";
  return null;
}

function extractDestination(text: string) {
  for (const place of KNOWN_DESTINATIONS) {
    const pattern = new RegExp(`\\b${place.replace("í", "[ií]")}\\b`, "i");
    if (pattern.test(text)) {
      return place === "New York" ? "New York City" : place === "Reykjavik" ? "Reykjavík" : place;
    }
  }

  const directed = text.match(
    /\b(?:to|in|visit(?:ing)?|around)\s+([A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+){0,3})/,
  );
  if (directed?.[1] && !/^(Days?|Trip|The|A|An)$/i.test(directed[1])) {
    return directed[1];
  }

  return null;
}

function extractOrigin(text: string) {
  const match = text.match(
    /\b(?:from|starting (?:in|from)|leaving from|departing from)\s+([A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+){0,3})/,
  );
  return match?.[1] ?? null;
}

function extractInterests(text: string) {
  const found = INTEREST_WORDS.filter((word) => new RegExp(`\\b${word}\\b`, "i").test(text));
  return found.length ? [...new Set(found)].join(", ") : null;
}

export function extractSlotsFromText(text: string, current: TripSlots = EMPTY_SLOTS): TripSlots {
  const next = { ...current };
  const destination = extractDestination(text);
  const duration = extractDuration(text);
  const groupSize = extractGroupSize(text);
  const budget = extractBudget(text);
  const origin = extractOrigin(text);
  const interests = extractInterests(text);

  if (destination) next.destination = destination;
  if (duration) next.duration = duration;
  if (groupSize) next.groupSize = groupSize;
  if (budget) next.budget = budget;
  if (origin) next.origin = origin;
  if (interests) next.interests = interests;

  return next;
}

export function maybeBareDestination(text: string) {
  const bare = text.trim();
  if (!bare || bare.split(/\s+/).length > 4) return null;
  if (!/^[A-Za-z][A-Za-z\s,.-]{1,40}$/.test(bare)) return null;
  if (extractDuration(bare) || extractBudget(bare) || extractGroupSize(bare)) return null;
  if (/^(yes|no|ok|okay|thanks|thank you|please)$/i.test(bare)) return null;
  const [city, ...rest] = bare.split(",");
  return rest.length ? `${titleCase(city.trim())},${rest.join(",")}` : titleCase(city.trim());
}

export function extractSlotsFromMessages(messages: ChatMessage[]): TripSlots {
  return messages.reduce((slots, message) => {
    if (message.role !== "user") return slots;
    return extractSlotsFromText(message.content, slots);
  }, EMPTY_SLOTS);
}

export function missingRequiredSlots(slots: TripSlots) {
  const missing: Array<keyof TripSlots> = [];
  if (!slots.destination) missing.push("destination");
  if (!slots.duration) missing.push("duration");
  if (!slots.groupSize) missing.push("groupSize");
  if (!slots.budget) missing.push("budget");
  return missing;
}

export function nextPlannerStep(slots: TripSlots): { ui: PlannerUi; question: string } {
  if (!slots.destination) {
    return {
      ui: "destination",
      question: "Where do you want to go?",
    };
  }
  if (!slots.duration) {
    return {
      ui: "tripDuration",
      question: `How many days should the ${slots.destination} trip be?`,
    };
  }
  if (!slots.groupSize) {
    return {
      ui: "groupSize",
      question: "Who is going on this trip?",
    };
  }
  if (!slots.budget) {
    return {
      ui: "budget",
      question: "What budget should I plan around?",
    };
  }
  return {
    ui: "final",
    question: `I have everything I need for your ${slots.duration?.replace(/Days/i, "day").toLowerCase()} trip to ${slots.destination}. Building the itinerary now.`,
  };
}

export function slotsAreComplete(slots: TripSlots) {
  return missingRequiredSlots(slots).length === 0;
}

export function plannerReply(slots: TripSlots): { resp: string; ui: PlannerUi } {
  const step = nextPlannerStep(slots);
  if (slotsAreComplete(slots)) {
    return { resp: step.question, ui: step.ui };
  }

  const known = [slots.destination, slots.duration, slots.groupSize, slots.budget].filter(Boolean);
  const resp = known.length
    ? `Got it${slots.destination ? ` — ${slots.destination}` : ""}${
        slots.duration ? `, ${slots.duration.toLowerCase()}` : ""
      }. ${step.question}`
    : step.question;

  return { resp, ui: step.ui };
}

export function resolveLocalSlots(messages: ChatMessage[], current: TripSlots = EMPTY_SLOTS): TripSlots {
  let slots = mergeSlots(current, extractSlotsFromMessages(messages));
  if (!slots.destination) {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index]?.role !== "user") continue;
      const bare = maybeBareDestination(messages[index].content);
      if (bare) slots = { ...slots, destination: bare };
      break;
    }
  }
  return slots;
}

export function normalizeSlots(value: unknown): TripSlots {
  const raw = (value ?? {}) as Record<string, unknown>;
  return {
    destination: clean(typeof raw.destination === "string" ? raw.destination : null),
    duration: normalizeDuration(clean(typeof raw.duration === "string" ? raw.duration : null)),
    groupSize: normalizeGroupSize(
      clean(
        typeof raw.groupSize === "string"
          ? raw.groupSize
          : typeof raw.group_size === "string"
            ? raw.group_size
            : null,
      ),
    ),
    budget: normalizeBudget(clean(typeof raw.budget === "string" ? raw.budget : null)),
    origin: clean(typeof raw.origin === "string" ? raw.origin : null),
    interests: clean(typeof raw.interests === "string" ? raw.interests : null),
  };
}

export function slotsSummary(slots: TripSlots) {
  return [
    slots.destination ? `Destination: ${slots.destination}` : null,
    slots.duration ? `Duration: ${slots.duration}` : null,
    slots.groupSize ? `Group: ${slots.groupSize}` : null,
    slots.budget ? `Budget: ${slots.budget}` : null,
    slots.origin ? `Origin: ${slots.origin}` : null,
    slots.interests ? `Interests: ${slots.interests}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}
