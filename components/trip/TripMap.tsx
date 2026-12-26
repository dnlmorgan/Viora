"use client";

import dynamic from "next/dynamic";
import type { MapMarker } from "@/lib/trip-types";

const TripMapInner = dynamic(() => import("./TripMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-72 items-center justify-center rounded-2xl border border-border/60 bg-muted/40 text-sm text-muted-foreground">
      Loading map...
    </div>
  ),
});

export function TripMap({ markers }: { markers: MapMarker[] }) {
  if (markers.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/30 px-6 text-center text-sm text-muted-foreground">
        Map markers will appear once this trip has usable coordinates.
      </div>
    );
  }

  return (
    <div className="relative z-0 isolate h-72 overflow-hidden rounded-2xl border border-border/70 md:h-[26rem]">
      <TripMapInner markers={markers} />
    </div>
  );
}
