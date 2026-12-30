import { For, onMount } from "solid-js";
import "./overview.css";

const highlights = [
  {
    title: "AmeriSave Mortgage",
    chapter: 2,
    when: "Feb 2025 – Present",
    text: "I own InstaWizard, which supports about 60% of AmeriSave’s funded loans. I lead architecture reviews, mentor engineers and coordinate incident response as we modernize the platform.",
  },
  {
    title: "Capital One",
    chapter: 1,
    when: "Aug 2020 – Feb 2025",
    text: "I led the integration of Auto Navigator Search for hundreds of dealerships and owned the Trade-In microfrontend from design through launch.",
  },
];
const projects = [
  {
    title: "Production AI",
    chapter: 3,
    text: "My agent turns Datadog errors into pull requests. I review the fixes before GitLab deploys them.",
  },
  {
    title: "Self-storage & StowCore",
    chapter: 4,
    text: "My hosting and integration services generate about $25K in annual recurring revenue. I’m also building software to manage multiple facilities.",
  },
  {
    title: "StormReach",
    chapter: 5,
    text: "I designed a platform that matches weather alerts to local service areas and generates targeted campaigns.",
  },
];

export default function Overview(props: {
  close: () => void;
  navigate: (chapter: number) => void;
}) {
  let dialog!: HTMLDialogElement;
  let destination: number | undefined;
  function follow(chapter: number) {
    destination = chapter;
    dialog.close();
  }
  onMount(() => dialog.showModal());
  return (
    <dialog
      class="overview"
      aria-labelledby="overview-name"
      ref={dialog}
      onClose={() => {
        props.close();
        if (destination !== undefined) props.navigate(destination);
      }}
    >
      <div class="ov-bar">
        <small>
          <i /> Professional overview
        </small>
        <button aria-label="Close overview" onClick={() => dialog.close()}>
          ×
        </button>
      </div>
      <div class="ov-content">
        <div class="ov-intro">
          <div>
            <h2 id="overview-name">Nikolas Dujakovich</h2>
            <p>Senior Software Engineer · Oklahoma City, OK</p>
            <p>U.S. citizen · Open to remote work and relocation</p>
          </div>
          <div class="ov-actions">
            <a
              href="/Nikolas-Dujakovich-Resume.pdf"
              download="Nikolas-Dujakovich-Resume.pdf"
            >
              Download résumé ↓
            </a>
            <a href="mailto:nikolasdujakovich@gmail.com">Email ↗</a>
            <a
              href="https://linkedin.com/in/nickdujakovich"
              target="_blank"
              rel="noopener"
            >
              LinkedIn ↗
            </a>
            <button onClick={() => window.print()}>Print</button>
          </div>
        </div>
        <div class="ov-contact">
          nikolasdujakovich@gmail.com · linkedin.com/in/nickdujakovich
        </div>
        <dl class="ov-stats">
          <div>
            <dt>Engineering experience</dt>
            <dd>6+ years</dd>
          </div>
          <div>
            <dt>Daily InstaWizard users</dt>
            <dd>33,000+</dd>
          </div>
          <div>
            <dt>Engineers I guide</dt>
            <dd>7</dd>
          </div>
          <div>
            <dt>Deployments per week</dt>
            <dd>2–3</dd>
          </div>
        </dl>
        <div class="ov-columns">
          <div>
            <h3>Experience</h3>
            <For each={highlights}>
              {(item) => (
                <div class="ov-entry">
                  <button onClick={() => follow(item.chapter)}>
                    {item.title}
                    <em aria-hidden="true">↗</em>
                  </button>
                  <div class="ov-date">
                    Senior Software Engineer · {item.when}
                  </div>
                  <p>{item.text}</p>
                </div>
              )}
            </For>
            <h3>Education</h3>
            <p>
              B.S. in Computer Science · 2020
              <br />
              California State University San Marcos
            </p>
          </div>
          <div>
            <h3>Selected work</h3>
            <For each={projects}>
              {(item) => (
                <div class="ov-entry">
                  <button onClick={() => follow(item.chapter)}>
                    {item.title}
                    <em aria-hidden="true">↗</em>
                  </button>
                  <p>{item.text}</p>
                </div>
              )}
            </For>
            <h3>Technical skills</h3>
            <p>
              TypeScript, Vue, Nuxt, React, Node.js, Fastify, Azure, Cloudflare
              Workers, SQL Server, Redis, Datadog and Gemini API
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
