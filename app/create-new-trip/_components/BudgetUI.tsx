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
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
            onClick={() => onSelectedOption(`${item.title}: ${item.description}`)}
          >
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">{item.title}</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
          </button>
        );
      })}
    </div>
  );
}

export default BudgetUI;
