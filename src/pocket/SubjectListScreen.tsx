import type { ReactNode } from "react";
import { Avatar } from "./Avatar";
import type { ConversationSubject } from "./conversation";
import { rowLine, rowTime, searchRows, sectionRows, WORKING, type Row, type Section } from "./home";
import type { PictureOwner } from "./pictures";
import type { SubjectList } from "./subjectList";

export type SubjectListState =
  | { phase: "loading" }
  | { phase: "ready"; list: SubjectList }
  | { phase: "failed"; message: string };

type Open = (subject: ConversationSubject) => void;

// CV-021.DS-008: the home, shaped like a messenger's chat list: a search at the top, a row per
// subject with its picture, name, the phrase of its last turn and its time, and the sections below.

const EMPTY: Record<Section, string> = {
  activity: "No turns yet. Open a Journey or a persona to start.",
  journeys: "No Journeys in this Mirror.",
  personas: "No personas in this Mirror.",
};

const TABS: { section: Section; label: string; icon: ReactNode }[] = [
  {
    section: "activity",
    label: "Activity",
    icon: <path d="M4 5h16v10H9l-5 4z" />,
  },
  {
    section: "journeys",
    label: "Journeys",
    icon: <path d="M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11a1 1 0 1 0 1 1" />,
  },
  {
    section: "personas",
    label: "Personas",
    icon: <path d="M12 3l7 9-7 9-7-9zM12 8l3.5 4-3.5 4-3.5-4z" />,
  },
];

function SubjectRow({ row, now, picture, onOpen }: { row: Row; now: Date; picture: (owner: PictureOwner) => string | undefined; onOpen?: Open }) {
  const { kind, subject } = row;
  const line = rowLine(subject);
  const owner = kind === "journey" ? { kind, id: subject.id, name: subject.name, icon: subject.icon } : { kind, id: subject.id, name: subject.name };
  return (
    <li className="pocket-subject">
      <button type="button" className="pocket-subject-open" onClick={() => onOpen?.({ kind, id: subject.id, name: subject.name })}>
        <Avatar owner={owner} src={subject.picture ? picture({ kind, id: subject.id }) : undefined} />
        <span className="pocket-row-body">
          <span className="pocket-row-top">
            <span className="pocket-subject-name">{subject.name}</span>
            <span className="pocket-row-time">{rowTime(subject.lastTurnAt, now)}</span>
          </span>
          <span className={`pocket-row-line${line === WORKING ? " pocket-row-working" : ""}`}>{line}</span>
        </span>
      </button>
    </li>
  );
}

function Tabs({ section, onSection }: { section: Section; onSection: (section: Section) => void }) {
  return (
    <nav className="pocket-tabs" aria-label="Sections">
      {TABS.map((tab) => (
        <button
          key={tab.section}
          type="button"
          className="pocket-tab"
          aria-current={tab.section === section ? "page" : undefined}
          onClick={() => onSection(tab.section)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">{tab.icon}</svg>
          <span className="pocket-tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function SubjectListScreen({ state, section = "activity", query = "", now = new Date(), picture = () => undefined, onSection = () => {}, onQuery = () => {}, onRetry, onOpen }: {
  state: SubjectListState;
  section?: Section;
  query?: string;
  now?: Date;
  picture?: (owner: PictureOwner) => string | undefined;
  onSection?: (section: Section) => void;
  onQuery?: (query: string) => void;
  onRetry?: () => void;
  onOpen?: Open;
}) {
  let content: ReactNode;
  if (state.phase === "loading") {
    content = <p className="pocket-status">Loading…</p>;
  } else if (state.phase === "failed") {
    content = (
      <div className="pocket-status" role="alert">
        <p>{state.message}</p>
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  } else {
    const all = sectionRows(state.list, section);
    const rows = searchRows(all, query);
    content = all.length === 0 ? (
      <p className="pocket-empty">{EMPTY[section]}</p>
    ) : rows.length === 0 ? (
      <p className="pocket-empty">No subject is named like that.</p>
    ) : (
      <ul className="pocket-subjects">
        {rows.map((row) => (
          <SubjectRow key={`${row.kind}/${row.subject.id}`} row={row} now={now} picture={picture} onOpen={onOpen} />
        ))}
      </ul>
    );
  }
  return (
    <section className="pocket-home">
      <header className="pocket-home-header">
        <h1>Mirror Pocket</h1>
        <input
          type="search"
          className="pocket-search"
          aria-label="Search"
          placeholder="Search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
        />
      </header>
      {content}
      <Tabs section={section} onSection={onSection} />
    </section>
  );
}
