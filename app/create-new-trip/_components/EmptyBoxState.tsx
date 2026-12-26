"use client";

import { useRotatingSuggestions } from "@/hooks/useRotatingTripIdeas";

function EmptyBoxState({ onSelectOption }: { onSelectOption: (option: string) => void }) {
  const suggestions = useRotatingSuggestions(4);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center py-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight">Where do you want to go?</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Type a destination, or start with one of these.
      </p>

      <div className="mt-6 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.title}
            type="button"
            onClick={() => onSelectOption(suggestion.prompt)}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-muted/60"
          >
            <span className="text-sm font-medium">{suggestion.title}</span>
            <span className="text-xs text-muted-foreground">{suggestion.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default EmptyBoxState;
