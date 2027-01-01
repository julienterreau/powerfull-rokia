"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { ChevronIcon, LockIcon } from "../ui/icons";
import { VIDEO_LINKS, videosActive } from "./videoLinks";

const CLOSE_DELAY_MS = 160;

/** « Vidéos » in the desktop pill: opens on hover or click, closes on outside click, Escape or Tab away. */
export function VideosMenu({ label }: { label: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const active = videosActive(pathname);

  function cancelClose() {
    window.clearTimeout(closeTimer.current);
  }

  function close(returnFocus = false) {
    cancelClose();
    pinned.current = false;
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }

  function items() {
    return Array.from(root.current?.querySelectorAll<HTMLAnchorElement>(".dd-menu a") ?? []);
  }

  function focusItem(index: number) {
    // The menu renders on the next frame when it was just opened.
    requestAnimationFrame(() => {
      const list = items();
      list[(index + list.length) % list.length]?.focus();
    });
  }

  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) close();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close(root.current?.contains(document.activeElement) ?? false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function onTriggerKey(event: ReactKeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      pinned.current = true;
      setOpen(true);
      focusItem(event.key === "ArrowDown" ? 0 : -1);
    }
  }

  function onMenuKey(event: ReactKeyboardEvent) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "ArrowDown") focusItem(index + 1);
    else if (event.key === "ArrowUp") focusItem(index - 1);
    else if (event.key === "Home") focusItem(0);
    else if (event.key === "End") focusItem(-1);
    else return;
    event.preventDefault();
  }

  return (
    <div
      ref={root}
      className={open ? "dd dd-open" : "dd"}
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (pinned.current) return;
        cancelClose();
        closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
      }}
      onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget as Node)) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={active ? "dd-trigger on" : "dd-trigger"}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          if (open && pinned.current) return close();
          pinned.current = true;
          setOpen(true);
        }}
        onKeyDown={onTriggerKey}
      >
        {label}
        <ChevronIcon />
      </button>
      <div className="dd-panel" hidden={!open}>
        <ul className="dd-menu" id={menuId} onKeyDown={onMenuKey}>
          {VIDEO_LINKS.map((link) => {
            const current = link.current?.(pathname) ?? false;
            return (
              <li key={link.url}>
                <Link
                  href={link.url}
                  className={current ? "on" : undefined}
                  aria-current={current ? "page" : undefined}
                  onClick={() => close()}
                >
                  {link.label}
                  {link.lock ? (
                    <span className="dd-lock">
                      <LockIcon size={14} />
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
