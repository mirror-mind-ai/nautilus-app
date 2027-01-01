import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SubjectListScreen, type SubjectListState } from "../pocket/SubjectListScreen";
import { parseSubjectList, type SubjectList } from "../pocket/subjectList";
import { avatarMark, rowLine, rowTime, searchRows, sectionRows, WORKING } from "../pocket/home";
import { createPictureStore, picturePath, picturesOf } from "../pocket/pictures";
import mainSource from "../pocket/main.tsx?raw";

// CV-021.DS-008, slice 2: the Pocket opens on the subjects used most recently, as a messenger opens on
// its chats, and a bar at the bottom reaches Activity, Journeys and Personas.

const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).toISOString();
const NOW = new Date(2027, 0, 1, 18, 30);

const list: SubjectList = {
  journeys: [
    { id: "my-mirror", name: "Meu Mirror", running: false, lastTurnAt: at(2027, 1, 1, 12, 43), phrase: "Explained Montaigne's gesture", icon: "compass" },
    { id: "reading", name: "Reading", running: false },
    { id: "work", name: "Work", running: true, lastTurnAt: at(2026, 12, 30), phrase: "Fixed the build", picture: "w-1" },
  ],
  personas: [
    { id: "strategist", name: "Estratégia", running: false, lastTurnAt: at(2026, 12, 31, 23, 4), picture: "s-2" },
    { id: "doctor", name: "Doctor", running: false },
  ],
  me: "me-1",
};

describe("CV-021.DS-008: what the list carries", () => {
  it("accepts the Door's looks and still accepts a list without them", () => {
    expect(parseSubjectList(JSON.parse(JSON.stringify(list)))).toEqual(list);
    expect(parseSubjectList({ journeys: [{ id: "a", name: "A", running: false }], personas: [] }).me).toBeUndefined();
  });
});

describe("CV-021.DS-008: the three sections", () => {
  it("puts in Activity every subject with a last turn, newest first, Journeys and personas together", () => {
    expect(sectionRows(list, "activity").map((row) => row.subject.id)).toEqual(["my-mirror", "strategist", "work"]);
    expect(sectionRows(list, "activity").map((row) => row.kind)).toEqual(["journey", "persona", "journey"]);
  });

  it("keeps the Journeys in the window's order and the personas by name", () => {
    expect(sectionRows(list, "journeys").map((row) => row.subject.id)).toEqual(["my-mirror", "reading", "work"]);
    expect(sectionRows(list, "personas").map((row) => row.subject.name)).toEqual(["Doctor", "Estratégia"]);
  });

  it("finds a subject by name, whatever its case and accents", () => {
    const rows = sectionRows(list, "activity");
    expect(searchRows(rows, "meu").map((row) => row.subject.id)).toEqual(["my-mirror"]);
    expect(searchRows(rows, "ESTRATEGIA").map((row) => row.subject.id)).toEqual(["strategist"]);
    expect(searchRows(rows, "  ")).toEqual(rows);
    expect(searchRows(rows, "nothing")).toEqual([]);
  });
});

describe("CV-021.DS-008: a row", () => {
  it("says when the last turn was as a messenger does", () => {
    expect(rowTime(at(2027, 1, 1, 9, 5), NOW)).toBe("09:05");
    expect(rowTime(at(2026, 12, 31, 23, 4), NOW)).toBe("Yesterday");
    expect(rowTime(at(2026, 12, 30), NOW)).toBe("Dec 30");
    expect(rowTime(at(2025, 3, 7), new Date(2026, 5, 1))).toBe("Mar 7, 2025");
    expect(rowTime(at(2026, 8, 1), NOW)).toBe("Aug 1");
    expect(rowTime(at(2026, 6, 1), NOW)).toBe("Jun 1, 2026");
    expect(rowTime(undefined, NOW)).toBe("");
    expect(rowTime("not a date", NOW)).toBe("");
  });

  it("says working… while a turn runs, the phrase of the last turn otherwise, and nothing without one", () => {
    expect(WORKING).toBe("working…");
    expect(rowLine(list.journeys[2])).toBe(WORKING);
    expect(rowLine(list.journeys[0])).toBe("Explained Montaigne's gesture");
    expect(rowLine(list.journeys[1])).toBe("");
  });

  it("draws a subject with no picture as the window does: a persona's ◇ in its colour, a Journey's system icon, or its initial", () => {
    const persona = avatarMark({ kind: "persona", id: "doctor", name: "Doctor" });
    expect(persona.glyph).toBe("◇");
    expect(persona.hue).toBe(avatarMark({ kind: "persona", id: "doctor", name: "Anything" }).hue);
    expect(avatarMark({ kind: "journey", id: "my-mirror", name: "Meu Mirror", icon: "compass" }).glyph).toBe("✥");
    expect(avatarMark({ kind: "journey", id: "reading", name: "reading list" }).glyph).toBe("R");
    expect(avatarMark({ kind: "journey", id: "x", name: "Xadrez", icon: "unknown-icon" }).glyph).toBe("X");
    expect(avatarMark({ kind: "me" }).glyph).toBe("Y");
  });
});

describe("CV-021.DS-008: pictures reach the phone with the token, once per tag", () => {
  it("names each picture's route", () => {
    expect(picturePath({ kind: "me" })).toBe("/pocket/api/v1/pictures/me");
    expect(picturePath({ kind: "persona", id: "doctor" })).toBe("/pocket/api/v1/pictures/persona/doctor");
    expect(picturesOf(list)).toEqual([
      { owner: { kind: "me" }, tag: "me-1" },
      { owner: { kind: "journey", id: "work" }, tag: "w-1" },
      { owner: { kind: "persona", id: "strategist" }, tag: "s-2" },
    ]);
  });

  it("fetches a picture with the token, keeps it by its tag, and fetches it again only when the tag changes", async () => {
    const calls: { path: string; auth: string | null }[] = [];
    let urls = 0;
    const store = createPictureStore(
      async (path, init) => {
        calls.push({ path, auth: new Headers(init?.headers).get("Authorization") });
        return new Response(new Blob(["png"]), { status: 200 });
      },
      () => `blob:picture-${++urls}`,
    );
    const doctor = { kind: "persona" as const, id: "doctor" };
    expect(store.shown(doctor, "t1")).toBeUndefined();
    await expect(store.load("tok", doctor, "t1")).resolves.toBe("blob:picture-1");
    expect(store.shown(doctor, "t1")).toBe("blob:picture-1");
    await store.load("tok", doctor, "t1");
    expect(calls).toEqual([{ path: "/pocket/api/v1/pictures/persona/doctor", auth: "Bearer tok" }]);
    await expect(store.load("tok", doctor, "t2")).resolves.toBe("blob:picture-2");
    expect(store.shown(doctor, "t1")).toBeUndefined();
    expect(calls).toHaveLength(2);
  });

  it("shows no picture when the computer keeps none or does not answer, and tries again later", async () => {
    let status = 404;
    const store = createPictureStore(async () => {
      if (status === 0) throw new TypeError("offline");
      return new Response(status === 200 ? new Blob(["png"]) : "{}", { status });
    }, () => "blob:x");
    const me = { kind: "me" as const };
    await expect(store.load("tok", me, "t")).resolves.toBeUndefined();
    status = 0;
    await expect(store.load("tok", me, "t")).resolves.toBeUndefined();
    status = 200;
    await expect(store.load("tok", me, "t")).resolves.toBe("blob:x");
  });
});

describe("CV-021.DS-008: the home screen", () => {
  const ready: SubjectListState = { phase: "ready", list };
  const render = (props: { section?: "activity" | "journeys" | "personas"; query?: string; state?: SubjectListState; pictures?: Record<string, string> }) =>
    renderToStaticMarkup(
      <SubjectListScreen
        state={props.state ?? ready}
        section={props.section ?? "activity"}
        query={props.query ?? ""}
        now={NOW}
        picture={(owner) => props.pictures?.[owner.kind === "me" ? "me" : `${owner.kind}/${owner.id}`]}
        onSection={() => {}}
        onQuery={() => {}}
        onOpen={() => {}}
      />,
    );

  it("opens on Activity, with a bottom bar that reaches the three sections and marks the one open", () => {
    const html = render({});
    const bar = html.slice(html.indexOf("<nav"), html.indexOf("</nav>"));
    expect(bar).toContain("pocket-tabs");
    expect(bar.match(/<button/g)).toHaveLength(3);
    expect(bar.indexOf(">Activity<")).toBeLessThan(bar.indexOf(">Journeys<"));
    expect(bar.indexOf(">Journeys<")).toBeLessThan(bar.indexOf(">Personas<"));
    expect(bar).toMatch(/aria-current="page"[^>]*>(<[^>]+>)*<span[^>]*>Activity</);
    expect(render({ section: "personas" })).toMatch(/aria-current="page"[^>]*>(<[^>]+>)*<span[^>]*>Personas</);
  });

  it("draws each row with its picture, name, line and time", () => {
    const html = render({ pictures: { "persona/strategist": "blob:s" } });
    expect(html.indexOf(">Meu Mirror<")).toBeLessThan(html.indexOf(">Estratégia<"));
    expect(html).toContain("Explained Montaigne&#x27;s gesture");
    expect(html).toContain(">12:43<");
    expect(html).toContain(">Yesterday<");
    expect(html).toContain('src="blob:s"');
    expect(html).toContain("✥");
    expect(html).toMatch(/class="pocket-row-line pocket-row-working"[^>]*>working…</);
    expect(html.match(/<button type="button" class="pocket-subject-open"/g)).toHaveLength(3);
  });

  it("searches the section open by name", () => {
    const html = render({ section: "journeys", query: "rea" });
    expect(html).toContain('type="search"');
    expect(html).toContain(">Reading<");
    expect(html).not.toContain(">Meu Mirror<");
    expect(render({ query: "zzz" })).toContain("No subject is named like that.");
  });

  it("says what each empty section means, and says it is loading or why the list did not come", () => {
    const empty: SubjectListState = { phase: "ready", list: { journeys: [], personas: [] } };
    expect(render({ state: empty })).toContain("No turns yet. Open a Journey or a persona to start.");
    expect(render({ state: empty, section: "journeys" })).toContain("No Journeys in this Mirror.");
    expect(render({ state: empty, section: "personas" })).toContain("No personas in this Mirror.");
    expect(render({ state: { phase: "loading" } })).toContain("Loading…");
    const failed = render({ state: { phase: "failed", message: "Mirror did not answer." } });
    expect(failed).toContain("Mirror did not answer.");
    expect(failed).toContain("Try again");
    expect(failed).toContain("pocket-tabs");
  });
});

describe("CV-021.DS-008: the wiring", () => {
  it("keeps the section and the search across a Conversation, and loads the list's pictures", () => {
    expect(mainSource).toContain("const [section, setSection] = useState<Section>(\"activity\");");
    expect(mainSource).toContain("usePictures(token, list)");
    expect(mainSource).toContain("pictures.load(token, owner, tag)");
  });
});
