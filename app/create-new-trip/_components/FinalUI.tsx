"use client";

import Link from "next/link";
import { Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function FinalUI({
  tripId,
  saving,
}: {
  tripId?: string | null;
  saving?: boolean;
}) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
      <Globe2 className="h-8 w-8 text-primary" />
      <h2 className="mt-3 text-lg font-semibold text-primary">
        Your itinerary is ready
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Hotels, daily activities, and the trip map are on the right. You can also
        open the full trip page.
      </p>
      {tripId ? (
        <Link href={`/view-trip/${tripId}`} className="mt-4 w-full">
          <Button className="w-full">View Trip</Button>
        </Link>
      ) : (
        <Button disabled className="mt-4 w-full">
          {saving ? "Saving trip..." : "View Trip"}
        </Button>
      )}
    </div>
  );
}

export default FinalUI;
