"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function TripRefineForm({
  onRefine,
  refining = false,
}: {
  onRefine: (instruction: string) => Promise<void> | void;
  refining?: boolean;
}) {
  const [refineText, setRefineText] = useState("");

  return (
    <section className="no-print space-y-3 rounded-2xl border border-border/70 bg-card p-4">
      <h3 className="font-semibold">Refine this trip</h3>
      <Textarea
        value={refineText}
        onChange={(event) => setRefineText(event.target.value)}
        placeholder="Add more food stops and keep day 2 lighter."
        className="min-h-16 bg-background"
      />
      <Button
        className="w-full"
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
  );
}
