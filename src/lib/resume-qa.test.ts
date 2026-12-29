import { describe, expect, test } from "vitest";
import { answerQuestion } from "./resume-qa";

describe("ask-my-resume", () => {
  test("answers shipping-cadence and reliability questions with exact figures", () => {
    const r = answerQuestion("How often do you ship?");
    expect(r.text).toContain("2–3 production deployments per week");
    expect(r.text).toContain("on-call technical lead");
    expect(answerQuestion("who handles production incidents?").text).toContain("on-call technical lead");
  });

  test("answers scale questions", () => {
    expect(answerQuestion("how many daily users?").text).toContain("33,000+");
  });

  test("looks up specific skills with category and recency", () => {
    const jira = answerQuestion("Do you know Jira?");
    expect(jira.text).toContain("DevOps");
    expect(jira.text).not.toContain("most-recent");
    const vue = answerQuestion("vue?");
    expect(vue.text).toContain("Frontend");
    expect(vue.text).toContain("most-recent daily stack");
    expect(answerQuestion("have you used azure?").text).toContain("Cloud");
    const gemini = answerQuestion("have you used gemini?");
    expect(gemini.text).toContain("Google Gemini API");
    expect(gemini.text).toContain("AI skillset");
  });

  test("does not confuse the skills question with a skill item", () => {
    expect(answerQuestion("what are your skills?").text).toContain("30 skills");
  });

  test("answers contact, team, education, and capital one", () => {
    expect(answerQuestion("how do I reach him?").text).toContain("nikolasdujakovich@gmail.com");
    expect(answerQuestion("how big is your team?").text).toContain("7-engineer team");
    expect(answerQuestion("where did he study?").text).toContain("San Marcos");
    const co = answerQuestion("tell me about capital one");
    expect(co.text).toContain("Plano");
    expect(co.links?.[0].url).toBe("https://capitalone.com/cars/search");
  });

  test("links live products and the resume", () => {
    const p = answerQuestion("where can I see your work?");
    expect(p.links).toHaveLength(2);
    expect(p.links?.map((l) => l.url)).toEqual(["https://apply.amerisave.com", "https://capitalone.com/cars/search"]);
    expect(answerQuestion("can I download the resume?").links?.[0].url).toBe("Nikolas-Dujakovich-Resume.pdf");
  });

  test("greets and falls back honestly", () => {
    expect(answerQuestion("hello!").text).toContain("Ask me anything");
    expect(answerQuestion("what is your favorite color?").text).toContain("I don't have an answer");
    expect(answerQuestion("   ").text).toContain("I don't have an answer");
  });
});
