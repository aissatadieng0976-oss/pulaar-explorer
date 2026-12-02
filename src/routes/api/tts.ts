import { createFileRoute } from "@tanstack/react-router";
import { speechOptionsFromBody, synthesizeSpeech } from "../../lib/pulaar-ai.server";

export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const opts = speechOptionsFromBody(body);
        if (!opts.text) return Response.json({ error: "Texte vide pour la lecture vocale." }, { status: 400 });
        try {
          const { bytes, mime } = await synthesizeSpeech(opts);
          return Response.json({ audioBase64: Buffer.from(bytes).toString("base64"), mimeType: mime });
        } catch (err) {
          console.error("[tts]", err);
          return Response.json({ error: "La voix n'a pas pu lire ce texte. Réessayez dans un instant." }, { status: 503 });
        }
      },
    },
  },
});
