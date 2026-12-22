export function formatDate(date: string | Date): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Makassar",
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date)) +
    ", " +
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(date)) +
    " WITA"
  );
}
