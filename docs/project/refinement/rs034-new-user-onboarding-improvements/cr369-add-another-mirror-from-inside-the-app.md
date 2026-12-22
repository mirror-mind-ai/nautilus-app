[< RS034](index.md)

# CR369: Add Another Mirror from Inside the App

**Status:** captured 2026-12-15, waiting for selection, Driver and Delivery decisions
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** —
**Requested:** on 2026-12-15, in this Journey, while preparing to show Nautilus on a Windows machine: "Eu criei um perfil novo com Create my Mirror. Depois o usuário tem que ter acesso de novo à tela de inicialização para selecionar um existing mirror ou até criar um segundo." Confirmed for capture the same day, with CR370 as its follow-up.

## Friction

"Create your Mirror" exists only as the door of a first run. Once the app is bound to a home, Settings, section "Mirror home", offers one button, "Choose Mirror home…", which opens a home that already exists. There is no way to create a second Mirror, and no way to see the first-run screen again, short of taking the binding file out of the app's data folder by hand and relaunching.

The need is real and it is not only a demonstration. One person has several Mirrors: a production one, a rehearsal, a throwaway one. On the Navigator's machine, the production app's data folder holds five `homes/home-<id>` folders, and the development app's keeps six saved bindings side by side, renamed by hand (`runtime-home.v2.json.<name>`) to switch between them. That is the same gesture, done without the app.

## What Is Wanted

In Settings, the "Mirror home" section gains **Add a Mirror…**. It opens the screen the first run shows, with its two doors: create a Mirror (what it should call the person, the user name derived from it, the folder), or open one that exists (the adoption review, and the offer to copy a home that lives in WSL, as today). The screen has a **Cancel** that goes back to the Mirror that was open, because here, unlike in a first run, there is somewhere to go back to.

Creating or opening a Mirror rebinds the app and reloads the window, which already reads everything again from the home now bound. Pi, the providers, the keys, the model and the avatar live in the root of the app's data folder and stay as they are, so a second Mirror does not ask for them again and lands on its own Journeys.

The word on the screen is "Mirror". "Profile" is kept for the larger thing, a whole data folder per setup, which this CR does not touch (see CR370's note).

## Read in the Code (2026-12-15), Not Run

- `createAndBindMirrorHome` in `src/app/App.tsx` has no guard against a binding that already exists: it creates the home, binds it and calls `reloadForBoundHome`, whose comment says Desktop's state is per home and the window holds the previous home's lists in memory.
- The setup screen is already shown over a valid binding when `runtimeOnboardingEditing` is on (`runtimeSetupNeedsConnection` is true if the status is not validated or that flag is set). Today only the two "Edit connection" buttons of the onboarding turn it on. The entry point is therefore a button that sets it, and the exit is a Cancel that clears it.
- `MirrorHomeSetup` takes `onCreate`, `onChooseFolder` and `onChoose` and nothing about cancelling. A Cancel has to be added, shown only when a home is bound.
- The Settings section renders `homeAdoptionReview` (the adoption review and the WSL copy offer) beside its button, so "open one that exists" already has its flow.

## Verify Before Building

- What `reloadForBoundHome` does to a turn in flight and to the native Pi processes of the Mirror being left. Not read. A refusal with a sentence may be the right answer while a run is open.
- The name the person typed on the first run, kept in `localStorage` for the new home to claim (CR190, `rememberOnboardingName`): it may assume there is only one first home.
- The states `runtimeHomeChosen` and `brokenHome`, which a first run sets and an add-another would meet with a valid binding behind them.
- Cancelling while the adoption review or the WSL offer is open: the state it clears and the one it must not.
- That a second Mirror really skips the Pi, provider and model steps. The settings are shared on disk; the screens that decide to show those steps were not read for this case.

## Acceptance

From Settings, "Add a Mirror…" opens the first-run screen with both doors, and Cancel returns to the Mirror that was open with nothing changed on disk or in the binding. Creating a Mirror binds it and opens the app on its Journeys without asking for Pi, a provider or a model again. Opening an existing one goes through the same review as today, WSL copy included. The Mirror that was left is untouched on disk and can be opened again with "Choose Mirror home…". Tests first, as in every behaviour change here.

## Falsifier

Cancel leaves the binding, the data folder or the window in a different state than before the button was pressed; or adding a Mirror with one open asks for Pi, a provider or a model again; or the Mirror that was left is changed on disk; or a turn running in it is lost without a word. Any of these reopens this CR.

## Not Done

- Remembering the Mirrors and switching in one click is CR370.
- A separate data folder per setup, with its own keys and model, is not part of this. It is recorded in CR370 as a candidate for its own Delivery Story, and not captured.

## Raised by CV-015.DS-002 (2026-12-22)

A persona's desk is proposed in `~/Mirror Personas/<id>`, one folder per machine, and the Core's check that a desk is not another persona's runs inside one home only. With several Mirrors on one computer, which this CR and CR370 make ordinary, the same persona id (`coach`, `strategist`, which every home seeds) proposes the same folder in each, so two Mirrors would share a desk without warning. The Navigator left the default as it is and gave the question to these CRs. One shape that costs nothing on the device: `~/Mirror Personas/<the Mirror home's folder name>/<id>`, which the app can read today, with CR370's list closing the case of two homes with the same folder name.
