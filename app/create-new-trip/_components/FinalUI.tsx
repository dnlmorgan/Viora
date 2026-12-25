"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function FinalUI({
  tripId,
  saving,
}: {
  tripId?: string | null;
  saving?: boolean;
}) {
  return (
    <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
        <div>
          <h2 className="font-semibold">Your itinerary is ready</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Hotels, daily activities, and the trip map are in the plan panel.
          </p>
        </div>
      </div>
      {tripId ? (
        <Link href={`/view-trip/${tripId}`} className="mt-4 block">
          <Button className="w-full">View Trip</Button>
        </Link>
      ) : (
        <Button disabled className="mt-4 w-full">
          {saving ? "Saving trip..." : "Open it from My Trips in a moment"}
        </Button>
      )}
    </div>
  );
}

export default FinalUI;
