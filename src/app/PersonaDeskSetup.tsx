import { useEffect, useRef, useState } from "react";
import { chooseProjectDirectory } from "./journeyMutationStorage";
import { PersonaDeskSetupView } from "./PersonaDeskSetupView";
import { planPersonaDesk, readPersonaBriefing, setUpPersonaDesk, writePersonaBriefing } from "./personaDeskStorage";
import type { JourneyGroundChoice } from "../domain/journeyGround";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import { writeDeskSectionsWith } from "../domain/personaDeskAgreement";
import { runDeskSetup, type DeskPlanAnswer } from "../domain/personaDeskSetup";

/**
 * CV-015.DS-002.US-1: the stateful side of the setup surface. It plans the folder as the person chooses,
 * makes the desk when they press Start and set up, writes the briefing's two sections, and tells the place
 * what was made so it can open the conversation there. It touches nothing a Journey keeps.
 */
export function PersonaDeskSetup({ persona, defaultLanguage, gone, onSetUp }: {
  persona: { id: string; name: string };
  /** The language a new desk starts with: the one a new Journey does. */
  defaultLanguage: JourneyLanguage;
  /** Where a recorded desk was, when it is gone. */
  gone?: string;
  onSetUp: (done: { desk: string; language: JourneyLanguage }) => void;
}) {
  const [choice, setChoice] = useState<JourneyGroundChoice>("make");
  const [path, setPath] = useState("");
  const [languageCode, setLanguageCode] = useState(defaultLanguage.code);
  const [plan, setPlan] = useState<DeskPlanAnswer | undefined>();
  const [planError, setPlanError] = useState<string | undefined>();
  const [step, setStep] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [briefingError, setBriefingError] = useState<string | undefined>();
  const current = useRef(persona.id);
  current.current = persona.id;

  // The folder the press would use, read as the person chooses. A late answer for an earlier choice is dropped.
  useEffect(() => {
    const chosen = choice === "existing" ? path.trim() : "";
    if (choice === "existing" && !chosen) { setPlan(undefined); setPlanError(undefined); return; }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      planPersonaDesk(persona.id, chosen || undefined)
        .then((answer) => { if (!cancelled) { setPlan(answer); setPlanError(undefined); } })
        .catch((reason) => { if (!cancelled) { setPlan(undefined); setPlanError(reason instanceof Error ? reason.message : String(reason)); } });
    }, 250);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [persona.id, choice, path]);

  async function start() {
    if (!plan || step) return;
    const language = journeyLanguageByCode(languageCode) ?? defaultLanguage;
    setError(undefined);
    setBriefingError(undefined);
    const outcome = await runDeskSetup({
      setUp: (folder, code) => setUpPersonaDesk(persona.id, folder, code),
      writeBriefing: (facts, chosen) => writeDeskSectionsWith({ read: readPersonaBriefing, write: writePersonaBriefing }, facts, chosen),
      step: setStep,
    }, persona, plan.path, language);
    if (current.current !== persona.id) return;
    setStep(undefined);
    if (outcome.outcome === "not_made") setError(outcome.reason);
    else if (outcome.outcome === "briefing_failed") setBriefingError(outcome.reason);
    else onSetUp({ desk: outcome.desk, language });
  }

  return (
    <PersonaDeskSetupView
      persona={persona}
      plan={plan}
      planError={planError}
      choice={choice}
      path={path}
      languageCode={languageCode}
      step={step}
      error={error}
      briefingError={briefingError}
      gone={gone}
      onChoiceChange={setChoice}
      onPathChange={setPath}
      onChoosePath={async () => { const chosen = await chooseProjectDirectory(); if (chosen) setPath(chosen); }}
      onLanguageChange={setLanguageCode}
      onStart={() => void start()}
    />
  );
}
