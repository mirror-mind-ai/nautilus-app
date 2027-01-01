[< CV-021](../index.md)

# CV-021.DS-001 - Study the Engine From Outside

**Status:** ✅ Done 2026-12-31, the Navigator's word ("Feche o Estudo com a recomendação da nota"). The six questions are answered in the [study note](study-note.md); the recommendation is to relay writes to the window through an admission that takes the subject. Question 3 was measured for windows hidden up to five minutes (hidden, minimized, screen off), and a longer hidden turn stays an open risk of the CV.

## Outcome

A note, with evidence, answers the six study questions in CV-021's "What Is Not Known" section, and recommends between two ways writes reach the window: relay them to the window, or extract the turn's conduct so it runs without the window. Nothing ships.

## Rules

- A throwaway branch or scratch folder; no merge.
- Turns run only against a test home, never the production home. The environment is clean and `HOME` is a throwaway directory, as the machine policy requires.
- Use the development channel (`npm run tauri:dev`) only with one dev app at a time.

## Acceptance

- Question 3 is tested with a real turn on the test home, in four cases: window visible, hidden, minimised, and screen off. Each result is written down.
- If question 3 fails, the note says whether disabling App Nap while the server runs fixes it, and what that costs.
- The note names the file and function for every answer.

## Stop

The note goes to the Navigator. Iteration DS-002 does not start until the Navigator decides the write path.
