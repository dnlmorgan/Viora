"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { CalendarDays, MapPin, Trash2, Users, Wallet } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { destinationImage } from "@/lib/destination-images";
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
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-[1.6rem] bg-muted/70" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Library</p>
          <h1 className="mt-2 text-4xl font-semibold">My Trips</h1>
          <p className="mt-2 text-muted-foreground">
            Revisit saved itineraries, maps, and hotel recommendations.
          </p>
        </div>
        <Link href="/create-new-trip">
          <Button>Create New Trip</Button>
        </Link>
      </div>

      {!trips?.length ? (
        <div className="rounded-[1.6rem] border border-dashed border-border/80 bg-card/60 px-6 py-16 text-center">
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
              className="overflow-hidden rounded-[1.6rem] border border-border/70 bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <Link href={`/view-trip/${trip._id}`} className="block">
                <div className="relative h-40">
                  <img
                    src={destinationImage(trip.destination)}
                    alt={trip.destination}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
                      {trip.duration}
                    </p>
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
                  <Button>View Trip</Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
