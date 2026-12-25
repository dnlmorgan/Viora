"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { TripPlanPanel } from "@/components/trip/TripPlanPanel";
import { PageShell } from "@/components/layout/PageShell";
import type { TripPlan } from "@/lib/trip-types";

export default function ShareTripPage({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  const { shareId } = use(params);
  const trip = useQuery(api.trips.GetTripByShareId, { shareId });

  if (trip === undefined) {
    return (
      <PageShell className="py-16 text-center text-muted-foreground">
        Loading shared trip...
      </PageShell>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Shared trip unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          This link may have expired or the trip is no longer public.
        </p>
        <Link href="/" className="mt-6 inline-block">
          <Button>Go home</Button>
        </Link>
      </div>
    );
  }

  return (
    <PageShell className="py-8">
      <div className="no-print mb-5">
        <p className="text-sm text-muted-foreground">Shared Viora itinerary</p>
      </div>
      <TripPlanPanel tripPlan={trip.tripDetail as TripPlan} readOnly />
    </PageShell>
  );
}
