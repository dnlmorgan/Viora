"use client";

import { Suspense, useCallback, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import ChatBox from "./ChatBox";
import { TripPlanPanel } from "@/components/trip/TripPlanPanel";
import { TripPlanSkeleton } from "@/components/trip/TripPlanSkeleton";
import { usePlannerUser } from "@/hooks/usePlannerUser";
import type { ChatMessage, TripPlan } from "@/lib/trip-types";
import { EMPTY_SLOTS, type TripSlots } from "@/lib/trip-slots";
import type { Id } from "@/convex/_generated/dataModel";

export default function CreateTripClient() {
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [savingTrip, setSavingTrip] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [slots, setSlots] = useState<TripSlots>(EMPTY_SLOTS);
  const createTrip = useMutation(api.trips.CreateTrip);
  const updateTrip = useMutation(api.trips.UpdateTrip);
  const setTripPublic = useMutation(api.trips.SetTripPublic);
  const { email, clerkUserId } = usePlannerUser();

  const showWorkspace = generating || Boolean(tripPlan);

  const handleSlotsChange = useCallback((nextSlots: TripSlots) => {
    setSlots(nextSlots);
  }, []);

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
      throw error;
    } finally {
      setRefining(false);
    }
  };

  return (
    <div
      className={`mx-auto transition-all duration-500 ease-out ${
        showWorkspace
          ? "planner-workspace grid h-[calc(100dvh-3.5rem)] max-w-6xl grid-cols-1 grid-rows-[minmax(220px,38%)_minmax(0,1fr)] gap-4 overflow-hidden p-3 lg:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-1 lg:gap-5 lg:p-5"
          : "flex max-w-xl flex-col px-4 py-6 lg:py-10"
      }`}
    >
      <div className="no-print min-h-0 min-w-0">
        <Suspense fallback={null}>
          <ChatBox
            onTripGenerated={handleTripGenerated}
            onGeneratingChange={setGenerating}
            onSlotsChange={handleSlotsChange}
            onRefine={handleRefine}
            tripId={tripId}
            savingTrip={savingTrip}
            tripReady={Boolean(tripPlan)}
            fill={showWorkspace}
          />
        </Suspense>
      </div>
      {showWorkspace && (
        <div className="planner-itinerary min-h-0 min-w-0 overflow-y-auto overscroll-contain animate-in fade-in slide-in-from-right-4 duration-500">
          {tripPlan ? (
            <TripPlanPanel
              tripPlan={tripPlan}
              tripId={tripId}
              shareId={shareId}
              saving={savingTrip}
              onShare={handleShare}
              onRefine={handleRefine}
              refining={refining}
            />
          ) : (
            <TripPlanSkeleton
              destination={slots.destination}
              duration={slots.duration}
              budget={slots.budget}
              groupSize={slots.groupSize}
            />
          )}
        </div>
      )}
    </div>
  );
}
