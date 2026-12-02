import { createFileRoute } from "@tanstack/react-router";
import { speechOptionsFromBody, synthesizeSpeech, wavToPcm } from "../../lib/pulaar-ai.server";

export const Route = createFileRoute("/api/tts/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const opts = speechOptionsFromBody(body);
        if (!opts.text) return Response.json({ error: "Texte vide pour la lecture vocale." }, { status: 400 });
        try {
          const { bytes } = await synthesizeSpeech(opts);
          const parsed = wavToPcm(bytes);
          if (!parsed) throw new Error("unexpected audio format");
          return new Response(new Blob([new Uint8Array(parsed.pcm)]), {
            headers: {
              "Content-Type": "application/octet-stream",
              "X-TTS-Mode": "pcm-stream",
              "X-TTS-Sample-Rate": String(parsed.sampleRate),
              "X-TTS-Source": "ai_standard",
              "Cache-Control": "no-store",
            },
          });
        } catch (err) {
          console.error("[tts/stream]", err);
          return Response.json({ error: "La voix n'a pas pu lire ce texte. Réessayez dans un instant." }, { status: 503 });
        }
      },
    },
  },
});
