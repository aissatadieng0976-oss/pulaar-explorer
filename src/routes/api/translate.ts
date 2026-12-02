import { createFileRoute } from "@tanstack/react-router";
import { collectText, langName } from "../../lib/pulaar-ai.server";

export const Route = createFileRoute("/api/translate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const text = typeof body["text"] === "string" ? body["text"].trim() : "";
        if (!text || text.length > 2500) {
          return Response.json({ error: "Texte à traduire invalide (1 à 2500 caractères)." }, { status: 400 });
        }
        const instructions = `Tu es un traducteur expert du pulaar/fulfulde (variante ${String(body["variantId"] ?? "fuuta_tooro")}). Traduis du ${langName(body["sourceLang"])} vers le ${langName(body["targetLang"])}. Réponds UNIQUEMENT par un objet JSON : {"translation": string, "confidenceLevel": "probable" | "uncertain", "notes": string (explication concise en français), "alternatives": string[] (0 à 3), "dialectWarning": string}. N'invente jamais de mots pulaar.`;
        try {
          const raw = await collectText(instructions, [{ role: "user", content: text }]);
          const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
          let p: Record<string, unknown> = {};
          try {
            p = JSON.parse(json) as Record<string, unknown>;
          } catch {
            p = { translation: raw, confidenceLevel: "uncertain" };
          }
          return Response.json({
            translation: String(p["translation"] ?? ""),
            confidenceLevel: p["confidenceLevel"] === "probable" ? "probable" : "uncertain",
            notes: String(p["notes"] ?? ""),
            alternatives: Array.isArray(p["alternatives"]) ? p["alternatives"].slice(0, 3).map(String) : [],
            dialectWarning: String(p["dialectWarning"] ?? ""),
            matchedCorpusEntries: [],
          });
        } catch (err) {
          console.error("[translate]", err);
          return Response.json({ error: "Le service de traduction est momentanément indisponible." }, { status: 503 });
        }
      },
    },
  },
});
