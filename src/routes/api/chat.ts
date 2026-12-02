import { createFileRoute } from "@tanstack/react-router";
import { chatInstructions, collectText, normalizeHistory } from "../../lib/pulaar-ai.server";
import { blockAndBan, classifyTextViolation } from "../../lib/safety.server";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const message = typeof body["message"] === "string" ? body["message"].trim() : "";
        if (!message || message.length > 4000) {
          return Response.json({ error: "Message invalide ou trop long (max 4000 caractères)." }, { status: 400 });
        }
        const violation = await classifyTextViolation(message);
        if (violation) return await blockAndBan(request, `Message interdit — ${violation}`);
        try {
          const reply = await collectText(chatInstructions(body), [
            ...normalizeHistory(body["history"]),
            { role: "user", content: message },
          ]);
          return Response.json({ reply, matchedCorpus: [], hasNativeVoice: false, uncertaintyNotice: true });
        } catch (err) {
          console.error("[chat]", err);
          return Response.json({ error: "Le service est momentanément indisponible. Réessayez." }, { status: 503 });
        }
      },
    },
  },
});
