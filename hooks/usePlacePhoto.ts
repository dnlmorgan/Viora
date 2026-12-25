"use client";

import { useEffect, useState } from "react";
import { isPlaceholderImage, isUsablePhotoUrl } from "@/lib/photo-url";

const clientCache = new Map<string, string>();

export function usePlacePhoto(place: string, destination?: string, existingSrc?: string) {
  const usableExisting = isUsablePhotoUrl(existingSrc) ? existingSrc! : null;
  const [url, setUrl] = useState<string | null>(usableExisting);
  const [loading, setLoading] = useState(!usableExisting);

  useEffect(() => {
    if (usableExisting) {
      setUrl(usableExisting);
      setLoading(false);
      return;
    }

    const query = place.trim();
    if (!query) {
      setUrl(null);
      setLoading(false);
      return;
    }

    const key = `${query.toLowerCase()}|${destination?.trim().toLowerCase() ?? ""}`;
    const cached = clientCache.get(key);
    if (cached) {
      setUrl(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams({ q: query });
    if (destination?.trim()) params.set("destination", destination.trim());

    fetch(`/api/place-photo?${params.toString()}`)
      .then((response) => response.json())
      .then((data: { url?: string | null }) => {
        const nextUrl = isUsablePhotoUrl(data?.url) ? data.url! : null;
        if (nextUrl) clientCache.set(key, nextUrl);
        if (!cancelled) {
          setUrl(nextUrl);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUrl(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [place, destination, usableExisting]);

  return { url, loading, missing: !loading && !url && isPlaceholderImage(existingSrc) };
}
