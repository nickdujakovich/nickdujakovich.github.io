import { createSignal, For, Show, onMount, onCleanup } from "solid-js";
import facts from "../assistant/evidence.json";
import { track } from "./metrics";
import "./assistant.css";

const examples = [
  "How does Nick lead a team?",
  "What has he built with AI?",
  "Which products does he own?",
  "How does he handle incidents?",
];
const sample =
  "Senior software engineer with 5+ years of experience building microservices on Azure. Must have TypeScript, observability, technical leadership, and production Kubernetes experience.";
type Result = {
  answer: string;
  ids: number[];
  gaps: string[];
  local?: boolean;
};
type Mode = "ask" | "match";
function lookup(text: string): Result {
  const normalized = text.toLowerCase();
  const ids = facts
    .map((f, i) => ({
      i,
      score: String(f[3])
        .split("|")
        .filter((term) =>
          new RegExp(
            "\\b" + term.replaceAll(".", "\\.") + "(?:s|ing)?\\b",
          ).test(normalized),
        ).length,
    }))
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((r) => r.i);
  return {
    answer: ids.length
      ? "These résumé entries match terms in your request."
      : "No matching résumé entries found. Try a specific skill or project.",
    ids,
    gaps: [],
    local: true,
  };
}
export default function Assistant(props: {
  mode: Mode;
  close: () => void;
  navigate: (n: number) => void;
}) {
  let dialog!: HTMLDialogElement,
    input!: HTMLTextAreaElement,
    output!: HTMLDivElement,
    controller: AbortController | undefined;
  const [mode, switchMode] = createSignal(props.mode),
    matching = () => mode() === "match";
  const [text, edit] = createSignal(""),
    [busy, wait] = createSignal(false),
    [result, show] = createSignal<Result>();
  let target: number | undefined;
  function clear() {
    controller?.abort();
    wait(false);
    show(undefined);
  }
  function tab(m: Mode) {
    if (m === mode()) return;
    clear();
    edit("");
    switchMode(m);
    track(m + "-open");
    input.focus();
  }
  async function run() {
    const question = text().trim();
    if (!question || busy()) return;
    clear();
    wait(true);
    track(matching() ? "match-analyze" : "ask-question");
    const abort = new AbortController();
    controller = abort;
    const timer = window.setTimeout(() => abort.abort(), 16000);
    try {
      const res = await fetch(
        "https://nd-portfolio-assistant.nikolasdujakovich.workers.dev/ask",
        {
          method: "POST",
          body: JSON.stringify({ mode: mode(), text: question }),
          signal: abort.signal,
          referrerPolicy: "no-referrer",
          credentials: "omit",
        },
      );
      if (!res.ok) throw Error();
      const data: Result = await res.json();
      if (controller === abort && !abort.signal.aborted) show(data);
    } catch {
      if (controller === abort && busy()) show(lookup(question));
    } finally {
      clearTimeout(timer);
      if (controller === abort) {
        wait(false);
        if (result()) output.scrollIntoView({ block: "start" });
      }
    }
  }
  onMount(() => dialog.showModal());
  onCleanup(() => {
    controller?.abort();
    controller = undefined;
  });
  return (
    <dialog
      class="nick-assistant"
      ref={dialog}
      aria-label="Portfolio assistant"
      onClose={() => {
        props.close();
        if (target !== undefined) props.navigate(target);
      }}
    >
      <div class="na-head">
        <div>
          <For each={["ask", "match"] as const}>
            {(m) => (
              <button aria-pressed={mode() === m} onClick={() => tab(m)}>
                {m === "ask" ? "Ask Nick" : "Match a job"}
              </button>
            )}
          </For>
        </div>
        <button
          class="na-x"
          aria-label="Close assistant"
          onClick={() => dialog.close()}
        >
          ×
        </button>
      </div>
      <h2>{matching() ? "Compare a role" : "What would you like to know?"}</h2>
      <p>
        {matching()
          ? "Paste the requirements to find relevant experience and questions worth asking in an interview."
          : "Ask about my projects, technical decisions or experience leading engineers."}
      </p>
      <Show
        when={!matching()}
        fallback={
          <button
            class="na-example"
            onClick={() => {
              clear();
              edit(sample);
              input.focus();
            }}
          >
            Try an example job description ↗
          </button>
        }
      >
        <div class="na-prompts">
          <For each={examples}>
            {(q) => (
              <button
                onClick={() => {
                  clear();
                  edit(q);
                  input.focus();
                }}
              >
                {q}
              </button>
            )}
          </For>
        </div>
      </Show>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
      >
        <textarea
          ref={input}
          rows={matching() ? 6 : 2}
          maxlength={matching() ? 6000 : 600}
          value={text()}
          onInput={(e) => {
            clear();
            edit(e.currentTarget.value);
          }}
          aria-label={matching() ? "Job description" : "Question"}
          placeholder={
            matching()
              ? "Paste a public job description…"
              : "Ask about a project or skill…"
          }
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.isComposing &&
              !e.shiftKey &&
              (!matching() || e.metaKey || e.ctrlKey)
            ) {
              e.preventDefault();
              void run();
            }
          }}
        />
        <div class="na-send">
          <p>
            Cloudflare AI processes your text. Leave out personal or
            confidential details.
          </p>
          <button class="pill" disabled={busy() || !text().trim()}>
            {busy() ? "Reading…" : matching() ? "Compare role →" : "Ask Nick →"}
          </button>
        </div>
      </form>
      <div ref={output} aria-live="polite">
        <Show when={result()} keyed>
          {(r) => (
            <div class="na-result">
              <small>
                {r.local
                  ? "AI unavailable · Local keyword search"
                  : "AI summary · Check against the evidence"}
              </small>
              <p>{r.answer}</p>
              <Show when={r.gaps.length}>
                <h3>Requirements to confirm</h3>
                <p>{r.gaps.join(" · ")}</p>
              </Show>
              <Show when={r.ids.length}>
                <h3>Supporting experience</h3>
                <For each={r.ids}>
                  {(i) => {
                    const [name, fact, n] = facts[i];
                    return (
                      <div class="na-fact">
                        <strong>{name}</strong>
                        <p>{fact}</p>
                        {Number(n) < 0 ? (
                          <a
                            href="/Nikolas-Dujakovich-Resume.pdf"
                            target="_blank"
                            rel="noopener"
                          >
                            Open résumé ↗
                          </a>
                        ) : (
                          <button
                            onClick={() => {
                              target = Number(n);
                              dialog.close();
                            }}
                          >
                            View chapter →
                          </button>
                        )}
                      </div>
                    );
                  }}
                </For>
              </Show>
              <Show when={matching() && r.ids.length}>
                <h3>Suggested interview question</h3>
                <p>
                  {
                    [
                      "Which responsibility changed most between Capital One and AmeriSave?",
                      "How do you keep seven engineers aligned on technical decisions?",
                      "How do you plan frequent releases for a lending platform?",
                      "Where did you draw service boundaries during modernization?",
                      "How do you connect a slow user interaction to a backend trace?",
                      "How do you decide which agent fixes are safe to merge?",
                      "How does the outreach service handle an unusable generated message?",
                      "How did you integrate a microfrontend into an Angular host?",
                      "How would you prevent two simultaneous rentals of the same unit?",
                      "How does StormReach handle overlapping service areas?",
                      "What working arrangement suits you best?",
                      "Which testing tools would you choose for this role and why?",
                    ][r.ids[0]]
                  }
                </p>
              </Show>
              <button
                class="na-example"
                onClick={() => {
                  clear();
                  edit("");
                  input.focus();
                }}
              >
                {matching() ? "Compare another role" : "Ask another question"} ↑
              </button>
            </div>
          )}
        </Show>
      </div>
    </dialog>
  );
}
