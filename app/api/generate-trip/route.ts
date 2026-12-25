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
- Include at least 3 hotel options.
- Include one itinerary object per day of the trip.
- Include 3 to 5 activities per day.
- Use real places and plausible coordinates for the destination.
- Keep image URLs as empty strings if you do not have a reliable photo URL.
- Do not wrap the JSON in markdown.`;

async function geocodePlace(query: string): Promise<GeoCoordinates | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "VioraTripPlanner/1.0 (local development)",
        Accept: "application/json",
      },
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
    return isValidCoordinate(coords) ? coords : null;
  } catch {
    return null;
  }
}

async function fillMissingCoordinates(plan: TripPlan): Promise<TripPlan> {
  const destinationHint = plan.destination;

  for (const hotel of plan.hotels) {
    if (isValidCoordinate(hotel.geo_coordinates)) continue;
    const coords = await geocodePlace(`${hotel.hotel_name}, ${hotel.hotel_address}, ${destinationHint}`);
    if (coords) hotel.geo_coordinates = coords;
  }

  for (const day of plan.itinerary) {
    for (const activity of day.activities) {
      if (isValidCoordinate(activity.geo_coordinates)) continue;
      const coords = await geocodePlace(
        `${activity.place_name}, ${activity.place_address}, ${destinationHint}`,
      );
      if (coords) activity.geo_coordinates = coords;
    }
  }

  const stillMissing = [
    ...plan.hotels.filter((hotel) => !isValidCoordinate(hotel.geo_coordinates)),
    ...plan.itinerary.flatMap((day) =>
      day.activities.filter((activity) => !isValidCoordinate(activity.geo_coordinates)),
    ),
  ];

  if (stillMissing.length > 0) {
    const destinationCoords = await geocodePlace(destinationHint);
    if (destinationCoords) {
      stillMissing.forEach((item, index) => {
        item.geo_coordinates = {
          latitude: destinationCoords.latitude + index * 0.004,
          longitude: destinationCoords.longitude + index * 0.004,
        };
      });
    }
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
      "Create the trip plan from this conversation:",
      conversation || "No conversation was provided.",
      slots ? `Confirmed trip details:\n${JSON.stringify(slots)}` : "",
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
