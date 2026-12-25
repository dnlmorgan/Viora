import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Check } from "lucide-react";

export const metadata = {
  title: "Pricing - Viora AI Trip Planner",
  description: "Simple plans for planning trips with Viora.",
};

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Plan a few trips and try the itinerary workspace.",
    features: [
      "Chat-based trip planning",
      "Day-by-day itineraries",
      "Hotel recommendations",
      "Map and directions",
    ],
    cta: "Start planning",
    href: "/create-new-trip",
    popular: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "per month",
    description: "More room to refine, save, and share plans.",
    features: [
      "Everything in Free",
      "Unlimited itineraries",
      "Refine a saved trip",
      "Shareable trip links",
    ],
    cta: "Start planning",
    href: "/create-new-trip",
    popular: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "per month",
    description: "For families and small groups planning together.",
    features: [
      "Everything in Pro",
      "Shared itineraries",
      "Multiple saved trips",
      "Custom planning requests",
    ],
    cta: "Contact us",
    href: "/contact",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <PageShell>
      <PageHeader
        align="center"
        title="Simple plans for real trips"
        description="Start with the planner, save itineraries, and upgrade when you want more room to refine and share."
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`surface flex flex-col p-6 ${plan.popular ? "border-primary/40" : ""}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">{plan.name}</h2>
              {plan.popular ? (
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  Popular
                </span>
              ) : null}
            </div>
            <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.description}</p>
            <p className="mt-5">
              <span className="text-4xl font-semibold">{plan.price}</span>
              <span className="ml-2 text-sm text-muted-foreground">/ {plan.period}</span>
            </p>
            <div className="mt-6 space-y-3 border-t border-border/60 pt-5">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-center gap-2.5 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            <Link href={plan.href} className="mt-8">
              <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                {plan.cta}
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
