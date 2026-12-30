import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import "./incident.css";

type MetricSet = [number, number, number];
type Service = "edge" | "api" | "replica" | "cache" | "sql" | "vendor";
type Health = Partial<Record<Service, string>>;
type ResponseOption = {
  label: string;
  effect: string;
  metrics: MetricSet;
  map: Health;
};
type Scenario = {
  name: string;
  alert: string;
  baseline: MetricSet;
  impact: MetricSet;
  map: Health;
  choices: [ResponseOption, ResponseOption];
};

// Synthetic scenario endpoints. Each strategy starts at the same peak for comparison.
const normal: MetricSet = [142, 0.1, 38];
const cases: Scenario[] = [
  {
    name: "Redis outage",
    alert:
      "Cache reads time out. Requests fall through to SQL, filling the connection pool and delaying applications.",
    baseline: normal,
    impact: [2640, 9.4, 97],
    map: { cache: "Offline", sql: "Saturated", api: "Timeouts" },
    choices: [
      {
        label: "Promote the cache replica",
        effect:
          "The replica takes over. Reads return to Redis and SQL load falls. Check replication lag before trusting cached data.",
        metrics: [178, 0.2, 44],
        map: { cache: "Replica" },
      },
      {
        label: "Bypass the cache",
        effect:
          "Skipping the timeout helps, but every lookup still hits SQL. The database needs more headroom before normal traffic can resume.",
        metrics: [940, 3.8, 94],
        map: { cache: "Bypassed", sql: "Overloaded", api: "Slow" },
      },
    ],
  },
  {
    name: "Traffic spike",
    alert:
      "A surge in application requests saturates the API. More requests enter the queue than one instance can serve.",
    baseline: normal,
    impact: [1940, 6.3, 63],
    map: { edge: "Surge", api: "Saturated" },
    choices: [
      {
        label: "Increase the queue limit",
        effect:
          "More requests wait instead of failing immediately. The backlog grows because processing capacity has stayed the same.",
        metrics: [2890, 3.7, 68],
        map: { api: "Backlog", edge: "Surge" },
      },
      {
        label: "Scale out the API",
        effect:
          "A second instance shares incoming traffic. Queueing drops while SQL load rises. Check database headroom as traffic grows.",
        metrics: [210, 0.3, 72],
        map: { api: "Balanced", replica: "Serving" },
      },
    ],
  },
  {
    name: "SQL exhaustion",
    alert:
      "A slow query holds connections open. The pool fills and the API starts rejecting requests.",
    baseline: normal,
    impact: [3210, 11.8, 99],
    map: { sql: "Pool full", api: "Blocked" },
    choices: [
      {
        label: "Limit expensive queries",
        effect:
          "Deferring nonessential reports frees connections for applications. The slow query still needs investigation before reports resume.",
        metrics: [182, 0.3, 54],
        map: { sql: "Protected" },
      },
      {
        label: "Raise the connection limit",
        effect:
          "More concurrent queries compete for the same CPU. The database stays saturated and request latency increases.",
        metrics: [3850, 13.2, 100],
        map: { sql: "Saturated", api: "Blocked" },
      },
    ],
  },
  {
    name: "Vendor timeout",
    alert:
      "An optional address suggestion service stops responding. API workers wait for the vendor on every form submission.",
    baseline: normal,
    impact: [4100, 7.9, 31],
    map: { vendor: "Timeouts", api: "Waiting" },
    choices: [
      {
        label: "Retry every call",
        effect:
          "Retries amplify traffic to the stalled vendor and hold workers longer. More requests cross their deadline.",
        metrics: [5250, 14.6, 28],
        map: { vendor: "Overloaded", api: "Backlog" },
      },
      {
        label: "Open the circuit breaker",
        effect:
          "The form switches to manual address entry. Requests stop waiting on the vendor while its service recovers.",
        metrics: [165, 0.2, 40],
        map: { vendor: "Isolated" },
      },
    ],
  },
  {
    name: "Bad release",
    alert:
      "A new API release fails to parse valid requests. Errors begin immediately after the deployment.",
    baseline: normal,
    impact: [520, 19.8, 29],
    map: { api: "Bad build" },
    choices: [
      {
        label: "Route to the last good build",
        effect:
          "Traffic returns to the previous version. Confirm error rates stay low before investigating the regression and preparing a new release.",
        metrics: [149, 0.1, 39],
        map: { api: "Drained", replica: "Prior build" },
      },
      {
        label: "Scale the current build",
        effect:
          "Two instances now run the same faulty code. Capacity improves slightly, but the parsing error remains.",
        metrics: [418, 19.6, 31],
        map: { api: "Bad build", replica: "Bad build" },
      },
    ],
  },
  {
    name: "Memory leak",
    alert:
      "The API retains objects after requests finish. Garbage collection pauses grow longer and the process begins to restart.",
    baseline: normal,
    impact: [2300, 8.1, 34],
    map: { api: "Low memory" },
    choices: [
      {
        label: "Raise the memory limit",
        effect:
          "Extra memory delays the next restart. The leak continues to consume available space, so latency remains elevated.",
        metrics: [810, 2.6, 37],
        map: { api: "Leaking" },
      },
      {
        label: "Drain and replace the instance",
        effect:
          "Fresh capacity takes over before the leaking instance stops. This buys time to profile the leak and ship a permanent fix.",
        metrics: [190, 0.2, 41],
        map: { api: "Drained", replica: "Serving" },
      },
    ],
  },
];
const nodes: { id: Service; name: string; x: number; y: number }[] = [
  { id: "edge", name: "Gateway", x: 70, y: 148 },
  { id: "api", name: "API · A", x: 244, y: 87 },
  { id: "replica", name: "API · B", x: 244, y: 211 },
  { id: "cache", name: "Redis", x: 434, y: 53 },
  { id: "sql", name: "SQL", x: 434, y: 149 },
  { id: "vendor", name: "Vendor", x: 434, y: 245 },
];
const links: [Service, Service][] = [
  ["edge", "api"],
  ["edge", "replica"],
  ["api", "cache"],
  ["api", "sql"],
  ["api", "vendor"],
  ["replica", "cache"],
  ["replica", "sql"],
  ["replica", "vendor"],
];
function path(a: Service, b: Service) {
  const start = nodes.find((n) => n.id === a)!,
    end = nodes.find((n) => n.id === b)!;
  const x = start.x + 57,
    xx = end.x - 57,
    mid = (x + xx) / 2;
  return `M${x} ${start.y} C${mid} ${start.y} ${mid} ${end.y} ${xx} ${end.y}`;
}
const labels = ["P95 latency", "Error rate", "SQL CPU"];
function format(value: number, i: number) {
  return i === 0
    ? Math.round(value).toLocaleString("en-US") + " ms"
    : (i === 1 ? value.toFixed(1) : Math.round(value)) + "%";
}
function healthy(values: MetricSet) {
  return values[0] < 400 && values[1] < 1 && values[2] < 85;
}
const idle = ["Standby", "Drained", "Isolated", "Bypassed"];
const serving = [
  "Healthy",
  "Serving",
  "Balanced",
  "Replica",
  "Protected",
  "Prior build",
];

export default function Incident(props: { close: () => void }) {
  let dialog!: HTMLDialogElement;
  const [scenario, choose] = createSignal(0);
  const [active, trigger] = createSignal(false);
  const [choice, pick] = createSignal<number>();
  const [progress, move] = createSignal(1);
  const current = () => cases[scenario()];
  const option = () => current().choices[choice() ?? -1];
  const phase = () =>
    !active()
      ? "Healthy"
      : progress() < 1
        ? option()
          ? "Applying response"
          : "Incident starting"
        : !option()
          ? "Incident active"
          : healthy(option().metrics)
            ? "Service restored"
            : "Still degraded";
  const map = (): Health => (!active() ? {} : (option()?.map ?? current().map));
  const status = (id: Service) =>
    map()[id] ?? (id === "replica" ? "Standby" : "Healthy");
  const tone = (id: Service) =>
    idle.includes(status(id))
      ? "idle"
      : serving.includes(status(id))
        ? "ok"
        : "fault";
  const channel = (a: Service, b: Service) =>
    tone(a) === "idle" || tone(b) === "idle"
      ? "idle"
      : tone(a) === "fault" || tone(b) === "fault"
        ? "fault"
        : "ok";
  const description = () =>
    nodes.map((n) => n.name + " " + status(n.id)).join(", ");
  const from = () => (option() ? current().impact : current().baseline);
  const to = () =>
    !active() ? current().baseline : (option()?.metrics ?? current().impact);
  const value = (i: number) => from()[i] + (to()[i] - from()[i]) * progress();
  const trace = (i: number) => {
    const peak = Math.max(
      current().impact[i],
      ...current().choices.map((o) => o.metrics[i]),
      normal[i],
    );
    const baseline = current().baseline[i];
    const samples = Array.from({ length: 61 }, (_, k) => {
      const rise = Math.min(1, Math.max(0, (k - 14) / 11));
      const settle = Math.min(1, Math.max(0, (k - 38) / 14));
      const high = active()
        ? option()
          ? current().impact[i]
          : value(i)
        : baseline;
      const v =
        baseline +
        (high - baseline) * rise +
        (option() ? (value(i) - high) * settle : 0);
      return k * 3 + "," + (36 - (30 * v) / peak + Math.sin(k * 1.7 + i) * 0.9);
    });
    return samples.join(" ");
  };
  let frame = 0;
  function animate() {
    cancelAnimationFrame(frame);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      move(1);
      return;
    }
    move(0);
    const start = performance.now();
    function advance(t: number) {
      const fraction = Math.min(1, Math.max(0, (t - start) / 1450));
      move(fraction * fraction * (3 - 2 * fraction));
      if (fraction < 1) frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  function reset(id: number) {
    cancelAnimationFrame(frame);
    choose(id);
    trigger(false);
    pick(undefined);
    move(1);
  }
  function run() {
    trigger(true);
    pick(undefined);
    animate();
    queueMicrotask(() => {
      dialog
        .querySelector<HTMLButtonElement>(".inc-actions button")
        ?.focus({ preventScroll: true });
      dialog
        .querySelector(".inc-actions")
        ?.scrollIntoView({ block: "nearest" });
    });
  }
  function respond(i: number) {
    if (progress() < 1) return;
    pick(i);
    animate();
    queueMicrotask(() =>
      dialog.querySelector(".inc-stats")?.scrollIntoView({ block: "nearest" }),
    );
  }
  onMount(() => dialog.showModal());
  onCleanup(() => cancelAnimationFrame(frame));
  return (
    <dialog
      class="incident"
      ref={dialog}
      aria-labelledby="inc-title"
      onClose={props.close}
    >
      <div class="inc-header">
        <small>
          <i /> Reliability lab / Simulation
        </small>
        <button
          aria-label="Close incident simulator"
          onClick={() => dialog.close()}
        >
          ×
        </button>
      </div>
      <h2 id="inc-title">Production incident simulator</h2>
      <p>
        Trigger a failure, then compare two ways to restore service. All
        traffic, metrics and architecture are illustrative.
      </p>
      <div class="inc-options" role="group" aria-label="Incident type">
        <For each={cases}>
          {(item, i) => (
            <button
              aria-pressed={scenario() === i()}
              onClick={() => reset(i())}
            >
              {item.name}
            </button>
          )}
        </For>
      </div>
      <div class="inc-layout">
        <div class="inc-map">
          <div class="inc-caption">
            <span>Request flow</span>
            <b
              role="status"
              classList={{
                alert: active() && (!option() || !healthy(option().metrics)),
                pending: progress() < 1,
              }}
            >
              {phase()}
            </b>
          </div>
          <svg
            class="inc-routes"
            viewBox="0 0 505 298"
            role="img"
            aria-label={description()}
          >
            <For each={links}>
              {([a, b]) => (
                <g data-tone={channel(a, b)}>
                  <path class="wire" d={path(a, b)} />
                  <path class="packet" d={path(a, b)} />
                </g>
              )}
            </For>
            <For each={nodes}>
              {(n) => (
                <g
                  transform={`translate(${n.x},${n.y})`}
                  data-tone={tone(n.id)}
                >
                  <rect x="-57" y="-32" width="114" height="64" rx="12" />
                  <text y="-4">{n.name}</text>
                  <text class="inc-health" y="17">
                    {status(n.id)}
                  </text>
                </g>
              )}
            </For>
          </svg>
        </div>
        <div class="inc-response">
          <div class="inc-caption">
            <span>
              {!active()
                ? "01 / Prepare"
                : !option()
                  ? "02 / Respond"
                  : "03 / Compare"}
            </span>
            <button onClick={() => reset(scenario())}>↺ Reset</button>
          </div>
          <h3>{current().name}</h3>
          <p>{current().alert}</p>
          <Show
            when={active()}
            fallback={
              <button class="inc-run" onClick={run}>
                Trigger incident <span aria-hidden="true">→</span>
              </button>
            }
          >
            <div
              class="inc-actions"
              role="group"
              aria-label="Choose a mitigation"
            >
              <For each={current().choices}>
                {(item, i) => (
                  <button
                    aria-disabled={progress() < 1}
                    aria-pressed={choice() === i()}
                    onClick={() => respond(i())}
                  >
                    <span>{i() === 0 ? "A" : "B"}</span>
                    {item.label}
                  </button>
                )}
              </For>
            </div>
            <Show when={option()} keyed>
              {(selected) => (
                <p class="inc-result" role="status">
                  {selected.effect}
                </p>
              )}
            </Show>
          </Show>
        </div>
      </div>
      <div class="inc-stats">
        <For each={labels}>
          {(label, i) => (
            <div>
              <span>{label}</span>
              <strong classList={{ alert: value(i()) >= [400, 1, 85][i()] }}>
                {format(value(i()), i())}
              </strong>
              <svg
                aria-hidden="true"
                viewBox="0 0 180 40"
                preserveAspectRatio="none"
              >
                <polyline points={trace(i())} />
              </svg>
              <span>
                {active() && option() ? "At failure " : "Baseline "}
                {format(
                  (active() && option() ? current().impact : normal)[i()],
                  i(),
                )}
              </span>
            </div>
          )}
        </For>
      </div>
    </dialog>
  );
}
