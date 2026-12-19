[< RS036](index.md)

# CR386: Reinstall Pi by Itself When the App Moves Its Pin

**Status:** captured 2026-12-19; nothing built
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator chose to move the Pi pin as a routine of each release.

## Friction

When a release moves the Pi pin, the recorded receipt no longer matches (`pi_toolchain.rs`, `resolve_app_pi`), the person lands on the Install Pi screen and must click, once per release. Only the Anthropic provider updates itself (CR275).

## What Is Known

Read, not built. The app pins Pi 1.4.0 and the npm latest was 1.10.0 on 2026-12-11, six minor versions of change the RPC, flags and `claude-bridge` have not been tested against. Moving the pin is therefore a piece of work in itself the first time, and a routine step of each release after: check the latest Pi, test the turn against it, move the pin, say so in the release note.

## If CV-011 Comes First

Recorded on 2026-12-19, after the Navigator asked what resolving [CV-011](../../roadmap/cv-011-embedded-pi/index.md) would change. Moving the pin from 1.4.0 to the current Pi stands in every case. The second part, reinstalling a superseded Pi by itself, stands only if Pi keeps being installed at first run. If CV-011 puts Pi inside the installer, that part and the Install Pi screen go away, because Pi then changes with the app. Whether CV-011 carries that distribution, and not only hosting Pi in the app's process, is an open question written in CV-011. Until it is answered this CR is planned as written.

## Not Known

How to move from 1.4.0 to the current version in one step or by stages; what in the RPC mode, the flags and the provider changed between them.

## To Plan When It Is Pulled

Two parts. First move the pin once, with the turn tested on the three systems. Then update a superseded Pi the way CR275 updates the provider: before a turn, one install at a time, with a sentence that says what is happening. Add the Pi check to the release guide as a step.
