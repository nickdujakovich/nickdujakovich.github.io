import { For } from "solid-js";
import { impactArticles, impactStats, projects } from "../data/resume";
import { Section } from "./Header";

export function Impact() {
  return (
    <Section
      id="impact"
      index="01"
      title="Flagship impact: InstaWizard"
      sub={
        <>
          AmeriSave Mortgage · Senior Software Engineer · Feb 2025 – Present · Remote.
          <br />
          I technically own and am rebuilding the mortgage application platform into scalable cloud-native microservices.{" "}
          <a href={projects.instaWizard.url} target="_blank" rel="noopener">
            View the live product ↗
          </a>
        </>
      }
    >
      <div class="grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <ul class="m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line p-0 dark:border-line-dark dark:bg-line-dark" aria-label="InstaWizard by the numbers">
          <For each={impactStats}>
            {(s) => (
              <li class="bg-canvas-soft p-5 dark:bg-night-soft">
                <p class="m-0 font-mono text-[1.7rem] font-bold leading-none text-accent dark:text-accent-bright">{s.value}</p>
                <p class="mb-0 mt-2 text-sm leading-snug text-fog dark:text-fog-pale">{s.label}</p>
              </li>
            )}
          </For>
        </ul>
        <div class="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <For each={impactArticles}>
            {(a) => (
              <article class="border-t-2 border-ink pt-2.5 dark:border-bone">
                <h3 class="mb-1.5 font-sans text-[1.12rem] font-bold">{a.title}</h3>
                <p class="m-0 text-[0.93rem] text-ink-soft dark:text-ink-pale">{a.body}</p>
              </article>
            )}
          </For>
        </div>
      </div>
    </Section>
  );
}
