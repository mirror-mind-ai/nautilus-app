import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SubjectListScreen } from "../pocket/SubjectListScreen";
import { SUBJECTS_PATH, loadSubjects, parseSubjectList, type SubjectList } from "../pocket/subjectList";

const list: SubjectList = {
  journeys: [
    { id: "my-mirror", name: "Meu Mirror", running: true },
    { id: "reading", name: "Reading", running: false },
  ],
  personas: [
    { id: "mirror-guide", name: "Mirror Guide", running: false },
    { id: "strategist", name: "Strategist", running: true },
  ],
};

function itemOf(html: string, name: string): string {
  const start = html.lastIndexOf("<li", html.indexOf(`>${name}<`));
  expect(start, `${name} is listed`).toBeGreaterThanOrEqual(0);
  return html.slice(start, html.indexOf("</li>", start));
}

// CV-021.DS-002: the first screen of the Mirror Pocket is the list of what can be talked to in the
// home the app is bound to, read from the Door on the same origin.
describe("CV-021.DS-002: the Pocket's subject list", () => {
  it("reads the list from the Door's subjects route", () => {
    expect(SUBJECTS_PATH).toBe("/pocket/api/v1/subjects");
  });

  it("accepts the Door's answer and keeps its order", () => {
    expect(parseSubjectList(JSON.parse(JSON.stringify(list)))).toEqual(list);
  });

  it("refuses an answer that is not a subject list", () => {
    expect(() => parseSubjectList({ journeys: [] })).toThrow();
    expect(() => parseSubjectList({ journeys: [{ id: "a", name: "A" }], personas: [] })).toThrow();
    expect(() => parseSubjectList(null)).toThrow();
  });

  it("loads the list from the route and says when the Door cannot answer", async () => {
    const requested: string[] = [];
    const answer = (status: number, body: unknown) => async (path: string) => {
      requested.push(path);
      return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
    };
    await expect(loadSubjects("token", answer(200, list))).resolves.toEqual(list);
    expect(requested).toEqual([SUBJECTS_PATH]);
    await expect(loadSubjects("token", answer(503, { error: "subjects_unavailable", message: "Mirror did not answer." })))
      .rejects.toThrow("Mirror did not answer.");
    await expect(loadSubjects("token", async () => { throw new TypeError("offline"); }))
      .rejects.toThrow("The computer did not answer. Check that Nautilus is open and the computer is awake.");
  });

  // CV-021.DS-008: the two headings became two sections of the bottom bar.
  it("shows the Journeys and the personas, each in its own section", () => {
    const journeys = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} section="journeys" />);
    expect(journeys.indexOf(">Meu Mirror<")).toBeLessThan(journeys.indexOf(">Reading<"));
    expect(journeys).not.toContain(">Mirror Guide<");
    const personas = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} section="personas" />);
    expect(personas).toContain(">Mirror Guide<");
    expect(personas).not.toContain(">Meu Mirror<");
  });

  it("marks only the subjects with a running turn", () => {
    const journeys = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} section="journeys" />);
    const personas = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} section="personas" />);
    expect(itemOf(journeys, "Meu Mirror")).toContain("working…");
    expect(itemOf(personas, "Strategist")).toContain("working…");
    expect(itemOf(journeys, "Reading")).not.toContain("working…");
    expect(itemOf(personas, "Mirror Guide")).not.toContain("working…");
  });

  it("says when a section is empty", () => {
    const empty = { phase: "ready" as const, list: { journeys: [], personas: [] } };
    expect(renderToStaticMarkup(<SubjectListScreen state={empty} section="journeys" />)).toContain("No Journeys in this Mirror.");
    expect(renderToStaticMarkup(<SubjectListScreen state={empty} section="personas" />)).toContain("No personas in this Mirror.");
  });

  it("says it is loading, and says why the list did not come", () => {
    expect(renderToStaticMarkup(<SubjectListScreen state={{ phase: "loading" }} />)).toContain("Loading");
    const failed = renderToStaticMarkup(<SubjectListScreen state={{ phase: "failed", message: "Mirror did not answer." }} />);
    expect(failed).toContain("Mirror did not answer.");
    expect(failed).toContain("Try again");
  });
});
