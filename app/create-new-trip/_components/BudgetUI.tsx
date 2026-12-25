import React from "react";
import { Gem, Scale, Wallet } from "lucide-react";

export const SelectBudgetList = [
  {
    id: 1,
    title: "Low",
    description: "Stay conscious of costs.",
    icon: Wallet,
  },
  {
    id: 2,
    title: "Moderate",
    description: "Balance cost and comfort.",
    icon: Scale,
  },
  {
    id: 3,
    title: "High",
    description: "Indulge in luxury.",
    icon: Gem,
  },
];

function BudgetUI({
  onSelectedOption,
  disabled = false,
}: {
  onSelectedOption: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {SelectBudgetList.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            className="rounded-2xl border border-border/70 bg-card p-3 text-left transition-all hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
            onClick={() => onSelectedOption(`${item.title}: ${item.description}`)}
          >
            <div className="mb-2 inline-flex rounded-xl bg-primary/10 p-2 text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <h2 className="font-semibold">{item.title}</h2>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </button>
        );
      })}
    </div>
  );
}

export default BudgetUI;
