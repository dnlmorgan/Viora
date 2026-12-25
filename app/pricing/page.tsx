import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, MapPinned, Bookmark, Share2 } from "lucide-react";

export const metadata = {
  title: "Pricing - Viora AI Trip Planner",
  description: "Simple plans for planning trips with Viora.",
};

const plans = [
  {
    name: "Free Explorer",
    price: "$0",
    period: "forever",
    description: "For planning a few trips and trying the itinerary workspace.",
    features: [
      "Chat-based trip planning",
      "Day-by-day itineraries",
      "Hotel recommendations",
      "Interactive map and transit links",
      "Saved trips in your account",
    ],
    cta: "Start planning",
    href: "/create-new-trip",
    popular: false,
  },
  {
    name: "Pro Adventurer",
    price: "$12",
    period: "per month",
    description: "For travelers who want more room to refine and reuse plans.",
    features: [
      "Everything in Free Explorer",
      "Unlimited itineraries",
      "Regenerate and refine a saved trip",
      "Shareable trip links",
      "Print or save as PDF",
    ],
    cta: "Start planning",
    href: "/create-new-trip",
    popular: true,
  },
  {
    name: "Globetrotter Team",
    price: "$29",
    period: "per month",
    description: "For families, friends, and small groups planning together.",
    features: [
      "Everything in Pro Adventurer",
      "Shared itineraries for a group",
      "Multiple saved trips",
      "Priority help with trip setup",
      "Custom planning requests",
    ],
    cta: "Contact us",
    href: "/contact",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="mx-auto mb-16 max-w-3xl space-y-4 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Pricing</span>
        </div>
        <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
          Plans for the trips you actually take
        </h1>
        <p className="text-lg text-muted-foreground md:text-xl">
          Start with the planner, save itineraries, and upgrade when you want more room to refine and share.
        </p>
      </div>

      <div className="mb-20 grid grid-cols-1 items-stretch gap-8 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col justify-between rounded-3xl border p-8 transition-all duration-200 ${
              plan.popular
                ? "border-primary bg-card/90 shadow-2xl ring-2 ring-primary/20"
                : "border-border/60 bg-card/40 shadow-lg hover:border-primary/50"
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-sm">
                Most Popular
              </div>
            )}

            <div>
              <h3 className="text-2xl font-bold">{plan.name}</h3>
              <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.description}</p>

              <div className="my-6">
                <span className="text-5xl font-extrabold">{plan.price}</span>
                <span className="ml-2 text-sm text-muted-foreground">/ {plan.period}</span>
              </div>

              <div className="space-y-3 border-t border-border/40 pt-4">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3 text-sm">
                    <div className="shrink-0 rounded-full bg-primary/10 p-1 text-primary">
                      <Check className="h-4 w-4" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8">
              <Link href={plan.href}>
                <Button
                  size="lg"
                  className={`w-full text-base font-semibold ${
                    plan.popular
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 border-t border-border/40 pt-12 text-center md:grid-cols-3">
        <div className="flex flex-col items-center space-y-2 p-4">
          <MapPinned className="h-8 w-8 text-primary" />
          <h4 className="text-lg font-bold">Itinerary and map together</h4>
          <p className="text-sm text-muted-foreground">
            Each plan includes hotels, daily stops, and a map you can follow.
          </p>
        </div>
        <div className="flex flex-col items-center space-y-2 p-4">
          <Bookmark className="h-8 w-8 text-primary" />
          <h4 className="text-lg font-bold">Saved to your account</h4>
          <p className="text-sm text-muted-foreground">
            Come back to My Trips whenever you want to review or refine a plan.
          </p>
        </div>
        <div className="flex flex-col items-center space-y-2 p-4">
          <Share2 className="h-8 w-8 text-primary" />
          <h4 className="text-lg font-bold">Share or print</h4>
          <p className="text-sm text-muted-foreground">
            Send a public link or print the itinerary when you are ready to travel.
          </p>
        </div>
      </div>
    </div>
  );
}
