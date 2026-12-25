import React from "react";
import { Heart, User, Users, UsersRound } from "lucide-react";

export const SelectGroupSizeList = [
  {
    id: 1,
    title: "Solo",
    description: "Explore the world on your own.",
    icon: User,
    people: "1",
  },
  {
    id: 2,
    title: "Couple",
    description: "A romantic getaway for two.",
    icon: Heart,
    people: "2",
  },
  {
    id: 3,
    title: "Family",
    description: "A fun-filled trip for the whole family.",
    icon: Users,
    people: "3 to 5",
  },
  {
    id: 4,
    title: "Friends",
    description: "An exciting adventure with friends.",
    icon: UsersRound,
    people: "3 to 10",
  },
];

function GroupSizeUI({
  onSelectedOption,
  disabled = false,
}: {
  onSelectedOption: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {SelectGroupSizeList.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
            onClick={() => onSelectedOption(`${item.title} (${item.people})`)}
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

export default GroupSizeUI;
