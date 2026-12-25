import React from "react";
import { suggestions } from "@/app/_components/Hero";

function EmptyBoxState({ onSelectOption }: { onSelectOption: (option: string) => void }) {
  return (
    <div className="px-1 pt-2">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">New trip</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight">Where do you want to go?</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Start with a destination, or pick a prompt. I will only ask for the details that are still missing.
      </p>

      <div className="mt-5 grid gap-3">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.title}
            type="button"
            onClick={() => onSelectOption(suggestion.prompt)}
            className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="mt-0.5 rounded-xl bg-primary/10 p-2">{suggestion.icon}</span>
            <span>
              <span className="block font-semibold">{suggestion.title}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{suggestion.prompt}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default EmptyBoxState;
