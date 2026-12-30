const endpoint = import.meta.env.DEV
  ? "http://localhost:5191/event"
  : "https://nd-portfolio-insights.nikolasdujakovich.workers.dev/event";
let id = "",
  sequence = 0;
function source() {
  if (!document.referrer) return "direct";
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) return "direct";
  if (/(^|\.)linkedin\.com$/.test(host) || host === "lnkd.in")
    return "linkedin";
  if (/(^|\.)github\.com$/.test(host)) return "github";
  if (/(^|\.)(google|bing|duckduckgo)\.com$/.test(host)) return "search";
  return "external";
}
const seen = new Set<string>();
export function track(event: string, once = false) {
  if (
    !endpoint ||
    import.meta.env.MODE === "test" ||
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl ||
    (once && seen.has(event))
  )
    return;
  if (once) seen.add(event);
  if (!id)
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
  const tag = new URLSearchParams(location.search).get("via") || "";
  void fetch(endpoint, {
    method: "POST",
    body: [
      event,
      id,
      ++sequence,
      source(),
      /^[a-f0-9]{16}$/.test(tag) ? tag : "",
    ].join("|"),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
export function visit() {
  const role = new URLSearchParams(location.search).get("role") || "";
  track("visit", true);
  if (
    ["platform", "frontend", "backend", "ai", "lead", "founder"].includes(role)
  )
    track("role-" + role, true);
}
