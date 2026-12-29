// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NewJourneyFields } from "../app/NewJourneyFields";
import appSource from "../app/App.tsx?raw";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR440 (findings 2 and 3): the New Journey form asks for what the person decides, a name and a
// description; the slug, the language, the parent and the folder come already chosen and wait under
// More options, closed, as a persona's form keeps only what is asked.

const noop = () => undefined;
const form = (props: Partial<Parameters<typeof NewJourneyFields>[0]> = {}) => renderToStaticMarkup(
  <NewJourneyFields
    name="The Garden" onName={noop}
    slug="the-garden" onSlug={noop}
    description="" onDescription={noop}
    language="en" onLanguage={noop}
    parent="" onParent={noop}
    parents={[{ id: "house", name: "House", depth: 0 }]}
    ground={<div className="ground-marker">folder</div>}
    moreOpen={false} onMoreOpen={noop}
    {...props}
  />,
);

const beforeMore = (html: string) => html.slice(0, html.indexOf("<details"));
const insideMore = (html: string) => html.slice(html.indexOf("<details"), html.indexOf("</details>"));

describe("the New Journey form", () => {
  it("shows Name and Description first, and nothing else before More options", () => {
    const html = beforeMore(form());
    expect(html).toContain("Name");
    expect(html).toContain("Description");
    expect(html).not.toContain("Slug");
    expect(html).not.toContain("Language");
    expect(html).not.toContain("Parent");
    expect(html).not.toContain("ground-marker");
  });

  it("keeps the slug, the language, the parent and the folder under More options, closed", () => {
    const html = form();
    expect(html).toMatch(/<details class="journey-admin-more"><summary>More options<\/summary>/);
    const more = insideMore(html);
    expect(more).toContain("Slug");
    expect(more).toContain('value="the-garden"');
    expect(more).toContain("Language");
    expect(more).toContain("Parent");
    expect(more).toContain("ground-marker");
  });

  it("opens More options when asked, so a slug that does not fit can be shown", () => {
    expect(form({ moreOpen: true })).toContain('<details class="journey-admin-more" open="">');
  });

  it("names the chosen parent among the options", () => {
    expect(insideMore(form({ parent: "house" }))).toMatch(/<option value="house" selected="">/);
  });
});

describe("the dialog around it", () => {
  it("drops the note that explained what Confirm does, and the create button says Create Journey", () => {
    expect(appSource).not.toContain("It will be appended after the existing Journeys");
    expect(appSource).toContain("<NewJourneyFields");
    expect(appSource).toContain('"Create Journey"');
  });

  it("opens More options when a field inside it is not valid, so the browser can point at it", () => {
    expect(appSource).toMatch(/onInvalidCapture=\{\(\) => setJourneyAdminMoreOpen\(true\)\}/);
  });

  it("styles the labels inside More options as the others", () => {
    expect(appCss).toMatch(/\.journey-admin-more label/);
    expect(appCss).toMatch(/\.journey-admin-more > summary/);
  });
});
