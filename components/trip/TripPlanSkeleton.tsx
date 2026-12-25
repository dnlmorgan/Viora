"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader, MapPinned } from "lucide-react";

type TripPlanSkeletonProps = {
  destination?: string | null;
  duration?: string | null;
};

const STEP_DURATIONS_MS = [3400, 3600, 4000, 4200, 4400];
const FINISHING_NOTES = [
  "Saving the itinerary to your trips",
  "Checking that every day is complete",
  "Confirming hotels and map stops",
  "Almost ready",
];

export function TripPlanSkeleton({ destination, duration }: TripPlanSkeletonProps) {
  const place = destination?.trim() || "your destination";
  const length = duration?.trim() || "the trip";
  const steps = useMemo(
    () => [
      "Reading the trip details you already confirmed",
      `Setting a realistic pace for ${length.toLowerCase()}`,
      `Looking up hotels in ${place}`,
      "Choosing day-by-day stops and timing",
      "Placing hotels and sights on the map",
      "Saving the itinerary to your trips",
    ],
    [length, place],
  );
  const [activeStep, setActiveStep] = useState(0);
  const [finishingIndex, setFinishingIndex] = useState(0);
  const lastStep = steps.length - 1;
  const onLastStep = activeStep >= lastStep;

  useEffect(() => {
    setActiveStep(0);
    setFinishingIndex(0);
  }, [place, length]);

  useEffect(() => {
    if (onLastStep) return;
    const timer = window.setTimeout(() => {
      setActiveStep((current) => Math.min(current + 1, lastStep));
    }, STEP_DURATIONS_MS[activeStep] ?? 3800);
    return () => window.clearTimeout(timer);
  }, [activeStep, lastStep, onLastStep]);

  useEffect(() => {
    if (!onLastStep) return;
    const timer = window.setInterval(() => {
      setFinishingIndex((current) => (current + 1) % FINISHING_NOTES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [onLastStep]);

  const progress = onLastStep
    ? 92
    : Math.round(((activeStep + 0.35) / steps.length) * 100);

  return (
    <div className="flex h-full min-h-[60vh] flex-col rounded-[1.6rem] border border-border/70 bg-card/85 p-5 shadow-sm md:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
          <MapPinned className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Building itinerary</p>
          <h2 className="mt-1 text-2xl font-semibold">Putting together {place}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Viora is assembling hotels, daily stops, and the map for this trip.
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <ol className="mb-6 space-y-2">
        {steps.map((step, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          const label = current && onLastStep ? FINISHING_NOTES[finishingIndex] : step;
          return (
            <li
              key={step}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2 text-sm ${
                current ? "bg-primary/10 text-foreground" : "text-muted-foreground"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  done ? "bg-primary text-primary-foreground" : current ? "bg-primary/15 text-primary" : "bg-muted"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : current ? <Loader className="h-3.5 w-3.5 animate-spin" /> : index + 1}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      <div className="grid flex-1 gap-4">
        <div className="h-40 animate-pulse rounded-2xl bg-muted/80" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-muted/70" />
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="h-36 animate-pulse rounded-2xl bg-muted/70" />
          <div className="h-36 animate-pulse rounded-2xl bg-muted/70" />
        </div>
        <div className="space-y-3">
          <div className="h-5 w-40 animate-pulse rounded-full bg-muted" />
          <div className="h-24 animate-pulse rounded-2xl bg-muted/70" />
          <div className="h-24 animate-pulse rounded-2xl bg-muted/70" />
        </div>
      </div>
    </div>
  );
}
