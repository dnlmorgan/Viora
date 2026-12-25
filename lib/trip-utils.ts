import type {
  Activity,
  DayPlan,
  GeoCoordinates,
  Hotel,
  MapMarker,
  TripPlan,
} from "@/lib/trip-types";

export function fallbackImageUrl(seed: string) {
  const safeSeed = encodeURIComponent(seed.trim() || "travel");
  return `https://picsum.photos/seed/${safeSeed}/800/600`;
}

export function isValidCoordinate(coords?: GeoCoordinates | null) {
  if (!coords) return false;
  const { latitude, longitude } = coords;
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180 &&
    !(latitude === 0 && longitude === 0)
  );
}

function asNumber(value: unknown, fallback = 0) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asString(value: unknown, fallback = "") {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return fallback;
}

function normalizeCoordinates(value: unknown): GeoCoordinates {
  const raw = (value ?? {}) as Record<string, unknown>;
  return {
    latitude: asNumber(raw.latitude ?? raw.lat),
    longitude: asNumber(raw.longitude ?? raw.lng ?? raw.lon),
  };
}

function normalizeHotel(value: unknown, index: number): Hotel {
  const raw = (value ?? {}) as Record<string, unknown>;
  const name = asString(raw.hotel_name ?? raw.name, `Hotel ${index + 1}`);
  return {
    hotel_name: name,
    hotel_address: asString(raw.hotel_address ?? raw.address, "Address unavailable"),
    price_per_night: asString(raw.price_per_night ?? raw.price, "Price varies"),
    hotel_image_url: asString(raw.hotel_image_url ?? raw.image_url) || fallbackImageUrl(name),
    geo_coordinates: normalizeCoordinates(raw.geo_coordinates ?? raw.coordinates),
    rating: Math.min(5, Math.max(0, asNumber(raw.rating, 4))),
    description: asString(raw.description, "A recommended stay for this trip."),
  };
}

function normalizeActivity(value: unknown, index: number): Activity {
  const raw = (value ?? {}) as Record<string, unknown>;
  const name = asString(raw.place_name ?? raw.name, `Stop ${index + 1}`);
  return {
    place_name: name,
    place_details: asString(raw.place_details ?? raw.details, "A highlight of this day."),
    place_image_url: asString(raw.place_image_url ?? raw.image_url) || fallbackImageUrl(name),
    geo_coordinates: normalizeCoordinates(raw.geo_coordinates ?? raw.coordinates),
    place_address: asString(raw.place_address ?? raw.address, "Address unavailable"),
    ticket_pricing: asString(raw.ticket_pricing ?? raw.price, "Check locally"),
    time_travel_each_location: asString(
      raw.time_travel_each_location ?? raw.travel_time,
      "Plan extra travel time",
    ),
    best_time_to_visit: asString(raw.best_time_to_visit, "Anytime"),
  };
}

function normalizeDay(value: unknown, index: number): DayPlan {
  const raw = (value ?? {}) as Record<string, unknown>;
  const activitiesRaw = Array.isArray(raw.activities) ? raw.activities : [];
  return {
    day: asNumber(raw.day, index + 1) || index + 1,
    day_plan: asString(raw.day_plan ?? raw.summary, `Day ${index + 1} plan`),
    best_time_to_visit_day: asString(raw.best_time_to_visit_day, "Morning to evening"),
    activities: activitiesRaw.map((activity, activityIndex) =>
      normalizeActivity(activity, activityIndex),
    ),
  };
}

export function extractTripPlanPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const record = raw as Record<string, unknown>;
  if (record.trip_plan && typeof record.trip_plan === "object") {
    return record.trip_plan;
  }
  return raw;
}

export function normalizeTripPlan(raw: unknown): TripPlan | null {
  const payload = extractTripPlanPayload(raw);
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  const hotelsRaw = Array.isArray(record.hotels) ? record.hotels : [];
  const itineraryRaw = Array.isArray(record.itinerary) ? record.itinerary : [];

  const plan: TripPlan = {
    destination: asString(record.destination, "Your destination"),
    duration: asString(record.duration, `${Math.max(itineraryRaw.length, 1)} Days`),
    origin: asString(record.origin, "Not specified"),
    budget: asString(record.budget, "Moderate"),
    group_size: asString(record.group_size ?? record.groupSize, "Solo"),
    interests: asString(record.interests) || undefined,
    hotels: hotelsRaw.map((hotel, index) => normalizeHotel(hotel, index)),
    itinerary: itineraryRaw.map((day, index) => normalizeDay(day, index)),
  };

  if (!plan.destination || plan.itinerary.length === 0) {
    return null;
  }

  return plan;
}

export function isValidTripPlan(plan: TripPlan | null): plan is TripPlan {
  if (!plan) return false;
  if (!plan.destination || plan.itinerary.length === 0) return false;
  return plan.itinerary.some((day) => day.activities.length > 0);
}

export function collectMapMarkers(plan: TripPlan, selectedDay: number | "all" = "all"): MapMarker[] {
  const markers: MapMarker[] = [];

  plan.hotels.forEach((hotel, index) => {
    if (!isValidCoordinate(hotel.geo_coordinates)) return;
    markers.push({
      id: `hotel-${index}`,
      name: hotel.hotel_name,
      latitude: hotel.geo_coordinates.latitude,
      longitude: hotel.geo_coordinates.longitude,
      kind: "hotel",
    });
  });

  plan.itinerary.forEach((day) => {
    if (selectedDay !== "all" && day.day !== selectedDay) return;
    day.activities.forEach((activity, index) => {
      if (!isValidCoordinate(activity.geo_coordinates)) return;
      markers.push({
        id: `day-${day.day}-activity-${index}`,
        name: activity.place_name,
        latitude: activity.geo_coordinates.latitude,
        longitude: activity.geo_coordinates.longitude,
        kind: "activity",
        day: day.day,
      });
    });
  });

  return markers;
}

export function transitDirectionsUrl(
  from: GeoCoordinates,
  to: GeoCoordinates,
) {
  const origin = `${from.latitude},${from.longitude}`;
  const destination = `${to.latitude},${to.longitude}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=transit`;
}

export function parseJsonObject(rawText: string): unknown | null {
  if (!rawText) return null;
  let clean = rawText.trim();
  if (clean.startsWith("```")) {
    clean = clean.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  try {
    return JSON.parse(clean);
  } catch {
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return null;
    }
  }
}

export function createShareId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
