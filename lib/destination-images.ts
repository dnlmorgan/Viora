const DESTINATION_IMAGES: Array<{ match: string; src: string }> = [
  { match: "banff", src: "/destinations/banff.jpg" },
  { match: "los angeles", src: "/destinations/los-angeles.jpg" },
  { match: "new york", src: "/destinations/new-york.jpg" },
  { match: "san francisco", src: "/destinations/san-francisco.jpg" },
  { match: "vancouver", src: "/destinations/vancouver.jpg" },
  { match: "paris", src: "/destinations/paris.jpg" },
  { match: "london", src: "/destinations/london.jpg" },
  { match: "rome", src: "/destinations/rome.jpg" },
  { match: "amalfi", src: "/destinations/amalfi-coast.jpg" },
  { match: "santorini", src: "/destinations/santorini.jpg" },
  { match: "tokyo", src: "/destinations/tokyo.jpg" },
  { match: "kyoto", src: "/destinations/kyoto.jpg" },
  { match: "seoul", src: "/destinations/seoul.jpg" },
  { match: "shanghai", src: "/destinations/shanghai.jpg" },
  { match: "singapore", src: "/destinations/singapore.jpg" },
  { match: "bali", src: "/destinations/bali.jpg" },
  { match: "sydney", src: "/destinations/sydney.jpg" },
  { match: "dubai", src: "/destinations/dubai.jpg" },
  { match: "reykjav", src: "/destinations/reykjavik.jpg" },
  { match: "iceland", src: "/destinations/reykjavik.jpg" },
  { match: "interlaken", src: "/destinations/interlaken.jpg" },
  { match: "switzerland", src: "/destinations/interlaken.jpg" },
];

export function localDestinationImage(destination?: string | null) {
  const value = destination?.toLowerCase() ?? "";
  return DESTINATION_IMAGES.find((item) => value.includes(item.match))?.src ?? null;
}

export function destinationImage(destination?: string | null) {
  return localDestinationImage(destination) ?? "/destinations/placeholder.svg";
}
