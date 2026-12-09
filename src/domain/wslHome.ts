/**
 * CR364: a Mirror home that lives inside WSL. Windows shows a WSL distribution's files as the share
 * `\\wsl.localhost\<distro>\...` (or the older `\\wsl$\<distro>\...`). Nautilus runs on Windows and
 * does not open a Mirror database through that bridge, where SQLite's locking is not to be trusted,
 * so such a home is recognised before it is inspected and offered as a copy instead.
 */

export type WslHomeLocation = { distro: string; linuxPath: string };

const WSL_SHARE = /^[\\/]{2}(?:wsl\$|wsl\.localhost)[\\/]([^\\/]+)((?:[\\/][^\\/]*)*)$/i;

/** Where in WSL `path` is, or null for a path that is not on the share Windows gives to WSL. */
export function wslHomeLocation(path: string): WslHomeLocation | null {
  const match = WSL_SHARE.exec(path);
  if (!match) return null;
  const parts = match[2].split(/[\\/]/).filter(Boolean);
  return { distro: match[1], linuxPath: `/${parts.join("/")}` };
}
