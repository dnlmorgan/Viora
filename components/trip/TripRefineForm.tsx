"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function TripRefineForm({
  onRefine,
  refining = false,
  onClose,
}: {
  onRefine: (instruction: string) => Promise<void> | void;
  refining?: boolean;
  onClose?: () => void;
}) {
  const [refineText, setRefineText] = useState("");

  return (
    <section className="no-print flex h-full flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="pt-2 font-semibold">Refine this trip</h3>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close refine">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <Textarea
        value={refineText}
        onChange={(event) => setRefineText(event.target.value)}
        placeholder="Add more food stops and keep day 2 lighter."
        className="min-h-28 bg-background"
      />
      <Button
        className="w-full"
        disabled={refining || !refineText.trim()}
        onClick={() => {
          const instruction = refineText.trim();
          if (!instruction) return;
          void Promise.resolve(onRefine(instruction))
            .then(() => onClose?.())
            .catch(() => undefined);
          setRefineText("");
        }}
      >
        {refining ? "Updating itinerary..." : "Update itinerary"}
      </Button>
    </section>
  );
}
