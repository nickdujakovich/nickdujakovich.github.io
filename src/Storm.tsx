import { track } from "./metrics";
import { For, Show, createSignal, onMount, onCleanup } from "solid-js";
const regions = ["North Hills", "West Park", "East Lake"];
const centers = [
  [120, 40],
  [48, 104],
  [192, 104],
];
const zones = Array.from({ length: 24 }, (_, i) => ({
  x: (i % 6) * 40,
  y: Math.floor(i / 6) * 40,
}));
export function intersects(x: number, y: number, cx: number, cy: number) {
  return (
    Math.hypot(
      Math.max(0, Math.abs(x + 20 - cx) - 20),
      Math.max(0, Math.abs(y + 20 - cy) - 20),
    ) <= 43
  );
}
export default function Storm(props: { close: () => void }) {
  let dialog!: HTMLDialogElement,
    timer = 0;
  const [region, setRegion] = createSignal(0),
    [size, setSize] = createSignal(1.5),
    [roof, setRoof] = createSignal(true),
    [stage, setStage] = createSignal(0);
  const hit = (z: (typeof zones)[number]) =>
    intersects(z.x, z.y, centers[region()][0], centers[region()][1]);
  const minimum = () => (roof() ? 1.25 : 0.75);
  const eligible = () => size() >= minimum();
  function reset() {
    clearInterval(timer);
    setStage(0);
  }
  function run() {
    track("storm");
    reset();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(4);
      return;
    }
    setStage(1);
    timer = window.setInterval(() => {
      setStage((s) => s + 1);
      if (stage() === 4) clearInterval(timer);
    }, 650);
  }
  onMount(() => dialog.showModal());
  onCleanup(() => clearInterval(timer));
  return (
    <dialog
      class="storm"
      ref={dialog}
      onClose={props.close}
      aria-label="StormReach simulation"
    >
      <div class="bar">
        <small>StormReach / Simulation</small>
        <button onClick={() => dialog.close()}>Close ×</button>
      </div>
      <h2>Simulate a hailstorm</h2>
      <p>Fictional service zones and thresholds. No messages are sent.</p>
      <div class="sim-grid">
        <div>
          <label>
            Region
            <select
              onChange={(e) => {
                reset();
                track("storm-region");
                setRegion(+e.currentTarget.value);
              }}
            >
              <For each={regions}>
                {(r, i) => <option value={i()}>{r}</option>}
              </For>
            </select>
          </label>
          <label>
            Business
            <select
              onChange={(e) => {
                reset();
                track("storm-business");
                setRoof(e.currentTarget.value === "Roofing");
              }}
            >
              <option>Roofing</option>
              <option>Auto repair</option>
            </select>
          </label>
          <label>
            Hail diameter · {size()}"
            <input
              type="range"
              onChange={() => track("storm-size")}
              min=".5"
              max="2"
              step=".25"
              value={size()}
              onInput={(e) => {
                reset();
                setSize(+e.currentTarget.value);
              }}
            />
          </label>
          <button class="pill" onClick={run}>
            {stage() ? "Run again" : "Run simulation"} ↗
          </button>
        </div>
        <div>
          <svg
            viewBox="0 0 240 160"
            role="img"
            aria-label="Service zones and simulated hail footprint"
          >
            <For each={zones}>
              {(z) => (
                <rect
                  x={z.x + 1}
                  y={z.y + 1}
                  width="38"
                  height="38"
                  rx="4"
                  fill={stage() >= 2 && hit(z) ? "#719940" : "#27302a"}
                />
              )}
            </For>
            <circle
              cx={centers[region()][0]}
              cy={centers[region()][1]}
              r="43"
              fill="#bbff6022"
              stroke="#bbff60"
              stroke-dasharray={stage() ? "none" : "4 3"}
            />
          </svg>
          <div role="status">
            <For
              each={[
                "Hail alert",
                zones.filter(hit).length + " matching zones",
                eligible() ? "Threshold met" : "Below threshold",
                eligible() ? "Draft ready" : "No campaign",
              ]}
            >
              {(text, i) => (
                <div classList={{ done: stage() > i() }}>
                  {stage() > i() ? "✓" : "·"}{" "}
                  {i() < stage()
                    ? text
                    : ["Alert", "Geographic match", "Rules", "Campaign"][i()]}
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
      <p>Minimum hail size for this business is {minimum()}".</p>
      <Show when={stage() === 4}>
        <div class="draft">
          {eligible()
            ? "Campaign preview · " +
              regions[region()] +
              " residents, did the recent hail affect your " +
              (roof()
                ? "roof? Schedule a roof inspection."
                : "car? Book a dent assessment.")
            : "No draft generated. Increase the hail diameter to meet the business threshold."}
        </div>
      </Show>
    </dialog>
  );
}
