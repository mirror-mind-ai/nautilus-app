import type { CSSProperties } from "react";
import { avatarMark, type AvatarOwner } from "./home";

/** CV-021.DS-008: a round picture, or the mark the window draws for a subject with none. */
export function Avatar({ owner, src, className }: { owner: AvatarOwner; src?: string; className?: string }) {
  const mark = avatarMark(owner);
  const style = { "--avatar-hue": mark.hue } as CSSProperties;
  return (
    <span className={`pocket-avatar${src ? " has-picture" : ""}${className ? ` ${className}` : ""}`} style={style} aria-hidden="true">
      {src ? <img src={src} alt="" /> : mark.glyph}
    </span>
  );
}
