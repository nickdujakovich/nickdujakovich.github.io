import { describe, expect, test } from "vitest";
import { facts, impactArticles, impactStats, productionStackLine, profile, projects, recentSkills, skillGroups, timeline, totalSkills } from "./resume";

/** Guards the site's core promise: every figure matches the resume exactly. */
describe("resume data integrity", () => {
  test("profile contact details are exact", () => {
    expect(profile.name).toBe("Nikolas Dujakovich");
    expect(profile.email).toBe("nikolasdujakovich@gmail.com");
    expect(profile.phone).toBe("949-933-1043");
    expect(profile.linkedin).toBe("https://linkedin.com/in/nickdujakovich");
    expect(profile.location).toBe("Piedmont, OK");
  });

  test("impact stats match the resume figures", () => {
    expect(impactStats.map((s) => s.value)).toEqual(["33,000+", "~60%", "2–3", "7-engineer"]);
    const labels = impactStats.map((s) => s.label).join(" ");
    for (const word of ["users", "loans", "deployments", "team"]) {
      expect(labels).toContain(word);
    }
  });

  test("AmeriSave bullets carry the headline figures", () => {
    const amerisave = timeline.find((t) => t.id === "amerisave");
    expect(amerisave?.when).toBe("Feb 2025 – Present");
    const joined = amerisave?.bullets.flat().map((p) => p.text).join("") ?? "";
    for (const figure of ["33,000+ unique users daily", "~60% of funded loans", "Google Gemini API", "Salesforce Marketing Cloud", "2–3 production deployments per week", "on-call technical lead", "7-engineer team", "InstaWizard", "Optimizely", "Datadog"]) {
      expect(joined).toContain(figure);
    }
  });

  test("Capital One bullets name the real platforms", () => {
    const capitalOne = timeline.find((t) => t.id === "capitalone");
    expect(capitalOne?.when).toBe("Aug 2020 – Feb 2025");
    expect(capitalOne?.place).toBe("Plano, TX · Hybrid");
    const joined = capitalOne?.bullets.flat().map((p) => p.text).join("") ?? "";
    for (const fact of ["Auto Navigator", "Dealer Navigator", "Auto Navigator Search Micro Frontend", "Trade-In Micro Frontend", "several hundred dealerships", "vehicle inventory system", "SolidJS", "New Relic", "Splunk", "6-engineer Agile team"]) {
      expect(joined).toContain(fact);
    }
  });

  test("education and impact articles are resume-faithful", () => {
    expect(timeline.find((t) => t.id === "education")?.when).toBe("Aug 2015 – May 2020");
    expect(impactArticles).toHaveLength(6);
    expect(impactArticles.map((a) => a.title)).toEqual([
      "Production AI integration",
      "Weekly shipping cadence",
      "Self-service experimentation",
      "End-to-end observability",
      "On-call reliability",
      "Technical leadership",
    ]);
    expect(productionStackLine).toContain("Fastify");
    expect(productionStackLine).toContain("Datadog RUM/APM");
  });

  test("headline facts match the resume", () => {
    expect(facts).toEqual({
      years: "6+ years",
      users: "33,000+",
      loans: "~60%",
      team: "7-engineer team",
      dealerships: "several hundred dealerships",
    });
  });

  test("project links point at the real live products", () => {
    expect(projects.instaWizard.url).toBe("https://apply.amerisave.com");
    expect(projects.autoSearch.url).toBe("https://capitalone.com/cars/search");
    const amerisaveLinks = timeline
      .find((t) => t.id === "amerisave")
      ?.bullets.flat()
      .filter((p) => p.href)
      .map((p) => p.href);
    expect(amerisaveLinks).toContain("https://apply.amerisave.com");
    const capitalOneLinks = timeline
      .find((t) => t.id === "capitalone")
      ?.bullets.flat()
      .filter((p) => p.href)
      .map((p) => p.href);
    expect(capitalOneLinks).toContain("https://capitalone.com/cars/search");
  });

  test("skill inventory is complete and recent stack is exact", () => {
    expect(totalSkills).toBe(30);
    expect(skillGroups.map((g) => g.label)).toEqual(["Languages", "Frontend", "Backend", "Observability", "Cloud", "DevOps", "Testing", "AI"]);
    expect([...recentSkills]).toEqual(["Vue", "TypeScript", "Node.js", "Microsoft Azure"]);
    for (const skill of recentSkills) {
      expect(skillGroups.some((g) => g.items.includes(skill))).toBe(true);
    }
  });
});
