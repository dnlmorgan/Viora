"use client";

import { useState } from "react";
import { fallbackImageUrl } from "@/lib/trip-utils";

export function PlaceImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src || fallbackImageUrl(alt));

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setImgSrc(fallbackImageUrl(alt))}
    />
  );
}
