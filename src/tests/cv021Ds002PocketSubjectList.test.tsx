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

  it("shows the Journeys and the personas, each under its own heading", () => {
    const html = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} />);
    expect(html).toContain(">Journeys<");
    expect(html).toContain(">Personas<");
    expect(html.indexOf(">Meu Mirror<")).toBeLessThan(html.indexOf(">Reading<"));
    expect(html.indexOf(">Reading<")).toBeLessThan(html.indexOf(">Personas<"));
    expect(html.indexOf(">Personas<")).toBeLessThan(html.indexOf(">Mirror Guide<"));
  });

  it("marks only the subjects with a running turn", () => {
    const html = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} />);
    expect(itemOf(html, "Meu Mirror")).toContain("Running");
    expect(itemOf(html, "Strategist")).toContain("Running");
    expect(itemOf(html, "Reading")).not.toContain("Running");
    expect(itemOf(html, "Mirror Guide")).not.toContain("Running");
  });

  it("says when a section is empty", () => {
    const html = renderToStaticMarkup(
      <SubjectListScreen state={{ phase: "ready", list: { journeys: [], personas: [] } }} />,
    );
    expect(html).toContain("No Journeys in this Mirror.");
    expect(html).toContain("No personas in this Mirror.");
  });

  it("says it is loading, and says why the list did not come", () => {
    expect(renderToStaticMarkup(<SubjectListScreen state={{ phase: "loading" }} />)).toContain("Loading");
    const failed = renderToStaticMarkup(<SubjectListScreen state={{ phase: "failed", message: "Mirror did not answer." }} />);
    expect(failed).toContain("Mirror did not answer.");
    expect(failed).toContain("Try again");
  });
});
