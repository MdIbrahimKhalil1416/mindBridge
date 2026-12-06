"use client";

// components/NudgeCard.js
// Renders one nudge below a bot reply. Texts come only from data/nudgeTexts.js.
// Choices are saved to localStorage only. No network calls.

import { useState } from "react";
import Link from "next/link";
import { nudgeTexts } from "../data/nudgeTexts.js";
import { logNudgeEvent } from "../lib/localStore.js";

const LABELS = {
  en: { thanks: "Thanks", notNow: "Not now", why: "Why did I see this?", open: "Open support page" },
  bn: { thanks: "ধন্যবাদ", notNow: "এখন না", why: "এটা কেন দেখলাম?", open: "সাহায্যের পাতা খোলো" },
};

/**
 * @param {{ triggerId: string, lang: "en" | "bn", choice?: string, onChoice: (choice: string) => void }} props
 */
export default function NudgeCard({ triggerId, lang, choice, onChoice }) {
  const [showWhy, setShowWhy] = useState(choice === "why");
  const entry = nudgeTexts[triggerId];
  if (!entry || choice === "thanks" || choice === "not_now") return null;

  const t = LABELS[lang] ?? LABELS.en;

  function choose(value) {
    logNudgeEvent(triggerId, value);
    if (value === "why") setShowWhy(true);
    onChoice(value);
  }

  return (
    <aside
      aria-label="nudge"
      className="ml-2 mt-2 max-w-md rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-50"
    >
      <p>{entry[lang] ?? entry.en}</p>
      {entry.link && (
        <Link href={entry.link} className="mt-1 inline-block underline">
          {t.open}
        </Link>
      )}
      {showWhy && (
        <p className="mt-2 text-xs opacity-80">{entry.why[lang] ?? entry.why.en}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("thanks")} className="rounded border border-current px-2 py-1">
          {t.thanks}
        </button>
        <button type="button" onClick={() => choose("not_now")} className="rounded border border-current px-2 py-1">
          {t.notNow}
        </button>
        <button type="button" onClick={() => choose("why")} className="rounded border border-current px-2 py-1">
          {t.why}
        </button>
      </div>
    </aside>
  );
}
