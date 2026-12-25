import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { completeWithFallback } from "@/lib/ai";
import { protectAiRoute } from "@/lib/arcjet";
import { parseJsonObject } from "@/lib/trip-utils";

const PROMPT = `You are an AI Trip Planner Agent. Your goal is to help the user plan a trip by gathering information about their preferences step by step.

CRITICAL INSTRUCTIONS:
1. EXTRACT information from the user's messages - do NOT re-ask for details already provided.
2. Keep track of what information you have collected across the conversation.
3. Only ask for MISSING details from this list:
   - Starting location (source) -> set ui: null
   - Destination city or country -> set ui: null
   - Group size (Solo, Couple, Family, Friends) -> YOU MUST SET ui: "groupSize"
   - Budget (Low, Medium, High) -> YOU MUST SET ui: "budget"
   - Trip duration (number of days) -> YOU MUST SET ui: "tripDuration"
   - Travel interests (e.g., adventure, sightseeing, food) -> set ui: null

4. Ask only ONE question at a time for missing information.
5. If asking about group size, you MUST set "ui": "groupSize".
6. If asking about budget, you MUST set "ui": "budget".
7. If asking about trip duration or number of days, you MUST set "ui": "tripDuration".
8. ONLY set "ui": "final" when ALL required details (destination, duration, group size, budget) have been gathered and you are ready to create the final itinerary. Do NOT set ui: "final" while still asking for missing details.
9. When ui is "final", keep "resp" to a short confirmation. Do NOT include the full itinerary in the chat reply.

Always respond ONLY in strict JSON format:
{
  "resp": "Your conversational response text here",
  "ui": "groupSize" | "budget" | "tripDuration" | "final" | null
}`;

function parseChatResponse(rawText: string) {
  const parsed = parseJsonObject(rawText);
  if (parsed && typeof parsed === "object" && "resp" in parsed) {
    const record = parsed as { resp?: unknown; ui?: unknown };
    if (typeof record.resp === "string" && record.resp.trim()) {
      return {
        resp: record.resp,
        ui: typeof record.ui === "string" ? record.ui : null,
      };
    }
  }

  return {
    resp: rawText,
    ui: null,
  };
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
      },
      { status: 429 },
    );
  }

  const { messages } = await req.json();

  try {
    const rawContent = await completeWithFallback({
      system: PROMPT,
      messages,
      temperature: 0.7,
    });

    return NextResponse.json(parseChatResponse(rawContent));
  } catch (error) {
    console.error("All AI models failed. Last error:", error);
    return NextResponse.json({
      resp: "Sorry, I could not generate a response right now due to high server traffic. Please try sending your message again!",
      ui: null,
    });
  }
}
