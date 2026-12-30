import { createSignal } from "solid-js";
const [delivery, reportDelivery] = createSignal("Checking visit delivery…");
export { delivery };
function optedOut() {
  return (
    navigator.doNotTrack === "1" ||
    !!(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  );
}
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
  if (import.meta.env.MODE === "test" || (once && seen.has(event))) return;
  if (optedOut()) {
    reportDelivery("Analytics disabled by this browser’s privacy settings.");
    return;
  }
  if (once) seen.add(event);
  if (!id)
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
  const tag = new URLSearchParams(location.search).get("via") || "";
  const body = [
    event,
    id,
    ++sequence,
    source(),
    /^[a-f0-9]{16}$/.test(tag) ? tag : "",
  ].join("|");
  void deliver(body, event === "visit");
}
// Keep the original visit ID and sequence when retrying. Both stores deduplicate them.
async function deliver(body: string, first: boolean) {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (optedOut()) return;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
      });
      if (response.ok) {
        if (first)
          reportDelivery(
            import.meta.env.DEV
              ? "Visit recorded in Local preview."
              : "Visit recorded in Production.",
          );
        return;
      }
      if (response.status < 500 && response.status !== 429) break;
    } catch {
      // A dropped connection can occur while a mobile browser resumes.
    }
    if (attempt < 2)
      await new Promise((resolve) =>
        setTimeout(resolve, attempt === 0 ? 1500 : 5000),
      );
  }
  if (first)
    reportDelivery(
      "Visit unconfirmed. The network or a browser extension may have blocked analytics.",
    );
}
export function visit() {
  const role = new URLSearchParams(location.search).get("role") || "";
  track("visit", true);
  if (
    ["platform", "frontend", "backend", "ai", "lead", "founder"].includes(role)
  )
    track("role-" + role, true);

  if (!id) return () => {};
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  const ms = Array<number>(7).fill(0);
  let last = performance.now(),
    activeUntil = last + 30000,
    depth = 0,
    chapter = 0,
    previous = "";
  let visible = !document.hidden;
  function accrue() {
    const now = performance.now();
    if (visible) ms[chapter] += Math.max(0, Math.min(now, activeUntil) - last);
    last = now;
  }
  function progress() {
    accrue();
    const ratio = Math.min(
      1,
      Math.max(
        0,
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      ),
    );
    chapter = Math.round(6 * ratio);
    depth = Math.max(depth, Math.round(100 * ratio));
  }
  function interact() {
    accrue();
    activeUntil = last + 30000;
  }
  function report() {
    accrue();
    // Seven three-digit base-36 numbers keep the entire request under 100 bytes.
    const payload = [
      depth,
      ...ms.map((value) =>
        Math.min(46655, Math.round(value / 1000)).toString(36),
      ),
    ].join(",");
    if (previous !== payload) {
      track("active:" + payload);
      previous = payload;
    }
  }
  progress();
  window.addEventListener(
    "scroll",
    () => {
      interact();
      progress();
    },
    options,
  );
  window.addEventListener("resize", progress, options);
  for (const event of ["pointerdown", "pointermove", "keydown"])
    window.addEventListener(event, interact, options);
  document.addEventListener(
    "visibilitychange",
    () => {
      accrue();
      visible = !document.hidden;
      if (visible) interact();
      else report();
    },
    options,
  );
  window.addEventListener("pagehide", report, options);
  const timer = window.setInterval(report, 10000);
  return () => {
    report();
    clearInterval(timer);
    controller.abort();
  };
}
