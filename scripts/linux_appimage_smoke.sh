#!/usr/bin/env bash
# Start a built AppImage the way a person would, under a virtual display, and check what a missing
# library or a bad bundle would break at once. Used by the Linux release workflow; runs on Ubuntu.
#
# Checked: the AppImage carries the Mirror host runtime (host.mjs, the bundled node, the pin receipt);
# it starts, shows a window named after the product and is still running ten seconds later.
# Where the mount is refused (no FUSE in the runner), it is started again with --appimage-extract-and-run
# and the run says so, since a person on such a machine would need that too.
#
#   linux_appimage_smoke.sh <AppImage> <product name>
set -euo pipefail

appimage=$(realpath "$1")
product=$2
work=$(mktemp -d)
log="$work/app.log"
fail() { echo "FAIL $1"; [ -f "$log" ] && tail -n 30 "$log"; exit 1; }

echo "checking the bundle inside $appimage"
chmod +x "$appimage"
(cd "$work" && "$appimage" --appimage-extract >/dev/null)
host="$work/squashfs-root/usr/lib/$product/mirror-host"
for entry in host.mjs node pin-receipt.json; do
  [ -e "$host/$entry" ] || fail "the bundle has no mirror-host/$entry"
  echo "PASS mirror-host/$entry is in the bundle"
done
[ -x "$host/node" ] || fail "the bundled node is not executable"

echo "starting it under a virtual display"
Xvfb :99 -screen 0 1280x800x24 >"$work/xvfb.log" 2>&1 &
xvfb=$!
trap 'kill "${app:-}" "$xvfb" 2>/dev/null || true' EXIT
export DISPLAY=:99 HOME="$work/home" LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1
mkdir -p "$HOME"
sleep 2

start() {
  : >"$log"
  "$appimage" "$@" >"$log" 2>&1 &
  app=$!
}
window_seen() {
  for _ in $(seq 1 120); do
    kill -0 "$app" 2>/dev/null || return 1
    xwininfo -root -tree 2>/dev/null | grep -q "$product" && return 0
    sleep 0.5
  done
  return 1
}

start
if ! window_seen && grep -q "Cannot mount AppImage" "$log"; then
  echo "NOTICE the runner cannot mount the AppImage (FUSE); starting with --appimage-extract-and-run"
  start --appimage-extract-and-run
  window_seen || fail "no window named $product with --appimage-extract-and-run"
elif ! kill -0 "$app" 2>/dev/null; then
  fail "the app ended before it showed a window"
elif ! xwininfo -root -tree 2>/dev/null | grep -q "$product"; then
  fail "no window named $product within a minute"
fi
echo "PASS a window named $product exists"

sleep 10
kill -0 "$app" 2>/dev/null || fail "the app was not running ten seconds after its window appeared"
echo "PASS the app is still running ten seconds later"
echo "all checks passed"
