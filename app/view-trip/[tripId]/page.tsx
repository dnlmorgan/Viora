"use client";

import { use, useState } from "react";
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
  const [shareId, setShareId] = useState<string | null>(null);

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
    } finally {
      setRefining(false);
    }
  };

  return (
    <PageShell className="max-w-7xl py-8">
      <div className="no-print mb-5">
        <Link href="/my-trips" className="text-sm font-medium text-primary hover:underline">
          Back to My Trips
        </Link>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(220px,28%)]">
        <aside className="no-print z-10 lg:order-2 lg:sticky lg:top-20">
          <TripRefineForm onRefine={handleRefine} refining={refining} />
        </aside>
        <div className="min-w-0 lg:order-1">
          <TripPlanPanel
            tripPlan={tripPlan}
            shareId={shareId ?? (trip.isPublic ? trip.shareId : null)}
            onShare={handleShare}
          />
        </div>
      </div>
    </PageShell>
  );
}
