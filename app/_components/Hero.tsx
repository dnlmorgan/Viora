"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

export const suggestions = [
  {
    title: "Banff in 5 days",
    hint: "Mountains and outdoor days",
    prompt:
      "Create a 5-day itinerary for a scenic trip to Banff, Canada with outdoor activities and mountain views.",
  },
  {
    title: "Weekend getaway",
    hint: "Food and a slower pace",
    prompt: "Give me 3 unique travel destinations for a relaxing weekend getaway with great food.",
  },
  {
    title: "Kyoto hidden gems",
    hint: "Temples and quiet streets",
    prompt:
      "Find off-the-beaten-path destinations in Kyoto, Japan including quiet temples and local street food spots.",
  },
  {
    title: "Iceland adventure",
    hint: "Glaciers and waterfalls",
    prompt:
      "Plan an action-packed 7-day adventure trip in Iceland featuring glaciers, waterfalls, and northern lights.",
  },
];

function Hero() {
  const [userInput, setUserInput] = useState("");
  const router = useRouter();
  const { user } = useUser();

  const startPlanning = (prompt: string) => {
    const encodedPrompt = encodeURIComponent(prompt.trim());
    const plannerPath = `/create-new-trip?prompt=${encodedPrompt}`;

    if (!user) {
      router.push(`/sign-in?redirect_url=${encodeURIComponent(plannerPath)}`);
      return;
    }

    router.push(plannerPath);
  };

  const handleSend = () => {
    if (!userInput.trim()) return;
    startPlanning(userInput);
  };

  return (
    <section className="px-4 pb-10 pt-12 md:pb-14 md:pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="space-y-7">
          <div className="space-y-4">
            <h1 className="max-w-xl text-4xl font-semibold tracking-tight md:text-5xl">
              Plan a trip that actually fits how you travel.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
              Describe the trip you want. Viora turns it into hotels, a day-by-day itinerary, and a map.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-2.5">
            <Textarea
              placeholder="5 days in Tokyo for food, or a quiet weekend away..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              className="min-h-20 w-full resize-none border-none bg-transparent text-base shadow-none focus-visible:ring-0"
            />
            <div className="flex justify-end px-1 pb-1">
              <Button type="button" onClick={handleSend} disabled={!userInput.trim()}>
                Start planning
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.title}
                type="button"
                onClick={() => setUserInput(suggestion.prompt)}
                className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {suggestion.title}
              </button>
            ))}
          </div>
        </div>

        <HeroCollage />
      </div>
    </section>
  );
}

function HeroCollage() {
  return (
    <div className="relative mx-auto h-[17rem] w-full max-w-lg lg:h-[30rem] lg:max-w-none">
      <div className="absolute left-0 top-0 h-[78%] w-[74%] overflow-hidden rounded-2xl">
        <img
          src="/destinations/banff.jpg"
          alt="Turquoise lake and mountains in Banff"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute right-0 top-8 h-[46%] w-[46%] overflow-hidden rounded-2xl ring-4 ring-background">
        <img
          src="/destinations/santorini.jpg"
          alt="White buildings and blue domes in Santorini"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute bottom-0 right-4 h-[44%] w-[52%] overflow-hidden rounded-2xl ring-4 ring-background">
        <img
          src="/destinations/tokyo.jpg"
          alt="Night street in Tokyo"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

export default Hero;
