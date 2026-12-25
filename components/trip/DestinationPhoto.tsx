"use client";

import { localDestinationImage } from "@/lib/destination-images";
import { usePlacePhoto } from "@/hooks/usePlacePhoto";

export function DestinationPhoto({
  destination,
  alt,
  className,
}: {
  destination?: string | null;
  alt?: string;
  className?: string;
}) {
  const label = destination?.trim() || "Destination";
  const localSrc = localDestinationImage(label);
  const { url, loading } = usePlacePhoto(localSrc ? "" : label);
  const src = localSrc ?? url;

  if (!localSrc && loading) {
    return <div className={`animate-pulse bg-muted ${className ?? ""}`} aria-hidden="true" />;
  }

  if (!src) {
    return (
      <div
        className={`bg-muted ${className ?? ""}`}
        aria-label={alt || label}
      />
    );
  }

  return <img src={src} alt={alt || label} className={className} loading="lazy" />;
}
