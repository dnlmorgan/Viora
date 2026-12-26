"use client";

import { useEffect, useState } from "react";
import {
  HERO_PLACEHOLDERS,
  PLANNER_PLACEHOLDERS,
  TRIP_SUGGESTIONS,
  pickRandomItem,
  pickRandomItems,
  type TripSuggestion,
} from "@/lib/trip-suggestions";

export function useRotatingSuggestions(count = 4) {
  const [suggestions, setSuggestions] = useState<TripSuggestion[]>(() =>
    TRIP_SUGGESTIONS.slice(0, count),
  );

  useEffect(() => {
    setSuggestions(pickRandomItems(TRIP_SUGGESTIONS, count));
  }, [count]);

  return suggestions;
}

export function useRotatingPlaceholder(kind: "hero" | "planner") {
  const placeholders = kind === "hero" ? HERO_PLACEHOLDERS : PLANNER_PLACEHOLDERS;
  const [placeholder, setPlaceholder] = useState(placeholders[0]);

  useEffect(() => {
    setPlaceholder(pickRandomItem(placeholders));
  }, [placeholders]);

  return placeholder;
}
