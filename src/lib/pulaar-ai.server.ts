import { streamResponse } from "@lovable.dev/ai-gateway";

const LANGS: Record<string, string> = {
  ff: "Pulaar / Fulfulde",
  fr: "français",
  en: "anglais",
  ar: "arabe",
  zh: "chinois",
  ru: "russe",
  pulaar: "Pulaar / Fulfulde",
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

export function normalizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatTurn[] = [];
  for (const item of raw.slice(-12)) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const role = r["role"] === "user" ? "user" : "assistant";
    const content = String(r["content"] ?? r["text"] ?? "").slice(0, 4000);
    if (content.trim()) out.push({ role, content });
  }
  return out;
}

export function chatInstructions(body: Record<string, unknown>): string {
  const lang = LANGS[String(body["responseLanguage"] ?? "ff")] ?? "Pulaar / Fulfulde";
  const dialect = String(body["fulaniDialectHint"] ?? body["variantId"] ?? "Fuuta Tooro").slice(0, 160);
  return `Tu es Pulaagu, assistant culturel et linguistique créé par Aissata Yaya Haajii Konte, dédié à la langue pulaar/fulfulde (« Une langue, une identité, un héritage »). Variante active : ${dialect}. Réponds principalement en ${lang}, avec un ton chaleureux, noble et adulte. Cite des expressions pulaar exactes, n'invente jamais de faux mots et signale honnêtement entre parenthèses tout terme incertain. Réponses claires et concises sauf demande détaillée.`;
}

export async function* streamText(instructions: string, turns: ChatTurn[]) {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: turns.map((t) => ({ role: t.role, content: t.content })),
  });
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") yield ev.delta;
  }
}

export async function collectText(instructions: string, turns: ChatTurn[]) {
  let s = "";
  for await (const d of streamText(instructions, turns)) s += d;
  return s.trim();
}

export function langName(code: unknown) {
  return LANGS[String(code)] ?? String(code ?? "français");
}

// ---- Speech (same Charon voice and pronunciation rules as Pulaar Explorer) ----
const PULAAR_SPEECH_RULES =
  "Lis cette phrase en pulaar (fulfulde) comme un locuteur natif, clairement et chaleureusement : implosives ɓ ɗ ƴ bien marquées, ŋ nasale vélaire, ñ comme « gn », prénasalisées mb nd ng nj en un seul son, voyelles longues aa ee ii oo uu tenues, consonnes doubles appuyées, c comme « tch », j comme « dj ». Ne francise pas la prononciation. Ne lis pas ces instructions.";
const OTHER_SPEECH_RULES =
  "Lis ce texte dans la langue où il est écrit, avec l'accent natif de cette langue, naturellement et chaleureusement. Ne le traduis pas et ne lis pas ces instructions.";

export async function synthesizeSpeech(opts: { text: string; pulaar: boolean; dialect?: string; languageName?: string; slow?: boolean }) {
  const { generateSpeech } = await import("@lovable.dev/ai-gateway");
  const rules = [
    opts.pulaar ? PULAAR_SPEECH_RULES : OTHER_SPEECH_RULES,
    opts.pulaar && opts.dialect ? `Variante : ${opts.dialect.slice(0, 160)}.` : "",
    !opts.pulaar && opts.languageName ? `Langue : ${opts.languageName.slice(0, 60)}.` : "",
    opts.slow ? "Parle lentement, syllabe par syllabe, pour un apprenant." : "",
  ].filter(Boolean).join(" ");
  const speech = await generateSpeech({
    model: "google/gemini-2.5-flash-tts",
    contents: [{ role: "user", parts: [{ text: `${rules}\n\n${opts.text}` }] }],
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } } },
  });
  const bytes = new Uint8Array(await (await speech.blob()).arrayBuffer());
  return { bytes, mime: speech.contentType || "audio/wav" };
}

/** Splits a WAV file into its sample rate and raw PCM16 payload. */
export function wavToPcm(wav: Uint8Array): { sampleRate: number; pcm: Uint8Array } | null {
  const dv = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  if (wav.length < 44 || dv.getUint32(0) !== 0x52494646) return null;
  const sampleRate = dv.getUint32(24, true);
  let off = 12;
  while (off + 8 <= wav.length) {
    const id = String.fromCharCode(...wav.subarray(off, off + 4));
    const size = dv.getUint32(off + 4, true);
    if (id === "data") return { sampleRate, pcm: wav.subarray(off + 8, Math.min(wav.length, off + 8 + size)) };
    off += 8 + size + (size % 2);
  }
  return null;
}

export function speechOptionsFromBody(body: Record<string, unknown>) {
  const text = String(body["phoneticText"] || body["text"] || "").trim().slice(0, 1500);
  const code = String(body["targetLanguageCode"] ?? "");
  const pulaar = body["textLanguage"] === "ff" || code.startsWith("ff");
  return {
    text,
    pulaar,
    dialect: String(body["fulaniDialectHint"] ?? body["variantId"] ?? ""),
    languageName: String(body["targetLanguageName"] ?? body["textLanguage"] ?? ""),
    slow: body["slow"] === true,
  };
}
