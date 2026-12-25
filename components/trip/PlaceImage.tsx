"use client";

import { useState } from "react";
import { MapPinned } from "lucide-react";
import { usePlacePhoto } from "@/hooks/usePlacePhoto";

export function PlaceImage({
  src,
  alt,
  destination,
  className,
}: {
  src?: string;
  alt: string;
  destination?: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const usableSrc = src && src !== failedSrc ? src : undefined;
  const { url, loading } = usePlacePhoto(alt, destination, usableSrc);

  if (loading) {
    return <div className={`animate-pulse bg-muted ${className ?? ""}`} aria-hidden="true" />;
  }

  if (!url) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-primary/15 via-muted to-accent ${className ?? ""}`}
        aria-label={alt}
      >
        <MapPinned className="h-6 w-6 text-primary/70" />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(url)}
    />
  );
}
