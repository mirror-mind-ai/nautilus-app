[< Refinement Workbench](../index.md)

# RS016 — Ongoing Product Improvements and Adjustments

**Status:** closed 2026-12-19 by the Navigator. The CRs it carried keep their files and numbers; the open ones moved to RS033, RS034 and RS035. The second CR360, on the app's own manual skill, was withdrawn the same day: its guard is a Technical Story of CV-019.DS-001, and the duplicate number went with it.

## Framing

A durable refinement umbrella for concrete improvements, usability adjustments and bounded corrections discovered through continued use of Mirror Desktop after the established alpha baseline.

## Desired Outcome

Small, coherent product and engineering adjustments can be captured as independently reviewable Change Requests without creating a new Refinement Story for every observation. Each attached CR preserves its own problem, expected behavior, scope, acceptance, evidence and closure while this RS provides continuity across ongoing product use.

## Carved Out

Four live Change Requests moved to [RS025 — Legible Endings for a Turn That Ends Badly](../rs025-legible-endings-for-a-turn-that-ends-badly/index.md): CR129, CR155, CR159 and CR160. The theme they share had twenty-one CRs across five Refinement Stories and no closure criterion, and the field hit it twice in one day on production `alpha.50`. **The closed work stayed here** — RS025 references its lineage rather than migrating it, because moving a closed CR between Refinement Stories rewrites history without delivering anything.

## Intake Rules

- Attached evidence and homologation records are named after the Change Request they belong to
  and are **not** Change Requests. They carry a `Kind` line instead of a `Status`, so the Change
  Request census is the list below — a count taken by globbing `cr*.md` over-reads it by three.

- Every adjustment must be captured as a concrete CR before selection or implementation.
- A CR must describe an observed problem and expected behavior; this RS is not an unstructured task list.
- Work remains independently planned, assigned, validated and closed through the Collaborative Refinement Protocol.
- Changes that establish a new product capability, materially expand roadmap scope or require their own coherent refinement arc should receive a dedicated Delivery Story or Refinement Story instead.
- Security incidents, release operations and emergency production repairs do not enter this umbrella by default.

## Boundaries

- Journey authority is exactly `mirror-desktop`.
- Refinement remains file-first at `docs/project/refinement/index.md`; legacy SQLite Workbench state is not inspected, reconciled or dual-written.
- Creating or attaching a CR does not select it, assign a Driver, choose a Delivery branch or authorize implementation.
- This RS does not authorize commits, merges, pushes, publication, release, deployment or mutation of Mirror identity, memory, credentials, Journey content, conversations or unrelated app data.
- The RS remains open only while it provides a coherent home for bounded ongoing adjustments; it should be reviewed or split when accumulated CRs reveal a distinct product theme.

## Change Requests

- [CR118: Anchor a Segment to the History It Can See](cr118-anchor-a-segment-to-the-history-it-can-see.md) — done
- [CR123: Let a Journey Mint Its First Publication Receipt](cr123-let-a-journey-mint-its-first-publication-receipt.md) — done
- [CR122: Make the Checkpoint Count the Same Thing Every Turn](cr122-make-the-checkpoint-count-the-same-thing-every-turn.md) — done
- [CR121: Name the Settlement That Fails Before Recovery Saves It](cr121-name-the-settlement-that-fails-before-recovery-saves-it.md) — done
- [CR124: Stop Verifying a Published Chapter Against a Moving Projection](cr124-stop-verifying-a-published-chapter-against-a-moving-projection.md) — done
- [CR126: Stop a Correction From Becoming Its Own Turn](cr126-stop-a-correction-from-becoming-its-own-turn.md) — done
- [CR127: Let a Journey's First Turn Settle Without a Receipt It Cannot Have](cr127-let-a-journey-s-first-turn-settle-without-a-receipt-it-cannot-have.md) — done
- [CR128: Give Back the Answer a Restart-and-Continue Strands](cr128-give-back-the-answer-a-restart-and-continue-strands.md) — done
- [CR129: Let a Recovered Settlement Say It Happened](cr129-let-a-recovered-settlement-say-it-happened.md) — **done** · `refinement/cr129-record-a-recovered-settlement` · shipped in alpha.55 · **field-verified 2026-10-26: two recovered turns in two Journeys, 2 of 1,098 records marked, 1,096 inline unmarked as control** · the phase names proved useful by carrying the CR163 investigation · `legacy_outbox` and `projected_resume` still fixture-only
- [CR131: Make the Mirror a Channel Validates Against Identifiable](../rs027-re-examine-the-older-open-work/cr131-make-the-mirror-a-channel-validates-against-identifiable.md) — captured · **moved to RS027** by the Navigator, 2026-11-03
- [CR142: Stop Losing a Turn the Journal Already Answered](cr142-stop-losing-a-turn-the-journal-already-answered.md) — done
- [CR145: Let a Finished Pi Release the Turn It Completed](cr145-let-a-finished-pi-release-the-turn-it-completed.md) — done
- [CR146: Stop a Recovered Turn from Being Stored Twice](cr146-stop-a-recovered-turn-from-being-stored-twice.md) — done
- [CR147: Stop a Run-Loop Thread from Dying in Silence](cr147-stop-a-run-loop-thread-from-dying-in-silence.md) — done
- [CR148: Give an Unanswered Turn Back Its Own Identity](../rs027-re-examine-the-older-open-work/cr148-give-an-unanswered-turn-back-its-own-identity.md) — captured · **moved to RS027** by the Navigator, 2026-11-03
- [CR149: Keep the Composer Responsive While a Turn Is Finishing](cr149-keep-the-composer-responsive-while-a-turn-is-finishing.md) — done · intake 2026-10-12, prioridade 1 de 8
- [CR150: Keep a Compaction Result Until the Navigator Is Done With It](cr150-keep-a-compaction-result-until-the-navigator-is-done-with-it.md) — done · campo PASSOU (4/4 provocáveis) · o passo que nenhum teste alcança verificado
- [CR151: Let a Finished Turn Announce Itself](cr151-let-a-finished-turn-announce-itself.md) — done · **campo PASSOU** · 4 fatias: tom, 3 tons + aba Sound & Voice, contrato de tokens, lista de tinta branca · 3 cláusulas cobertas por teste
- [CR152: Let the Navigator Hide Every Conversation but One](cr152-let-the-navigator-hide-every-conversation-but-one.md) — done · campo PASSOU · cap improvocável, coberto por teste
- [CR153: Let the Navigator See Only Desktop Conversations](cr153-let-the-navigator-see-only-desktop-conversations.md) — done · campo PASSOU (6/6) · ajuste de posicionamento achado pelo campo
- [CR154: Persist a Model Choice at the Conversation It Was Made In](cr154-persist-a-model-choice-at-the-conversation-it-was-made-in.md) — done · **campo PASSOU** · 3 fatias + 3 reparos de campo · chave de workspace para domain · 3 grãos com resolução tardia · os dois controles do composer escrevem a conversa, e o seletor completo oferece os dois grãos com a conversa primeiro · metade Rust do allowlist e guards entre linguagens · minha regra de poda revertida · causa afirmada em excesso, corrigida
- [CR156: Simplify the Context Map](cr156-simplify-the-context-map.md) — **done** (2026-11-16) · pulled 2026-11-13, seis iterações no dev, limpeza da máquina de admissão, renomes · publicada na alpha.18 · intake 2026-10-12, prioridade 8 de 8
- [CR157: Stop Moving the Whole Conversation Through Every Settlement](cr157-stop-moving-the-whole-conversation-through-every-settlement.md) — done (outbox half, `1a06c125`) · nasce da medição da main thread na CR149 · moved to RS027 on 2026-11-03 and back on 2026-11-13, kept as its only verdict with current evidence: a large Journey's settlement takes about 9.5 s, the outbox the larger half, and grows with the conversation; measured on 2026-11-13 as the outbox check re-reading the whole Pi session at every step, now read once per settlement; validated in dev 2026-11-13; the projection half is left out
- [CR158: Stop One Agent Settings Write From Dropping Another](cr158-stop-one-agent-settings-write-from-dropping-another.md) — **done** · integrada em `main`, **sem release** · premissa da investigação refutada: as duas entradas da CR154 já fechavam o menu no call site, e a corrida não é alcançável pela UI · reparada por construção, um único dono para toda escrita · sem verificação de campo coletável
- [CR223: Delete a Persona, After Showing What Goes](cr223-delete-a-persona-after-showing-what-goes.md) — **done** · validada 2026-11-09 · confirmação com o que vai e o que fica, nas duas portas · Core 0.44.0 embutido (Core CR207) · publicada na alpha.11
- [CR254: Keep the Quote and Code Copy Actions Their Own Shape](cr254-keep-the-quote-and-code-copy-actions-their-own-shape.md): done; implemented; seen in alpha.12, CR213's bubble rule squeezed a quote's Copy text pill into a circle; validated in dev on macOS; published in v0.4.0-alpha.13
- [CR255: Show a Long Intent Name in the Composer Footer](cr255-show-a-long-intent-name-in-the-composer-footer.md): done; implemented; the 260px cap cut a long intent name and the model behind it; only the name gives way now; validated in dev on macOS; published in v0.4.0-alpha.14
- [CR256: Let One Intent Hold a Model per Provider](cr256-let-one-intent-hold-a-model-per-provider.md): done; implemented; a purpose on two providers took two intents; schema 2.0.0 holds a model per provider and a provider order; validated in dev on macOS; published in v0.4.0-alpha.14
- [CR257: Let an Intent Say When to Use It](cr257-let-an-intent-say-when-to-use-it.md): done; implemented; a short name could not say when to choose it; an optional line under the name, schema 2.1.0 only while some intent carries one; validated; published in v0.4.0-alpha.15
- [CR258: Toggle the Journey Sidebar With a Key](cr258-toggle-the-journey-sidebar-with-a-key.md): done; implemented; the sidebar toggled only with the mouse; Command+B on macOS, Ctrl+B elsewhere, runs the same toggle; validated; published in v0.4.0-alpha.15
- [CR262: Sign In to Claude Again From the App](cr262-sign-in-to-claude-again-from-the-app.md): done (`0420aa2a`), validated in a dev build; Settings said Connected for Claude through Claude Code while it was signed out, and only a terminal could sign it in again; plan: ask Claude Code its status, sign in from the app, name a signed-out turn.
- [CR261: Let the Sentence After a Journey Drop Go Away](cr261-let-the-sentence-after-a-journey-drop-go-away.md): done (`f01dbd33`, `2639f9fa`), validated in dev; the "Moved … into …" sentence after a drag stayed until the next drag, so until the app closed; a confirmed move now leaves after 6 seconds, a refusal after 12, the wait never expires.
- [CR263: Show the Whole Journey Briefing](cr263-show-the-whole-journey-briefing.md): done (`adee5a2a`, `825e0884`), validated in a dev build; the panel showed one flattened line, the Journey's description; it now shows the whole content Mirror delivers to the agent, read through Core CR217's `readJourney` (`mirror-mind@0.44.2`), as markdown, without the title, Status and Stage lines the app shows elsewhere.
- [CR264: Name Nautilus on the Provider's Sign-In Page](cr264-name-nautilus-on-the-providers-sign-in-page.md): done; the OpenAI page names Nautilus for Mirror, seen in a dev build (`897ed4c5`, in alpha.21); the `invalid_grant` after it also happens in Pi alone
- [CR265: Open on macOS 12 Without a Black Window](cr265-open-on-macos-12-without-a-black-window.md): done; build targets safari15, `.at()`/`Object.hasOwn` removed, a gate refuses them (`dcc02d0b`, `4721d609`); the stylesheet's color-mix/@container/:has stay open
- [CR266: Open a Journey Whose Old Turns Disagree About Pi](cr266-open-a-journey-whose-old-turns-disagree-about-pi.md): done; a settled turn citing another turn's Pi entries reads as unknown and the Journey opens; the latest turn still refuses (`549f34b4`)
- [CR267: Stop the Message Parser Looping on a Unicode Line Separator](cr267-stop-the-message-parser-on-a-unicode-line-separator.md): done; `s` flags (`e3c90e56`, validated) and a guard so no pass stands still on a line (`5dd681f5`)
- [CR268: Read Mirror Host Requests on Newline Alone](cr268-read-mirror-host-requests-on-newline-alone.md): done; LF-only host reader (`c837f6c9`, validated); the sign-in helper and the dev host client too (`9a7cfb1d`)
- [CR269: Let a Transparent Journey Icon Follow the Theme](cr269-let-a-transparent-journey-icon-follow-the-theme.md): done; the surface behind a custom image comes from the stylesheet, dark in the dark themes and light in the three light ones (`0d5eaaf5`)
- [CR270: Read the macOS 12 Source Check's Files on Windows](cr270-read-the-macos-12-source-check-files-on-windows.md): done; merged PR #25, test only, the Windows CI runs again (`e3373099`)
- [CR271: Let the Journey Open Without Waiting for the Model Catalog](cr271-let-the-journey-open-without-waiting-for-the-model-catalog.md): done; merged PR #21, validated on macOS, the guard is released while Pi lists models (`611b2e0c`)
- [CR272: Find a File Opened From a Folder's Listing Again](cr272-find-a-file-opened-from-a-folders-listing-again.md): done; merged PR #23, validated on macOS, Back, Forward and Reload read the folders on the way (`1876987d`)
- [CR273: Open a File the Agentic Field Omits From the Chat](cr273-open-a-file-the-agentic-field-omits-from-the-chat.md): done; merged PR #24, validated on macOS, a file in `.tmp` or `dist` opens in the default application (`483a4f16`)
- [CR274: Keep Claude's Prompt Cache From One Turn to the Next](cr274-keep-claudes-prompt-cache-from-one-turn-to-the-next.md): done; merged PR #22, validated on macOS, the settled Claude Code session crosses Pi processes; ships only with CR275 (`4a5c60b2`)
- [CR275: Reinstall a Connected Provider When Its Pin Changes](cr275-reinstall-a-connected-provider-when-its-pin-changes.md): done; validated on macOS in a dev build; an update that changes the provider's pin keeps Claude connected, and never falls back silently to the person's own bridge
- [CR276: Follow Several Journeys at Work From the Sidebar](cr276-follow-several-journeys-at-work-from-the-sidebar.md): done; merged PR #26, an optional Activity view and an optional Compact layout, validated in a dev build (`f701682c`)
- [CR277: Keep the Conversation Inside the Window in the Compact Layout](cr277-keep-the-conversation-inside-the-window-in-the-compact-layout.md): done; in the Compact layout a streamed answer scrolled the whole app sideways, past a conversation column the one-line header had widened; validated on macOS (`93cb7768`)
- [CR278: Start the macOS Voice Component on macOS 12](cr278-start-the-macos-voice-component-on-macos-12.md): done; the published whisper-cli imported an Accelerate symbol macOS 12 lacks; the build without Accelerate is published and transcribes on the macOS 12 Mac
- [CR279: Say Why a Local Transcription Failed](cr279-say-why-a-local-transcription-failed.md): done; a program the system refuses to load now ends a recording with its own sentence and a Remove offer, apart from a recording that failed
- [CR280: Notice a Voice Component That Cannot Start](cr280-notice-a-voice-component-that-cannot-start.md): done; status runs the program with -h when the component looks ready, and a program that cannot start is reported as damaged
- [CR281: Keep Surfaces Opaque Where color-mix Is Unknown](cr281-keep-surfaces-opaque-where-color-mix-is-unknown.md): done; WebKit 15 drops every declaration with color-mix(), so the update panel and 93 other surfaces had no background; a build step writes a plain one before each
- [CR282: Sign Out of Claude from Model Providers](cr282-sign-out-of-claude-from-model-providers.md): done; a Sign out button with a confirmation on the Claude line, through Claude Code's own `auth logout`, believing only `auth status` afterwards
- [CR283: Start the Dev App on Windows Without Watching the Native Build](cr283-start-the-dev-app-on-windows-without-watching-the-native-build.md): done; merged PR #27, the dev server ignores `src-tauri` so `tauri:dev` starts on Windows (`e5b95262`)
- [CR284: Lead an Activity Row to the Conversation at Work and to Its Answer](cr284-lead-an-activity-row-to-the-conversation-at-work-and-to-its-answer.md): done; merged PR #28, an Activity row names the conversation at work and leads to it, and a Need you row leads to the conversation holding the answer (`3dfa4723`)
- [CR285: Say What the Next Message Will Cost, Before a Pause](cr285-say-what-the-next-message-will-cost-before-a-pause.md): done; merged PR #31, an advanced option, off by default, that says above the composer what the model's prompt cache will do with the next message and what it did with the last, completed for the light themes (`90a6c216`)
- [CR286: Show What Mirror Kept from a Journey](cr286-show-what-mirror-kept-from-a-journey.md): done; merged PR #30, a read-only panel from the Journey's ⋯ menu lists its memories by kind and leads to their conversations, completed for the light themes and the command census (`d08ac21b`)
- [CR287: Publish the Windows Installer and Its Updates](cr287-publish-the-windows-installer-and-its-updates.md): done; merged PR #29, a Windows route after the macOS one: CI builds the installer on the tag, the publisher signs and publishes it with its manifests, and `get.ps1` installs it in one line; published for alpha.26 on 2026-11-26 (`b1e30dca`), published for alpha.27 too; the update from alpha.26 to alpha.27 was seen working in a Windows 11 virtual machine and kept the Journey, the conversation and the provider.
- [CR288: Give Every Turn Its Own Context Re-Read Budget](cr288-give-every-turn-its-own-context-re-read-budget.md): done; the context re-reads after a turn shared one budget per conversation, so three turns spent it and a lagging reading stayed approximate, hiding the CR285 notice; each turn now gets its own.
- [CR289: Keep the Activity List Where the Person Clicked](cr289-keep-the-activity-list-where-the-person-clicked.md): done; opening a finished Journey's answer moved its row from Need you to Idle at once, away from the click; the list now keeps its order for four seconds after a choice.
- [CR290: Show the Activity View When a Turn Is Sent](cr290-show-the-activity-view-when-a-turn-is-sent.md): done; a live turn sent from the composer switches the sidebar to Activity, without saving the choice and without opening a collapsed sidebar.
- [CR291: Move the Prompt Cache Option to an Advanced Settings Tab](cr291-move-the-prompt-cache-option-to-an-advanced-settings-tab.md): done; Settings has an Advanced tab, between Updates and Diagnostics, that holds the CR285 option, which left You.
- [CR292: Move the Invocation Mode to the Advanced Tab](cr292-move-the-invocation-mode-to-the-advanced-tab.md): done; the invocation mode, which turned out to be a route (another prompt, no RPC mode) and not a label, left Models for Advanced and is saved as it changes (`6523e450`).
- [CR293: Keep the Narrow Form Where the Engine Has No Container Queries](cr293-keep-the-narrow-form-where-the-engine-has-no-container-queries.md): done; the two container queries are repeated under `@supports not`, so WebKit 15 uses the narrow form at every width, and a stylesheet gate refuses a container rule without that copy (`d944009b`).
- [CR294: Say With a Class What :has() Said](cr294-say-with-a-class-what-has-said.md): done; the Journey menu and the compaction notice carry a class instead of a `:has()` selector, which WebKit before 15.4 does not read (`d944009b`).
- [CR295: Say Before an Update Closes the App That It Will Come Back by Itself](cr295-say-before-an-update-closes-the-app-that-it-will-come-back-by-itself.md): done (`76904479`); one sentence in the chip and in Settings › Updates while an update installs; released in alpha.28; validated by the Navigator on 2026-11-28.
- [CR296: Read the Label of a Settings Checkbox in the Light Themes](cr296-read-the-label-of-a-settings-checkbox-in-the-light-themes.md): done; merged PR #32 (`afce936d`), `.provider-check` takes the theme's ink so the label of a Settings checkbox reads in Daylight, Mist and Parchment (1.4:1 before); released in alpha.28; validated by the Navigator on 2026-11-28.
- [CR297: Open a Link Inside Bold or Italic Text](cr297-open-a-link-inside-bold-or-italic-text.md): done; merged PR #33 (`f9ff7323`), bold and italic read links, code and paths inside them, in messages and in the document preview; released in alpha.28; validated by the Navigator on 2026-11-28.
- [CR298: Stop the App's Own Node Processes Before an Update Installs](cr298-stop-the-apps-own-node-processes-before-an-update-installs.md): done; option B chosen by the Navigator on 2026-11-30: the Windows installer ends the install folder's own Node processes before it writes, from PR #38 (merged `985de12c`, in alpha.31); the first update that shows it is from alpha.31 to the next, on the Windows virtual machine.
- [CR299: Run the Shipped x64 Runtime Under Rosetta on an Apple Silicon Runner](cr299-run-the-shipped-x64-runtime-under-rosetta-on-an-apple-silicon-runner.md): done (`2c9f6bea`); the x64 runtime the app ships starts and serves under Rosetta on an arm64 runner, with both falsifiers red where they must; validated by the Navigator on 2026-11-28; whether it answers the tester's report waits for that report.
- [CR301: Reach Any Conversation of a Journey from the Activity View](cr301-reach-any-conversation-of-a-journey-from-the-activity-view.md): done (`37aa93fd`); under a Journey's row in the Activity view, the conversations in motion and those a turn was sent in during the last 24 hours, each leading to itself; the row leads to the Journey's own; validated by the Navigator in a dev build.
- [CR302: Let Every Journey Have a Custom Image](cr302-let-every-journey-have-a-custom-image.md): done (`4fe6323c`); a custom image is no longer refused after 32 Journeys, nor the appearance map after 256 entries, in the import, the renderer, the preferences parser and the architecture note; validated by the Navigator.
- [CR303: Show the Activity View When a Manual Compaction Starts](cr303-show-the-activity-view-when-a-manual-compaction-starts.md): done (`12ce59e8`); starting a manual compaction switches the sidebar to Activity, unsaved and with a collapsed sidebar left collapsed, as sending a turn does (CR290); validated by the Navigator.
- [CR304: Attach an Image Pasted into the Composer](cr304-attach-an-image-pasted-into-the-composer.md): done; merged PR #34 (`4fdcd7c0`), a pasted image with no file is kept under `pasted/` in the Journey's folder, out of Git, and attached; attachment errors read in the light themes; validated by the Navigator.
- [CR305: Attach a File Copied in Explorer by Its Own Path](cr305-attach-a-file-copied-in-explorer-by-its-own-path.md): done; merged PR #35 (`724c2a88`), on Windows a file copied in Explorer and pasted is attached where it is; macOS falls back to CR304; validated by the Navigator.
- [CR306: Drop the Context Reading a Compaction Overtook](cr306-drop-the-context-reading-a-compaction-overtook.md): done; merged PR #36 (`e0e01c75`), back in a conversation compacted while another Journey was open, the footer shows `?` instead of the size before the cut; validated by the Navigator.
- [CR307: Open a Journey Whose Pi Session Outgrew the Inspection Bound](cr307-open-a-journey-whose-pi-session-outgrew-the-inspection-bound.md): in_progress; a Journey whose Pi session passed 256 MiB opens again, because the session is read in two passes and only the current segment is held in full (Nautilus App, 269 MB, opens on 1.2 MB); published in alpha.30, waiting for the Navigator's validation in production.
- [CR308: Compact One Conversation While Others Work](cr308-compact-one-conversation-while-others-work.md): done (`15735d2a`, alpha.30); a manual compaction occupies its own conversation, not its Journey and not the app, so a sibling answers and sends while it runs and other Journeys compact at once; RS024's Journey-wide exclusion narrowed with its file-safety argument; validated by the Navigator in a dev build, with Pi's "session too small" refusal as the only compaction seen (the rest rests on automated tests).
- [CR309: Refresh the Chapter Index of a Session Past the Byte Bound](cr309-refresh-the-chapter-index-of-a-session-past-the-byte-bound.md): done; compacting the Nautilus App conversation shows "Pi Segment source exceeds its byte bound" because the chapter index is rebuilt from the whole 272.8 MB session, which has a 256 MiB bound; the compaction itself worked; built on a branch cut from the tag v0.4.0-alpha.30 (`a512f45b`), in the alpha.31 build.
- [CR310: Open a Chat Link Written from the Journey Folder with "./"](cr310-open-a-chat-link-written-from-the-journey-folder-with-dot-slash.md): done; merged PR #39 (`3b2be78e`, Rodrigo), a link written from the Journey folder with `./` opens as the same path without it does, one line in the click's routing; in the alpha.31 build, waiting for the Navigator's validation.
- [CR311: Show the Notice of a Manual Compaction in the Journey's Own Conversation](cr311-show-the-notice-of-a-manual-compaction-in-the-journeys-own-conversation.md): done; a regression of CR308 in alpha.30 and alpha.31: for a Journey whose conversations were never expanded, the screen asked about a conversation with no thread and showed no notice, no composer hold and no refusal of a compaction that ran; the screen now asks about the loaded conversation; published in alpha.32, awaiting validation.
- [CR312: Take the Code Fence Out With the Ariad Block It Held](cr312-take-the-code-fence-out-with-the-ariad-block-it-held.md): done; the agent returns its Ariad blocks inside a code fence and the strip left an empty code box behind; the fence now goes with the block; published in alpha.32, awaiting validation.
- [CR313: Admit One Enter per Send Until Its Run Is Reserved](cr313-admit-one-enter-per-send-until-its-run-is-reserved.md): done; a second Enter between the send's checks and its run reservation started the message twice; a gate admits one send until the run is reserved; published in alpha.32, awaiting validation.
- [CR314: Take Ariad Blocks Out of the Live Comments of a Run](cr314-take-ariad-blocks-out-of-the-live-comments-of-a-run.md): in_progress; the turn that has just ended showed its Ariad blocks raw in a code box until the next turn was sent, because the live comments came from the stream without the strip the settled message gets; fixed on a branch, merged into `main` on 2026-12-01 (`46c2d0fc`), not released
- [CR315: Take a Mode Banner Out With the Code Fence It Came In](cr315-take-a-mode-banner-out-with-the-code-fence-it-came-in.md): in_progress; after Explorer Mode was activated the answer's banner came in a code fence, its closing line was removed with the banner, and the rest of the message was drawn as one code box; fixed on a branch, merged into `main` on 2026-12-01 (`46c2d0fc`), not released
- [CR316: Declare the MIT License](cr316-declare-the-mit-license.md): done; there was no LICENSE, the Rust manifest said UNLICENSED and the Node one had no license field while the Core and the installer are MIT; declared in `7bdb3662`, with the README's Windows section naming SignPath Foundation as the signing route (`9a77a9f0`) and `docs/privacy.md` answering what leaves the machine (`5218de69`); the Navigator submitted the Foundation application on 2026-12-01
- [CR318: Install a Windows Update Silently, and Say When Its Node Was Left Behind](cr318-install-a-windows-update-silently-and-say-when-its-node-was-left-behind.md): in_progress; the Windows updater ran the installer with its progress window, and in the silent mode an installer that cannot write node.exe skips it and exits 0 without a word, after which the app refused its runtime and offered to create a new Mirror home; contributed as PR #41 and reviewed into `5364f188`; the falsifier has not been run
- [CR319: Say What the App Kept of a Thought It Cut](cr319-say-what-the-app-kept-of-a-thought-it-cut.md): done; the Navigator validated it in the dev app on 2026-12-04; the note under a cut thought says what the app kept, and the header counts characters
- [CR320: Remember Where the Person Was in Each Journey](cr320-remember-where-the-person-was-in-each-journey.md): done; the Navigator validated it in the dev app on 2026-12-04; the tree, the file, the preview and the tab are kept per Journey and across a restart
- [CR321: Open and Attach From the Field Tree, and Open a File's Folder](cr321-open-and-attach-from-the-field-tree-and-open-a-files-folder.md): done; the Navigator validated it in the dev app on 2026-12-04; the tree's menu opens a file or takes it to the Composer, and a shown file has a button for its folder
- [CR322: Show Images and Any Text File in the Field Viewer](cr322-show-images-and-any-text-file-in-the-field-viewer.md): done; the Navigator validated it in the dev app on 2026-12-04; images are drawn and any file that is text is shown as plain text
- [CR323: Copy the Full Path From the Field Tree Menu](cr323-copy-the-full-path-from-the-field-tree-menu.md): done; the Navigator validated it in the dev app on 2026-12-04; the tree's menu can copy an item's full path
- [CR324: Give the Anthropic Install Test Room to Run a Fresh Binary](cr324-give-the-anthropic-install-test-room-to-run-a-fresh-binary.md): done; closed on the Navigator's word on 2026-12-04; three cases of the installer's test get a 30 s limit
- [CR327: Open a File by Double-Clicking It in the Tree](cr327-open-a-file-by-double-clicking-it-in-the-tree.md): done; merged into `main` as `89557f97`; validated by the Navigator in the dev app
- [CR317: Warn of the Smart App Control Block Before Downloading](cr317-warn-of-the-smart-app-control-block-before-downloading.md): in_progress; on a new Windows 11 machine with Smart App Control on the one-line install ended in a red error at Start-Process, because the protection blocks an unsigned program however it arrived; the script now says what blocks before downloading anything, contributed as PR #44 and reviewed into `0bc8593b`; measured on a Windows 11 VM in Avaliação, the enforced state has not been met on a machine of ours
- [CR341: Keep the End and the Motion of a Turn on the Conversation's Line in Activity](cr341-keep-the-end-and-the-motion-of-a-turn-on-the-conversations-line-in-activity.md): done; merged into `main` as `795cffcf`; validated by the Navigator in the dev app
- [CR342: Make the Conversation's Title the Headline of the Active Journey](cr342-make-the-conversation-title-the-headline-of-the-active-journey.md): done; merged into `main` as `795cffcf`; validated by the Navigator in the dev app
- [CR343: Write the Canvas Prompts in the Journey's Language](cr343-write-the-canvas-prompts-in-the-journeys-language.md): done; merged into `main` as `defe42fa`; validated by the Navigator in the dev app
- [CR344: Make a Bare Path with a Space in It a Link](cr344-make-a-bare-path-with-a-space-in-it-a-link.md): done 2026-12-18; merged as `19668857` (the longer readings over the next words of the line are offered, the disk decides, the longest confirmed becomes the link); not yet released
- [CR346: Write the Starting Messages in the Journey's Language](cr346-write-the-starting-messages-in-the-journeys-language.md): done; merged into `main` as `defe42fa`; validated by the Navigator in the dev app
- [CR358: Rethink the Expand Preview and Show Workspace Tree Buttons](cr358-rethink-the-expand-preview-and-show-workspace-tree-buttons.md): done; merged into `main` as `89557f97`; validated by the Navigator in the dev app
- [CR361: Show Why a Tool Failed in the Chat](../rs035-chat-experience-improvements/cr361-show-why-a-tool-failed-in-the-chat.md): captured; read against the code, the treatment is the Navigator's choice
- [CR362: Context Menus in the Activity View](cr362-context-menus-in-the-activity-view.md): done 2026-12-09; merged as `b99d1820`
- [CR363: Delete a Conversation](cr363-delete-a-conversation.md): done 2026-12-19; released in alpha.40, validated in production
- [CR364: Adopt a Mirror Home That Lives in WSL](../rs034-mirror-home-fixes-and-improvements/cr364-adopt-a-mirror-home-that-lives-in-wsl.md): done 2026-12-19; moved to RS034
- [CR365: Let Activity Replace Recent, and Open a Journey's Conversations There](cr365-let-activity-replace-recent-and-open-a-journeys-conversations.md): done 2026-12-10; merged as `84bb72ee`
- [CR366: Pin Journeys to the Top of Activity](cr366-pin-journeys-to-the-top-of-activity.md): done 2026-12-10; merged as `84bb72ee`
- [CR367: Name the Tree "Journeys", Search the Sidebar, and Give Personas Their Own Tab](cr367-name-the-tree-journeys-and-give-personas-their-own-tab.md): done 2026-12-10; merged as `84bb72ee`
- [CR368: Show the Journeys as a List or a Tree](cr368-show-the-journeys-as-a-list-or-a-tree.md): done 2026-12-10; merged as `cc6aee43`
- [CR369: Add Another Mirror from Inside the App](../rs034-mirror-home-fixes-and-improvements/cr369-add-another-mirror-from-inside-the-app.md): captured 2026-12-15; "Create your Mirror" exists only as the door of a first run, and Settings only opens a home that exists; an "Add a Mirror…" in Settings would show the same screen again, with a Cancel, over a binding that is already valid
- [CR370: Remember the Mirrors Opened and Switch Between Them](../rs034-mirror-home-fixes-and-improvements/cr370-remember-the-mirrors-opened-and-switch-between-them.md): captured 2026-12-15; follows CR369; the app remembers one home, so going back means picking the folder again; a list of the Mirrors opened with Switch, per channel, never storing a WSL path
- [CR373: Remove the Invocation Mode Option](cr373-remove-the-invocation-mode-option.md): done 2026-12-16; merged as `3befe128`
- [CR374: Give the Conversation One Centred Reading Column](cr374-give-the-conversation-one-centred-reading-column.md): done 2026-12-16; merged as `3130f8ad` (one centred column in both layouts, and a choice of Reading, Wide or Full in Settings › Appearance; slice 2, wide tables and code, left out)
- [CR375: Set Up Any Journey, and Set It Up Again](cr375-set-up-any-journey-and-set-it-up-again.md): done 2026-12-16; merged as `ac5e9195` (an opening surface that moves and says its step, one setup message written to be sent more than once, Start and set up for every Journey, Set up again; delivers CV-017.DS-006.US-1 and TS-1)
- [CR372: Return to the Point Where a Journey's Conversation Was Left](../rs035-chat-experience-improvements/cr372-return-to-the-point-where-a-journeys-conversation-was-left.md): captured 2026-12-16; going back to a Journey sends the conversation to its end, and nothing remembers where the person was reading (the arrival to the end was made certain by PR #47); a rule of three cases proposed, the choice is the Navigator's
- [CR376: Keep the Conversation Drawn and Its End in View Through a Turn](cr376-keep-the-conversation-drawn-and-its-end-in-view-through-a-turn.md): done 2026-12-18; merged as `f132296b` (one writer moves the view to the end on the next frame, never from inside an observer; the app's own scroll no longer switches the following off); not yet released
- [CR377: Name the Usage Window Current Session, and Say What Git Is For on Windows](cr377-name-the-usage-window-current-session-and-say-what-git-is-for-on-windows.md): done 2026-12-18; merged as `19668857` (the five-hour window reads Current Session; the Windows manual build says Git is for fetching and building); not yet released
- [CR371: Give the Agent PowerShell on Windows](cr371-give-the-agent-powershell-on-windows.md): done 2026-12-17, shipped in alpha.42 (on Windows every mediated turn passes `--tools -bash,+powershell`), validated by the reporting user on a Conversation created before the change, merged as `8c51b0a8`; captured 2026-12-16; the agent's `bash` exists only where Git for Windows is installed, and falls to the WSL launcher or to nothing elsewhere (issue #43, and a user's report); every Windows mediated turn would pass `--tools -bash,+powershell`
- [CR360: Carry Pi's MCP Servers into a Turn](cr360-carry-pis-mcp-servers-into-a-turn.md): promoted to CV-020 (global, mediated turns only, measure first)
- [CR359: Leave No Empty Code Box Where an Ariad Block Was](cr359-leave-no-empty-code-box-where-an-ariad-block-was.md): done; merged into `main` as `65309adc`; validated by the Navigator in the dev app
- [CR260: Bring the Agentic Field Closer to a File Manager](cr260-bring-the-agentic-field-closer-to-a-file-manager.md) — **done** (2026-11-16) · cinco iterações no dev: superfície única compacta, toolbar com voltar/avançar/reload/Journey Briefing e ações, divisor arrastável que recolhe a árvore e é lembrado por pessoa, rodapé com o caminho que abre o que nomeia, menu contextual na raiz · publicada na alpha.18
- [CR259: Let Messages Wait for a Compaction](cr259-let-messages-wait-for-a-compaction.md): done; implemented; a manual compaction refused Enter for minutes; messages written meanwhile queue above the Composer and reach the agent as one turn when it ends, held with a reason when the compaction fails or the app restarts; validated, published in alpha.16
- [CR253: Route a Turn of Files Alone](cr253-route-a-turn-of-files-alone.md): done; implemented; a turn of files alone ran with no Mirror context because the Core refuses an empty prompt; the doorman now reads the file names; validated in dev on macOS; published in v0.4.0-alpha.13
- [CR252: Show the Files of a Message Without Text](cr252-show-the-files-of-a-message-without-text.md): done; implemented; a message of files alone now shows its bubble and files, live and after a reload; validated in dev on macOS; published in v0.4.0-alpha.13
- [CR251: Pin the Windows CI Actions and Narrow Its Token](cr251-pin-the-windows-ci-actions-and-narrow-its-token.md): done; implemented 2026-11-12; `windows.yml` gets a read-only token and actions pinned by commit, as `macos.yml`; published in v0.4.0-alpha.13
- [CR250: Send a Message With Only Attachments](cr250-send-a-message-with-only-attachments.md): done; merged PR #17; validated in dev on macOS, the empty bubble found there is CR252; published in v0.4.0-alpha.13
- [CR249: Give the Windows Development App Its Own Executable](cr249-give-the-windows-development-app-its-own-executable.md): done; merged PR #16; shown on a clean Windows VM; published in v0.4.0-alpha.13
- [CR248: Install, Launch and Uninstall in the Windows CI](cr248-install-launch-and-uninstall-in-the-windows-ci.md): done; merged PR #15; validated by the Windows CI; published in v0.4.0-alpha.13
- [CR247: Bundle Only NSIS on Windows](cr247-bundle-only-nsis-on-windows.md): done; merged PR #14; shown by the Windows CI; published in v0.4.0-alpha.13
- [CR246: Use a Platform-Neutral Project Path Hint](cr246-use-a-platform-neutral-project-path-hint.md): done; merged PR #19; validated in dev on macOS; published in v0.4.0-alpha.13
- [CR245: Accept Pi-Managed Model Aliases](cr245-accept-pi-managed-model-aliases.md): done; merged PR #18; closed by the Navigator 2026-11-13, the alias itself never exercised (Pi listed no `~` model); published in v0.4.0-alpha.13
- [CR244: Run the Windows Voice Component With Relative Paths](cr244-run-the-windows-voice-component-with-relative-paths.md): done; merged PR #20; shown on clean Windows VMs, including an accented profile; validated in dev on macOS; published in v0.4.0-alpha.13
- [CR243: Run the Suites on macOS in CI](cr243-run-the-suites-on-macos-in-ci.md): done; validated in CI 2026-11-12; a macOS workflow matching the Windows one (CR238), adding the real_host tests; runs on arm64 because the free Intel runner is gone, so the x64 binary is not exercised; published in v0.4.0-alpha.13
- [CR242: Name the Microphone That Is Recording](cr242-name-the-microphone-that-is-recording.md): done; validated in dev on macOS; published in v0.4.0-alpha.12 (2026-11-11)
- [CR241: List the Microphones Before the First Recording](cr241-list-the-microphones-before-the-first-recording.md): done; validated in dev on macOS; published in v0.4.0-alpha.12 (2026-11-11)
- [CR240: Build and Publish the Windows Voice Component](cr240-build-and-publish-the-windows-voice-component.md): done; published 2026-11-11 through our own Windows CI; installed on two clean Windows VMs 2026-11-12, transcription under an accented profile needs CR244 · published in v0.4.0-alpha.12 (2026-11-11)
- [CR239: Keep the Message Field in View With Many Files](cr239-keep-the-message-field-in-view-with-many-files.md): done; merged PR #13, validated in dev on macOS; published in v0.4.0-alpha.12 (2026-11-11)
- [CR238: Run the Suites and the Installer on Windows in CI](cr238-run-the-suites-and-the-installer-on-windows-in-ci.md): done; merged PR #2, validated by its first green run on main; published in v0.4.0-alpha.12 (2026-11-11)
- [CR237: List the App's Own Claude Code Models](cr237-list-the-apps-own-claude-code-models.md): done; merged PR #3, validated in dev on macOS; published in v0.4.0-alpha.12 (2026-11-11)
- [CR236: Run Nautilus on Windows](cr236-run-nautilus-on-windows.md): done; merged PR #1, validated in dev on macOS; published in v0.4.0-alpha.12 (2026-11-11)
- [CR235: Show a Medal Only After a Choice](cr235-show-a-medal-only-after-a-choice.md): done; validated on macOS 2026-11-11 by the Navigator; published in v0.4.0-alpha.12 (2026-11-11)
- [CR234: Choose a Bundled Persona Medal](cr234-choose-a-bundled-persona-medal.md): done; merged PR #4, validated by the Navigator 2026-11-13; published in v0.4.0-alpha.12 (2026-11-11)
- [CR233: Close the App on Windows](cr233-close-the-app-on-windows.md): done; merged PR #7, validated by the Navigator 2026-11-13; published in v0.4.0-alpha.12 (2026-11-11)
- [CR232: Keep a Windows Path's Drive Letter in a Link](cr232-keep-a-windows-paths-drive-letter-in-a-link.md): done; merged 2026-11-11 · contribuição do Rodrigo (PR #9) · validada no macOS · published in v0.4.0-alpha.12 (2026-11-11)
- [CR231: Open an Inline Code Span That Names a File, Whole](cr231-open-a-code-span-that-names-a-file.md): done; merged 2026-11-11 · contribuição do Rodrigo (PR #12) · validada no macOS · published in v0.4.0-alpha.12 (2026-11-11)
- [CR230: Read a Markdown Link as Its Label, and Open What It Points To](cr230-read-a-markdown-link-as-its-label.md): done; merged 2026-11-11 · contribuição do Rodrigo (PR #11) · validada no macOS · published in v0.4.0-alpha.12 (2026-11-11)
- [CR229: Name Recent's Pinned Group by the Use It Lacks](cr229-name-recents-pinned-group-by-the-use-it-lacks.md) — **done** · validada 2026-11-11 · o divisor do grupo diz "Pinned but not used recently" · published in v0.4.0-alpha.12 (2026-11-11)
- [CR228: Let the Navigator Order Pinned, and Mark Recent's Groups](cr228-let-the-navigator-order-pinned-and-mark-recents-groups.md) — **done** · validada 2026-11-11 · contribuição do Rodrigo (PR #8) · published in v0.4.0-alpha.12 (2026-11-11)
- [CR227: Do Not Hold a Returning Launch on Provider Discovery](cr227-do-not-hold-a-returning-launch-on-provider-discovery.md) — **done** · validada 2026-11-11 · contribuição do Rodrigo (PR #5) · published in v0.4.0-alpha.12 (2026-11-11)
- [CR226: Open a File Link in a Journey That Has No Folder](cr226-open-a-file-link-in-a-journey-that-has-no-folder.md) — **done** · validada 2026-11-11 · contribuição do Rodrigo (PR #10) · published in v0.4.0-alpha.12 (2026-11-11)
- [CR225: Show the Selected Journey's Own Working Folder](cr225-show-the-selected-journeys-own-working-folder.md) — **done** · validada 2026-11-11 · contribuição do Rodrigo (PR #6) · published in v0.4.0-alpha.12 (2026-11-11)
- [CR224: Say a Persona's Image Was Saved, Where It Was Chosen](cr224-say-a-persona-image-was-saved-where-it-was-chosen.md) — **done** · validada 2026-11-09 · "Image saved." sob os botões da imagem; a nota diz a regra antes do gesto · sem mudança no Core · publicada na alpha.11
- [CR222: Create a Persona](cr222-create-a-persona.md) — **done** · validada 2026-11-09 · o ＋ da seção abre a tela vazia · Core 0.44.0 embutido (Core CR207) · publicada na alpha.11
- [CR221: List the Personas in the Sidebar](cr221-list-the-personas-in-the-sidebar.md) — **done** · validada 2026-11-08 · publicada na alpha.10 · seção recolhida sob as Journeys, abre a tela da CR217; lugar definitivo do CV-015 · maquete [cr221-mockup.html](cr221-mockup.html) aprovada · sem mudança no Core
- [CR220: Move Settings Beside the Version, and New Journey Into the Tree](cr220-move-settings-beside-the-version-and-new-journey-into-the-tree.md) — **done** · validada 2026-11-08 · publicada na alpha.10 · ⚙ no topo, ＋ New Journey nas ferramentas da Tree, rodapé removido · sem mudança no Core
- [CR219: Embed the Core That Delivers an Edited Persona Again](cr219-embed-the-core-that-delivers-an-edited-persona-again.md) — **done** · validada 2026-11-08 · pin no Core 0.43.0 (CR206 do Core) · publicada na alpha.9
- [CR218: Give a Persona Its Own Image](cr218-give-a-persona-its-own-image.md) — **done** · validada 2026-11-08 · imagem por home, escolhida na tela da persona, usada no diálogo · publicada na alpha.8
- [CR217: Open a Persona From Its Name, and Edit It](cr217-open-a-persona-from-its-name-and-edit-it.md) — **done** · validada 2026-11-08 · Core 0.42.0 embutido · publicada na alpha.8
- [CR216: Embed the Core That Routes Personas, and Show Their Names](cr216-embed-the-core-that-routes-personas-and-show-their-names.md) — **done** · validada 2026-11-08 · `main` (`885ab085`), sem release · Core 0.41.0 embutido; o balão mostra o nome da persona
- [CR215: Read a Table Whose First Header Cell Is Empty](cr215-read-a-table-whose-first-header-cell-is-empty.md) — **done** · validada 2026-11-08 · publicada na alpha.7 · tabela com a primeira célula do cabeçalho vazia vira parágrafo
- [CR214: Let a Correction Speak as the Navigator](cr214-let-a-correction-speak-as-the-navigator.md) — **done** · validada 2026-11-07 · correção na bolha do Navegador, antes da fala
- [CR213: Let the Persona Speak Beside Its Words](cr213-let-the-persona-speak-beside-its-words.md) — **done** · validada 2026-11-07 · persona ao lado dos comentários, numa bolha
- [CR212: Fold a Finished Turn's Actions Into One Line](cr212-fold-a-finished-turns-actions-into-one-line.md) — **done** · validada 2026-11-07 · ações recolhem numa linha sob a fala
- [CR211: Hide a Persona Signature Between Two Comments](cr211-hide-a-persona-signature-between-two-comments.md) — **done** · validada 2026-11-07 · "◇ persona" no meio da resposta · construída, aguarda checagem
- [CR210: Count a New Conversation's First Turns](cr210-count-a-new-conversations-first-turns.md) — **done** · validada 2026-11-07 · conversa nova ficava em "Not started" · construída, aguarda checagem
- [CR207: Create a Conversation in the Journey Whose New Was Pressed](cr207-create-a-conversation-in-the-journey-whose-new-was-pressed.md) — **done** · validada 2026-11-06 · New num grupo criava na Journey selecionada
- [CR206: Work Only With Conversations Nautilus Created](cr206-work-only-with-conversations-nautilus-created.md) — **done** · validada 2026-11-06 · decisão do Navigator · Mirror history inibida por um interruptor, código mantido; supera o filtro da CR153
- [CR162: Stop a Table Cell From Painting Over Its Neighbour](cr162-stop-a-table-cell-from-painting-over-its-neighbour.md) — **done** · alpha.54 · célula com `max-width` e `nowrap` pintava por cima da coluna vizinha, nos dois renderers · canvas também estava preso a uma medida de leitura de prosa · verificado visualmente em produção 2026-10-18
- [CR132: Let the Navigator End a Finishing That Will Not End](cr132-let-the-navigator-end-a-finishing-that-will-not-end.md) — done
- [CR120: Stop a Closing Chapter From Erasing Its Own File](cr120-stop-a-closing-chapter-from-erasing-its-own-file.md) — done
- [CR119: Give Finishing Back to the Navigator](cr119-give-finishing-back-to-the-navigator.md) — done
- [CR117: Make a Correction Legible While It Is Live](cr117-make-a-correction-legible-while-it-is-live.md) — done
- [CR116: Release a Journey Stranded in Finishing](cr116-release-a-journey-stranded-in-finishing.md) — done
- [CR115: Stop the Idle Post-Terminal Recovery Loop](cr115-stop-the-idle-post-terminal-recovery-loop.md) — done
- [CR096: Verify the Published Download Alias](cr096-verify-the-published-download-alias.md) — done
- [CR095: Record Each Journey Binding Repair as Durable Evidence](cr095-record-each-journey-binding-repair-as-durable-evidence.md) — done
- [CR093: Defend the Mirror Conversation Journey Binding](cr093-defend-the-mirror-conversation-journey-binding.md) — done
- [CR077: Reconstruct Reasoning from Pi Session Evidence](cr077-reconstruct-reasoning-from-pi-session-evidence.md) — done
- [CR076: Surface the Thinking Process of Every Model](cr076-surface-the-thinking-process-of-every-model.md) — done
- [CR075: Serve the Latest Release to Every Installed Version](cr075-serve-the-latest-release-to-every-installed-version.md) — done
- [CR074: One-Command Deterministic Release Deployment](cr074-one-command-deterministic-release-deployment.md) — done
- [CR073: Surface Stalled Provider Streams](cr073-surface-stalled-provider-streams.md) — dismissed
- [CR072: Load Navigator-Approved Provider Extensions Explicitly](cr072-load-navigator-approved-provider-extensions-explicitly.md) — done
- [CR071: Stop Offering Models the Desktop Invocation Cannot Run](cr071-stop-offering-models-the-desktop-invocation-cannot-run.md) — done
- [CR070: Restore Visibility of Pre-Agent Send Rejection](cr070-restore-visibility-of-pre-agent-send-rejection.md) — done
- [CR069: Stop Presenting Non-Fatal Provider Warnings as Unsent Messages](cr069-stop-presenting-non-fatal-provider-warnings-as-unsent-messages.md) — done
- [CR063: Align Synchronization Recovery Notice with the Presented Conversation](cr063-align-sync-recovery-notice-with-presented-conversation.md) — promoted
- [CR062: Make Post-Terminal Finalization Self-Healing and Actionable](cr062-make-post-terminal-finalization-self-healing-and-actionable.md) — done
- [CR061: Reconcile Mirror Append Timestamp Idempotency](cr061-reconcile-mirror-append-timestamp-idempotency.md) — done
- [CR056: Release Composer After Completed Terminal-Durable Lease](cr056-release-composer-after-completed-terminal-durable-lease.md) — promoted
- [CR055: Release Composer After Terminal Provider Error](cr055-release-composer-after-terminal-provider-error.md) — done
- [CR054: Surface Provider Terminal Errors in the GUI](cr054-surface-provider-terminal-errors-in-the-gui.md) — done
- [CR053: Clarify Effective Model in Agent Arguments Settings](cr053-clarify-effective-model-in-agent-arguments-settings.md) — done
- [CR052: Ship Generation-Ready Notice Contrast in Light Themes](cr052-ship-generation-ready-notice-contrast-in-light-themes.md) — done
- [CR039: Make Mirror Synchronization Recovery Actionable](cr039-make-mirror-synchronization-recovery-actionable.md) — promoted
- [CR038: Coalesce Composer Draft Persistence](cr038-coalesce-composer-draft-persistence.md) — done
- [CR037: Confirm App Closure While Agents Are Working](cr037-confirm-app-closure-while-agents-are-working.md) — done
- [CR036: Restore Generation Ready Notice Contrast in Light Themes](cr036-restore-generation-ready-notice-contrast-in-light-themes.md) — done
- [CR030: Restore Journey Expansion Arrow Contrast in Light Themes](cr030-restore-journey-expansion-arrow-contrast-in-light-themes.md) — done
- [CR031: Recover from Unrestorable Previous Response](cr031-recover-from-unrestorable-previous-response.md) — promoted
- [CR029: Restore responsiveness for long conversations](cr029-restore-responsiveness-for-long-conversations.md) — done

CR116 is `done` with Driver `@alissonvale` and Delivery
`refinement/rs016-cr116-stranded-finalization-recovery`. The Navigator validated it in Dev on
2026-10-03. It resolves the incident where a Journey stayed in `Finishing` after its turn completed:
the three per-Journey serialization layers are bounded at 120 seconds, so an operation that never
settles rejects its caller and lets the queue continue; the repair route now relies on native
occupancy rather than the renderer's permanently-finalizing flag. The answer stayed durable in Pi
throughout. Proportionality review concluded proportional. Debt Review is `follow_up`: the exact
operation that hung remains unestablished and could justify phase-level observability later, but no
follow-up is selected.

CR117 was closed, **reopened** and closed again on 2026-10-03; it is `done` under @alissonvale with Delivery `refinement/rs016-cr117-delivered-reconciliation-guards`, captured the same day from two Navigator observations in daily
use. It was briefly recorded as a CR116 Phase 2 and promoted to its own CR before CR116's delivered
work was released, because one CR cannot coherently hold both a released phase and an unplanned one.
Its diagnosis established that the status vocabulary already models `applied` and already refuses it
without exact Pi evidence — what is missing is the timing, because the only producer of `applied`
runs on the terminal `done` event, so a live correction stays `Correction queued` until the turn
ends. It also established that corrections are rendered in the user prompt's row, the one part of the
turn guaranteed to be scrolled away when a correction is sent, and that the obvious way to observe
delivery would reread the whole Pi session, which CR114 measured at 55 MB. The plan therefore
required a bounded or event-driven signal and rejected full-session polling. The slice 1 spike then
found that Pi already emits `queue_update` carrying its own steering queue, which the Desktop was
discarding — an event-driven signal costing no reads at all. The same spike falsified the plan's
assumption that only call timing had to change: Pi mints a session entry id only at persistence, so
the live signal cannot produce `applied`, and a `delivered` state was added rather than weakening
`applied`'s exact-evidence contract. Slice 4 drew the
correction inside the card of the run it corrected and removed it from the prompt cluster; its
chronological-position detail was deliberately not built, because the run's trail mixes timestamped
messages with untimed note subdivisions and a spliced position would assert an order the data cannot
support. The wording says the correction reached the model's input, not that the model read it.

Homologation took two Dev rounds. Round 1 validated the placement and every terminal case but found
the status still stuck on queued, because the live transition was being written to the run's
conversation value and overwritten on the next statement by the ref that is a live run's steering
authority — an implicit rule this CR violated and then made explicit in `liveSteeringEvidence.ts`,
held by a test that reproduces the trap. Round 2 validated the live status. Round 2 also surfaced a
separate observation, recorded without a plan: a correction can end a turn rather than redirect it.
That was diagnosed read-only as model behaviour — the run settled as completed and its closing text
answered the correction — and no part of this CR changed what is sent to Pi, so it is not reachable
by a Desktop transport change. That closure was premature. Pulling CR097 found that a correction reaching
`delivered` never acquired `piUserEntryId`: the status list was hand-written in four places, and the
two guards in `App.tsx` deciding whether reconciliation runs had been missed. Round 1's observation
of `applied` had been valid only because the live transition was broken and the status sat at
`accepted`, which those guards do admit — so round 2's fix silently invalidated it. The CR was
reopened and the repair removed the duplication instead of patching the guards, closing two further
members of the same defect class with it. Proportionality review concluded proportional. Debt Review
was `follow_up` on four items with none selected: the turn-ending observation, reload recognisability
which belongs to CR097, the documented limit on chronological placement, and the fact that the work
is Dev-validated only with no published alpha carrying it. The Navigator validated the guard repair, which
closed the CR a second time. Proportionality remained proportional: the repair removed the
duplication that caused the drift rather than patching the guards, and closed two further members of
the same defect class with it. CR117 shares the
correction surface with CR097 and records an explicit boundary with it.

CR096 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr096-download-alias-verification`. It records that the blocking post-publication verification covers only the manifest URLs installed applications poll, leaving the site download alias `downloads/macos/mirror-desktop-latest.dmg` unchecked. Because staging and upload of that alias are both conditional on a DMG being supplied, a publication without one completes every stage, passes verification and prints success while the site keeps serving the previous installer. Verified by hand after v0.2.0-alpha.21, where the alias was byte-identical to the built artifact — correct, but confirmed after the fact rather than guaranteed. Implemented: verification now refuses to run without the published DMG digest, checks the alias version, its canonical target, its advertised URLs and the digest of the served bytes, and records all of it in the publication evidence. The Navigator validated it on 2026-09-26 after the new checks were run read-only against the already-published v0.2.0-alpha.21, with two negative controls confirming they block. Proportionality review concluded proportional; Debt Review concluded `follow_up`, recording that the prepare-to-publish digest hand-off is proven by reading state rather than by a run — it resolves on first use — and that GitHub Release assets stay unverified by explicit exclusion.

CR095 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr093-cr095-journey-binding-defense`. It closes the observability gap CR093's Dev homologation revealed: the Journey binding repair healed silently and recorded nothing, so attribution was only possible by elimination across `runtime_sessions`. It adds bounded durable provenance for each performed rebind beside the outbox, following the CR087 conflict-record pattern, plus a bounded read command. It deliberately adds no Navigator-visible notice: a single repair is ordinary self-healing, and CR086 settled that self-repairing state must not become visible flicker. The Navigator validated it on 2026-09-26 after Dev homologation produced exactly one record naming `cr093-drift-decoy` as the previous Journey — which also became the first direct confirmation that CR093's repair, rather than a Mirror-side side effect, performs the write. Proportionality review concluded proportional; Debt Review concluded `follow_up`, recording that nothing reads the evidence yet and that the honest priority is the upstream correction in RS022 / CR094 rather than a notice for a defect we intend to eliminate.

CR093 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr093-cr095-journey-binding-defense`. The Navigator validated it on 2026-09-26 after Dev homologation on Journey `sandbox-pet-store` proved a deliberately drifted Journey binding heals inside the delivery with no visible notice and no extra journal revisions, with the Mirror Mode side-effect confound excluded because no `runtime_sessions` row was touched. Proportionality review concluded proportional; Debt Review concluded `follow_up`, recording CR095 and the unit-test-only coverage of the ownership refusal. It records the 2026-09-26 incident in which a Mirror Mode activation without an explicit Journey rebound a Desktop-provisioned Mirror conversation to another Journey, sending two accepted turns to the wrong Journey and leaving the next turn permanently rejected with `mirror_append_journey_mismatch` while the convergence routine retried it as if transient. Its implemented scope is Desktop self-defense: rejection classification by whether repetition can change the outcome, immediate attention for bounded contract rejections, and ownership-proved re-assertion of the Journey binding through the Mirror support scripts the Desktop already ships. Mirror core is out of scope and unavailable for modification; the upstream defect is registered as [RS022](../rs022-mirror-core-debts/index.md) / CR094. Navigator homologation of the repair path in a built bundle remains outstanding.

CR063 is `promoted` into [RS020](../rs020-convergent-turn-synchronization/index.md). Its partial presented-projection correction remains in the refinement baseline; its two recorded false-positive diagnoses (2026-09-20 and 2026-09-21, identical settled durable evidence with a stale renderer replica) are founding evidence for the RS020 structural treatment.

CR062 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr062-post-terminal-self-healing`. The Navigator accepted its exact model-free recovery from the zero-outbox frontier after production-backed Eval homologation settled the preserved turn, emptied the Journey outbox, retained exact Mirror message identity and preserved Pi JSONL without provider execution. Subsequent manual Eval validation accepted the transient-notice and stable Composer-placeholder corrections. Debt Review concluded `no_action`; push, merge, publication, release and Stable installation remain separately governed.

CR061 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr061-mirror-timestamp-idempotency`. The Navigator accepted the Desktop-only timestamp-idempotency correction after production-backed Eval validation removed both target items from the outbox, committed both exact generation projections and cleared the synchronization notice without provider execution. Debt Review concluded `no_action`.

CR056 is `promoted` to RS019 / CR057. The post-alpha.12 retained-lease incident proved that terminal finalization and secondary settlement debt still possess admission authority after Pi has stopped; RS019 removes that authority structurally rather than adding another isolated recovery patch.

CR055 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr055-provider-error-composer-release`. The Navigator accepted the implemented correction that clears stale Composer blocking after terminal provider failure, and Debt Review concluded `no_action`.

CR054 is `captured` and unassigned. It records the need to surface bounded provider terminal errors, such as ChatGPT usage-limit failures, instead of showing only a generic interrupted-attempt notice.

CR053 is `captured` and unassigned. It records the Settings confusion caused by showing literal `--provider` and `--model` values in editable Arguments even though the effective agent profile strips and reinjects provider/model/thinking at send time.

CR052 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr052-generation-ready-notice-contrast`. The Navigator accepted the light-theme generation-ready notice correction, and Debt Review concluded `no_action`.

CR039 is `promoted` to RS018 / CR040. Its recovery incident revealed the same competing-authority structure later reproduced by the Flip Podcast Segment checkpoint failure. Its original plan remains evidence, but its isolated implementation is superseded by the terminal-aligned Conversation authority contract.

CR038 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr038-coalesced-composer-drafts`. The Navigator accepted coalesced composer draft persistence and the rebuilt close-route flush behavior, and Debt Review concluded `no_action`.

CR037 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr037-confirm-app-closure`. The Navigator accepted the rebuilt dev app route: the main window `x` closes when idle, active/finalizing agent work requires explicit confirmation, and the light-theme explanation box contrast was corrected. Debt Review concluded `no_action`.

CR036 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr036-generation-ready-notice-contrast`. The Navigator accepted the rebuilt isolated Mirror Desktop Dev light-theme route, and Debt Review concluded `no_action`.

CR030 is `done` with Driver `@alissonvale` and Delivery `refinement/rs016-cr030-journey-expansion-arrow-contrast`. The Navigator accepted the rebuilt isolated Mirror Desktop Dev light-theme route, and Debt Review concluded `no_action`.

CR031 is `promoted` to RS017 after its bounded recovery experiment exposed a broader availability failure spanning projection, journal, outbox and successor admission. Its experimental branch remains evidence, not an independently validated release correction.

CR029 is `done`. Its accepted bounded delivery isolates transcript rendering, indexes immutable presentation and lazily materializes historical action detail without changing persistence, compaction or authority semantics.
