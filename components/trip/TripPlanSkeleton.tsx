"use client";

import { useEffect, useMemo, useState } from "react";
import { DestinationPhoto } from "@/components/trip/DestinationPhoto";

type TripPlanSkeletonProps = {
  destination?: string | null;
  duration?: string | null;
  budget?: string | null;
  groupSize?: string | null;
};

const EXPECTED_MS = 28000;

function dayCount(duration?: string | null) {
  const match = duration?.match(/(\d+)/);
  const count = match ? Number(match[1]) : 3;
  return Math.max(count, 1);
}

function Pulse({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
}

export function TripPlanSkeleton({
  destination,
  duration,
  budget,
  groupSize,
}: TripPlanSkeletonProps) {
  const place = destination?.trim() || "your destination";
  const length = duration?.trim() || "the trip";
  const days = dayCount(duration);
  const previewDays = Math.min(days, 3);
  const meta = [duration, budget, groupSize].filter(Boolean).join(" · ");

  const steps = useMemo(
    () => [
      {
        label: "Reading the trip details you already confirmed",
        detail: [place, length, groupSize, budget].filter(Boolean).join(" · "),
        durationMs: 2400,
      },
      {
        label: `Setting a realistic pace for ${length.toLowerCase()}`,
        detail: `${days} ${days === 1 ? "day" : "days"} with morning, afternoon, and evening stops`,
        durationMs: 3200,
      },
      {
        label: `Looking up hotels in ${place}`,
        detail: "Comparing three stays that fit the budget and location",
        durationMs: 6200,
      },
      {
        label: "Choosing day-by-day stops and timing",
        detail: `Building Day 1 through Day ${days} around real places`,
        durationMs: 8600,
      },
      {
        label: "Placing hotels and sights on the map",
        detail: "Checking coordinates and travel time between stops",
        durationMs: 4800,
      },
      {
        label: "Saving the itinerary to your trips",
        detail: "Doing a final pass on hotels, days, and the map",
        durationMs: 0,
      },
    ],
    [budget, days, groupSize, length, place],
  );

  const [activeStep, setActiveStep] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const lastStep = steps.length - 1;
  const onLastStep = activeStep >= lastStep;

  useEffect(() => {
    setActiveStep(0);
    setElapsedMs(0);
  }, [place, length]);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 200);
    return () => window.clearInterval(timer);
  }, [place, length]);

  useEffect(() => {
    if (onLastStep) return;
    const timer = window.setTimeout(() => {
      setActiveStep((current) => Math.min(current + 1, lastStep));
    }, steps[activeStep]?.durationMs ?? 3000);
    return () => window.clearTimeout(timer);
  }, [activeStep, lastStep, onLastStep, steps]);

  const progress = Math.min(94, Math.max(8, Math.round((elapsedMs / EXPECTED_MS) * 90)));
  const hotelsReady = activeStep >= 3;
  const visibleHotels = activeStep >= 2 ? 3 : 1;
  const visibleDays = activeStep >= 3 ? previewDays : 1;
  const mapReady = activeStep >= 4;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div className="relative h-44 md:h-52">
        <DestinationPhoto
          destination={destination}
          alt={place}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
          <p className="text-sm font-medium text-white/80">Building itinerary</p>
          <h2 className="mt-1 text-3xl font-semibold">{place}</h2>
          {meta ? <p className="mt-1 text-sm text-white/85">{meta}</p> : null}
        </div>
      </div>

      <div className="space-y-6 p-4 md:p-6">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <p className="font-medium text-foreground">{steps[activeStep]?.label}</p>
            <p className="tabular-nums text-muted-foreground">{progress}%</p>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{steps[activeStep]?.detail}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {steps.map((step, index) => (
              <span
                key={step.label}
                className={`h-1.5 flex-1 rounded-full ${
                  index < activeStep ? "bg-primary" : index === activeStep ? "bg-primary/40" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/70">
          <div className={`relative h-48 ${mapReady ? "bg-[#e8eef2]" : "animate-pulse bg-muted/80"}`}>
            <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,transparent_23px,rgba(15,23,42,0.06)_24px),linear-gradient(to_bottom,transparent_23px,rgba(15,23,42,0.06)_24px)] [background-size:24px_24px]" />
            {mapReady ? (
              <>
                <span className="absolute left-[22%] top-[38%] h-3 w-3 rounded-full bg-primary shadow-sm" />
                <span className="absolute left-[48%] top-[52%] h-3 w-3 rounded-full bg-primary shadow-sm" />
                <span className="absolute left-[67%] top-[30%] h-3 w-3 rounded-full bg-primary shadow-sm" />
              </>
            ) : null}
          </div>
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Hotels</h3>
            <p className="text-sm text-muted-foreground">
              {hotelsReady ? "3 stays found" : "Searching nearby stays"}
            </p>
          </div>
          <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70">
            {Array.from({ length: visibleHotels }).map((_, index) => (
              <article
                key={index}
                className="grid gap-4 bg-background p-3 sm:grid-cols-[140px_1fr] sm:p-4"
              >
                <Pulse className="h-32 w-full sm:h-full" />
                <div className="min-w-0 space-y-2 py-1">
                  <Pulse className={`h-4 ${hotelsReady ? "w-2/3" : "w-1/2"}`} />
                  <Pulse className="h-3 w-5/6" />
                  <Pulse className="h-3 w-full" />
                  <Pulse className="h-3 w-24" />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h3 className="text-lg font-semibold">Day-by-day plan</h3>
          {Array.from({ length: visibleDays }).map((_, dayIndex) => (
            <article key={dayIndex} className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h4 className="text-lg font-semibold">Day {dayIndex + 1}</h4>
                  {activeStep >= 3 ? (
                    <p className="text-sm text-muted-foreground">
                      {dayIndex === 0
                        ? `Settling into ${place}`
                        : dayIndex === days - 1
                          ? "A lighter last day before departure"
                          : "A full day of local stops"}
                    </p>
                  ) : (
                    <Pulse className="mt-2 h-3 w-48" />
                  )}
                </div>
                <Pulse className="h-3 w-24" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, activityIndex) => (
                  <div
                    key={activityIndex}
                    className="grid overflow-hidden rounded-2xl border border-border/60 md:grid-cols-[148px_1fr]"
                  >
                    <Pulse className="h-36 w-full rounded-none md:h-40" />
                    <div className="space-y-2 p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                          {activityIndex + 1}
                        </span>
                        <Pulse className="h-4 w-40" />
                      </div>
                      <Pulse className="h-3 w-full" />
                      <Pulse className="h-3 w-4/5" />
                      <Pulse className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
