import React, { useState } from "react";
import { Button } from "@/components/ui/button";

function TripDurationUI({
  onSelectedOption,
  disabled = false,
}: {
  onSelectedOption: (value: string) => void;
  disabled?: boolean;
}) {
  const [days, setDays] = useState<number>(3);

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-card p-5">
      <h2 className="text-base font-semibold">How many days do you want to travel?</h2>

      <div className="mt-5 flex items-center justify-center gap-6">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setDays((value) => Math.max(1, value - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-2xl font-semibold transition-colors hover:bg-muted/80 disabled:opacity-60"
        >
          −
        </button>

        <div className="min-w-28 text-center text-3xl font-semibold">{days} Days</div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => setDays((value) => value + 1)}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-2xl font-semibold transition-colors hover:bg-muted/80 disabled:opacity-60"
        >
          +
        </button>
      </div>

      <Button
        onClick={() => onSelectedOption(`${days} Days`)}
        disabled={disabled}
        className="mt-5 w-full"
      >
        Confirm
      </Button>
    </div>
  );
}

export default TripDurationUI;
