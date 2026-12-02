import { createFileRoute } from "@tanstack/react-router";
import { collectText } from "../../lib/pulaar-ai.server";

const VARIANTS_PROMPT = `Tu es linguiste expert du pulaar/fulfulde. Traduis la phrase de l'utilisateur (quelle que soit sa langue) dans chacun de ces 5 grands dialectes, avec l'orthographe officielle (ɓ ɗ ƴ ŋ ñ, voyelles longues doublées aa ee ii oo uu) :
1. fuuta_tooro — Pulaar du Fuuta Tooro (Sénégal / Mauritanie)
2. fuuta_jaloo — Pular du Fuuta Jaloo (Guinée)
3. maasina — Fulfulde du Maasina (Mali)
4. liptaako — Fulfulde du Liptaako / Gourma (Burkina Faso / Niger)
5. adamawa — Fulfulde de l'Adamawa (Nord-Cameroun / Nigeria)
Pour chacun : la forme singulier (tutoiement) et, si pertinent, la forme plurielle/politesse. N'invente jamais de mots : si une forme est incertaine, mets "uncertain": true.
Réponds UNIQUEMENT par un objet JSON : {"sourceLanguage": string (en français), "meaning": string (sens en français), "variants": [{"id": string, "text": string, "plural": string, "wordByWord": string (ex. "ar = viens · ñaam = mange · maaro = riz"), "phonetic": string (prononciation simple pour un francophone, ex. "ar gnaam maa-ro"), "uncertain": boolean}]}`;

function worldPrompt(lang: string) {
  return `Tu es traducteur universel. Traduis la phrase de l'utilisateur en ${lang}. Écris-la dans l'alphabet d'origine de cette langue (latin, arabe, cyrillique, chinois, devanagari, ge'ez, etc.). Réponds UNIQUEMENT par un objet JSON : {"language": string, "script": string (nom de l'écriture en français), "text": string, "transliteration": string (translittération latine lisible), "pulaar": string (la même phrase en pulaar du Fuuta Tooro, orthographe officielle), "comparison": string (2 phrases en français comparant la structure avec le pulaar)}. Signale toute incertitude dans "comparison".`;
}

function parse(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export const Route = createFileRoute("/api/translate-all")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const text = typeof body["text"] === "string" ? body["text"].trim() : "";
        const lang = typeof body["targetLanguage"] === "string" ? body["targetLanguage"].trim().slice(0, 80) : "";
        if (!text || text.length > 1000) {
          return Response.json({ error: "Phrase invalide (1 à 1000 caractères)." }, { status: 400 });
        }
        try {
          const raw = await collectText(lang ? worldPrompt(lang) : VARIANTS_PROMPT, [{ role: "user", content: text }]);
          const p = parse(raw);
          if (lang) {
            return Response.json({
              language: String(p["language"] ?? lang), script: String(p["script"] ?? ""),
              text: String(p["text"] ?? ""), transliteration: String(p["transliteration"] ?? ""),
              pulaar: String(p["pulaar"] ?? ""), comparison: String(p["comparison"] ?? ""),
            });
          }
          const variants = Array.isArray(p["variants"]) ? (p["variants"] as Record<string, unknown>[]) : [];
          if (!variants.length) throw new Error("no variants");
          return Response.json({
            sourceLanguage: String(p["sourceLanguage"] ?? ""), meaning: String(p["meaning"] ?? ""),
            variants: variants.slice(0, 5).map((v) => ({
              id: String(v["id"] ?? ""), text: String(v["text"] ?? ""), plural: String(v["plural"] ?? ""),
              wordByWord: String(v["wordByWord"] ?? ""), phonetic: String(v["phonetic"] ?? ""), uncertain: v["uncertain"] === true,
            })),
          });
        } catch (err) {
          console.error("[translate-all]", err);
          return Response.json({ error: "La traduction est momentanément indisponible. Réessayez." }, { status: 503 });
        }
      },
    },
  },
});
