/** Masks an account/entity id for display, e.g. "•••• 3F2A". */
export function maskId(id: string): string {
  return `•••• ${id.slice(-4).toUpperCase()}`;
}

/** Formats a "YYYY-MM-DD" backend date string for display. */
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
