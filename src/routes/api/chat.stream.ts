import { createFileRoute } from "@tanstack/react-router";
import { chatInstructions, normalizeHistory, streamText } from "../../lib/pulaar-ai.server";
import { blockAndBan, classifyTextViolation } from "../../lib/safety.server";

export const Route = createFileRoute("/api/chat/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const message = typeof body["message"] === "string" ? body["message"].trim() : "";
        if (!message || message.length > 4000) {
          return Response.json({ error: "Message invalide ou trop long (max 4000 caractères)." }, { status: 400 });
        }
        // Tolerance zero: sexual, perverse, racist, threatening or insulting
        // messages are blocked and the account is banned for good.
        const violation = await classifyTextViolation(message);
        if (violation) return await blockAndBan(request, `Message interdit — ${violation}`);
        const turns = [...normalizeHistory(body["history"]), { role: "user" as const, content: message }];
        const enc = new TextEncoder();
        const sse = (e: string, d: unknown) => enc.encode(`event: ${e}\ndata: ${JSON.stringify(d)}\n\n`);
        const stream = new ReadableStream({
          async start(controller) {
            controller.enqueue(sse("meta", { matchedCorpus: [] }));
            let reply = "";
            try {
              for await (const text of streamText(chatInstructions(body), turns)) {
                reply += text;
                controller.enqueue(sse("delta", { text }));
              }
              controller.enqueue(sse("done", { reply: reply.trim(), matchedCorpus: [], hasNativeVoice: false, uncertaintyNotice: true }));
            } catch (err) {
              console.error("[chat/stream]", err);
              controller.enqueue(sse("error", { error: "Le service est momentanément indisponible. Réessayez.", code: "AI_ERROR" }));
            }
            controller.close();
          },
        });
        return new Response(stream, {
          headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" },
        });
      },
    },
  },
});
