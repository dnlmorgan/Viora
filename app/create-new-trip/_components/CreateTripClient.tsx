"use client";

import { Suspense, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import ChatBox from "./ChatBox";
import { TripPlanPanel } from "@/components/trip/TripPlanPanel";
import { usePlannerUser } from "@/hooks/usePlannerUser";
import type { ChatMessage, TripPlan } from "@/lib/trip-types";
import type { Id } from "@/convex/_generated/dataModel";

export default function CreateTripClient() {
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [savingTrip, setSavingTrip] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const createTrip = useMutation(api.trips.CreateTrip);
  const updateTrip = useMutation(api.trips.UpdateTrip);
  const setTripPublic = useMutation(api.trips.SetTripPublic);
  const { email, clerkUserId } = usePlannerUser();

  const handleTripGenerated = async (plan: TripPlan, history: ChatMessage[]) => {
    setTripPlan(plan);
    setMessages(history);
    setGenerating(false);

    if (!email) return;

    setSavingTrip(true);
    try {
      const id = await createTrip({
        userEmail: email,
        clerkUserId,
        tripDetail: plan,
      });
      setTripId(id);
    } catch (error) {
      console.error("Failed to save trip", error);
    } finally {
      setSavingTrip(false);
    }
  };

  const handleShare = async () => {
    if (!tripId || !email) return;
    const id = await setTripPublic({
      tripId: tripId as Id<"TripTable">,
      userEmail: email,
      clerkUserId,
      isPublic: true,
    });
    setShareId(id);
  };

  const handleRefine = async (instruction: string) => {
    if (!tripPlan) return;
    setRefining(true);
    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages,
          existingPlan: tripPlan,
          instruction,
        }),
      });
      const data = await response.json();
      if (!data?.trip_plan) throw new Error("Refine failed");
      setTripPlan(data.trip_plan);
      if (tripId && email) {
        await updateTrip({
          tripId: tripId as Id<"TripTable">,
          userEmail: email,
          clerkUserId,
          tripDetail: data.trip_plan,
        });
      }
    } catch (error) {
      console.error("Failed to refine trip", error);
    } finally {
      setRefining(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-8">
      <div className="no-print">
        <Suspense fallback={null}>
          <ChatBox
            onTripGenerated={handleTripGenerated}
            onGeneratingChange={setGenerating}
            tripId={tripId}
            savingTrip={savingTrip}
          />
        </Suspense>
      </div>
      <div>
        <TripPlanPanel
          tripPlan={tripPlan}
          loading={generating && !tripPlan}
          tripId={tripId}
          shareId={shareId}
          saving={savingTrip}
          onShare={handleShare}
          onRefine={handleRefine}
          refining={refining}
        />
      </div>
    </div>
  );
}
