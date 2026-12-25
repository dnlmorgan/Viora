"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { CalendarDays, MapPin, Trash2, Wallet } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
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
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-muted-foreground">
        Loading your trips...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">My Trips</h1>
          <p className="mt-2 text-muted-foreground">
            Revisit saved itineraries, maps, and hotel recommendations.
          </p>
        </div>
        <Link href="/create-new-trip">
          <Button>Create New Trip</Button>
        </Link>
      </div>

      {!trips?.length ? (
        <div className="rounded-3xl border border-dashed border-border/70 bg-muted/20 px-6 py-16 text-center">
          <h2 className="text-xl font-semibold">No saved trips yet</h2>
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
              className="rounded-3xl border border-border/60 bg-card/70 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{trip.destination}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Saved {new Date(trip.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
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
                  <MapPin className="h-4 w-4" />
                  {trip.groupSize}
                </span>
              </div>
              <Link href={`/view-trip/${trip._id}`} className="mt-5 inline-block">
                <Button>View Trip</Button>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
