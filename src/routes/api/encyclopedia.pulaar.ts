import { createFileRoute } from "@tanstack/react-router";
import { collectText } from "../../lib/pulaar-ai.server";

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const arr = (v: unknown) => (Array.isArray(v) ? v : []);

export const Route = createFileRoute("/api/encyclopedia/pulaar")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const title = str(body["title"], 200);
        if (!title) return Response.json({ error: "Sujet manquant." }, { status: 400 });
        const summary = str(body["summary"], 2500);
        const ui = str(body["uiLanguage"], 5) === "en" ? "anglais" : "français";
        const instructions = `Tu es encyclopédiste et linguiste du pulaar/fulfulde (variante ${str(body["variantId"], 40) || "fuuta_tooro"}). À partir du sujet, rédige une fiche de lecture. Orthographe officielle stricte (ɓ ɗ ƴ ŋ ñ, voyelles longues). N'invente jamais de mots ; marque "(?)" après un terme incertain.
Réponds UNIQUEMENT par un objet JSON :
{"titlePulaar": string, "titleLocalized": string (en ${ui}), "introLocalized": string (2-3 phrases en ${ui}), "paragraphsPulaar": string[] (2 ou 3 paragraphes courts en pulaar), "keyTerms": [{"pulaar": string, "french": string}] (4 à 6), "culturalContext": string (3-4 phrases en ${ui} sur la place du sujet dans la culture peule ou dans le regard pulaar), "examples": [{"pulaar": string, "french": string, "note": string}] (3 phrases d'exemple écrites utilisant le vocabulaire), "accentNotes": string (en ${ui} : lettres spéciales et voyelles longues des termes clés et comment les prononcer), "spokenPulaar": string}`;
        try {
          const raw = await collectText(instructions, [{ role: "user", content: `Sujet : ${title}\n${summary}` }]);
          let p: Record<string, unknown> = {};
          try { p = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Record<string, unknown>; } catch { /* empty */ }
          const paragraphsPulaar = arr(p["paragraphsPulaar"]).map((x) => str(x)).filter(Boolean);
          if (!paragraphsPulaar.length) throw new Error("empty");
          return Response.json({
            titlePulaar: str(p["titlePulaar"], 200), titleLocalized: str(p["titleLocalized"], 200),
            introLocalized: str(p["introLocalized"]), paragraphsPulaar,
            keyTerms: arr(p["keyTerms"]).slice(0, 8).map((t) => ({ pulaar: str((t as Record<string, unknown>)["pulaar"], 120), french: str((t as Record<string, unknown>)["french"], 200) })),
            culturalContext: str(p["culturalContext"]),
            examples: arr(p["examples"]).slice(0, 4).map((t) => { const e = t as Record<string, unknown>; return { pulaar: str(e["pulaar"], 400), french: str(e["french"], 400), note: str(e["note"], 300) }; }),
            accentNotes: str(p["accentNotes"]),
            spokenPulaar: str(p["spokenPulaar"]) || paragraphsPulaar.join(" "),
          });
        } catch (err) {
          console.error("[encyclopedia/pulaar]", err);
          return Response.json({ error: "Explication en pulaar momentanément indisponible." }, { status: 503 });
        }
      },
    },
  },
});
