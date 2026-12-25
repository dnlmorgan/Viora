import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { completeWithFallback } from "@/lib/ai";
import { protectAiRoute } from "@/lib/arcjet";
import {
  isValidCoordinate,
  isValidTripPlan,
  normalizeTripPlan,
  parseJsonObject,
} from "@/lib/trip-utils";
import type { GeoCoordinates, TripPlan } from "@/lib/trip-types";

const DESTINATION_COORDS: Array<{ match: string; coords: GeoCoordinates }> = [
  { match: "banff", coords: { latitude: 51.1784, longitude: -115.5708 } },
  { match: "los angeles", coords: { latitude: 34.0522, longitude: -118.2437 } },
  { match: "new york", coords: { latitude: 40.7128, longitude: -74.006 } },
  { match: "san francisco", coords: { latitude: 37.7749, longitude: -122.4194 } },
  { match: "vancouver", coords: { latitude: 49.2827, longitude: -123.1207 } },
  { match: "paris", coords: { latitude: 48.8566, longitude: 2.3522 } },
  { match: "london", coords: { latitude: 51.5074, longitude: -0.1278 } },
  { match: "rome", coords: { latitude: 41.9028, longitude: 12.4964 } },
  { match: "amalfi", coords: { latitude: 40.634, longitude: 14.6027 } },
  { match: "santorini", coords: { latitude: 36.3932, longitude: 25.4615 } },
  { match: "tokyo", coords: { latitude: 35.6762, longitude: 139.6503 } },
  { match: "kyoto", coords: { latitude: 35.0116, longitude: 135.7681 } },
  { match: "seoul", coords: { latitude: 37.5665, longitude: 126.978 } },
  { match: "shanghai", coords: { latitude: 31.2304, longitude: 121.4737 } },
  { match: "singapore", coords: { latitude: 1.3521, longitude: 103.8198 } },
  { match: "bali", coords: { latitude: -8.4095, longitude: 115.1889 } },
  { match: "sydney", coords: { latitude: -33.8688, longitude: 151.2093 } },
  { match: "dubai", coords: { latitude: 25.2048, longitude: 55.2708 } },
  { match: "reykjav", coords: { latitude: 64.1466, longitude: -21.9426 } },
  { match: "iceland", coords: { latitude: 64.1466, longitude: -21.9426 } },
  { match: "interlaken", coords: { latitude: 46.6863, longitude: 7.8632 } },
  { match: "switzerland", coords: { latitude: 46.8182, longitude: 8.2275 } },
];

const geocodeCache = new Map<string, GeoCoordinates | null>();
let lastGeocodeAt = 0;

const GENERATE_PROMPT = `You are Viora, an expert AI travel planner. Using the conversation and any extra instructions, create a complete, realistic trip plan.

Return ONLY strict JSON with this shape:
{
  "trip_plan": {
    "destination": "string",
    "duration": "string",
    "origin": "string",
    "budget": "string",
    "group_size": "string",
    "interests": "string",
    "hotels": [
      {
        "hotel_name": "string",
        "hotel_address": "string",
        "price_per_night": "string",
        "hotel_image_url": "string",
        "geo_coordinates": { "latitude": number, "longitude": number },
        "rating": number,
        "description": "string"
      }
    ],
    "itinerary": [
      {
        "day": number,
        "day_plan": "string",
        "best_time_to_visit_day": "string",
        "activities": [
          {
            "place_name": "string",
            "place_details": "string",
            "place_image_url": "string",
            "geo_coordinates": { "latitude": number, "longitude": number },
            "place_address": "string",
            "ticket_pricing": "string",
            "time_travel_each_location": "string",
            "best_time_to_visit": "string"
          }
        ]
      }
    ]
  }
}

Rules:
- Match the requested destination, duration, budget, group size, origin, and interests.
- Include exactly 3 hotel options.
- Include one itinerary object per day of the trip.
- Include exactly 3 activities per day, ordered morning to evening.
- Use real places and plausible coordinates for the destination.
- Do not assume public transit. Prefer walking or driving unless the user asked for transit.
- Keep field formats consistent:
  - duration like "5 Days"
  - price_per_night like "$180"
  - ticket_pricing like "Free" or "$15"
  - time_travel_each_location like "15 min walk" or "20 min drive". Use transit only if the user asked for it.
  - best_time_to_visit like "Morning", "Afternoon", or "Evening"
  - best_time_to_visit_day like "Morning to evening"
  - day_plan as one short sentence
  - place_details and hotel description as one or two short sentences
- Leave image URLs as empty strings. Photos are added after generation.
- Do not wrap the JSON in markdown.`;

function localDestinationCoords(destination: string): GeoCoordinates | null {
  const value = destination.toLowerCase();
  return DESTINATION_COORDS.find((item) => value.includes(item.match))?.coords ?? null;
}

async function geocodePlace(query: string): Promise<GeoCoordinates | null> {
  const key = query.trim().toLowerCase();
  if (!key) return null;
  if (geocodeCache.has(key)) return geocodeCache.get(key) ?? null;

  const waitMs = Math.max(0, 1100 - (Date.now() - lastGeocodeAt));
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  try {
    lastGeocodeAt = Date.now();
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "VioraTripPlanner/1.0 (local development)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 86400 },
    });

    if (!response.ok) return null;
    const results = (await response.json()) as Array<{ lat: string; lon: string }>;
    const first = results[0];
    if (!first) return null;

    const coords = {
      latitude: Number(first.lat),
      longitude: Number(first.lon),
    };
    const valid = isValidCoordinate(coords) ? coords : null;
    geocodeCache.set(key, valid);
    return valid;
  } catch {
    return null;
  }
}

function applyDestinationFallback(plan: TripPlan, destinationCoords: GeoCoordinates) {
  const stillMissing = [
    ...plan.hotels.filter((hotel) => !isValidCoordinate(hotel.geo_coordinates)),
    ...plan.itinerary.flatMap((day) =>
      day.activities.filter((activity) => !isValidCoordinate(activity.geo_coordinates)),
    ),
  ];

  stillMissing.forEach((item, index) => {
    item.geo_coordinates = {
      latitude: destinationCoords.latitude + index * 0.004,
      longitude: destinationCoords.longitude + index * 0.004,
    };
  });
}

async function fillMissingCoordinates(plan: TripPlan): Promise<TripPlan> {
  const missingHotels = plan.hotels.filter((hotel) => !isValidCoordinate(hotel.geo_coordinates));
  const missingActivities = plan.itinerary.flatMap((day) =>
    day.activities.filter((activity) => !isValidCoordinate(activity.geo_coordinates)),
  );

  if (missingHotels.length === 0 && missingActivities.length === 0) {
    return plan;
  }

  const destinationHint = plan.destination;
  const localCoords = localDestinationCoords(destinationHint);
  const startedAt = Date.now();
  const budgetMs = 3500;

  for (const hotel of missingHotels) {
    if (Date.now() - startedAt > budgetMs) break;
    const coords = await geocodePlace(`${hotel.hotel_name}, ${hotel.hotel_address}, ${destinationHint}`);
    if (coords) hotel.geo_coordinates = coords;
  }

  for (const activity of missingActivities) {
    if (!isValidCoordinate(activity.geo_coordinates) && Date.now() - startedAt <= budgetMs) {
      const coords = await geocodePlace(
        `${activity.place_name}, ${activity.place_address}, ${destinationHint}`,
      );
      if (coords) activity.geo_coordinates = coords;
    }
  }

  const stillMissing =
    plan.hotels.some((hotel) => !isValidCoordinate(hotel.geo_coordinates)) ||
    plan.itinerary.some((day) =>
      day.activities.some((activity) => !isValidCoordinate(activity.geo_coordinates)),
    );

  if (stillMissing) {
    const destinationCoords = localCoords ?? (await geocodePlace(destinationHint));
    if (destinationCoords) applyDestinationFallback(plan, destinationCoords);
  }

  return plan;
}

export async function POST(req: NextRequest) {
  const authObject = await auth();
  const userId = authObject.userId ?? "anonymous";
  const protection = await protectAiRoute(req, userId);

  if (!protection.allowed) {
    return NextResponse.json(
      { error: "Too many trip generations. Please try again later." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const existingPlan = body?.existingPlan ?? null;
    const instruction = typeof body?.instruction === "string" ? body.instruction.trim() : "";

    const conversation = messages
      .map((message: { role?: string; content?: string }) => {
        const role = message.role === "assistant" ? "Assistant" : "User";
        return `${role}: ${message.content ?? ""}`;
      })
      .join("\n");
    const slots = body?.slots && typeof body.slots === "object" ? body.slots : null;

    const userPrompt = [
      slots ? `Confirmed trip details:\n${JSON.stringify(slots)}` : "",
      conversation ? `Conversation:\n${conversation}` : "No conversation was provided.",
      existingPlan ? `Existing plan to refine:\n${JSON.stringify(existingPlan)}` : "",
      instruction ? `Follow-up instruction: ${instruction}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    let lastError: unknown = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const rawContent = await completeWithFallback({
          system: GENERATE_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
          temperature: 0.4,
          maxTokens: 8000,
        });

        const parsed = parseJsonObject(rawContent);
        const normalized = normalizeTripPlan(parsed);
        if (!isValidTripPlan(normalized)) {
          lastError = new Error("Model returned an incomplete trip plan");
          continue;
        }

        const withCoordinates = await fillMissingCoordinates(normalized);
        return NextResponse.json({ trip_plan: withCoordinates });
      } catch (error) {
        lastError = error;
      }
    }

    console.error("Trip generation failed:", lastError);
    return NextResponse.json(
      { error: "Could not generate a structured trip plan. Please try again." },
      { status: 502 },
    );
  } catch (error) {
    console.error("Trip generation request failed:", error);
    return NextResponse.json(
      { error: "Could not generate a trip plan right now." },
      { status: 500 },
    );
  }
}
