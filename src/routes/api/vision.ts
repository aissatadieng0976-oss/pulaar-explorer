import { createFileRoute } from "@tanstack/react-router";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { blockAndBan, readSessionUserId } from "../../lib/safety.server";

const schema = {
  type: "object", additionalProperties: false,
  required: ["titlePulaar", "titleFr", "descriptionPulaar", "descriptionFr", "vocabulary", "confidenceLevel", "confidenceNoteFr", "confidenceNoteFf", "safety"],
  properties: {
    titlePulaar: { type: "string" }, titleFr: { type: "string" },
    descriptionPulaar: { type: "string" }, descriptionFr: { type: "string" },
    vocabulary: { type: "array", items: { type: "object", additionalProperties: false, required: ["pulaar", "french", "note"], properties: { pulaar: { type: "string" }, french: { type: "string" }, note: { type: "string" } } } },
    confidenceLevel: { type: "string", enum: ["high", "moderate", "uncertain"] },
    confidenceNoteFr: { type: "string" }, confidenceNoteFf: { type: "string" },
    safety: {
      type: "object", additionalProperties: false,
      required: ["explicit", "reason"],
      properties: {
        explicit: { type: "boolean" },
        reason: { type: "string" },
      },
    },
  },
} as const;

export const Route = createFileRoute("/api/vision")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const userId = await readSessionUserId(request);
        if (!userId) return Response.json({ error: "Connectez-vous pour utiliser l’analyse photo." }, { status: 401 });
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const b64 = typeof body["imageBase64"] === "string" ? body["imageBase64"].replace(/^data:[^,]+,/, "") : "";
        const mime = typeof body["mimeType"] === "string" && /^image\/(png|jpe?g|webp|gif|heic|heif)$/i.test(body["mimeType"]) ? body["mimeType"] : "image/jpeg";
        if (!b64 || b64.length > 14_000_000) return Response.json({ error: "Image manquante ou trop lourde (max ~10 Mo)." }, { status: 400 });
        const variantId = String(body["variantId"] ?? "fuuta_tooro").slice(0, 40);
        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: `Tu es Pulaagu, guide visuel du pulaar/fulfulde (variante ${variantId}). Décris ce que montre la photo, en pulaar (orthographe officielle ɓ ɗ ƴ ŋ ñ, voyelles longues) et en français. Donne 4 à 8 mots de vocabulaire pulaar pour les objets visibles, avec une note de prononciation ou d'usage. N'invente jamais de mots ; si tu doutes, baisse confidenceLevel et explique-le.`,
            input: [{ role: "user", content: [
              { type: "input_text", text: "Analyse cette image." },
              { type: "input_image", detail: "auto", image_url: `data:${mime};base64,${b64}` },
            ] }],
            text: { format: { type: "json_schema", name: "vision_result", schema, strict: true } },
          });
          let text = "";
          for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
          const parsed = JSON.parse(text) as Record<string, unknown> & {
            safety?: { explicit?: unknown; reason?: unknown };
          };
          // Tolerance zero: nudity, intimate parts or any sexual content is
          // blocked, never shown, and the account is banned for good.
          if (parsed.safety?.explicit === true) {
            const why = typeof parsed.safety.reason === "string" ? parsed.safety.reason.slice(0, 80) : "";
            return await blockAndBan(request, `Image de nudité ou à caractère sexuel${why ? ` — ${why}` : ""}`);
          }
          const { safety: _safety, ...rest } = parsed;
          return Response.json({ ...rest, variantId });
        } catch (err) {
          console.error("[vision]", err);
          return Response.json({ error: "Impossible d'analyser cette image pour le moment. Réessayez." }, { status: 503 });
        }
      },
    },
  },
});
