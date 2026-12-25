import React from "react";

const DESTINATIONS = ["Tokyo", "Paris", "Banff", "Rome", "Bali", "Santorini"];

function DestinationUI({
  onSelectedOption,
  disabled = false,
}: {
  onSelectedOption: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {DESTINATIONS.map((destination) => (
        <button
          key={destination}
          type="button"
          disabled={disabled}
          onClick={() => onSelectedOption(destination)}
          className="rounded-full border border-border/70 bg-card px-3 py-1.5 text-sm font-medium transition-all hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
        >
          {destination}
        </button>
      ))}
    </div>
  );
}

export default DestinationUI;
