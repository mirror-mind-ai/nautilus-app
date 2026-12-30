import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MirrorHomeSetup } from "../app/MirrorHomeSetup";
import { claimOnboardingName, rememberOnboardingName, type NameHandoffStorage } from "../app/onboardingNameHandoff";
import { displayNameFromMirrorUser, resolvePerson } from "../domain/personName";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/runtimeChannelStorage.ts?raw";
import userAvatarSource from "../app/UserAvatar.tsx?raw";

// CR435: one name for the person, asked once. The first run asks only what the Mirror should call them;
// the user name (the folder's name, and what the agent first read) is derived and sits under More options.
// The name travels to Settings by the new home's id, which the app really has, not by the slug typed, which
// it never has (the diagnostic the app receives carries no `mirrorUser` when a home is bound, only `mirrorHome`), and the app tells the Mirror, so the agent
// says the name and not the slug.

const memoryStorage = (): NameHandoffStorage & { dump: () => Record<string, string> } => {
  const kept: Record<string, string> = {};
  return {
    getItem: (key) => kept[key] ?? null,
    setItem: (key, value) => { kept[key] = value; },
    removeItem: (key) => { delete kept[key]; },
    dump: () => ({ ...kept }),
  };
};

describe("the name waits for the home by its id", () => {
  it("is claimed by the home whose id it was kept for, once", () => {
    const storage = memoryStorage();
    rememberOnboardingName(storage, "home-0b7e1c52-aaaa-4bbb-8ccc-123456789abc", "Ana Souza");
    expect(claimOnboardingName(storage, "home-ffffffff-aaaa-4bbb-8ccc-123456789abc")).toBeUndefined();
    expect(claimOnboardingName(storage, "home-0b7e1c52-aaaa-4bbb-8ccc-123456789abc")).toBe("Ana Souza");
    expect(claimOnboardingName(storage, "home-0b7e1c52-aaaa-4bbb-8ccc-123456789abc")).toBeUndefined();
  });

  it("is kept after the home is made, under the id the creation answers, never the slug typed", () => {
    const create = appSource.slice(appSource.indexOf("async function createAndBindMirrorHome("), appSource.indexOf("function reloadForBoundHome()"));
    expect(create).toContain("const created = await createMirrorHome(userName, folder, newJourneyDefault.code, normalizeDisplayName(typedName));");
    expect(create).toContain("rememberOnboardingName(window.localStorage, created.mirrorHome ?? \"\", typedName ?? \"\");");
    expect(create.indexOf("createMirrorHome(")).toBeLessThan(create.indexOf("rememberOnboardingName("));
    expect(create).not.toContain("rememberOnboardingName(window.localStorage, userName,");
  });

  it("is told to the Mirror by the command that creates the home", () => {
    expect(storageSource).toContain("displayName: displayName ?? null");
  });
});

describe("a home's id is not a name", () => {
  it("gives no name to show, so the header says You until one is written", () => {
    expect(displayNameFromMirrorUser("home-0b7e1c52-aaaa-4bbb-8ccc-123456789abc")).toBeUndefined();
    expect(resolvePerson(undefined, "home-0b7e1c52-aaaa-4bbb-8ccc-123456789abc").name).toBe("You");
  });

  it("still derives a name from a user name that is one", () => {
    expect(displayNameFromMirrorUser("alisson-vale")).toBe("Alisson Vale");
  });
});

describe("the first run asks one question", () => {
  const screen = (props: object = {}) => renderToStaticMarkup(
    <MirrorHomeSetup binding={false} onCreate={vi.fn()} onChooseFolder={async () => undefined} onChoose={vi.fn()} {...props} />,
  );

  it("asks what the Mirror should call the person, and keeps the user name and the folder under More options, closed", () => {
    const html = screen({ initialName: "Ana Souza" });
    expect(html).toContain("What should your Mirror call you?");
    expect(html).toMatch(/<details class="more-options"><summary>More options<\/summary>[\s\S]*Folder name[\s\S]*Create it in another folder…[\s\S]*<\/details>/);
    expect(html.indexOf("What should your Mirror call you?")).toBeLessThan(html.indexOf("More options"));
    expect(html.indexOf("Create my Mirror")).toBeLessThan(html.indexOf("More options"));
  });

  it("shows where the home will be, outside the options", () => {
    const html = screen({ initialName: "Ana Souza" });
    expect(html.indexOf("Your Mirror home will be")).toBeLessThan(html.indexOf("More options"));
    expect(html).toContain("~/Mirror Homes/ana-souza");
  });

  it("opens the options by itself when the name gives no user name, so the field to fix is in view", () => {
    const html = screen({ initialName: "你好" });
    expect(html).toMatch(/<details class="more-options" open="">/);
  });

  it("creates with the name as typed", () => {
    const onCreate = vi.fn();
    screen({ onCreate });
    expect(appSource).toContain("onCreate={(userName, folder, typedName) =>");
  });
});

describe("Settings says what the agent uses", () => {
  it("under Name, a line that the agent knows the person by the Mirror's own identity, and where it changes", () => {
    const you = userAvatarSource.slice(userAvatarSource.indexOf("export function UserNameSettings"));
    expect(you).toContain("Nautilus shows this name on your turns and in the header.");
    expect(you).toContain("Your Mirror's agent knows you by your identity, in the Mirror: ask it to change it.");
  });
});

