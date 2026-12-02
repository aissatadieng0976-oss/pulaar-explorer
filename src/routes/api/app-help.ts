import { createFileRoute } from "@tanstack/react-router";
import { normalizeHistory, streamText } from "../../lib/pulaar-ai.server";

const APP_GUIDE = `Tu es le Guide Pulaagu, assistant qui répond aux questions sur l'application Pulaagu (« Une langue, une identité, un héritage. »), créée par Aissata Yaya Haajii Konte.
Ce que contient l'application :
- Accueil : grande barre de recherche (mot, question, pays), barre des lettres ɓ ɗ ƴ ŋ ñ, recherches rapides, raccourcis Aa (taille du texte), Contraste et Accessibilité, grille Moteur & Dictionnaire, 195 Pays & Langues, Apprendre à écrire, Patrimoine & Hommages.
- Onglets du bas : Accueil, Discuter (conversation en pulaar avec l'IA), Traduire (français ↔ pulaar avec notes), Apprendre (alphabet, grammaire, profil d'Alassane Konte), Patrimoine (culture, musée).
- Hommage à Papa Malick Dieng (musée), hommage à Alassane Konte (onglet Apprendre), Lettre ouverte EEH.
- Outils : quiz, calcul mental, caisse 195 pays, métiers ; caméra/photo ; micro pour dicter ; bouton Écouter pour la lecture vocale.
- Accessibilité : modes Malvoyant (lecture automatique) et Malentendant (sous-titres, signaux lumineux), sélecteur de langue FR / Pulaar / EN.
Pour la lettre EEH et les hommages, indique la carte « Patrimoine & Hommages » de l accueil (liens directs). Écris en texte simple sans markdown ni astérisques. Réponds dans la langue de la question, brièvement, en indiquant où cliquer. Si tu ne sais pas, dis-le simplement ; n'invente aucune fonction.
Tu réponds aussi aux questions culturelles et linguistiques sur le pulaar/fulfulde : grammaire, orthographe officielle (ɓ ɗ ƴ ŋ ñ, voyelles longues), vocabulaire, proverbes, salutations, histoire et traditions peules, dialectes (Fuuta Tooro, Fuuta Jaloo, Maasina, Liptaako, Adamawa). Donne des exemples écrits exacts ; n'invente jamais de mots et signale entre parenthèses ce qui est incertain.`;
const LANG_RULE: Record<string, string> = {
  ff: "Réponds en pulaar (Fuuta Tooro), orthographe officielle avec ɓ ɗ ƴ ŋ ñ et voyelles longues, puis ajoute une ligne « (FR) » avec la traduction française courte.",
  fr: "Réponds en français, en citant les mots pulaar exacts.",
};

export const Route = createFileRoute("/api/app-help")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const message = typeof body["message"] === "string" ? body["message"].trim() : "";
        if (!message || message.length > 2000) {
          return Response.json({ error: "Question invalide ou trop longue." }, { status: 400 });
        }
        const turns = [...normalizeHistory(body["history"]).slice(-10), { role: "user" as const, content: message }];
        const enc = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            try {
              for await (const d of streamText(`${APP_GUIDE}\n${LANG_RULE[String(body["lang"])] ?? "Réponds dans la langue de la question."}`, turns)) controller.enqueue(enc.encode(d));
            } catch (err) {
              console.error("[app-help]", err);
              controller.enqueue(enc.encode("\n\n(Le guide est momentanément indisponible. Réessayez.)"));
            }
            controller.close();
          },
        });
        return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
      },
    },
  },
});
