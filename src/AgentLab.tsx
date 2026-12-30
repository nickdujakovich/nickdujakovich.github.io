import {
  createEffect,
  createSignal,
  For,
  Show,
  onMount,
  onCleanup,
} from "solid-js";
import { track } from "./metrics";
import "./agent-lab.css";

const issues = [
  {
    name: "Missing profile name",
    service: "profile-api",
    file: "profile.ts",
    error: "TypeError · Cannot read properties of null (reading 'trim')",
    why: "A profile can arrive without a name. Trim only when a name exists and use Guest for blank values.",
    before: "return user.name.trim()",
    after: 'return user.name?.trim() || "Guest"',
    check: "Null and blank names display Guest.",
  },
  {
    name: "Empty search results",
    service: "search-web",
    file: "search.ts",
    error: "TypeError · Cannot read properties of undefined (reading 'id')",
    why: "The results list can be empty. Clear the selection when the search returns no matches.",
    before: "selectedId = results[0].id",
    after: "selectedId = results[0]?.id ?? null",
    check: "Zero matches clear the previous selection.",
  },
  {
    name: "Invalid invoice date",
    service: "billing-api",
    file: "invoice.ts",
    error: "RangeError · Invalid time value",
    why: "An invalid date throws during ISO formatting. Return null for an unparseable timestamp.",
    before: "return date.toISOString()",
    after: "return Number.isNaN(date.getTime())\n  ? null : date.toISOString()",
    check: "Invalid timestamps return null.",
  },
  {
    name: "Malformed URL",
    service: "links-web",
    file: "links.ts",
    error: "TypeError · Invalid URL",
    why: "An incomplete address stops the link preview from rendering. Skip previews for invalid URLs.",
    before: "return new URL(href).host",
    after: "return URL.canParse(href)\n  ? new URL(href).host : null",
    check: "Incomplete addresses skip the preview.",
  },
];
const stages = [
  "Investigating",
  "Writing fix",
  "Checking fix",
  "Needs review",
  "Deploying",
  "Deployed",
];
const messages = [
  "Fetched error from Datadog",
  "Found the cause and started a patch",
  "Checking the proposed fix",
  "Opened pull request",
  "Merged into main · GitLab pipeline started",
  "GitLab deployment complete",
];
const initial = () => [3, 1, 0, 0];
const pr = (i: number) => "!" + (1842 + i);
export default function AgentLab(props: {
  active: boolean;
  reduced: boolean;
  open: () => void;
  close: () => void;
  onRun?: () => void;
  onApprove?: () => void;
}) {
  let dialog!: HTMLDialogElement, detail!: HTMLDivElement;
  const [phases, setPhases] = createSignal(initial());
  const [chosen, choose] = createSignal(0);
  const [paused, pause] = createSignal(false);
  const [feed, log] = createSignal<
    { time: string; text: string; id: number }[]
  >([]);
  const current = () => issues[chosen()];
  const stage = () => phases()[chosen()];
  const count = (n: number) => phases().filter((p) => p === n).length;
  const finished = () => count(5) === issues.length;
  const working = () => phases().some((p) => p < 3 || p === 4);
  let deadlines: number[] = [],
    tick = 0;
  function record(id: number, step: number) {
    const time = new Date().toTimeString().slice(0, 8);
    log((lines) =>
      [
        { id, time, text: messages[step] + (step === 3 ? " " + pr(id) : "") },
        ...lines,
      ].slice(0, 30),
    );
  }
  function start() {
    tick = 0;
    deadlines = [0, 3, 2, 5];
    choose(0);
    setPhases(initial());
    pause(props.reduced);
    log([]);
    for (let i = issues.length - 1; i >= 0; i--) record(i, phases()[i]);
    props.onRun?.();
  }
  function advance(i: number) {
    const next = phases()[i] + 1;
    setPhases((old) => old.map((p, j) => (i === j ? next : p)));
    deadlines[i] = tick + (next === 4 ? 4 : 3 + i);
    record(i, next);
  }
  function approve() {
    if (stage() !== 3) return;
    props.onApprove?.();
    pause(false);
    advance(chosen());
  }
  function inspect(i: number) {
    choose(i);
    if (!dialog.open) {
      props.open();
      dialog.showModal();
    }
    if (innerWidth <= 920) detail.scrollIntoView({ block: "nearest" });
  }
  createEffect(() => {
    pause(props.reduced);
  });
  let started = false;
  createEffect(() => {
    if (props.active && !started) {
      started = true;
      start();
    }
  });
  onMount(() => {
    const timer = setInterval(() => {
      if (!props.active || paused() || document.hidden || !working()) return;
      tick++;
      phases().forEach((phase, i) => {
        if ((phase < 3 || phase === 4) && tick >= deadlines[i]) advance(i);
      });
    }, 1000);
    onCleanup(() => clearInterval(timer));
  });
  const Queue = () => (
    <div class="cc-queue">
      <div class="cc-columns">
        <span>Datadog · {issues.length}</span>
        <span>AI agent</span>
        <span>GitLab</span>
      </div>
      <For each={issues}>
        {(issue, i) => {
          const phase = () => phases()[i()];
          return (
            <button
              class="cc-item"
              aria-pressed={i() === chosen()}
              onClick={() => inspect(i())}
              data-phase={phase()}
            >
              <div>
                <strong>{issue.name}</strong>
                <code>{issue.service}</code>
              </div>
              <span>{phase() < 3 ? stages[phase()] : "PR " + pr(i())}</span>
              <span>{phase() < 3 ? "—" : stages[phase()]}</span>
            </button>
          );
        }}
      </For>
      <div class="cc-counts" role="status">
        {phases().filter((p) => p < 3).length} in progress · {count(3)} to
        review · {count(4)} deploying · {count(5)} deployed
      </div>
    </div>
  );
  return (
    <>
      <div class="cc-inline">
        <div class="cc-live">
          <small>
            <i />
            {paused() ? "Paused" : "Simulation"}
          </small>
          <Show when={working()}>
            <button onClick={() => pause(!paused())}>
              {paused() ? "Resume" : "Pause"}
            </button>
          </Show>
          <button onClick={() => inspect(chosen())}>Inspect fixes ↗</button>
        </div>
        <Queue />
        <Show when={feed()[0]}>
          {(line) => (
            <button class="cc-latest" onClick={() => inspect(line().id)}>
              <time>{line().time}</time>
              {line().text}
            </button>
          )}
        </Show>
      </div>
      <Show when={feed().length > 0}>
        <dialog
          class="agent-lab"
          ref={dialog}
          aria-labelledby="agent-title"
          onClose={props.close}
        >
          <div class="cc-top">
            <small>
              <i />{" "}
              {finished()
                ? "Complete"
                : paused()
                  ? "Paused"
                  : working()
                    ? "Live simulation"
                    : "Waiting for review"}
            </small>
            <div class="cc-tools">
              <Show when={!finished() && working()}>
                <button
                  onClick={() => {
                    track(paused() ? "agent-resume" : "agent-pause");
                    pause(!paused());
                  }}
                >
                  {paused() ? "▶ Resume" : "Ⅱ Pause"}
                </button>
              </Show>
              <button
                onClick={() => {
                  track("agent-reset");
                  start();
                }}
              >
                ↻ Restart
              </button>
              <button
                class="cc-close"
                aria-label="Close command center"
                onClick={() => dialog.close()}
              >
                ×
              </button>
            </div>
          </div>
          <h2 id="agent-title">Engineering command center</h2>
          <p class="cc-intro">
            My agent pulls errors from Datadog, fixes the code and opens pull
            requests. I review each fix before GitLab deploys it.
          </p>
          <div class="cc-grid">
            <Queue />{" "}
            <div class="cc-detail" ref={detail}>
              <small>
                {stage() < 3 ? "Datadog error" : "Pull request " + pr(chosen())}{" "}
                · {stages[stage()]}
              </small>
              <h3>{current().name}</h3>
              <code class="cc-error">{current().error}</code>
              <p>
                {stage() === 0
                  ? "The agent is tracing the error to its source in " +
                    current().file +
                    "."
                  : current().why}
              </p>
              <Show when={stage() >= 1}>
                <div class="cc-code">
                  <code>{current().file}</code>
                  <pre>- {current().before}</pre>
                  <pre>+ {current().after}</pre>
                </div>
              </Show>
              <Show when={stage() >= 3}>
                <div class="cc-check">✓ {current().check}</div>
              </Show>
              <Show when={stage() === 3}>
                <button class="cc-approve" onClick={approve}>
                  Approve & merge {pr(chosen())} →
                </button>
              </Show>
              <Show when={stage() >= 4}>
                <div class="cc-check">
                  {stage() === 4
                    ? "GitLab is deploying the merged fix…"
                    : "✓ GitLab deployed the fix."}
                </div>
                <Show when={count(3)}>
                  {" "}
                  <button
                    class="cc-next"
                    onClick={() => inspect(phases().indexOf(3))}
                  >
                    Review next pull request →
                  </button>
                </Show>
              </Show>
            </div>
            <div class="cc-feed">
              <small>Agent activity</small>
              <div class="cc-log">
                <For each={feed()}>
                  {(line) => (
                    <button onClick={() => inspect(line.id)}>
                      <time>{line.time}</time>
                      <span>{issues[line.id].service}</span>
                      <span>{line.text}</span>
                    </button>
                  )}
                </For>
              </div>
            </div>
          </div>
          <div class="cc-note">
            Simulated incidents, code and deployments. Select an incident to
            inspect the fix.
          </div>
        </dialog>
      </Show>
    </>
  );
}
