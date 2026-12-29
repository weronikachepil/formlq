"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

/*
 * Test finder docked under the hero preview. Choosing a grade and a section and
 * pressing the button takes the visitor to sign-up; the choice rides along in the
 * query so it can be picked up later.
 */

const GRADES = ["5 клас", "6 клас", "7 клас", "8 клас", "9 клас", "10 клас", "11 клас", "НМТ"];
const SUBJECTS = ["Алгебра", "Геометрія", "Усе разом"];
const FORMATS = ["Тест", "Тема з уроком", "Повний варіант НМТ"];

/** Custom dropdown (button + listbox) instead of the native select, so it matches the page. */
function Field({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => options.indexOf(value));
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    list.current?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function pick(i: number) {
    onChange(options[i]);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  }

  function onListKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); if (e.key === "Escape") root.current?.querySelector("button")?.focus(); }
  }

  return (
    <div className={`finder-field${open ? " open" : ""}`} ref={root}>
      <span id={`${id}-l`}>{label}</span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-l ${id}-v`}
        onClick={() => { setActive(options.indexOf(value)); setOpen((o) => !o); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setActive(options.indexOf(value)); setOpen(true); }
        }}
      >
        <b id={`${id}-v`}>{value}</b>
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg>
      </button>
      {open && (
        <ul
          ref={list}
          className="finder-menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-l`}
          aria-activedescendant={`${id}-o${active}`}
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={o === value}
              className={i === active ? "active" : undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


export function Finder() {
  const router = useRouter();
  const [grade, setGrade] = useState("НМТ");
  const [subject, setSubject] = useState("Усе разом");
  const [format, setFormat] = useState("Тема з уроком");

  return (
    <form
      className="finder"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams({ grade, subject, format });
        router.push(`/register?${q}`);
      }}
    >
      <Field label="Клас" value={grade} options={GRADES} onChange={setGrade} />
      <Field label="Розділ" value={subject} options={SUBJECTS} onChange={setSubject} />
      <Field label="Формат" value={format} options={FORMATS} onChange={setFormat} />
      <button className="btn finder-go" type="submit">Підібрати тест</button>
    </form>
  );
}
