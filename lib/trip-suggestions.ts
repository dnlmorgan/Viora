export type TripSuggestion = {
  title: string;
  hint: string;
  prompt: string;
};

export const TRIP_SUGGESTIONS: TripSuggestion[] = [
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
  {
    title: "Paris in 4 days",
    hint: "Cafes and museums",
    prompt: "Plan a 4-day trip to Paris with cafes, museums, and neighborhood walks.",
  },
  {
    title: "Tokyo food trip",
    hint: "Markets and late dinners",
    prompt: "Create a 5-day Tokyo itinerary focused on food markets, ramen, and neighborhood dinners.",
  },
  {
    title: "Santorini escape",
    hint: "Sunsets and slow days",
    prompt: "Plan a 4-day Santorini trip with sunset views, villages, and a slower pace.",
  },
  {
    title: "Lisbon city break",
    hint: "Hills and seafood",
    prompt: "Create a 3-day Lisbon itinerary with viewpoints, seafood, and neighborhood walks.",
  },
  {
    title: "Rome highlights",
    hint: "History and piazzas",
    prompt: "Plan a 4-day Rome trip with historic sites, piazzas, and local trattorias.",
  },
  {
    title: "Bali slow week",
    hint: "Beaches and rice fields",
    prompt: "Create a 6-day Bali itinerary with beaches, rice terraces, and relaxed evenings.",
  },
  {
    title: "New York weekend",
    hint: "Neighborhoods and food",
    prompt: "Plan a 3-day New York weekend with neighborhoods, food, and a few classic sights.",
  },
  {
    title: "Seoul neighborhoods",
    hint: "Street food and night walks",
    prompt: "Create a 5-day Seoul itinerary with street food, palaces, and neighborhood walks.",
  },
];

export const HERO_PLACEHOLDERS = [
  "5 days in Tokyo for food, or a quiet weekend away...",
  "A long weekend in Lisbon with great food...",
  "4 days in Paris for museums and cafes...",
  "Banff for mountain views and easy hikes...",
  "A relaxed week in Bali...",
  "Kyoto temples and quiet streets...",
];

export const PLANNER_PLACEHOLDERS = [
  "Banff, Tokyo, or a weekend away...",
  "Paris for 4 days...",
  "A food trip to Lisbon...",
  "Iceland, Rome, or somewhere quiet...",
  "5 days in Seoul...",
  "Santorini, Kyoto, or a slow week away...",
];

export function pickRandomItems<T>(items: T[], count: number) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy.slice(0, count);
}

export function pickRandomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)] ?? items[0];
}
