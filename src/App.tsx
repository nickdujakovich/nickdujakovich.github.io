import AgentLab from "./AgentLab";
import { visit, track, delivery } from "./metrics";
import Storm from "./Storm";
import { systems, layouts } from "./systems";
import "./explore.css";
import { lazy, createSignal, For, onCleanup, onMount, Show } from "solid-js";

import { sculpture } from "./sculpture";

const Overview = lazy(() => import("./Overview"));
const Assistant = lazy(() => import("./Assistant"));
const Incident = lazy(() => import("./Incident"));
const chapters = [
  [
    "Introduction",
    "Senior Software Engineer",
    "Nikolas\nDujakovich",
    "I own a lending platform used by 33,000+ people daily and build commercial software for self-storage operators.",
  ],
  [
    "Capital One",
    "Capital One   /   2020 – 2025",
    "Hundreds of\ndealerships",
    "I brought Auto Navigator Search to Capital One’s white-label platform, helping hundreds of dealers manage inventory. I also owned the Trade-In microfrontend from design through launch.",
    "TypeScript · SolidJS · React · Angular",
  ],
  [
    "AmeriSave",
    "AmeriSave   /   2025 – Present",
    "33,000+\ndaily users",
    "I’m the technical owner of InstaWizard, which supports about 60% of AmeriSave’s funded loans. I guide seven engineers as we modernize the platform and ship 2–3 times a week.",
    "Vue · Nuxt · Fastify · Azure · Datadog",
  ],
  [
    "Production AI",
    "Engineering automation   /   AI",
    "From error\nto fix",
    "I built an agent that fetches Datadog errors, fixes the code and opens pull requests for my review. Once I merge a fix, GitLab handles deployment.",
    "Datadog · AI agent · GitLab CI/CD",
  ],
  [
    "StowCore",
    "Independent   /   Self-storage",
    "~$25K ARR",
    "Hosting, maintenance, SEO and integrations for storage operators generate recurring revenue. I’m also building StowCore to manage units, leases, payments and access across facilities.",
    "React Native · Expo · Cloudflare Workers · Codex",
  ],
  [
    "StormReach",
    "Independent   /   StormReach",
    "Where did\nthe hail hit?",
    "I designed a platform that matches NOAA weather alerts to service areas, applies business rules and generates local campaigns for roofers and auto repair shops.",
    "Geospatial analysis · Event-driven automation",
  ],
  [
    "Contact",
    "Open to remote work & relocation",
    "Let’s talk",
    "Based in Oklahoma City, OK. I’m interested in engineering roles where I can own a product and help a team grow.",
  ],
];
const num = (n: number) => String(n + 1).padStart(2, "0");
function Arrow(props: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      style={{ transform: "rotate(" + (props.angle || 0) + "deg)" }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
export default function App() {
  const [index, set] = createSignal(0),
    current = () => chapters[index()],
    [time, clock] = createSignal("");
  let canvas!: HTMLCanvasElement,
    menu!: HTMLDivElement,
    trigger!: HTMLButtonElement;
  const [exploring, explore] = createSignal(false),
    [node, select] = createSignal(0),
    [storm, simulate] = createSignal(false);
  const study = () => systems[index() - 1];
  let inspect: (n: number, layout?: number) => void = () => {};
  let original: HTMLButtonElement, back!: HTMLButtonElement;
  function enter(button: HTMLButtonElement) {
    track("case-" + index());
    original = button;
    if (range() > 0)
      window.scrollTo({ top: (range() * index()) / end, behavior: "instant" });
    select(0);
    explore(true);
    inspect(0, index() - 1);
    back.focus({ preventScroll: true });
  }
  function exit() {
    track("back");
    inspect(-1);
    explore(false);
    original.focus({ preventScroll: true });
  }
  type Panel = "overview" | "incident" | "ask" | "match";
  const [panel, setPanel] = createSignal<Panel>();
  function launch(name: Panel) {
    if (open()) trigger.focus({ preventScroll: true });
    showMenu(false);
    track(name + "-open");
    setPanel(name);
  }
  function dismiss() {
    setPanel(undefined);
  }
  const [lab, setLab] = createSignal(false);
  const centerOpacity = () =>
    exploring()
      ? 0
      : Math.max(
          0,
          Math.min(1, (0.52 - Math.abs(displayPosition() - 3)) / 0.32),
        );
  const [motionOff, reduce] = createSignal(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  let updateMotion = (_off: boolean) => {};
  function changeMotion(off: boolean) {
    reduce(off);
    updateMotion(off);
  }
  const [open, setOpen] = createSignal(false);
  let leaveTimer = 0;
  function showMenu(value: boolean) {
    clearTimeout(leaveTimer);
    if (value && !open()) track("menu");
    setOpen(value);
  }
  const [position, seek] = createSignal(0);
  const end = chapters.length - 1;
  const [started, setStarted] = createSignal(false);
  const range = () =>
    document.documentElement.scrollHeight - window.innerHeight;
  function go(n: number) {
    showMenu(false);
    if (!chapters[n]) return;
    track("nav-" + n);
    if (range() <= 0) {
      set(n);
      seek(n);
      return;
    }
    window.scrollTo({
      top: (range() * n) / end,
      behavior: motionOff() ? "instant" : "smooth",
    });
  }
  const displayPosition = () => (motionOff() ? index() : position());
  function textStyle(n: number) {
    const offset = n - displayPosition();
    const distance = Math.min(1, Math.max(0, (Math.abs(offset) - 0.2) / 0.6));
    const travel = distance * distance * (3 - 2 * distance);
    const fade = 1 - travel;
    return {
      opacity: fade * fade * (3 - 2 * fade),
      visibility: fade ? ("visible" as const) : ("hidden" as const),
      transform: "translate3d(0," + Math.sign(offset) * travel * 108 + "%,0)",
    };
  }
  onMount(() => {
    const tick = () =>
      clock(
        new Date().toLocaleTimeString("en-US", {
          timeZone: "America/Chicago",
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    tick();
    const timer = setInterval(tick, 15000);
    onCleanup(visit());
    const art = sculpture(canvas);
    inspect = art.inspect;
    updateMotion = art.setReduced;
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const followPreference = () => changeMotion(!!preference?.matches);
    preference?.addEventListener("change", followPreference);
    onCleanup(() =>
      preference?.removeEventListener("change", followPreference),
    );
    let frame = 0;
    function sync() {
      frame = 0;
      const target = Math.min(
        end,
        Math.max(0, (scrollY * end) / (range() || 1)),
      );
      seek(target);
      const active = Math.round(target);
      if (active !== index()) {
        const focused = document.activeElement?.closest(".story, .cc-stage");
        set(active);
        document.querySelector(".story")?.scrollTo?.(0, 0);
        if (focused)
          document
            .querySelector<HTMLElement>("article:not([inert]) h1")
            ?.focus({ preventScroll: true });
      }
      if (index() > 0)
        track(index() === end ? "finish" : "chapter-" + index(), true);
      art.go(target);
    }
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (!menu.contains(e.target as Node)) showMenu(false);
      },
      options,
    );
    function scroll() {
      setStarted(scrollY > 0);
      if (!frame) frame = requestAnimationFrame(sync);
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    function key(e: KeyboardEvent) {
      if (panel() || lab()) return;
      if (exploring()) {
        if (!storm() && e.key === "Escape") exit();
        return;
      }
      if (open() && e.key === "Escape") {
        showMenu(false);
        trigger.focus();
        return;
      }
      if (open() || e.altKey || e.ctrlKey || e.metaKey) return;
      const story = document.querySelector<HTMLElement>(".story");
      if (
        story &&
        getComputedStyle(story).overflowY === "auto" &&
        story.scrollHeight > story.clientHeight
      ) {
        const direction = ["ArrowDown", "PageDown"].includes(e.key)
          ? 1
          : ["ArrowUp", "PageUp"].includes(e.key)
            ? -1
            : 0;
        if (
          (direction > 0 &&
            story.scrollTop + story.clientHeight < story.scrollHeight - 1) ||
          (direction < 0 && story.scrollTop > 0)
        ) {
          e.preventDefault();
          story.scrollBy(
            0,
            direction *
              (e.key.startsWith("Page") ? story.clientHeight * 0.85 : 40),
          );
          return;
        }
      }
      if (
        [
          "ArrowRight",
          "ArrowLeft",
          "ArrowDown",
          "ArrowUp",
          "PageUp",
          "PageDown",
          "Home",
          "End",
        ].includes(e.key)
      )
        e.preventDefault();
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key))
        go(index() + 1);
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(index() - 1);
      if (e.key === "Home") go(0);
      if (e.key === "End") go(6);
    }
    window.addEventListener("keydown", key);
    onCleanup(() => {
      clearTimeout(leaveTimer);
      events.abort();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      clearInterval(timer);
      art.dispose();
      window.removeEventListener("keydown", key);
    });
  });
  return (
    <main
      onClick={(e) => {
        const url = (e.target as Element).closest("a")?.getAttribute("href");
        if (url?.startsWith("mailto:")) track("contact");
        else if (url?.includes("linkedin.com")) track("linkedin");
        else if (url?.endsWith(".pdf")) track("resume");
      }}
      classList={{ exploring: exploring(), "motion-off": motionOff() }}
    >
      <button
        class="skip-story"
        inert={exploring()}
        onClick={() =>
          document
            .querySelector<HTMLElement>("article:not([inert]) h1")
            ?.focus({ preventScroll: true })
        }
      >
        Skip to current chapter
      </button>
      <header inert={exploring()}>
        <button aria-label="Introduction" class="logo" onClick={() => go(0)}>
          <svg width="58" height="34" viewBox="0 0 58 34" fill="currentColor">
            <path
              fill-rule="evenodd"
              d="M0 32 6 2h7l9 18 4-18h7l-6 30h-7l-9-18-4 18zm31 0 6-30h8c20 0 14 30-4 30zm9-7h2c9 0 13-16 3-16h-2z"
            />
          </svg>
        </button>
        <span class="place">
          Oklahoma City, OK <i /> {time()}
        </span>
        <button class="overview-trigger" onClick={() => launch("overview")}>
          Overview
        </button>
        <button class="ask-trigger" onClick={() => launch("ask")}>
          Ask Nick
        </button>
        <div
          ref={menu}
          class="menu-wrap"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") showMenu(true);
          }}
          onPointerLeave={(e) => {
            if (
              e.pointerType === "mouse" &&
              !menu.contains(document.activeElement)
            )
              leaveTimer = window.setTimeout(() => showMenu(false), 200);
          }}
          onFocusOut={(e) => {
            if (!menu.contains(e.relatedTarget as Node)) showMenu(false);
          }}
        >
          <button
            ref={trigger}
            class="menu"
            aria-expanded={open()}
            aria-controls={open() ? "portfolio-menu" : undefined}
            onClick={() => showMenu(!open())}
          >
            Menu <span />
          </button>
          <Show when={open()}>
            <div class="drop" id="portfolio-menu">
              <div class="panel">
                <div class="resources">
                  <a
                    href="https://linkedin.com/in/nickdujakovich"
                    target="_blank"
                    rel="noopener"
                    onClick={() => showMenu(false)}
                  >
                    LinkedIn <Arrow angle={-45} />
                  </a>
                  <a
                    href="/Nikolas-Dujakovich-Resume.pdf"
                    target="_blank"
                    rel="noopener"
                    onClick={() => showMenu(false)}
                  >
                    Résumé <Arrow angle={-45} />
                  </a>
                </div>
                <button
                  class="motion-toggle"
                  role="switch"
                  aria-checked={motionOff()}
                  onClick={() => changeMotion(!motionOff())}
                >
                  Reduce motion{" "}
                  <span aria-hidden="true">{motionOff() ? "On" : "Off"}</span>
                </button>
                <button class="job-link" onClick={() => launch("match")}>
                  Match a job description <Arrow angle={-45} />
                </button>
                <For each={chapters}>
                  {(chapter, n) => (
                    <button
                      aria-current={index() === n()}
                      onClick={() => {
                        trigger.focus();
                        go(n());
                      }}
                    >
                      <em>{num(n())}</em>
                      {chapter[0]}
                    </button>
                  )}
                </For>
                <Show
                  when={new URLSearchParams(location.search).get("diagnostics") === "1"}
                >
                  <p role="status" class="delivery">
                    {delivery()}
                  </p>
                </Show>
              </div>
            </div>
          </Show>
        </div>
      </header>
      <section>
        <div class="story" inert={exploring()}>
          <For each={chapters}>
            {(chapter, n) => (
              <article
                classList={{ "ai-story": n() === 3 }}
                style={textStyle(n())}
                aria-hidden={index() !== n()}
                inert={index() !== n()}
              >
                <small>
                  <i />
                  {chapter[1]}
                </small>
                <h1 tabindex="-1" classList={{ compact: n() > 0 && n() < 6 }}>
                  {chapter[2]}
                  <em>.</em>
                </h1>
                <p>{chapter[3]}</p>
                <Show when={chapter[4]}>
                  <aside>{chapter[4]}</aside>
                  <div class="chapter-actions">
                    <button
                      class="inspect"
                      onClick={(e) => enter(e.currentTarget)}
                    >
                      {n() === 3
                        ? "AI outreach case study"
                        : "Explore the system"}{" "}
                      <Arrow angle={-45} />
                    </button>
                  </div>
                </Show>
                <Show when={n() === 6}>
                  <div class="links">
                    <a class="pill" href="mailto:nikolasdujakovich@gmail.com">
                      Email me <Arrow angle={-45} />
                    </a>
                    <a
                      href="https://linkedin.com/in/nickdujakovich"
                      target="_blank"
                      rel="noopener"
                    >
                      LinkedIn <Arrow angle={-45} />
                    </a>
                  </div>
                </Show>
              </article>
            )}
          </For>
        </div>{" "}
        <Show when={exploring()}>
          <div class="case">
            <button ref={back} class="back" onClick={exit}>
              <Arrow angle={180} /> Back to journey
            </button>
            <small>Case study / {chapters[index()][0]}</small>
            <h2>{study().title}</h2>
            <p>{study().problem}</p>{" "}
            <Show when={index() === 2}>
              <button class="pill" onClick={() => launch("incident")}>
                Simulate an incident <Arrow angle={-45} />
              </button>
            </Show>
            <Show when={index() === 5}>
              <button
                class="pill"
                onClick={() => {
                  track("storm-open");
                  simulate(true);
                }}
              >
                Simulate a hailstorm <Arrow angle={-45} />
              </button>
            </Show>
            <div class="detail" aria-live="polite">
              <small>
                0{node() + 1} / {study().nodes[node()][0]}
              </small>
              <h3>{study().nodes[node()][1]}</h3>
              <p>{study().nodes[node()][2]}</p>
            </div>
            <p class="result">{study().result}</p>
          </div>
        </Show>
        <figure style={{ opacity: 1 - centerOpacity() }}>
          <canvas ref={canvas} aria-hidden="true" />
          <Show when={exploring()}>
            <For each={study().nodes}>
              {(part, i) => (
                <button
                  class="point"
                  aria-pressed={node() === i()}
                  style={{
                    left: layouts[index() - 1].points[i()][0] * 100 + "%",
                    top: layouts[index() - 1].points[i()][1] * 100 + "%",
                  }}
                  onClick={() => {
                    track("node-" + index() + "-" + i());
                    select(i());
                    inspect(i());
                  }}
                >
                  <span>
                    0{i() + 1} / {part[0]}
                  </span>
                </button>
              )}
            </For>
          </Show>
        </figure>
        <div
          class="cc-stage"
          inert={centerOpacity() < 0.8}
          style={{
            opacity: centerOpacity(),
            visibility: centerOpacity() ? "visible" : "hidden",
            transform: "translateY(" + (1 - centerOpacity()) * 18 + "px)",
          }}
        >
          <AgentLab
            active={centerOpacity() >= 0.8}
            reduced={motionOff()}
            open={() => {
              track("agent-open");
              setLab(true);
            }}
            close={() => {
              track("agent-close");
              setLab(false);
            }}
            onRun={() => track("agent-run")}
            onApprove={() => track("agent-approved")}
          />
        </div>
      </section>
      <Show when={panel() === "overview"}>
        <Overview close={dismiss} navigate={go} />
      </Show>
      <Show when={panel() === "incident"}>
        <Incident close={dismiss} />
      </Show>
      <Show when={panel() === "ask" || panel() === "match"}>
        <Assistant
          mode={panel() === "match" ? "match" : "ask"}
          close={dismiss}
          navigate={go}
        />
      </Show>
      <Show when={storm()}>
        <Storm
          close={() => {
            track("storm-close");
            simulate(false);
          }}
        />
      </Show>
      <Show when={exploring()}>
        <div class="guide">
          Illustrative architecture · Select a node to inspect
        </div>
      </Show>
      <footer inert={exploring()} classList={{ started: started() }}>
        <strong>
          {num(index())} <span>/ 07</span>
        </strong>
        <nav aria-label="Journey chapters">
          <For each={chapters}>
            {(c, n) => (
              <button
                aria-label={c[0]}
                title={c[0]}
                aria-current={index() === n()}
                style={{
                  "--fill":
                    Math.min(1, Math.max(0, position() - n() + 1)) * 100 + "%",
                }}
                onClick={() => go(n())}
              />
            )}
          </For>
        </nav>
        <label aria-hidden="true">{current()[0]}</label>
        <span class="sr-only" role="status" aria-atomic="true">
          Chapter {index() + 1} of 7, {current()[0]}
        </span>
        <div class="scroll-cue" aria-hidden="true">
          <i class="mouse" />
          <span>Scroll to explore</span>
          <span>Swipe up</span>
        </div>
        <div class="controls">
          <button
            aria-label="Previous chapter"
            disabled={!index()}
            onClick={() => go(index() - 1)}
          >
            <Arrow angle={180} />
          </button>
          <button
            aria-label={index() === 6 ? "Restart" : "Next chapter"}
            onClick={() => go((index() + 1) % 7)}
          >
            <Arrow angle={index() === 6 ? -90 : 0} />
          </button>
        </div>
      </footer>
    </main>
  );
}
