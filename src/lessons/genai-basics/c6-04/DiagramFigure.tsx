"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./lesson.module.css";

export function DiagramFigure({
  src,
  alt,
  caption,
  label,
}: {
  src: StaticImageData;
  alt: string;
  caption: React.ReactNode;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open) {
      wasOpenRef.current = true;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
      closeBtnRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (dialog && dialog.open) {
        dialog.close();
      }
      triggerRef.current?.focus();
    }
  }, [open]);

  return (
    <>
      <figure className={styles.figure}>
        <Image src={src} alt={alt} sizes="(max-width: 760px) 100vw, 720px" />
        <figcaption className={`micro ${styles.figureBar}`}>
          <span className={styles.figureCaption}>{caption}</span>
          <button
            ref={triggerRef}
            type="button"
            className={styles.enlargeBtn}
            onClick={() => setOpen(true)}
            aria-label={`Enlarge diagram: ${label}`}
          >
            Enlarge diagram
          </button>
        </figcaption>
      </figure>

      {open && (
        <dialog
          ref={dialogRef}
          className={styles.diagramDialog}
          aria-labelledby={titleId}
          onCancel={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
          onClick={(event) => {
            if (event.target === dialogRef.current) {
              setOpen(false);
            }
          }}
        >
          <div className={styles.dialogHeader}>
            <strong id={titleId}>{label}</strong>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={`Close enlarged diagram: ${label}`}
            >
              Close
            </button>
          </div>
          <p className={`micro ${styles.dialogHint}`}>
            Scroll sideways on narrow screens to read every label clearly.
          </p>
          <div
            className={styles.dialogScroll}
            tabIndex={0}
            aria-label={`Scrollable enlarged ${label} diagram`}
          >
            <Image src={src} alt={alt} sizes="1100px" />
          </div>
        </dialog>
      )}
    </>
  );
}
