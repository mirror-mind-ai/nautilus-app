import type { KeyboardEvent } from "react";

export const settingsTabs = [
  // CR175: one tab per question the person brings, instead of one per part of the machine. Models
  // is who you talk to, Mirror is where your Mirror lives and what it learns, You is how it sees and
  // shows you, Diagnostics is what is running. Ids changed with the contents, since a kept id would
  // name a panel that no longer holds what it says.
  { id: "models", label: "Models" },
  { id: "mirror", label: "Mirror" },
  { id: "you", label: "You" },
  // CR151: renamed at the Navigator's request after the completion-sound settings moved here; the
  // id was kept, since only the label moved.
  { id: "voice", label: "Sound & Voice" },
  // CR393 (RS040): the chambers the app has grown, in the place of CV-012.DS-001's Extensions. The
  // id changed with the contents, as CR175's did; the tab is not remembered across launches.
  { id: "chambers", label: "Chambers" },
  { id: "updates", label: "Updates" },
  // CR291: what a person turns on only when they want it, kept apart from what they see every day.
  { id: "advanced", label: "Advanced" },
  { id: "diagnostics", label: "Diagnostics" },
] as const;

// CV-021.DS-003: the Mirror Pocket's Door, shown only where the build has one (the Development
// channel, for now), after Chambers.
const pocketSettingsTab = { id: "pocket", label: "Pocket" } as const;

export type SettingsTab = (typeof settingsTabs)[number]["id"] | typeof pocketSettingsTab.id;
type SettingsTabEntry = { readonly id: SettingsTab; readonly label: string };

export function settingsTabsFor({ pocket }: { pocket: boolean }): ReadonlyArray<SettingsTabEntry> {
  if (!pocket) return settingsTabs;
  const after = settingsTabs.findIndex((tab) => tab.id === "chambers") + 1;
  return [...settingsTabs.slice(0, after), pocketSettingsTab, ...settingsTabs.slice(after)];
}

type SettingsTabListProps = {
  selected: SettingsTab;
  onSelect: (tab: SettingsTab) => void;
  tabs?: ReadonlyArray<SettingsTabEntry>;
};

export function nextSettingsTab(current: SettingsTab, key: string, settingsTabs: ReadonlyArray<SettingsTabEntry> = settingsTabsFor({ pocket: false })): SettingsTab {
  const index = settingsTabs.findIndex((tab) => tab.id === current);
  if (key === "Home") return settingsTabs[0].id;
  if (key === "End") return settingsTabs[settingsTabs.length - 1].id;
  if (key === "ArrowRight" || key === "ArrowDown") return settingsTabs[(index + 1) % settingsTabs.length].id;
  if (key === "ArrowLeft" || key === "ArrowUp") return settingsTabs[(index - 1 + settingsTabs.length) % settingsTabs.length].id;
  return current;
}

export function SettingsTabList({ selected, onSelect, tabs = settingsTabs }: SettingsTabListProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = nextSettingsTab(selected, event.key, tabs);
    if (next === selected) return;
    event.preventDefault();
    const tabList = event.currentTarget;
    onSelect(next);
    requestAnimationFrame(() => {
      tabList.querySelector<HTMLButtonElement>(`[data-settings-tab="${next}"]`)?.focus();
    });
  }

  return (
    <div className="settings-tab-list" role="tablist" aria-label="Settings sections" onKeyDown={handleKeyDown}>
      {tabs.map((tab) => (
        <button
          className={selected === tab.id ? "selected" : ""}
          id={`settings-tab-${tab.id}`}
          data-settings-tab={tab.id}
          type="button"
          role="tab"
          aria-selected={selected === tab.id}
          aria-controls={`settings-panel-${tab.id}`}
          tabIndex={selected === tab.id ? 0 : -1}
          onClick={() => onSelect(tab.id)}
          key={tab.id}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
