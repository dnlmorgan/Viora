"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Printer,
  Share2,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PlaceImage } from "@/components/trip/PlaceImage";
import { TripMap } from "@/components/trip/TripMap";
import { TripPlanSkeleton } from "@/components/trip/TripPlanSkeleton";
import { destinationImage } from "@/lib/destination-images";
import type { TripPlan } from "@/lib/trip-types";
import {
  collectMapMarkers,
  isValidCoordinate,
  transitDirectionsUrl,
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
      <div className="flex h-full min-h-[60vh] flex-col items-center justify-center rounded-[1.6rem] border border-dashed border-border/80 bg-card/50 p-8 text-center">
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
    <div className="trip-print-area overflow-hidden rounded-[1.6rem] border border-border/70 bg-card/85 shadow-sm">
      <div className="relative h-44 md:h-52">
        <img
          src={destinationImage(tripPlan.destination)}
          alt={tripPlan.destination}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
            Personalized itinerary
          </p>
          <h2 className="mt-1 text-3xl font-semibold md:text-4xl">{tripPlan.destination}</h2>
          <p className="mt-1 text-sm text-white/80">
            From {tripPlan.origin} · {tripPlan.duration}
          </p>
        </div>
      </div>
      <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {tripPlan.group_size} · {tripPlan.budget} budget
            {tripPlan.interests ? ` · ${tripPlan.interests}` : ""}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {tripId && (
            <Link href={`/view-trip/${tripId}`}>
              <Button>View Trip</Button>
            </Link>
          )}
          {!readOnly && (
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print / PDF
            </Button>
          )}
          {readOnly && (
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print / PDF
            </Button>
          )}
          {!readOnly && (onShare || shareId) && (
            <Button variant="outline" onClick={() => void handleShare()} disabled={saving}>
              <Share2 className="h-4 w-4" />
              {copied ? "Link copied" : "Share"}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryChip icon={<CalendarDays className="h-4 w-4" />} label="Duration" value={tripPlan.duration} />
        <SummaryChip icon={<Wallet className="h-4 w-4" />} label="Budget" value={tripPlan.budget} />
        <SummaryChip icon={<Users className="h-4 w-4" />} label="Group" value={tripPlan.group_size} />
        <SummaryChip icon={<MapPin className="h-4 w-4" />} label="Origin" value={tripPlan.origin} />
      </div>

      <TripMap markers={markers} />

      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedDay("all")}
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${
            selectedDay === "all" ? "bg-primary text-white" : "bg-muted text-foreground"
          }`}
        >
          All days
        </button>
        {tripPlan.itinerary.map((day) => (
          <button
            key={day.day}
            type="button"
            onClick={() => setSelectedDay(day.day)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              selectedDay === day.day ? "bg-primary text-white" : "bg-muted text-foreground"
            }`}
          >
            Day {day.day}
          </button>
        ))}
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Hotel recommendations</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {tripPlan.hotels.map((hotel) => (
            <article
              key={hotel.hotel_name}
              className="overflow-hidden rounded-2xl border border-border/60 bg-background"
            >
              <PlaceImage
                src={hotel.hotel_image_url}
                alt={hotel.hotel_name}
                className="h-40 w-full object-cover"
              />
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-semibold">{hotel.hotel_name}</h4>
                  <span className="text-sm font-medium text-primary">{hotel.rating.toFixed(1)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{hotel.hotel_address}</p>
                <p className="text-sm">{hotel.description}</p>
                <p className="text-sm font-medium">{hotel.price_per_night} / night</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Day-by-day plan</h3>
        {visibleDays.map((day) => (
          <article key={day.day} className="rounded-2xl border border-border/60 bg-background p-4">
            <div className="mb-4 flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
              <h4 className="text-lg font-semibold">Day {day.day}</h4>
              <p className="text-sm text-muted-foreground">{day.best_time_to_visit_day}</p>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">{day.day_plan}</p>
            <div className="space-y-4">
              {day.activities.map((activity, index) => {
                const previous =
                  index === 0
                    ? tripPlan.hotels[0]?.geo_coordinates
                    : day.activities[index - 1]?.geo_coordinates;
                const canTransit =
                  previous &&
                  isValidCoordinate(previous) &&
                  isValidCoordinate(activity.geo_coordinates);

                return (
                  <div
                    key={`${day.day}-${activity.place_name}-${index}`}
                    className="grid gap-4 rounded-2xl border border-border/50 p-3 md:grid-cols-[140px_1fr]"
                  >
                    <PlaceImage
                      src={activity.place_image_url}
                      alt={activity.place_name}
                      className="h-28 w-full rounded-xl object-cover"
                    />
                    <div className="space-y-2">
                      <h5 className="font-semibold">{activity.place_name}</h5>
                      <p className="text-sm text-muted-foreground">{activity.place_details}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {activity.place_address}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Ticket className="h-3.5 w-3.5" />
                          {activity.ticket_pricing}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5" />
                          {activity.best_time_to_visit}
                        </span>
                      </div>
                      <p className="text-sm">{activity.time_travel_each_location}</p>
                      {canTransit && previous && (
                        <a
                          className="no-print inline-flex text-sm font-medium text-primary hover:underline"
                          href={transitDirectionsUrl(previous, activity.geo_coordinates)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open transit directions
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
        <section className="no-print space-y-3 rounded-2xl border border-border/60 bg-muted/20 p-4">
          <h3 className="font-semibold">Refine this trip</h3>
          <Textarea
            value={refineText}
            onChange={(event) => setRefineText(event.target.value)}
            placeholder="Example: add more food stops and keep day 2 lighter."
            className="min-h-24 bg-background"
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
            {refining ? "Updating itinerary..." : "Regenerate itinerary"}
          </Button>
        </section>
      )}
      </div>
    </div>
  );
}

function SummaryChip({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background p-3.5">
      <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
