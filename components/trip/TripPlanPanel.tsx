"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DestinationPhoto } from "@/components/trip/DestinationPhoto";
import { PlaceImage } from "@/components/trip/PlaceImage";
import { TripMap } from "@/components/trip/TripMap";
import { TripPlanSkeleton } from "@/components/trip/TripPlanSkeleton";
import type { TripPlan } from "@/lib/trip-types";
import {
  collectMapMarkers,
  directionsUrl,
  isValidCoordinate,
  type TravelMode,
} from "@/lib/trip-utils";

type TripPlanPanelProps = {
  tripPlan: TripPlan | null;
  loading?: boolean;
  tripId?: string | null;
  shareId?: string | null;
  readOnly?: boolean;
  saving?: boolean;
  onShare?: () => Promise<void> | void;
  onRefine?: (instruction: string) => Promise<void> | void;
  refining?: boolean;
};

export function TripPlanPanel({
  tripPlan,
  loading = false,
  tripId,
  shareId,
  readOnly = false,
  saving = false,
  onShare,
  onRefine,
  refining = false,
}: TripPlanPanelProps) {
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");
  const [travelMode, setTravelMode] = useState<TravelMode>("walking");
  const [refineText, setRefineText] = useState("");
  const [copied, setCopied] = useState(false);

  const markers = useMemo(
    () => (tripPlan ? collectMapMarkers(tripPlan, selectedDay) : []),
    [tripPlan, selectedDay],
  );

  if (loading) {
    return <TripPlanSkeleton />;
  }

  if (!tripPlan) {
    return (
      <div className="flex h-full min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/50 p-8 text-center">
        <div className="mb-4 rounded-2xl bg-primary/10 p-3 text-primary">
          <MapPin className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-semibold">Your itinerary will appear here</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Answer a few questions in the chat and Viora will generate hotels, a
          day-by-day itinerary, and a map.
        </p>
      </div>
    );
  }

  const visibleDays =
    selectedDay === "all"
      ? tripPlan.itinerary
      : tripPlan.itinerary.filter((day) => day.day === selectedDay);

  const handleShare = async () => {
    if (onShare) {
      await onShare();
    }
    if (shareId) {
      const url = `${window.location.origin}/share/${shareId}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="trip-print-area overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div className="relative h-44 md:h-52">
        <DestinationPhoto
          destination={tripPlan.destination}
          alt={tripPlan.destination}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
          <h2 className="text-3xl font-semibold">{tripPlan.destination}</h2>
          <p className="mt-1 text-sm text-white/85">
            {[tripPlan.duration, tripPlan.budget, tripPlan.group_size, tripOrigin(tripPlan.origin)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>

      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {visibleInterests(tripPlan.interests) ? (
            <p className="text-sm text-muted-foreground">{visibleInterests(tripPlan.interests)}</p>
          ) : (
            <span />
          )}
          <div className="no-print flex flex-wrap gap-2">
            {tripId && (
              <Link href={`/view-trip/${tripId}`}>
                <Button>View trip</Button>
              </Link>
            )}
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
            {!readOnly && (onShare || shareId) && (
              <Button variant="outline" onClick={() => void handleShare()} disabled={saving}>
                <Share2 className="h-4 w-4" />
                {copied ? "Link copied" : "Share"}
              </Button>
            )}
          </div>
        </div>

        <TripMap markers={markers} />

        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <DayFilter
              active={selectedDay === "all"}
              onClick={() => setSelectedDay("all")}
              label="All days"
            />
            {tripPlan.itinerary.map((day) => (
              <DayFilter
                key={day.day}
                active={selectedDay === day.day}
                onClick={() => setSelectedDay(day.day)}
                label={`Day ${day.day}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Directions</span>
            {(
              [
                ["driving", "Drive"],
                ["transit", "Transit"],
                ["walking", "Walk"],
              ] as Array<[TravelMode, string]>
            ).map(([mode, label]) => (
              <DayFilter
                key={mode}
                active={travelMode === mode}
                onClick={() => setTravelMode(mode)}
                label={label}
              />
            ))}
          </div>
        </div>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Hotels</h3>
          <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70">
            {tripPlan.hotels.map((hotel) => (
              <article key={hotel.hotel_name} className="grid gap-4 bg-background p-3 sm:grid-cols-[140px_1fr] sm:p-4">
                <div className="relative overflow-hidden rounded-xl">
                  <PlaceImage
                    src={hotel.hotel_image_url}
                    alt={hotel.hotel_name}
                    destination={tripPlan.destination}
                    className="h-32 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-semibold">{hotel.hotel_name}</h4>
                    <span className="shrink-0 text-sm text-muted-foreground">{hotel.rating.toFixed(1)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{hotel.hotel_address}</p>
                  <p className="text-sm leading-relaxed">{hotel.description}</p>
                  <p className="text-sm font-medium">{hotel.price_per_night} / night</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h3 className="text-lg font-semibold">Day-by-day plan</h3>
          {visibleDays.map((day) => (
            <article key={day.day} className="space-y-4">
              <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
                <div>
                  <h4 className="text-lg font-semibold">Day {day.day}</h4>
                  <p className="text-sm text-muted-foreground">{day.day_plan}</p>
                </div>
                <p className="text-sm text-muted-foreground">{day.best_time_to_visit_day}</p>
              </div>
              <div className="space-y-3">
                {day.activities.map((activity, index) => {
                  const previous =
                    index === 0
                      ? tripPlan.hotels[0]?.geo_coordinates
                      : day.activities[index - 1]?.geo_coordinates;
                  const canDirect =
                    previous &&
                    isValidCoordinate(previous) &&
                    isValidCoordinate(activity.geo_coordinates);

                  return (
                    <div
                      key={`${day.day}-${activity.place_name}-${index}`}
                      className="grid overflow-hidden rounded-2xl border border-border/60 md:grid-cols-[148px_1fr]"
                    >
                      <PlaceImage
                        src={activity.place_image_url}
                        alt={activity.place_name}
                        destination={tripPlan.destination}
                        className="h-36 w-full object-cover md:h-40"
                      />
                      <div className="space-y-2 p-4">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                            {index + 1}
                          </span>
                          <h5 className="font-semibold">{activity.place_name}</h5>
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground">{activity.place_details}</p>
                        <p className="text-xs text-muted-foreground">
                          {activity.place_address} · {activity.ticket_pricing} · {activity.best_time_to_visit}
                        </p>
                        <p className="text-sm">{activity.time_travel_each_location}</p>
                        {canDirect && previous && (
                          <a
                            className="no-print inline-flex text-sm font-medium text-primary hover:underline"
                            href={directionsUrl(previous, activity.geo_coordinates, travelMode)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open directions
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>

        {!readOnly && onRefine && (
          <section className="no-print space-y-3">
            <h3 className="font-semibold">Refine this trip</h3>
            <Textarea
              value={refineText}
              onChange={(event) => setRefineText(event.target.value)}
              placeholder="Add more food stops and keep day 2 lighter."
              className="min-h-20 bg-background"
            />
            <Button
              disabled={refining || !refineText.trim()}
              onClick={() => {
                const instruction = refineText.trim();
                if (!instruction) return;
                void Promise.resolve(onRefine(instruction)).catch(() => undefined);
                setRefineText("");
              }}
            >
              {refining ? "Updating itinerary..." : "Update itinerary"}
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}

function visibleInterests(interests?: string | null) {
  const value = interests?.trim();
  if (!value || /^(not specified|unknown|n\/a|none)$/i.test(value)) return null;
  return value;
}

function tripOrigin(origin?: string | null) {
  const value = origin?.trim();
  if (!value || /^(not specified|unknown|n\/a|none)$/i.test(value)) return null;
  return `From ${value}`;
}

function DayFilter({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-primary text-white" : "bg-muted text-foreground hover:bg-muted/80"
      }`}
    >
      {label}
    </button>
  );
}

