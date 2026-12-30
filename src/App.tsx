import Storm from "./Storm";
import { systems, layouts } from "./systems";
import "./explore.css";
import { createSignal, For, onCleanup, onMount, Show } from "solid-js";

import { sculpture } from "./sculpture";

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
    "AmeriSave   /   AI & automation",
    "Personalized\noutreach",
    "I built a service that generates personalized messages with Gemini and delivers campaigns through Salesforce Marketing Cloud. Within engineering, I use Cursor agents to automate refactoring, testing and review.",
    "Gemini API · Salesforce · Cursor",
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
    original = button;
    cancelSnap();
    if (range() > 0)
      window.scrollTo({ top: (range() * index()) / end, behavior: "instant" });
    select(0);
    explore(true);
    inspect(0, index() - 1);
    back.focus({ preventScroll: true });
  }
  function exit() {
    inspect(-1);
    explore(false);
    original.focus({ preventScroll: true });
  }
  const [open, setOpen] = createSignal(false);
  let leaveTimer = 0;
  function showMenu(value: boolean) {
    clearTimeout(leaveTimer);
    setOpen(value);
  }
  const [position, seek] = createSignal(0);
  const end = chapters.length - 1;
  const [started, setStarted] = createSignal(false);
  const range = () =>
    document.documentElement.scrollHeight - window.innerHeight;
  const reduced = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let cancelSnap = () => {};
  function go(n: number) {
    cancelSnap();
    showMenu(false);
    if (!chapters[n]) return;
    if (range() <= 0) {
      set(n);
      seek(n);
      return;
    }
    window.scrollTo({
      top: (range() * n) / end,
      behavior: reduced() ? "instant" : "smooth",
    });
  }
  function textStyle(n: number) {
    const offset = n - position();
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
    const art = sculpture(canvas);
    inspect = art.inspect;
    let frame = 0,
      last = 0;
    function sync(now: number) {
      const target = Math.min(
        end,
        Math.max(0, (scrollY * end) / (range() || 1)),
      );
      const delta = target - position();
      const amount = 1 - Math.exp(-Math.min(50, now - last) / 65);
      last = now;
      const next = reduced()
        ? Math.round(target)
        : Math.abs(delta) < 0.0005
          ? target
          : position() + delta * amount;
      seek(next);
      set(Math.round(next));
      art.go(next);
      frame = next === target || reduced() ? 0 : requestAnimationFrame(sync);
    }
    let idle = 0,
      snapping = 0,
      touching = false;
    cancelSnap = () => {
      clearTimeout(idle);
      cancelAnimationFrame(snapping);
      snapping = 0;
    };
    function settle() {
      const step = range() / end;
      if (exploring() || step <= 0 || touching) return;
      const start = scrollY;
      const distance = Math.round(start / step) * step - start;
      if (Math.abs(distance) < 1) return;
      const duration = 460 + 540 * Math.abs(distance / step);
      const began = performance.now();
      function ease(now: number) {
        const t = reduced() ? 1 : Math.min(1, (now - began) / duration);
        window.scrollTo({
          top: start + distance * t * t * (3 - 2 * t),
          behavior: "instant",
        });
        snapping = t < 1 ? requestAnimationFrame(ease) : 0;
      }
      snapping = requestAnimationFrame(ease);
    }
    let previousY = scrollY;
    function scheduleSnap() {
      clearTimeout(idle);
      const direction = scrollY - previousY;
      previousY = scrollY;
      if (touching || snapping) return;
      // Allow longer pauses when settling would undo the latest gesture.
      const offset = (scrollY * end) / (range() || 1);
      const reversing = (Math.round(offset) - offset) * direction < 0;
      idle = window.setTimeout(settle, reversing ? 1200 : 800);
    }
    function touch(e: TouchEvent) {
      touching = e.touches.length > 0;
      cancelSnap();
      if (!touching) scheduleSnap();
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
    window.addEventListener("wheel", cancelSnap, options);
    window.addEventListener("pointerdown", cancelSnap, options);
    window.addEventListener("touchstart", touch, options);
    window.addEventListener("touchend", touch, options);
    window.addEventListener("touchcancel", touch, options);
    function scroll() {
      setStarted(scrollY > 0);
      scheduleSnap();
      if (!frame) {
        last = performance.now() - 16;
        frame = requestAnimationFrame(sync);
      }
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    function key(e: KeyboardEvent) {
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
      cancelSnap();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      clearInterval(timer);
      art.dispose();
      window.removeEventListener("keydown", key);
    });
  });
  return (
    <main classList={{ exploring: exploring() }}>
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
        <div
          ref={menu}
          class="menu-wrap"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") showMenu(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse")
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
            aria-controls="portfolio-menu"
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
                style={textStyle(n())}
                aria-hidden={index() !== n()}
                inert={index() !== n()}
              >
                <small>
                  <i />
                  {chapter[1]}
                </small>
                <h1 classList={{ compact: n() > 0 && n() < 6 }}>
                  {chapter[2]}
                  <em>.</em>
                </h1>
                <p>{chapter[3]}</p>
                <Show when={chapter[4]}>
                  <aside>{chapter[4]}</aside>
                  <button
                    class="inspect"
                    onClick={(e) => enter(e.currentTarget)}
                  >
                    Explore the system <Arrow angle={-45} />
                  </button>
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
            <Show when={index() === 5}>
              <button class="pill" onClick={() => simulate(true)}>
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
        <figure>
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
      </section>
      <Show when={storm()}>
        <Storm close={() => simulate(false)} />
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
        <nav>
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
        <label aria-live="polite">{current()[0]}</label>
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
