export function requireLabel(label: string) {
  if (typeof label !== "string" || !label.trim()) throw new TypeError("An icon button requires a nonblank aria-label.");
}

