import { isUsablePhotoUrl } from "@/lib/photo-url";

export { isUsablePhotoUrl };

const WIKI_HEADERS = {
  "User-Agent": "VioraTripPlanner/1.0 (https://github.com/ai-trip-planner; educational)",
  Accept: "application/json",
};

const photoCache = new Map<string, string>();
let wikiQueue: Promise<void> = Promise.resolve();

type WikiSearchPage = {
  title?: string;
  index?: number;
  thumbnail?: { source?: string };
  original?: { source?: string };
};

function cacheKey(place: string, destination?: string) {
  return `${place.trim().toLowerCase()}|${destination?.trim().toLowerCase() ?? ""}`;
}

function cleanPlaceName(name: string) {
  return name
    .replace(/\(.*?\)/g, " ")
    .replace(/\b(exterior|interior|walk|tour|visit)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function titleScore(title: string, place: string, destination?: string) {
  const normalizedTitle = normalize(title);
  const normalizedPlace = normalize(place);
  if (!normalizedTitle || !normalizedPlace) return 0;
  if (normalizedTitle === normalizedPlace) return 100;
  if (normalizedTitle.includes(normalizedPlace) || normalizedPlace.includes(normalizedTitle)) {
    return 82;
  }

  const tokens = [...new Set(normalizedPlace.split(" ").filter((token) => token.length > 2))];
  if (tokens.length === 0) return 0;
  const hits = tokens.filter((token) => normalizedTitle.includes(token)).length;
  if (tokens.length >= 2 && hits < tokens.length) return 0;

  let score = hits * 18;
  if (destination && normalizedTitle.includes(normalize(destination))) score += 8;
  return score;
}

function isUsableFileName(name: string) {
  const value = name.toLowerCase();
  if (!/\.(jpe?g|png|webp)$/i.test(value)) return false;
  return !/(logo|flag|icon|map|coat|symbol|commons-logo|oojs|edit-ltr|roundel|locator|marker|osm|landsat|orthographic|dimos)/i.test(
    value,
  );
}

function fileScore(name: string, place: string) {
  const value = name.toLowerCase();
  let score = /\.jpe?g$/i.test(name) ? 12 : 4;
  const tokens = [...new Set(normalize(place).split(" ").filter((token) => token.length > 2))];
  score += tokens.filter((token) => value.includes(token)).length * 10;
  if (/(skyline|sunset|temple|beach|lake|mountain|tower|bridge|opera|marina|coast|palace|shrine|harbour|harbor|gardens|jewel|caldera)/i.test(value)) {
    score += 14;
  }
  if (/(train|bus|transit|cuisine|food|monument|memorial|summit|group photo|station|airport|line|mrt|lrt|rail|metro|movia|alstom)/i.test(value)) {
    score -= 16;
  }
  return score;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function enqueueWiki<T>(task: () => Promise<T>): Promise<T> {
  const run = wikiQueue.then(task, task);
  wikiQueue = run.then(
    () => sleep(120),
    () => sleep(120),
  ).then(() => undefined);
  return run;
}

async function wikiFetch(url: string) {
  return enqueueWiki(async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetch(url, {
        headers: WIKI_HEADERS,
        next: { revalidate: 86400 },
      });
      if (response.status === 429 || response.status >= 500) {
        await sleep(400 * (attempt + 1));
        continue;
      }
      if (!response.ok) return null;
      return response.json();
    }
    throw new Error("Wikipedia photo lookup is temporarily unavailable");
  });
}

async function wikiGet(params: Record<string, string>) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("format", "json");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return wikiFetch(url.toString());
}

async function summaryPhoto(title: string): Promise<{ title: string; url: string | null } | null> {
  const data = await wikiFetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`,
  );
  if (!data || data.type === "disambiguation") return null;
  const pageTitle = data.title || title;
  const larger = await wikiGet({
    action: "query",
    titles: pageTitle,
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "1200",
  });
  const page = Object.values((larger?.query?.pages ?? {}) as Record<string, WikiSearchPage>)[0];
  const raw = page?.thumbnail?.source || data.thumbnail?.source || data.originalimage?.source || null;
  const url = raw && isUsablePhotoUrl(raw) ? raw : null;
  return { title: pageTitle, url };
}

async function photoForTitle(title: string) {
  const summary = await summaryPhoto(title);
  if (summary?.url) return summary.url;
  return photoFromPageFiles(summary?.title || title);
}

async function searchWikipedia(query: string): Promise<WikiSearchPage[]> {
  const data = await wikiGet({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "6",
    prop: "pageimages",
    piprop: "thumbnail|original",
    pithumbsize: "1200",
  });

  const pages = Object.values((data?.query?.pages ?? {}) as Record<string, WikiSearchPage>);
  return pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
}

async function photoFromPageFiles(title: string): Promise<string | null> {
  const data = await wikiGet({
    action: "query",
    titles: title,
    prop: "images",
    imlimit: "30",
  });
  const page = Object.values((data?.query?.pages ?? {}) as Record<string, { images?: Array<{ title?: string }> }>)[0];
  const files = (page?.images ?? [])
    .map((image) => image.title ?? "")
    .filter(isUsableFileName)
    .sort((a, b) => fileScore(b, title) - fileScore(a, title))
    .slice(0, 8);

  if (files.length === 0) return null;

  const info = await wikiGet({
    action: "query",
    titles: files.join("|"),
    prop: "imageinfo",
    iiprop: "url|mime",
    iiurlwidth: "1200",
  });

  const infoPages = Object.values(
    (info?.query?.pages ?? {}) as Record<
      string,
      { title?: string; imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }> }
    >,
  );

  for (const file of files) {
    const match = infoPages.find((item) => item.title === file);
    const image = match?.imageinfo?.[0];
    const url = image?.thumburl || image?.url;
    if (isUsablePhotoUrl(url) && image?.mime?.startsWith("image/") && image.mime !== "image/svg+xml") {
      return url ?? null;
    }
  }

  return null;
}

async function resolveFromSearch(query: string, place: string, destination?: string) {
  const pages = await searchWikipedia(query);
  const ranked = pages
    .map((page) => ({
      page,
      score: titleScore(page.title ?? "", place, destination),
    }))
    .filter((item) => item.score >= 18)
    .sort((a, b) => b.score - a.score);

  for (const { page } of ranked) {
    const thumb = page.thumbnail?.source || page.original?.source;
    if (thumb && isUsablePhotoUrl(thumb)) return thumb;
    if (page.title) {
      const fromFiles = await photoFromPageFiles(page.title);
      if (fromFiles) return fromFiles;
    }
  }

  return null;
}

export async function findPlacePhoto(place: string, destination?: string): Promise<string | null> {
  const cleaned = cleanPlaceName(place) || place.trim();
  if (!cleaned) return null;

  const key = cacheKey(cleaned, destination);
  const cached = photoCache.get(key);
  if (cached) return cached;

  const summaryTitles = destination ? [`${cleaned} ${destination}`, cleaned] : [cleaned];
  for (const title of summaryTitles) {
    const photo = await photoForTitle(title);
    if (photo) {
      photoCache.set(key, photo);
      return photo;
    }
  }

  const queries = destination
    ? [`${cleaned} ${destination}`, cleaned]
    : [cleaned, `${cleaned} skyline`];
  for (const query of queries) {
    const photo = await resolveFromSearch(query, cleaned, destination);
    if (photo) {
      photoCache.set(key, photo);
      return photo;
    }
  }

  if (destination && normalize(cleaned) !== normalize(destination)) {
    return findPlacePhoto(destination);
  }

  return null;
}

async function mapWithConcurrency<T>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<void>,
) {
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await mapper(current);
    }
  });
  await Promise.all(workers);
}

export async function fillMissingPhotos<T extends {
  destination: string;
  hotels: Array<{ hotel_name: string; hotel_image_url: string }>;
  itinerary: Array<{ activities: Array<{ place_name: string; place_image_url: string }> }>;
}>(plan: T): Promise<T> {
  const destinationPhoto = await findPlacePhoto(plan.destination);

  await mapWithConcurrency(plan.hotels, 2, async (hotel) => {
    if (isUsablePhotoUrl(hotel.hotel_image_url)) return;
    hotel.hotel_image_url =
      (await findPlacePhoto(hotel.hotel_name, plan.destination)) || destinationPhoto || "";
  });

  const activities = plan.itinerary.flatMap((day) => day.activities);
  await mapWithConcurrency(activities, 2, async (activity) => {
    if (isUsablePhotoUrl(activity.place_image_url)) return;
    activity.place_image_url =
      (await findPlacePhoto(activity.place_name, plan.destination)) || destinationPhoto || "";
  });

  return plan;
}
