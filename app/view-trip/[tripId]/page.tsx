"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { TripPlanPanel } from "@/components/trip/TripPlanPanel";
import { TripRefineForm } from "@/components/trip/TripRefineForm";
import { PageShell } from "@/components/layout/PageShell";
import { usePlannerUser } from "@/hooks/usePlannerUser";
import type { Id } from "@/convex/_generated/dataModel";
import type { TripPlan } from "@/lib/trip-types";

export default function ViewTripPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = use(params);
  const { email, clerkUserId, isLoaded } = usePlannerUser();
  const trip = useQuery(
    api.trips.GetTripById,
    email
      ? {
          tripId: tripId as Id<"TripTable">,
          userEmail: email,
          clerkUserId,
        }
      : "skip",
  );
  const updateTrip = useMutation(api.trips.UpdateTrip);
  const setTripPublic = useMutation(api.trips.SetTripPublic);
  const [refining, setRefining] = useState(false);
  const [refineOpen, setRefineOpen] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);

  useEffect(() => {
    if (!refineOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRefineOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [refineOpen]);

  if (!isLoaded || trip === undefined) {
    return (
      <PageShell className="py-8">
        <div className="h-[70vh] animate-pulse rounded-2xl bg-muted/70" />
      </PageShell>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Trip not found</h1>
        <p className="mt-2 text-muted-foreground">
          This itinerary is unavailable or belongs to another account.
        </p>
        <Link href="/my-trips" className="mt-6 inline-block">
          <Button>Back to My Trips</Button>
        </Link>
      </div>
    );
  }

  const tripPlan = trip.tripDetail as TripPlan;

  const handleShare = async () => {
    if (!email) return;
    const id = await setTripPublic({
      tripId: trip._id,
      userEmail: email,
      clerkUserId,
      isPublic: true,
    });
    setShareId(id);
  };

  const handleRefine = async (instruction: string) => {
    if (!email) return;
    setRefining(true);
    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          existingPlan: tripPlan,
          instruction,
        }),
      });
      const data = await response.json();
      if (!data?.trip_plan) throw new Error("Refine failed");
      await updateTrip({
        tripId: trip._id,
        userEmail: email,
        clerkUserId,
        tripDetail: data.trip_plan,
      });
    } catch (error) {
      console.error("Failed to refine trip", error);
      throw error;
    } finally {
      setRefining(false);
    }
  };

  return (
    <PageShell className="py-8">
      <div className="no-print mb-5">
        <Link href="/my-trips" className="text-sm font-medium text-primary hover:underline">
          Back to My Trips
        </Link>
      </div>
      <TripPlanPanel
        tripPlan={tripPlan}
        shareId={shareId ?? (trip.isPublic ? trip.shareId : null)}
        onShare={handleShare}
        onRefineOpen={() => setRefineOpen(true)}
      />
      {refineOpen && (
        <div className="no-print fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            aria-label="Close refine"
            onClick={() => setRefineOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(22rem,92vw)] flex-col border-l border-border/70 bg-background shadow-xl lg:w-[min(22rem,30vw)]">
            <TripRefineForm
              onRefine={handleRefine}
              refining={refining}
              onClose={() => setRefineOpen(false)}
            />
          </aside>
        </div>
      )}
    </PageShell>
  );
}
