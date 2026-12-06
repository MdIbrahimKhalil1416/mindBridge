// lib/chatProvider.js
// Chat reply provider. Phase 2: fixed neutral reply, no network call.
// Phase 3 replaces the body of getReply with a server-side Gemini call.
// Keep the interface async: getReply(messages) -> Promise<string>.

export const DEMO_REPLY = "I am a demo companion. I do not give advice.";

/**
 * @param {{ role: "user" | "bot", text: string }[]} messages
 *   Already sanitized and trimmed by the caller (last 8-10 messages at most).
 * @returns {Promise<string>}
 */
export async function getReply(messages) {
  void messages; // unused until Phase 3
  return DEMO_REPLY;
}
