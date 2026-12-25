export function isLocalDestinationPhoto(src?: string | null) {
  if (!src) return false;
  return /^\/destinations\/[a-z0-9-]+\.(jpe?g|png|webp)$/i.test(src.trim());
}

export function isPlaceholderImage(src?: string | null) {
  if (!src) return true;
  const value = src.trim().toLowerCase();
  return value.length === 0 || value.includes("placeholder");
}

export function isUsablePhotoUrl(src?: string | null) {
  if (!src || isPlaceholderImage(src)) return false;
  if (isLocalDestinationPhoto(src)) return true;
  const value = src.toLowerCase();
  if (value.includes(".svg")) return false;
  if (
    /(logo|flag|icon|map|coat[_-]of[_-]arms|symbol|commons-logo|oojs|locator|special[_-]marker|orthographic|location[_-]map|in[_-]indonesia|dimos)/i.test(
      value,
    )
  ) {
    return false;
  }
  return /^https?:\/\//.test(src);
}
