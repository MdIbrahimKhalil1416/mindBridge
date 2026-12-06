"use client";

// app/page.js
// The chat reads localStorage and the browser clock, so it renders in the
// browser only (no server render). The UI lives in components/ChatApp.js.

import dynamic from "next/dynamic";

const ChatApp = dynamic(() => import("../components/ChatApp.js"), {
  ssr: false,
  loading: () => <p className="p-8 text-sm text-gray-500">Loading…</p>,
});

export default function Home() {
  return <ChatApp />;
}
