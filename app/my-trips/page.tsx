"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { CalendarDays, MapPin, Trash2, Users, Wallet } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DestinationPhoto } from "@/components/trip/DestinationPhoto";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { usePlannerUser } from "@/hooks/usePlannerUser";
import type { Id } from "@/convex/_generated/dataModel";

export default function MyTripsPage() {
  const { email, clerkUserId, isLoaded } = usePlannerUser();
  const trips = useQuery(
    api.trips.GetUserTrips,
    email ? { userEmail: email, clerkUserId } : "skip",
  );
  const deleteTrip = useMutation(api.trips.DeleteTrip);

  if (!isLoaded || (email && trips === undefined)) {
    return (
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-2xl bg-muted/70" />
        ))}
      </div>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title="My Trips"
        description="Saved itineraries, maps, and hotel recommendations."
        action={
          <Link href="/create-new-trip">
            <Button>New trip</Button>
          </Link>
        }
      />

      {!trips?.length ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/60 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold">No saved trips yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Generate your first itinerary and it will show up here.
          </p>
          <Link href="/create-new-trip" className="mt-6 inline-block">
            <Button>Plan a trip</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {trips.map((trip) => (
            <article
              key={trip._id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <Link href={`/view-trip/${trip._id}`} className="block">
                <div className="relative h-40">
                  <DestinationPhoto
                    destination={trip.destination}
                    alt={trip.destination}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="text-sm text-white/80">{trip.duration}</p>
                    <h2 className="mt-1 text-2xl font-semibold">{trip.destination}</h2>
                  </div>
                </div>
              </Link>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Saved {new Date(trip.createdAt).toLocaleDateString()}
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete trip to ${trip.destination}`}
                    onClick={() => {
                      if (!email) return;
                      void deleteTrip({
                        tripId: trip._id as Id<"TripTable">,
                        userEmail: email,
                        clerkUserId,
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-4 w-4" />
                    {trip.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="h-4 w-4" />
                    {trip.budget}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {trip.groupSize}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {trip.origin}
                  </span>
                </div>
                <Link href={`/view-trip/${trip._id}`} className="mt-5 inline-block">
                  <Button>View trip</Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
