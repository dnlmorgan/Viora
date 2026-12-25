"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Globe2, Plane, Landmark, Sparkles, MapPinned, Hotel, Route } from "lucide-react";

export const suggestions = [
  {
    title: "Create New Trip",
    prompt:
      "Create a 5-day itinerary for a scenic trip to Banff, Canada with outdoor activities and mountain views.",
    icon: <Globe2 className="h-4 w-4 text-primary" />,
  },
  {
    title: "Inspire Me",
    prompt: "Give me 3 unique travel destinations for a relaxing weekend getaway with great food.",
    icon: <Plane className="h-4 w-4 text-primary" />,
  },
  {
    title: "Discover Hidden Gems",
    prompt:
      "Find off-the-beaten-path destinations in Kyoto, Japan including quiet temples and local street food spots.",
    icon: <Landmark className="h-4 w-4 text-primary" />,
  },
  {
    title: "Adventure Destination",
    prompt:
      "Plan an action-packed 7-day adventure trip in Iceland featuring glaciers, waterfalls, and northern lights.",
    icon: <Sparkles className="h-4 w-4 text-primary" />,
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
    <section className="relative overflow-hidden px-4 pb-10 pt-12 md:pb-16 md:pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div className="space-y-6 lg:col-start-1 lg:row-start-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            AI trip planner
          </div>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight md:text-6xl">
            Your AI travel <span className="text-primary">companion.</span>
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            Describe the trip you want. Viora turns it into hotels, a day-by-day itinerary, and a map you can follow.
          </p>
        </div>

        <HeroCollage className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />

        <div className="space-y-6 lg:col-start-1 lg:row-start-2">
          <div className="rounded-[1.6rem] border border-border/70 bg-card p-3 shadow-[0_20px_50px_-28px_rgba(30,50,90,0.45)]">
            <Textarea
              placeholder="Describe your ideal trip (e.g., 5 days in Tokyo for foodie lovers)..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="h-28 w-full resize-none border-none bg-transparent text-base shadow-none focus-visible:ring-0"
            />
            <div className="flex items-center justify-between gap-3 px-2 pb-1">
              <p className="text-xs text-muted-foreground">A destination, dates, or a vibe is enough to start.</p>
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
                className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-sm font-medium shadow-xs transition-all hover:border-primary/40 hover:bg-primary/5"
              >
                {suggestion.icon}
                <span>{suggestion.title}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <FeatureChip icon={<MapPinned className="h-4 w-4" />} label="Day-by-day plan" />
            <FeatureChip icon={<Hotel className="h-4 w-4" />} label="Hotel picks" />
            <FeatureChip icon={<Route className="h-4 w-4" />} label="Map and transit" />
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroCollage({ className }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-[18rem] w-full max-w-lg lg:h-[32rem] lg:max-w-none ${className ?? ""}`}>
      <div className="absolute left-0 top-0 h-[78%] w-[74%] overflow-hidden rounded-[1.8rem] shadow-[0_24px_60px_-28px_rgba(20,40,80,0.55)]">
        <Image
          src="/destinations/banff.jpg"
          alt="Turquoise lake and mountains in Banff"
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 80vw, 420px"
          priority
        />
      </div>
      <div className="absolute right-0 top-8 h-[46%] w-[46%] overflow-hidden rounded-[1.5rem] shadow-lg ring-4 ring-background">
        <Image
          src="/destinations/santorini.jpg"
          alt="White buildings and blue domes in Santorini"
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 45vw, 240px"
        />
      </div>
      <div className="absolute bottom-0 right-4 h-[44%] w-[52%] overflow-hidden rounded-[1.5rem] shadow-lg ring-4 ring-background">
        <Image
          src="/destinations/tokyo.jpg"
          alt="Night street in Tokyo"
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 50vw, 280px"
        />
      </div>
      <div className="absolute bottom-6 left-3 rounded-2xl border border-border/60 bg-card/95 px-4 py-3 shadow-md backdrop-blur-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">Start anywhere</p>
        <p className="font-heading text-lg font-semibold">Banff, Santorini, Tokyo</p>
      </div>
    </div>
  );
}

function FeatureChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 py-2 text-sm font-medium">
      <span className="text-primary">{icon}</span>
      {label}
    </div>
  );
}

export default Hero;
