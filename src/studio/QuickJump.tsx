"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./QuickJump.module.css";
import type { SearchItem } from "./searchIndex";

const MAX_BROWSE_RESULTS = 30;
const MAX_SEARCH_RESULTS = 24;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function scoreItem(
  item: SearchItem,
  normalized: string,
  tokens: string[],
): number {
  const titleLower = item.title.toLowerCase();
  const numLower = (item.lessonNumber ?? "").toLowerCase();
  const chapterLower = item.chapterLabel.toLowerCase();
  const moduleLower = item.moduleLabel.toLowerCase();
  const keywordsLower = item.keywords.toLowerCase();
  const haystack = `${titleLower} ${numLower} ${chapterLower} ${moduleLower} ${keywordsLower}`;

  for (const token of tokens) {
    if (!haystack.includes(token)) return 0;
  }

  let score = 10;

  if (titleLower === normalized) {
    score += 1000;
  } else if (titleLower.startsWith(normalized)) {
    score += 500;
  } else if (titleLower.includes(normalized)) {
    score += 300;
  }

  if (numLower && numLower === normalized) {
    score += 450;
  } else if (numLower && numLower.startsWith(normalized)) {
    score += 220;
  }

  if (tokens.every((token) => titleLower.includes(token))) {
    score += 180;
  }

  const titleWords = titleLower.split(/[^a-z0-9]+/);
  for (const token of tokens) {
    if (titleWords.some((word) => word.startsWith(token))) {
      score += 40;
    }
  }

  if (chapterLower.includes(normalized) || moduleLower.includes(normalized)) {
    score += 90;
  }

  if (keywordsLower.includes(normalized)) {
    score += 40;
  }

  return score;
}

function filterItems(query: string, items: SearchItem[]): SearchItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items.slice(0, MAX_BROWSE_RESULTS);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: SearchItem; score: number }> = [];

  for (const item of items) {
    const score = scoreItem(item, normalized, tokens);
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, MAX_SEARCH_RESULTS).map((entry) => entry.item);
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function QuickJump({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const listboxId = useId();
  const titleId = useId();

  const results = useMemo(() => filterItems(query, items), [query, items]);
  const safeActiveIndex =
    results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);

  const lessonCount = useMemo(
    () => items.filter((item) => item.kind === "lesson").length,
    [items],
  );
  const chapterCount = items.length - lessonCount;

  const openDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : triggerRef.current;
      dialog.showModal();
    }

    setQuery("");
    setActiveIndex(0);
    setOpen(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const closeDialog = useCallback((restoreFocus = true) => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setOpen(false);

    if (restoreFocus) {
      const target =
        previousFocusRef.current && previousFocusRef.current.isConnected
          ? previousFocusRef.current
          : triggerRef.current;
      target?.focus();
    }
  }, []);

  const navigateTo = useCallback(
    (item: SearchItem) => {
      closeDialog(false);
      router.push(item.href);
    },
    [closeDialog, router],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        if (dialogRef.current?.open) {
          closeDialog(true);
        } else {
          openDialog();
        }
        return;
      }

      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !dialogRef.current?.open &&
        !isEditableTarget(e.target) &&
        !isEditableTarget(document.activeElement)
      ) {
        e.preventDefault();
        openDialog();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeDialog, openDialog]);

  useEffect(() => {
    if (!open || safeActiveIndex < 0) return;
    optionRefs.current[safeActiveIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, safeActiveIndex]);

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }

    if (e.key === "ArrowUp") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }

    if (e.key === "Enter") {
      const activeItem = safeActiveIndex >= 0 ? results[safeActiveIndex] : null;
      if (activeItem) {
        e.preventDefault();
        navigateTo(activeItem);
      }
    }
  }

  const activeOptionId =
    safeActiveIndex >= 0 ? `${listboxId}-opt-${safeActiveIndex}` : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label="Search lessons and chapters"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Meta+K Control+K Slash"
        onClick={openDialog}
      >
        <SearchIcon className={styles.triggerIcon} />
        <span className={styles.triggerLabel}>Search</span>
        <kbd className={styles.triggerKbd} aria-hidden="true">
          ⌘K
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onCancel={(e) => {
          e.preventDefault();
          closeDialog(true);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeDialog(true);
          }
        }}
      >
        <div className={styles.surface}>
          <span id={titleId} className={styles.srOnly}>
            Quick Jump: search lessons and chapters
          </span>
          <div className={styles.inputRow}>
            <SearchIcon className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="search"
              className={styles.input}
              role="combobox"
              aria-label="Search lessons and chapters"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              placeholder="Jump to a lesson or chapter..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onInputKeyDown}
            />
            {query && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close search"
              onClick={() => closeDialog(true)}
            >
              Esc
            </button>
          </div>

          {results.length > 0 ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Search results"
              className={styles.results}
            >
              {results.map((item, index) => {
                const isActive = index === safeActiveIndex;
                const eyebrow =
                  item.kind === "lesson" && item.lessonNumber
                    ? `Lesson ${item.lessonNumber} · ${item.chapterLabel}`
                    : item.chapterLabel;

                return (
                  <li
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    id={`${listboxId}-opt-${index}`}
                    role="option"
                    aria-selected={isActive}
                    className={
                      isActive
                        ? `${styles.option} ${styles.optionActive}`
                        : styles.option
                    }
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateTo(item)}
                  >
                    <span className={styles.optionMain}>
                      <span className={styles.optionEyebrow}>{eyebrow}</span>
                      <span className={styles.optionTitle}>{item.title}</span>
                    </span>
                    <span className={styles.optionMeta}>
                      <span className={styles.badge}>
                        {item.kind === "chapter" ? "Path" : item.moduleLabel}
                      </span>
                      {isActive && (
                        <span className={styles.enterHint} aria-hidden="true">
                          ↵
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={styles.empty}>
              No lessons or chapters match “{query.trim()}”.
            </div>
          )}

          <div className={styles.footer}>
            <div className={styles.hints} aria-hidden="true">
              <span className={styles.hint}>
                <kbd>↑</kbd>
                <kbd>↓</kbd> navigate
              </span>
              <span className={styles.hint}>
                <kbd>↵</kbd> open
              </span>
              <span className={styles.hint}>
                <kbd>esc</kbd> close
              </span>
            </div>
            <span>
              {query.trim()
                ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
                : `${lessonCount} lessons · ${chapterCount} paths`}
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
