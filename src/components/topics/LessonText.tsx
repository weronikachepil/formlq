"use client";

import { Fragment } from "react";
import { MathText } from "@/components/MathText";

/** `**bold**` on top of MathText (math may sit inside or outside the bold run). */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-foreground">
            <MathText text={p} />
          </strong>
        ) : (
          <MathText key={i} text={p} />
        ),
      )}
    </>
  );
}

/** One paragraph string: plain lines become a paragraph, "- " lines a bullet list. */
export function LessonText({ text }: { text: string }) {
  const groups: { bullets: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = line.startsWith("- ");
    const last = groups[groups.length - 1];
    const content = bullet ? line.slice(2) : line;
    if (last && last.bullets === bullet) last.lines.push(content);
    else groups.push({ bullets: bullet, lines: [content] });
  }
  return (
    <>
      {groups.map((g, i) =>
        g.bullets ? (
          <ul key={i} className="space-y-1.5">
            {g.lines.map((l, j) => (
              <li key={j} className="flex gap-2.5">
                <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-foreground/40" />
                <span className="min-w-0">
                  <Rich text={l} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            {g.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Rich text={l} />
              </Fragment>
            ))}
          </p>
        ),
      )}
    </>
  );
}

