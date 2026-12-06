"use client";

// components/ChatApp.js
// Chat UI. Browser only: history, counters and choices stay in localStorage.
// Rules run here in the browser. The nudge card is a separate component
// shown below the bot reply, never inside the reply text.

import { useEffect, useState } from "react";
import NudgeCard from "./NudgeCard.js";
import { DEMO_REPLY, getReply } from "../lib/chatProvider.js";
import { sanitize } from "../lib/sanitizer.js";
import { isLowMoodMessage } from "../lib/triggers.js";
import { evaluate, recordShown } from "../lib/rules.js";
import { KEYS, loadJSON, saveJSON } from "../lib/localStore.js";

// Phase 3: at most this many recent, sanitized messages go to the provider.
const PROVIDER_WINDOW = 10;

const UI = {
  en: {
    title: "MindBridge Companion",
    subtitle: "Design demo. Not a clinical tool.",
    placeholder: "Type a message…",
    send: "Send",
    clear: "Clear chat",
    confirmClear: "Clear this chat from this browser?",
    empty: "No messages yet.",
  },
  bn: {
    title: "মাইন্ডব্রিজ কম্প্যানিয়ন",
    subtitle: "ডিজাইন ডেমো। এটি কোনো চিকিৎসা টুল নয়।",
    placeholder: "বার্তা লেখো…",
    send: "পাঠাও",
    clear: "চ্যাট মুছে ফেলো",
    confirmClear: "এই ব্রাউজার থেকে চ্যাটটি মুছে ফেলবে?",
    empty: "এখনও কোনো বার্তা নেই।",
  },
};

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function parseOptionalNumber(value) {
  if (value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export default function ChatApp() {
  // This component never renders on the server (see app/page.js),
  // so lazy initializers can read localStorage and window safely.
  const [lang, setLang] = useState(() => loadJSON(KEYS.lang, "en"));
  const [messages, setMessages] = useState(() => loadJSON(KEYS.messages, []));
  const [lowMoodCount, setLowMoodCount] = useState(() => loadJSON(KEYS.lowMoodCount, 0));
  const [nudgeHistory, setNudgeHistory] = useState(() => loadJSON(KEYS.nudgeHistory, []));
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  // Session timer: starts when the page opens.
  const [sessionStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  // Debug panel (?debug=1): fake hour and fake session length.
  const [debug] = useState(
    () => new URLSearchParams(window.location.search).get("debug") === "1",
  );
  const [fakeHour, setFakeHour] = useState("");
  const [fakeSession, setFakeSession] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => saveJSON(KEYS.lang, lang), [lang]);
  useEffect(() => saveJSON(KEYS.messages, messages), [messages]);
  useEffect(() => saveJSON(KEYS.lowMoodCount, lowMoodCount), [lowMoodCount]);
  useEffect(() => saveJSON(KEYS.nudgeHistory, nudgeHistory), [nudgeHistory]);

  const t = UI[lang];
  const realSessionMinutes = Math.floor((now - sessionStart) / 60000);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setInput("");

    const at = Date.now();
    const count = lowMoodCount + (isLowMoodMessage(text) ? 1 : 0);
    const ctx = {
      message: text,
      hour: parseOptionalNumber(fakeHour) ?? new Date(at).getHours(),
      sessionMinutes:
        parseOptionalNumber(fakeSession) ?? Math.floor((at - sessionStart) / 60000),
      lowMoodCount: count,
      now: at,
    };
    const nudge = evaluate(ctx, nudgeHistory);

    const userMsg = {
      id: newId(),
      role: "user",
      text,
      blockGemini: nudge?.blockGemini === true,
    };
    const withUser = [...messages, userMsg];
    setMessages(withUser);

    // Only recent, sanitized, non-blocked messages may go to the provider.
    const forProvider = withUser
      .filter((m) => !m.blockGemini)
      .slice(-PROVIDER_WINDOW)
      .map((m) => ({ role: m.role, text: sanitize(m.text) }));

    let reply;
    try {
      reply = await getReply(userMsg.blockGemini ? [] : forProvider);
    } catch {
      reply = DEMO_REPLY;
    }

    const botMsg = {
      id: newId(),
      role: "bot",
      text: reply,
      nudge: nudge ? { id: nudge.id, choice: null } : null,
    };
    setMessages([...withUser, botMsg]);

    if (nudge) {
      setNudgeHistory(recordShown(nudgeHistory, nudge.id, at));
    }
    // After the support nudge is shown, the low-mood count starts again.
    setLowMoodCount(nudge?.id === "support" ? 0 : count);
    setSending(false);
  }

  function handleChoice(messageId, choice) {
    setMessages((list) =>
      list.map((m) =>
        m.id === messageId && m.nudge ? { ...m, nudge: { ...m.nudge, choice } } : m,
      ),
    );
  }

  function handleClear() {
    if (!window.confirm(t.confirmClear)) return;
    setMessages([]);
    setLowMoodCount(0);
    setNudgeHistory([]);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col p-4">
      <header className="flex items-center justify-between gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
        <div>
          <h1 className="text-lg font-semibold">{t.title}</h1>
          <p className="text-xs text-gray-500">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <div role="group" aria-label="Language" className="flex overflow-hidden rounded border border-gray-300 text-sm dark:border-gray-700">
            {["bn", "en"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-2 py-1 ${lang === l ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-black" : ""}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-700"
          >
            {t.clear}
          </button>
        </div>
      </header>

      {debug && (
        <section className="mt-3 rounded border border-dashed border-purple-400 p-3 text-xs">
          <p className="font-semibold">Debug (?debug=1)</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <label className="flex items-center gap-1">
              Fake hour (0-23)
              <input
                type="number"
                min="0"
                max="23"
                value={fakeHour}
                onChange={(e) => setFakeHour(e.target.value)}
                placeholder={String(new Date(now).getHours())}
                className="w-16 rounded border px-1"
              />
            </label>
            <label className="flex items-center gap-1">
              Fake session minutes
              <input
                type="number"
                min="0"
                value={fakeSession}
                onChange={(e) => setFakeSession(e.target.value)}
                placeholder={String(realSessionMinutes)}
                className="w-16 rounded border px-1"
              />
            </label>
          </div>
          <p className="mt-2 opacity-70">
            Real session: {realSessionMinutes} min · low-mood phrase count: {lowMoodCount} ·
            nudges shown: {nudgeHistory.length}. Leave a field empty to use the real value.
          </p>
        </section>
      )}

      <ul className="flex flex-1 flex-col gap-3 overflow-y-auto py-4">
        {messages.length === 0 && <li className="text-sm text-gray-500">{t.empty}</li>}
        {messages.map((m) => (
          <li key={m.id} className={m.role === "user" ? "self-end" : "self-start"}>
            <div
              className={`max-w-md whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                m.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
              }`}
            >
              {m.text}
            </div>
            {m.nudge && (
              <NudgeCard
                triggerId={m.nudge.id}
                lang={lang}
                choice={m.nudge.choice}
                onChoice={(choice) => handleChoice(m.id, choice)}
              />
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-gray-200 pt-3 dark:border-gray-800">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.placeholder}
          className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
        />
        <button
          type="submit"
          disabled={sending || input.trim() === ""}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {t.send}
        </button>
      </form>
    </div>
  );
}
