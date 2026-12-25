import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { completeWithFallback } from "@/lib/ai";
import { protectAiRoute } from "@/lib/arcjet";
import { parseJsonObject } from "@/lib/trip-utils";
import type { ChatMessage } from "@/lib/trip-types";
import {
  extractSlotsFromMessages,
  maybeBareDestination,
  fillMissingSlots,
  mergeSlots,
  nextPlannerStep,
  normalizeSlots,
  slotsAreComplete,
  slotsSummary,
  type TripSlots,
} from "@/lib/trip-slots";

const PROMPT = `You extract trip-planning details from a conversation.

Return ONLY strict JSON:
{
  "resp": "short conversational reply",
  "slots": {
    "destination": "string or null",
    "duration": "string or null",
    "groupSize": "string or null",
    "budget": "string or null",
    "origin": "string or null",
    "interests": "string or null"
  }
}

Rules:
- Read the whole conversation. Keep details the user already gave.
- Do not invent a destination, duration, group size, or budget the user did not provide.
- duration should look like "5 Days" when known.
- groupSize should be Solo, Couple, Family, or Friends when known.
- budget should be Low, Moderate, or High when known.
- resp must be one short sentence. Do not ask a question in resp; the app asks the next question.
- Do not include an itinerary.`;

function parseModelSlots(rawText: string): { resp: string | null; slots: TripSlots } {
  const parsed = parseJsonObject(rawText);
  if (parsed && typeof parsed === "object") {
    const record = parsed as { resp?: unknown; slots?: unknown };
    return {
      resp: typeof record.resp === "string" ? record.resp.trim() : null,
      slots: normalizeSlots(record.slots),
    };
  }
  return { resp: null, slots: normalizeSlots(null) };
}

function latestUserText(messages: ChatMessage[]) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === "user") return messages[index].content;
  }
  return "";
}

export async function POST(req: NextRequest) {
  const authObject = await auth();
  const userId = authObject.userId ?? "anonymous";
  const protection = await protectAiRoute(req, userId);

  if (!protection.allowed) {
    return NextResponse.json(
      {
        resp: "You have reached the planning limit for now. Please try again later.",
        ui: null,
        slots: normalizeSlots(null),
      },
      { status: 429 },
    );
  }

  const body = await req.json();
  const messages = Array.isArray(body?.messages) ? (body.messages as ChatMessage[]) : [];
  let slots = mergeSlots(normalizeSlots(body?.slots), extractSlotsFromMessages(messages));

  if (!slots.destination) {
    const bare = maybeBareDestination(latestUserText(messages));
    if (bare) slots = { ...slots, destination: bare };
  }

  try {
    const rawContent = await completeWithFallback({
      system: PROMPT,
      messages: [
        {
          role: "user",
          content: `Current known details:\n${slotsSummary(slots) || "None yet."}\n\nConversation:\n${messages
            .map((message) => `${message.role}: ${message.content}`)
            .join("\n")}`,
        },
      ],
      temperature: 0.2,
    });

    const extracted = parseModelSlots(rawContent);
    slots = fillMissingSlots(slots, extracted.slots);
  } catch (error) {
    console.error("Slot extraction model failed:", error);
  }

  const step = nextPlannerStep(slots);
  const known = [
    slots.destination,
    slots.duration,
    slots.groupSize,
    slots.budget,
  ].filter(Boolean);

  const resp = slotsAreComplete(slots)
    ? step.question
    : known.length
      ? `Got it${slots.destination ? ` — ${slots.destination}` : ""}${slots.duration ? `, ${slots.duration.toLowerCase()}` : ""}. ${step.question}`
      : step.question;

  return NextResponse.json({
    resp,
    ui: step.ui,
    slots,
  });
}
